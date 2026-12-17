// Local server. Mimics the Cloudflare D1 and R2 bindings with SQLite and a folder.
import http from 'node:http';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {readFileSync,mkdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {handle} from './src/api.js';
const dir=process.env.DATA_DIR||'data',port=process.env.PORT||3000;
mkdirSync(dir+'/media',{recursive:true});
const sql=new DatabaseSync(dir+'/vitrine.db');sql.exec(readFileSync('schema.sql','utf8'));
const DB={prepare:s=>({bind:(...a)=>({first:async()=>sql.prepare(s).get(...a)??null,all:async()=>({results:sql.prepare(s).all(...a)}),run:async()=>sql.prepare(s).run(...a)})})};
const MEDIA={
  put:async(k,v,{httpMetadata})=>{await writeFile(`${dir}/media/${k}`,Buffer.from(v));await writeFile(`${dir}/media/${k}.json`,JSON.stringify(httpMetadata))},
  get:async k=>{try{const b=await readFile(`${dir}/media/${k}`);return {httpMetadata:JSON.parse(await readFile(`${dir}/media/${k}.json`)),arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}}catch{return null}}
};
const FILES={'/app.js':'text/javascript','/styles.css':'text/css'};
http.createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,'http://'+req.headers.host);
    if(!url.pathname.startsWith('/api/')){
      const f=FILES[url.pathname]?url.pathname:'/index.html';
      res.writeHead(200,{'content-type':(FILES[f]||'text/html')+'; charset=utf-8'});return res.end(await readFile('public'+f));
    }
    const chunks=[];let n=0;
    for await(const c of req){n+=c.length;if(n>21e6){res.writeHead(413,{'content-type':'application/json'});return res.end('{"error":"Keep files under 20 MB."}')}chunks.push(c)}
    const headers=new Headers(req.headers);headers.set('cf-connecting-ip',req.socket.remoteAddress);
    const r=await handle(new Request(url,{method:req.method,headers,body:['GET','HEAD'].includes(req.method)?undefined:Buffer.concat(chunks)}),{DB,MEDIA});
    res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()));
  }catch(e){console.error(e);res.writeHead(500);res.end('{"error":"Server error."}')}
}).listen(port,()=>console.log('Vitrine on http://localhost:'+port));
