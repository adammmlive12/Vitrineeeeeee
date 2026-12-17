const RESERVED=new Set('api login register edit discover stats app styles sample admin settings index assets media'.split(' '));
const TYPES=new Set('image/png image/jpeg image/webp image/gif image/svg+xml video/mp4 video/webm audio/mpeg audio/mp4 audio/webm'.split(' '));
const json=(d,status=200,h={})=>new Response(JSON.stringify(d),{status,headers:{'content-type':'application/json','cache-control':'no-store',...h}});
const fail=(status,error)=>json({error},status);
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const sha=async s=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));
async function hashPass(pass,salt){
  const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveBits']);
  return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode(salt),iterations:100000},k,256));
}
export async function handle(req,env){
  const url=new URL(req.url),path=url.pathname.replace(/^\/api\//,''),m=req.method,db=env.DB,now=Date.now();
  const q=(s,...a)=>db.prepare(s).bind(...a);
  if(m!=='GET'&&req.headers.get('origin')&&new URL(req.headers.get('origin')).host!==url.host)return fail(403,'Cross-site request blocked.');
  const token=/(?:^|; )sid=([a-f0-9]+)/.exec(req.headers.get('cookie')||'')?.[1];
  const me=token?await q('SELECT u.* FROM sessions s JOIN users u ON u.id=s.user WHERE s.token=? AND s.expires>?',await sha(token),now).first():null;
  const cookie=(v,age)=>({'set-cookie':`sid=${v}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${url.protocol==='https:'?'; Secure':''}`});
  const ip=req.headers.get('cf-connecting-ip')||'local';
  const views=async id=>(await q('SELECT COUNT(*) n FROM views WHERE user=?',id).first()).n;
  const pub=async r=>{const {themes,...p}=JSON.parse(r.profile);return {...p,id:r.id,handle:r.username,created:r.created,views:await views(r.id)}};

  if(m==='POST'&&(path==='register'||path==='login')){
    const b=await req.json().catch(()=>({})),name=String(b.username||'').toLowerCase().trim(),pass=String(b.password||'');
    const key=path+':'+ip;
    await q('DELETE FROM attempts WHERE at<?',now-900000).run();
    if((await q('SELECT COUNT(*) n FROM attempts WHERE key=?',key).first()).n>=20)return fail(429,'Too many attempts. Try again in 15 minutes.');
    await q('INSERT INTO attempts VALUES(?,?)',key,now).run();
    let user=await q('SELECT * FROM users WHERE username=?',name).first();
    if(path==='register'){
      if(!/^[a-z0-9-]{3,20}$/.test(name)||RESERVED.has(name))return fail(400,'Use 3–20 letters, numbers or hyphens. Some names are reserved.');
      if(pass.length<8||pass.length>128)return fail(400,'Use a password of 8–128 characters.');
      if(user)return fail(409,'That username is taken.');
      const salt=crypto.randomUUID();user={id:crypto.randomUUID(),username:name};
      try{await q('INSERT INTO users VALUES(?,?,?,?,NULL,?)',user.id,name,await hashPass(pass,salt),salt,now).run()}catch{return fail(409,'That username is taken.')}
    }else if(!user||await hashPass(pass,user.salt)!==user.pass)return fail(401,'Wrong username or password.');
    const t=hex(crypto.getRandomValues(new Uint8Array(32)));
    await q('INSERT INTO sessions VALUES(?,?,?)',await sha(t),user.id,now+2592e6).run();
    return json({id:user.id,username:user.username},200,cookie(t,2592000));
  }
  if(m==='POST'&&path==='logout'){if(token)await q('DELETE FROM sessions WHERE token=?',await sha(token)).run();return json({},200,cookie('',0))}
  if(m==='GET'&&path==='me')return json(me?{id:me.id,username:me.username,profile:me.profile?{...JSON.parse(me.profile),handle:me.username,id:me.id,views:await views(me.id)}:null}:null);
  if(m==='PUT'&&path==='me'){
    if(!me)return fail(401,'Log in first.');
    const text=await req.text();if(text.length>65536)return fail(413,'Profile is too large.');
    let p;try{p=JSON.parse(text)}catch{return fail(400,'Invalid data.')}
    const name=String(p?.handle||'').toLowerCase();
    if(!/^[a-z0-9-]{3,20}$/.test(name)||RESERVED.has(name))return fail(400,'That username isn’t allowed.');
    delete p.id;delete p.views;
    try{await q('UPDATE users SET username=?,profile=? WHERE id=?',name,JSON.stringify(p),me.id).run()}catch{return fail(409,'That username is taken.')}
    return json({ok:true});
  }
  if(m==='GET'&&path==='profiles'){
    const {results}=await q('SELECT * FROM users WHERE profile IS NOT NULL ORDER BY created DESC LIMIT 200').all();
    return json((await Promise.all(results.map(pub))).filter(p=>p.listed));
  }
  if(m==='GET'&&path.startsWith('profiles/')){
    const r=await q('SELECT * FROM users WHERE username=? AND profile IS NOT NULL',path.slice(9).toLowerCase()).first();
    return r?json(await pub(r)):fail(404,'Not found.');
  }
  if(m==='POST'&&path==='hit'){
    const b=await req.json().catch(()=>({})),id=String(b.id||''),link=b.link==null?null:String(b.link).slice(0,40);
    if(me?.id===id||!await q('SELECT 1 FROM users WHERE id=?',id).first())return json({});
    if(link===null)await q('INSERT OR IGNORE INTO views VALUES(?,?,?)',id,await sha(ip+req.headers.get('user-agent')),new Date().toISOString().slice(0,10)).run();
    else if(/^s-[a-z]+$/.test(link))await q('INSERT INTO clicks VALUES(?,?,1) ON CONFLICT(user,key) DO UPDATE SET n=n+1',id,link).run();
    return json({});
  }
  if(m==='GET'&&path==='stats'){
    if(!me)return fail(401,'Log in first.');
    const d=await q('SELECT day,COUNT(*) n FROM views WHERE user=? GROUP BY day',me.id).all(),c=await q('SELECT key,n FROM clicks WHERE user=?',me.id).all();
    return json({days:d.results,clicks:c.results,total:await views(me.id)});
  }
  if(m==='POST'&&path==='media'){
    if(!me)return fail(401,'Log in first.');
    const type=(req.headers.get('content-type')||'').split(';')[0];
    if(!TYPES.has(type))return fail(415,'That file type isn’t supported.');
    if(+req.headers.get('content-length')>20971520)return fail(413,'Keep files under 20 MB.');
    const body=await req.arrayBuffer();if(!body.byteLength||body.byteLength>20971520)return fail(413,'Keep files under 20 MB.');
    if((await q('SELECT COALESCE(SUM(size),0) n FROM media WHERE user=?',me.id).first()).n+body.byteLength>209715200)return fail(413,'Your 200 MB storage is full.');
    const id=crypto.randomUUID();
    await env.MEDIA.put(id,body,{httpMetadata:{contentType:type}});
    await q('INSERT INTO media VALUES(?,?,?)',id,me.id,body.byteLength).run();
    return json({url:'/api/media/'+id});
  }
  if(m==='GET'&&/^media\/[\w-]+$/.test(path)){
    const o=await env.MEDIA.get(path.slice(6));if(!o)return fail(404,'Not found.');
    let body=await o.arrayBuffer(),status=200;
    const h={'content-type':o.httpMetadata.contentType,'x-content-type-options':'nosniff','content-security-policy':"sandbox; default-src 'none'; style-src 'unsafe-inline'",'cache-control':'public,max-age=31536000,immutable','accept-ranges':'bytes'};
    const r=/^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range')||'');
    if(r&&(r[1]||r[2])){
      const size=body.byteLength,start=r[1]?+r[1]:Math.max(0,size-+r[2]),end=r[1]&&r[2]?Math.min(+r[2],size-1):size-1;
      if(start>end)return new Response(null,{status:416});
      body=body.slice(start,end+1);status=206;h['content-range']=`bytes ${start}-${end}/${size}`;
    }
    return new Response(body,{status,headers:h});
  }
  return fail(404,'Not found.');
}
