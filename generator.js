'use strict';
/** Local-first, deterministic writing assistant. Does not claim to be a trained AI. */
const LANGUAGES=['en','rur','ur'];
const TONES=['sincere','warm','formal','calm'];
const LENGTHS=['short','medium','detailed'];
const FORMATS=['text','email','letter','spoken'];
const RELATIONSHIPS=['friend','family','teacher','colleague','customer','other'];
const OPT_NAMES=['Clear & accountable','Gentle & thoughtful','Repair & next steps'];
const clean=x=>String(x??'').replace(/[\u0000-\u001F\u007F]/g,' ').replace(/\s+/g,' ').trim();
const opt=(x,all,def)=>all.includes(x)?x:def;
function normalize(raw={}){
  return {incident:clean(raw.incident),impact:clean(raw.impact),recipientName:clean(raw.recipientName),nextStep:clean(raw.nextStep),relationship:opt(raw.relationship,RELATIONSHIPS,'other'),tone:opt(raw.tone,TONES,'sincere'),length:opt(raw.length,LENGTHS,'medium'),format:opt(raw.format,FORMATS,'text'),language:opt(raw.language,LANGUAGES,'en')};
}
function validateRequest(b){
  if(b.incident.length<8)return 'Please describe what happened in at least 8 characters.';
  if(b.incident.length>2000)return 'Keep the situation under 2,000 characters.';
  if(b.impact.length>700)return 'Keep the impact under 700 characters.';
  if(b.recipientName.length>80)return 'Keep the recipient name under 80 characters.';
  if(b.nextStep.length>400)return 'Keep the action plan under 400 characters.';
  return null;
}
function sentence(raw,lang='en'){
  let str=clean(raw).replace(/^[•*\-–\d.)\s]+/,'').trim();
  if(!str)return '';
  // Preserve user's exact facts; never prepend a second subject or invent an event.
  str=str.charAt(0).toUpperCase()+str.slice(1);
  return /[.!?۔؟]$/.test(str)?str:str+(lang==='ur'?'۔':'.');
}
function greeting(b){
  if(b.recipientName)return b.recipientName;
  const g={en:{friend:'Hey',family:'Hi',teacher:'Dear Teacher',colleague:'Hello',customer:'Hello',other:'Hello'},rur:{friend:'Suno',family:'Assalam-o-Alaikum',teacher:'Respected Teacher',colleague:'Assalam-o-Alaikum',customer:'Assalam-o-Alaikum',other:'Assalam-o-Alaikum'},ur:{friend:'سلام',family:'السلام علیکم',teacher:'محترم استاد',colleague:'السلام علیکم',customer:'السلام علیکم',other:'السلام علیکم'}};
  return g[b.language][b.relationship];
}
const EN={
  openings:["I want to give you an honest apology.","I've been thinking about what happened, and I don't want to brush it aside.","You deserve a straightforward apology from me."],
  own:["I should have handled this differently, and I take responsibility for it.","You deserved more care and consideration than I showed.","That was my responsibility, and I won't shift the blame."],
  reflect:["I understand that an apology doesn't instantly undo the impact.","I can see why you might feel disappointed, and your feelings matter.","I understand that trust is rebuilt through actions, not just words."],
  closer:["I know you may need time, and I respect that.","There is no pressure to reply before you're ready.","I'll respect your response and give you the space you need."],
  tone:{sincere:"I genuinely regret my part in this.",warm:"I care about how you feel and about the trust between us.",formal:"I sincerely apologize for the inconvenience and concern this has caused.",calm:"I want to address this clearly, without excuses or defensiveness."},
  repair:["I want to make this right through my actions, not just this message.","I'd like to listen to what would help, rather than assume I already know.","I want my next steps to reflect the apology I'm making."],
  change:"I'll take more care with my choices and communicate more clearly next time.",
};
const RUR={
  openings:["Mujhe aapse dil se maafi maangni hai.","Jo hua us ke baare mein main ne socha hai, aur use nazarandaz nahi karna chahta.","Aap ek seedhi aur sachchi maafi deserve karte hain."],
  own:["Yeh meri ghalti thi aur iski zimmedari meri hai.","Aap ke saath zyada ehtram aur tawajjoh se pesh aana chahiye tha.","Main apni ghalti ka ilzam kisi aur par nahi daalna chahta."],
  reflect:["Mujhe pata hai ke sirf maafi se har baat foran theek nahi hoti.","Aap ko jo mehsoos hua, uski mere liye ahmiyat hai.","Bharosa baaton se nahi, amal se dobara banta hai."],
  closer:["Aap ko waqt chahiye to main is baat ki izzat karta hoon.","Jawab dene ki koi jaldi nahi; aap apna waqt le sakte hain.","Aap ke faislay aur space ki main izzat karunga."],
  tone:{sincere:"Mujhe waqai dil se afsos hai.",warm:"Aap ke jazbaat aur hamara rishta mere liye aham hain.",formal:"Main poore ehtram ke saath maazrat karta hoon.",calm:"Main bina bahane banaye yeh baat wazeh karna chahta hoon."},
  repair:["Main chahta hoon ke behtari sirf alfaaz nahi, amal se nazar aaye.","Agar aap batana chahein to main sunna chahta hoon ke kya behtar ho sakta hai.","Mera irada hai ke is maafi ke baad bhi apna rawaiya behtar rakhoon."],
  change:"Aage se zyada khayal aur waqt par baat karne ki koshish rahegi."
};
const UR={
  openings:["مجھے آپ سے دل سے معافی مانگنی ہے۔","جو ہوا، میں نے اس پر غور کیا ہے اور اسے نظر انداز نہیں کرنا چاہتا۔","آپ میری طرف سے ایک صاف اور سچی معذرت کے حق دار ہیں۔"],
  own:["یہ میری غلطی تھی اور اس کی ذمہ داری میری ہے۔","مجھے زیادہ احترام اور توجہ کے ساتھ پیش آنا چاہیے تھا۔","میں اپنی غلطی کا الزام کسی اور پر نہیں ڈالنا چاہتا۔"],
  reflect:["مجھے معلوم ہے کہ صرف معذرت سے سب کچھ فوراً ٹھیک نہیں ہوتا۔","آپ کے احساسات میرے لیے اہم ہیں۔","اعتماد الفاظ سے نہیں، عمل سے دوبارہ قائم ہوتا ہے۔"],
  closer:["اگر آپ کو وقت چاہیے تو میں اس کا احترام کروں گا۔","جواب دینے کی کوئی جلدی نہیں، آپ اپنا وقت لے سکتے ہیں۔","میں آپ کے فیصلے اور ذاتی فاصلے کا احترام کروں گا۔"],
  tone:{sincere:"مجھے واقعی دل سے افسوس ہے۔",warm:"آپ کے احساسات اور ہمارا تعلق میرے لیے اہم ہیں۔",formal:"میں پورے احترام کے ساتھ معذرت کرتا ہوں۔",calm:"میں بغیر بہانے بنائے یہ بات واضح کرنا چاہتا ہوں۔"},
  repair:["میں چاہتا ہوں کہ بہتری صرف الفاظ میں نہیں بلکہ عمل میں نظر آئے۔","اگر آپ چاہیں تو میں سننا چاہتا ہوں کہ کیا بہتر ہو سکتا ہے۔","میرا ارادہ ہے کہ اس معذرت کے بعد بھی اپنے عمل کو بہتر رکھوں۔"],
  change:"آئندہ زیادہ خیال رکھنے اور وقت پر بات کرنے کی کوشش ہوگی۔"
};
const LEX={en:EN,rur:RUR,ur:UR};
const RELATION_CONTEXT={
 en:{friend:'Our friendship means a lot to me.',family:'Our family connection matters, and I want to treat it with care.',teacher:'I respect your time and the trust you have placed in me.',colleague:'I value our working relationship and mutual trust.',customer:'You deserved a more thoughtful experience.',other:'Your feelings and trust matter to me.'},
 rur:{friend:'Hamari dosti mere liye bohat aham hai.',family:'Hamara ghar ka rishta mere liye qeemti hai.',teacher:'Main aap ke waqt aur bharosay ki qadar karta hoon.',colleague:'Main hamare kaam ke rishtay ki qadar karta hoon.',customer:'Aap ko behtar rawaiya milna chahiye tha.',other:'Aap ke jazbaat aur bharosa mere liye aham hain.'},
 ur:{friend:'ہماری دوستی میرے لیے بہت اہم ہے۔',family:'ہمارا خاندانی رشتہ میرے لیے قیمتی ہے۔',teacher:'میں آپ کے وقت اور اعتماد کی قدر کرتا ہوں۔',colleague:'میں ہمارے پیشہ ورانہ تعلق کی قدر کرتا ہوں۔',customer:'آپ بہتر سلوک کے حق دار تھے۔',other:'آپ کے احساسات اور اعتماد میرے لیے اہم ہیں۔'}
};
function nextAction(b){
 if(b.nextStep)return sentence(b.nextStep,b.language);
 const val=b.incident.toLowerCase();
 if(b.language==='en'){
   if(/late|delay|miss|forgot|promise|wait|birthday|meeting|event/.test(val))return "Next time, I'll plan ahead and communicate sooner rather than leave you waiting.";
   if(/hurt|word|argument|rude|shout|said|tone/.test(val))return "I'll be more careful with my words and pause before reacting next time.";
   if(/work|team|project|deadline|email|task|error/.test(val))return "I'll check my work more carefully and flag issues early.";
   return EN.change;
 }
 return LEX[b.language].change;
}
function joinParagraph(parts){return parts.filter(Boolean).join(' ').replace(/\s+/g,' ').trim();}
function draft(raw,index=0){
 const b=normalize(raw); const i=((index%3)+3)%3, lex=LEX[b.language];
 const event=sentence(b.incident,b.language);
 const impact=b.impact?sentence(b.impact,b.language):'';
 const intro=joinParagraph([lex.openings[i],event,impact,lex.own[i]]);
 const toneLine=b.tone==='warm'?RELATION_CONTEXT[b.language][b.relationship]:lex.tone[b.tone];
 const empathy=joinParagraph([toneLine,lex.reflect[i]]);
 const action=joinParagraph([nextAction(b),lex.repair[i],lex.closer[i]]);
 let paragraphs;
 if(b.length==='short')paragraphs=[joinParagraph([lex.openings[i],event,lex.own[i],nextAction(b)])];
 else if(b.length==='detailed')paragraphs=[intro,empathy,action];
 else paragraphs=[intro,joinParagraph([toneLine,nextAction(b),lex.repair[i],lex.closer[i]])];
 const name=greeting(b);
 const subject=b.language==='en'?'A sincere apology':b.language==='rur'?'Dil se maafi':'دلی معذرت';
 const sign=b.language==='en'?'With respect':b.language==='rur'?'Ehtram ke saath':'احترام کے ساتھ';
 const dear=b.language==='ur'?`محترم ${name}،`:`${name},`;
 const content=paragraphs.join('\n\n');
 if(b.format==='email')return `${b.language==='en'?'Subject':b.language==='ur'?'موضوع':'Subject'}: ${subject}\n\n${dear}\n\n${content}\n\n${sign}`;
 if(b.format==='letter')return `${dear}\n\n${content}\n\n${sign}`;
 if(b.format==='spoken')return `${b.language==='en'?'Can we talk for a moment?':b.language==='rur'?'Kya hum ek minute baat kar sakte hain?':'کیا ہم ایک منٹ بات کر سکتے ہیں؟'}\n\n${content}`;
 return `${dear}\n\n${content}`;
}
const CHECKS={
 regret:/\b(sorry|apolog(?:y|ise|ize)|regret)\b|maafi|maaf|afsos|معذرت|معافی|افسوس/i,
 explanation:/\b(happened|missed|forgot|said|hurt|affected|impact|because|delay|mistake|occurred|promise)\b|hua|ghalti|baat|wajah|ہوا|غلطی|بات|اثر/i,
 responsibility:/\b(responsib\w*|my fault|my mistake|i should have|i was wrong|my part)\b|zimmedari meri|meri ghalti|ذمہ داری|میری غلطی/i,
 repentance:/\b(next time|i will|i'll|from now|going forward|do differently)\b|aage se|agli dafa|آئندہ|اگلی بار/i,
 repair:/\b(make this right|make amends|help|listen|repair|better|fix|next steps|actions)\b|behtari|talafi|sunna|بہتری|تلافی|عمل/i,
 forgiveness:/\b(time|space|pressure|forgiv|respect|ready|reply)\b|waqt|izzat|maaf|وقت|احترام|معاف/i,
};
const HINTS={regret:'Express regret in your own words.',explanation:'Explain the specific mistake without an excuse.',responsibility:'Take ownership rather than shift blame.',repentance:'Mention a realistic change you can make.',repair:'Offer to listen or make amends without promises you cannot keep.',forgiveness:"Ask gently or respect the other person's response without pressure."};
function checklist(value=''){
 const text=String(value);
 const items=Object.entries(CHECKS).map(([key,rx])=>({key,present:rx.test(text),tip:HINTS[key]}));
 return {items,score:items.filter(x=>x.present).length,total:6,notice:'This checks wording patterns only, not actual sincerity, intent, or forgiveness.'};
}
function splitSentences(text){
 return text.replace(/\r/g,'').split(/(?<=[.!?۔؟])\s+(?=[A-Z\u0600-\u06FF])/u).map(x=>x.trim()).filter(Boolean);
}
function removeRepetition(text){
 const xs=splitSentences(text);const seen=new Set(), kept=[];
 for(const x of xs){const key=x.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');if(key.length>=6&&seen.has(key))continue;seen.add(key);kept.push(x);}
 return kept.join(' ');
}
const ADDITIONS={
 en:{regret:'I am genuinely sorry.',explanation:'I want to acknowledge clearly what happened.',responsibility:'I take responsibility for my part in this.',repentance:"I'll be more thoughtful about how I handle this in the future.",repair:"If there's a practical way I can make amends, I'm willing to listen.",forgiveness:"I understand if you need some time, and there's no pressure to respond."},
 rur:{regret:'Mujhe waqai afsos hai.',explanation:'Jo hua, usay wazeh taur par tasleem karna zaroori hai.',responsibility:'Is baat ki zimmedari meri hai.',repentance:'Aage se apne rawaiye mein behtari ki koshish rahegi.',repair:'Agar talafi ka koi munasib tareeqa ho to main sunna chahta hoon.',forgiveness:'Aap ko waqt chahiye to main iski izzat karta hoon.'},
 ur:{regret:'مجھے واقعی افسوس ہے۔',explanation:'جو ہوا اسے واضح طور پر تسلیم کرنا ضروری ہے۔',responsibility:'اس بات کی ذمہ داری میری ہے۔',repentance:'آئندہ اپنے رویے کو بہتر بنانے کی کوشش ہوگی۔',repair:'اگر تلافی کا کوئی مناسب طریقہ ہو تو میں سننے کو تیار ہوں۔',forgiveness:'اگر آپ کو وقت چاہیے تو میں اس کا احترام کروں گا۔'}
};
function improve(value,language='en',focus='balanced'){
 const lang=opt(language,LANGUAGES,'en');const f=opt(focus,['balanced','warmer','concise','formal'],'balanced');
 const input=String(value).trim().replace(/\r/g,'');
 const check=checklist(input);const missing=check.items.filter(x=>!x.present).map(x=>x.key);
 let edited=input.replace(/[ \t]{2,}/g,' ').replace(/([.!?])\1{1,}/g,'$1').replace(/\n{3,}/g,'\n\n').replace(/I am sorry about (?=I |We )/gi,"I'm sorry. ").replace(/I want to sincerely apologize for (?=I |We )/gi,"I sincerely apologize. ").trim();
 const changes=[];
 if(edited!==input)changes.push('Removed extra spaces, repeated punctuation or empty lines.');
 const parts=edited.split(/\n\n+/).map(p=>p.trim()).filter(Boolean);
 const withoutRepeat=parts.map(removeRepetition).join('\n\n');
 if(withoutRepeat!==edited){changes.push('Removed repeated sentences.');edited=withoutRepeat;}
 if(f==='concise'){
   const sentences=splitSentences(edited);if(sentences.length>5){edited=sentences.slice(0,5).join(' ');changes.push('Reduced the draft to its five opening sentences; review before accepting.');}
 }
 if(f==='formal'){
   const next=edited.replace(/\bHey\b/g,'Hello').replace(/\bI'm sorry\b/gi,'I sincerely apologize').replace(/\bwanna\b/gi,'want to');
   if(next!==edited){edited=next;changes.push('Replaced selected casual phrases with professional wording.');}
 }
 if(f==='warmer'&&!/feelings|care about|matter to me|jazbaat|ahmiyat|احساسات/i.test(edited)){
   edited+='\n\n'+({en:'Your feelings matter, and I want to listen rather than assume what you need.',rur:'Aap ke jazbaat mere liye aham hain, aur main aap ki baat sunna chahta hoon.',ur:'آپ کے احساسات میرے لیے اہم ہیں، اور میں آپ کی بات سننا چاہتا ہوں۔'}[lang]);
   changes.push('Added a gentle acknowledgement of the other person’s feelings.');
 }
 // A focused paragraph of at most 2 helpful sentences, not a checklist-shaped dump.
 if(f==='balanced'&&missing.length){
   const priority=['responsibility','repentance','repair','forgiveness','regret','explanation'];
   const selected=priority.filter(k=>missing.includes(k)).slice(0,2);
   edited+='\n\n'+selected.map(k=>ADDITIONS[lang][k]).join(' ');
   changes.push('Suggested '+selected.map(k=>k==='forgiveness'?'respecting their response':k).join(' and ')+'.');
 }
 if(!changes.length)changes.push('The draft is already structured clearly; no forced rewrite was needed.');
 return {text:edited,original:input,changes,missing,scoreBefore:check.score,scoreAfter:checklist(edited).score,source:'transparent-offline-revision',notice:'Suggestions are editable; verify that every promise is truthful before sending.'};
}
module.exports={normalize,validateRequest,sentence,draft,checklist,improve,OPT_NAMES,LANGUAGES,TONES,LENGTHS,FORMATS,RELATIONSHIPS};
