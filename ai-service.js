'use strict';
// Optional server-side AI integration. No keys are bundled, and OFFLINE mode always works.
const {draft} = require('./generator');
const env=process.env;
const active=()=>Boolean(env.ANTHROPIC_API_KEY && env.ANTHROPIC_MODEL);
async function produce(b) {
  if(!active()) return {drafts:[0,1,2].map(i=>draft(b,i)),mode:'offline-rule-based'};
  const styles=['direct and accountable','empathetic and reflective','practical and repair-focused'];
  try {
    const drafts=[];
    for(const style of styles) {
      const controller = new AbortController();
      const timer = setTimeout(()=>controller.abort(),12000);
      try {
        const response=await fetch('https://api.anthropic.com/v1/messages',{
          method:'POST',signal:controller.signal,
          headers:{'content-type':'application/json','x-api-key':env.ANTHROPIC_API_KEY,'anthropic-version':'2023-06-01'},
          body:JSON.stringify({model:env.ANTHROPIC_MODEL,max_tokens:800,messages:[{role:'user',content:`Write one ${b.length} ${b.format} apology in ${b.language==='ur'?'Urdu script':b.language==='rur'?'Roman Urdu':'English'}, with ${b.tone} tone for relationship ${b.relationship}. Style: ${style}. Situation: ${b.incident}. Impact: ${b.impact||'not specified'}. No made-up details. Include regret, responsibility, changes and repair. Output only the apology.`}]}),
        });
        if(!response.ok) throw Error(`Provider returned HTTP ${response.status}`);
        const data=await response.json();
        const txt=(data.content||[]).filter(x=>x.type==='text').map(x=>x.text).join('').trim();
        if(!txt) throw Error('Provider returned no text');
        drafts.push(txt);
      } finally {clearTimeout(timer);}
    }
    if(new Set(drafts).size!==3) throw Error('AI generated duplicate drafts');
    return {drafts,mode:'optional-ai-provider'};
  } catch (e) {
    return {drafts:[0,1,2].map(i=>draft(b,i)),mode:'offline-rule-based',warning:'External AI was unavailable; offline drafts were used.'};
  }
}
module.exports={produce,active};
