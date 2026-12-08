'use strict';
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const {normalize,validateRequest,checklist,improve,OPT_NAMES}=require('./generator');
const db=require('./storage');
const ai=require('./ai-service');
const FRONT=path.resolve(__dirname,'../frontend');
const SITUATIONS=[
  {id:'missed-event',label:'Missed a special moment',incident:'I missed the dinner I promised I would attend.',impact:'It made you feel like you were not a priority.'},
  {id:'broken-promise',label:'Broke a promise',incident:'I did not follow through on a promise I made to you.',impact:'It made it harder for you to trust my word.'},
  {id:'harsh-words',label:'Said something hurtful',incident:'I spoke harshly during our argument.',impact:'My words left you feeling hurt and unheard.'},
  {id:'work-mistake',label:'Made a work mistake',incident:'I made an error in the work I was responsible for.',impact:'It created extra work for the team.'},
  {id:'late-service',label:'Responded too late',incident:'I responded much later than I should have.',impact:'It caused an avoidable delay for you.'}
];
function send(res,status,data){const payload=JSON.stringify(data);res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Content-Length':Buffer.byteLength(payload),'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(payload);}
function session(req,res){const m=(req.headers.cookie||'').match(/(?:^|;\s*)ag_sid=([0-9a-f]{64})(?:;|$)/);if(m)return m[1];const id=crypto.randomBytes(32).toString('hex');res.setHeader('Set-Cookie',`ag_sid=${id}; HttpOnly; SameSite=Strict; Path=/; Max-Age=2592000`);return id;}
async function body(req){let chunks=[],bytes=0;for await(const chunk of req){bytes+=chunk.length;if(bytes>32000)throw Object.assign(Error('Request is too large.'),{status:413});chunks.push(chunk);}try{return JSON.parse(Buffer.concat(chunks).toString('utf8')||'{}')}catch{throw Object.assign(Error('Invalid JSON request.'),{status:400})}}
function validText(x,min=5){return typeof x==='string'&&x.trim().length>=min&&x.length<=12000;}
async function api(req,res,url,sid){const p=url.pathname,m=req.method;
 if(m==='GET'&&p==='/api/health')return send(res,200,{status:'ok',version:'2.0.0',mode:ai.active()?'optional-ai-provider':'transparent-offline-rules',disclosure:'Offline drafts use structured writing templates, not a trained AI model.'});
 if(m==='GET'&&p==='/api/situations')return send(res,200,SITUATIONS);
 if(m==='POST'&&p==='/api/generate'){
   const b=normalize(await body(req)),error=validateRequest(b);if(error)return send(res,400,{error});
   const result=await ai.produce(b);return send(res,200,{...result,variants:OPT_NAMES});
 }
 if(m==='POST'&&p==='/api/checklist'){
   const b=await body(req);if(typeof b.text!=='string'||b.text.length>12000)return send(res,400,{error:'Please provide draft text under 12,000 characters.'});return send(res,200,checklist(b.text));
 }
 if(m==='POST'&&p==='/api/improve'){
   const b=await body(req);if(!validText(b.text))return send(res,400,{error:'Write at least five characters (maximum 12,000).'});return send(res,200,improve(b.text,b.language,b.focus));
 }
 if(m==='GET'&&p==='/api/drafts')return send(res,200,db.mine(sid));
 if(m==='POST'&&p==='/api/drafts'){
   const b=await body(req);if(!validText(b.text))return send(res,400,{error:'Please enter a draft of 5–12,000 characters.'});
   if(db.mine(sid).length>=50)return send(res,400,{error:'Your session has reached 50 drafts. Delete one to continue.'});
   return send(res,201,db.put(sid,b.text.trim(),String(b.title||'').slice(0,100)));
 }
 const draft=p.match(/^\/api\/drafts\/([0-9a-f-]{36})$/);
 if(draft&&m==='DELETE'){const deleted=db.remove(sid,draft[1]);return send(res,deleted?200:404,deleted?{ok:true}:{error:'Draft not found.'});}
 if(draft&&m==='PUT'){
   const b=await body(req);if(!validText(b.text))return send(res,400,{error:'Invalid draft text.'});const x=db.change(sid,draft[1],{text:b.text.trim(),title:String(b.title||'Untitled apology').slice(0,100),updatedAt:new Date().toISOString()});return x?send(res,200,x):send(res,404,{error:'Draft not found.'});
 }
 const remind=p.match(/^\/api\/drafts\/([0-9a-f-]{36})\/reminder$/);
 if(remind&&m==='POST'){
   const b=await body(req), date=b.remindAt;
   if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date)||Number.isNaN(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date)return send(res,400,{error:'Please choose a real calendar date.'});
   const x=db.change(sid,remind[1],{remindAt:date,remindNote:String(b.note||'Follow through thoughtfully.').slice(0,250)});return x?send(res,200,x):send(res,404,{error:'Draft not found.'});
 }
 if(remind&&m==='DELETE'){
   const x=db.change(sid,remind[1],{remindAt:null,remindNote:null});return x?send(res,200,x):send(res,404,{error:'Draft not found.'});
 }
 if(m==='GET'&&p==='/api/reminders/due')return send(res,200,db.due(sid));
 return send(res,404,{error:'Endpoint not found.'});
}
const MIME={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.svg':'image/svg+xml'};
function serve(res,p){const allowed=new Set(['/','/index.html','/app.js','/styles.css','/favicon.svg']);if(!allowed.has(p))return send(res,404,{error:'Page not found.'});const name=p==='/'?'index.html':p.slice(1);try{const buf=fs.readFileSync(path.join(FRONT,name));res.writeHead(200,{'Content-Type':MIME[path.extname(name)],'Content-Length':buf.length,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"});res.end(buf);}catch{send(res,404,{error:'File not found.'});}}
const app=http.createServer(async(req,res)=>{
  const sid=session(req,res);const url=new URL(req.url,'http://localhost');
  try{if(url.pathname.startsWith('/api/'))await api(req,res,url,sid);else if(req.method==='GET')serve(res,url.pathname);else send(res,405,{error:'Method not allowed.'});}
  catch(error){console.error('Request failed:',error.message);send(res,error.status||500,{error:error.status?error.message:'Unexpected server error.'});}
});
if(require.main===module){const port=Number(process.env.PORT)||3000;app.listen(port,'127.0.0.1',()=>console.log(`Apology Studio v2 ready: http://localhost:${port}`));}
module.exports={app};
