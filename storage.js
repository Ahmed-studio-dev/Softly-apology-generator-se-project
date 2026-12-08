'use strict';
const fs=require('node:fs');const path=require('node:path');const crypto=require('node:crypto');
const FILE=process.env.APOLOGY_DATA_FILE||path.join(__dirname,'..','data','drafts.json');
function read(){try{const v=JSON.parse(fs.readFileSync(FILE,'utf8'));return v&&typeof v==='object'&&!Array.isArray(v)?v:{};}catch(e){if(e.code==='ENOENT')return {};throw e;}}
function write(data){fs.mkdirSync(path.dirname(FILE),{recursive:true});const tmp=FILE+'.'+process.pid+'.'+crypto.randomBytes(4).toString('hex')+'.tmp';fs.writeFileSync(tmp,JSON.stringify(data,null,2),{mode:0o600});fs.renameSync(tmp,FILE);}
function mine(sid){return (read()[sid]||[]).map(x=>({...x}));}
function put(sid,text,title){const db=read();db[sid]||=[];const d={id:crypto.randomUUID(),text,title:title||'Untitled apology',createdAt:new Date().toISOString(),remindAt:null,remindNote:null};db[sid].unshift(d);write(db);return d;}
function change(sid,id,patch){const db=read();const d=(db[sid]||[]).find(x=>x.id===id);if(!d)return null;Object.assign(d,patch);write(db);return {...d};}
function remove(sid,id){const db=read();const before=(db[sid]||[]).length;if(!before)return false;db[sid]=db[sid].filter(x=>x.id!==id);if(db[sid].length===before)return false;write(db);return true;}
function due(sid){const today=new Date().toISOString().slice(0,10);return mine(sid).filter(d=>d.remindAt&&d.remindAt<=today);}
module.exports={mine,put,change,remove,due};
