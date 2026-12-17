const $=s=>document.querySelector(s),app=$('#app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const file=u=>/^\/api\/media\/[\w-]+$/.test(u||'')?u:'';
async function api(path,opt={}){const r=await fetch('/api/'+path,opt),d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||'Request failed.');return d}
const send=(path,method,body)=>api(path,{method,headers:{'content-type':'application/json'},body:JSON.stringify(body)});
const go=path=>{history.pushState(null,'',path);route()};
const FONTS=['Sora','Manrope','Bricolage Grotesque','Fraunces','Syne','Space Grotesk','Figtree'];
const blank=()=>({name:'',handle:'',bio:'',tags:'',badges:'',status:'none',links:[],listed:true,
avatar:'',banner:'',bg:'',music:'',cursorImg:'',track:'',artist:'',
minimal:false,socials:[],tracks:[],themes:[],bioPos:'top',showViews:true,clock:false,note:'',loader:'none',loadText:'',playerStyle:'bar',shoot:true,neb:true,icSize:24,icGap:12,icMode:'brand',icColor:'#ffffff',icAnim:'lift',icGlow:6,icLabel:false,icAlign:'center',icPos:'top',
color:'#dfe6f5',g1:'#14225a',g2:'#0b2d52',font:FONTS[0],size:1,gap:10,layout:'center',shape:'16',ar:36,ring:3,ag:0,avAnim:'none',nameAnim:'none',bioAnim:'none',icons:false,
bgGrad:false,speed:1,bgBlur:0,bgBright:100,bgCon:100,bgOp:1,ov:'#03050b',ovA:.45,
bannerGrad:true,bh:130,bb:0,bop:1,bp:50,par:false,
op:.07,blur:22,bo:.14,glow:0,sh:.3,gb:false,btn:16,nav:.07,
anim:'rise',fx:'stars',amount:90,power:1,react:false,light:false,cursor:true,auto:false,viz:true});
const KEEP='name handle bio tags badges status links listed created id avatar avatarType socials tracks themes note music track artist'.split(' ');
const look=d=>{const b=blank();return Object.fromEntries(Object.keys(b).filter(k=>!KEEP.includes(k)).map(k=>[k,d[k]]))};
const PRESETS={Void:{color:'#dfe6f5',layout:'center',font:'Sora',nameAnim:'none',fx:'stars',op:.05,ar:50},Nebula:{color:'#9db7ff',g1:'#24307a',layout:'left',font:'Manrope',nameAnim:'glow',op:.1,ar:30},Comet:{color:'#ffffff',layout:'compact',font:'Space Grotesk',nameAnim:'shimmer',shape:'4',op:.04,ar:18},Orbit:{color:'#bcd3ee',layout:'bare',font:'Fraunces',nameAnim:'track',avAnim:'orbit',ar:50}};
function migrate(p){
  const b=blank();for(const k in b)if(typeof p[k]!==typeof b[k]||Array.isArray(p[k])!==Array.isArray(b[k]))p[k]=b[k];
  for(const l of p.links||[]){const r=parse(l.url);if(r)p.socials.push({p:r.p,url:r.url,label:l.label,show:true})}
  p.links=[];
  if(p.music&&!p.tracks.length)p.tracks=[{url:p.music,title:p.track,artist:p.artist}];
  p.music='';return p;
}
let me,user,mine,profiles=[],draft,audio,timer;
const say=t=>{$('#msg').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('#msg').textContent='',4000)};
const day=n=>new Date(Date.now()-n*864e5).toISOString().slice(0,10);
const viewsOf=id=>profiles.find(p=>p.id===id)?.views||0;
const assets={upload:f=>api('media',{method:'POST',headers:{'content-type':f.type},body:f})};
const prep=p=>migrate({...blank(),...p});
async function load(){try{profiles=(await api('profiles')).map(prep)}catch(e){say(e.message)}}
async function session(){const u=await api('me').catch(()=>null);user=u;me=u?.id||null;mine=u?.profile?prep(u.profile):null}
const track=(id,link)=>fetch('/api/hit',{method:'POST',keepalive:true,headers:{'content-type':'application/json'},body:JSON.stringify({id,link})}).catch(()=>{});
const hex=(c,f='#dfe6f5')=>/^#[0-9a-f]{6}$/i.test(c)?c:f;
let calm=false;try{calm=localStorage.calm==='1'}catch(e){}
const still=()=>calm||matchMedia('(prefers-reduced-motion:reduce)').matches;
const media=(p,k)=>{const u=file(p[k]);return !u?'':p[k+'Type']==='v'?`<video src="${u}" ${still()?'':'autoplay'} muted loop playsinline preload="metadata"></video>`:`<img src="${u}" alt="">`};
const vars=p=>`--a:${hex(p.color)};--g1:${hex(p.g1)};--g2:${hex(p.g2)};--f:'${FONTS.includes(p.font)?p.font:FONTS[0]}';--r:${+p.shape}px;--size:${+p.size};--gap:${+p.gap}px;--ar:${+p.ar}%;--ring:${+p.ring}px;--ag:${+p.ag}px;--bh:${+p.bh}px;--bb:${+p.bb}px;--bo2:${+p.bop};--bp:${+p.bp}%;--op:${+p.op};--blur:${+p.blur}px;--bo:${+p.bo};--glow:${+p.glow}px;--sh:${+p.sh};--btn:${+p.btn}%;--sp:${+p.speed}`;
const STATUS={online:'#5ee6a0',away:'#ffd166',busy:'#ff6b8a'};
const list=t=>String(t).split(',').filter(x=>x.trim()).map(x=>`<span>${esc(x.trim())}</span>`).join('');
const PF={};('tiktok:TikTok:tiktok.com,discord:Discord:discord.gg discord.com,paypal:PayPal:paypal.me paypal.com,instagram:Instagram:instagram.com,snapchat:Snapchat:snapchat.com,youtube:YouTube:youtube.com youtu.be,spotify:Spotify:spotify.com,twitch:Twitch:twitch.tv,x:X:x.com twitter.com,telegram:Telegram:t.me telegram.me,reddit:Reddit:reddit.com,github:GitHub:github.com,steam:Steam:steamcommunity.com steampowered.com,roblox:Roblox:roblox.com,pinterest:Pinterest:pinterest.com pin.it,facebook:Facebook:facebook.com fb.com,threads:Threads:threads.net threads.com,soundcloud:SoundCloud:soundcloud.com,applemusic:Apple Music:music.apple.com,cashapp:Cash App:cash.app,venmo:Venmo:venmo.com,patreon:Patreon:patreon.com,kick:Kick:kick.com,linkedin:LinkedIn:linkedin.com,whatsapp:WhatsApp:wa.me whatsapp.com,'+
'bluesky:Bluesky:bsky.app,mastodon:Mastodon:mastodon.social,gitlab:GitLab:gitlab.com,behance:Behance:behance.net,dribbble:Dribbble:dribbble.com,bandcamp:Bandcamp:bandcamp.com,kofi:Ko-fi:ko-fi.com,buymeacoffee:Buy Me a Coffee:buymeacoffee.com,onlyfans:OnlyFans:onlyfans.com,vimeo:Vimeo:vimeo.com,tumblr:Tumblr:tumblr.com,signal:Signal:signal.me,medium:Medium:medium.com,substack:Substack:substack.com,etsy:Etsy:etsy.com,linktree:Linktree:linktr.ee,letterboxd:Letterboxd:letterboxd.com,goodreads:Goodreads:goodreads.com,deviantart:DeviantArt:deviantart.com,artstation:ArtStation:artstation.com,itchdotio:itch.io:itch.io,tidal:Tidal:tidal.com,deezer:Deezer:deezer.com,mixcloud:Mixcloud:mixcloud.com,codepen:CodePen:codepen.io,strava:Strava:strava.com,vk:VK:vk.com,email:Email:,website:Website / Custom:').split(',').forEach(r=>{const [k,n,h]=r.split(':');PF[k]={n,h:h?h.split(' '):[]}});
const OWN={website:'M12 2a10 10 0 100 20 10 10 0 000-20zm7 6h-3a15 15 0 00-1.3-3.4A8 8 0 0119 8zM12 4c.8 1.1 1.5 2.5 1.9 4h-3.8c.4-1.5 1.1-2.9 1.9-4zM4.3 14a8 8 0 010-4h3.4a17 17 0 000 4zm.7 2h3c.3 1.2.7 2.4 1.3 3.4A8 8 0 015 16zm3-8H5a8 8 0 014.3-3.4C8.700 5.600 8.300 6.800 8 8zm4 12c-.8-1.100-1.500-2.500-1.900-4h3.8c-.4 1.500-1.100 2.900-1.900 4zm2.3-6H9.700a15 15 0 010-4h4.6a15 15 0 010 4zm.4 5.400c.6-1 1-2.200 1.300-3.400h3a8 8 0 01-4.3 3.400zM16.300 14a17 17 0 000-4h3.400a8 8 0 010 4z',email:'M2 5h20v14H2zm2 3v9h16V8l-8 6zm1.500-1L12 11.800 18.500 7z'};
let SI=null,siLoad;
function icons(){return siLoad??=import('https://cdn.jsdelivr.net/npm/simple-icons@13.21.0/+esm').then(m=>{SI=m;document.querySelectorAll('[data-ico]').forEach(e=>e.innerHTML=glyph(e.dataset.ico))}).catch(()=>{siLoad=null})}
const brand=k=>SI?.['si'+k[0].toUpperCase()+k.slice(1)];
function glyph(k){const d=OWN[k]||brand(k)?.path;return d?`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="${d}"/></svg>`:`<b>${esc(PF[k]?.n[0]||'?')}</b>`}
function parse(raw){
  let t=String(raw).trim();if(!t||/\s/.test(t))return null;
  if(/^[^/:@]+@[^/]+\.\w+$/.test(t))t='mailto:'+t;else if(!/^[a-z][\w+.-]*:/i.test(t))t='https://'+t;
  try{const u=new URL(t);
    if(u.protocol==='mailto:')return {url:t,p:'email'};
    if(u.protocol!=='https:'||!u.hostname.includes('.')||u.username)return null;
    const h=u.hostname.replace(/^www\./,'');
    const found=Object.keys(PF).filter(k=>PF[k].h.some(x=>h===x||h.endsWith('.'+x))).sort((a,b)=>(PF[b].h.includes(h)?1:0)-(PF[a].h.includes(h)?1:0))[0];
    return {url:t,p:found||'website'};
  }catch(e){return null}
}
const okSocial=s=>{const r=PF[s.p]&&parse(s.url);return r&&(s.p==='website'?r.p!=='email':r.p===s.p)};
function socials(p){
  const l=p.socials.filter(s=>s.show&&okSocial(s));if(!l.length)return '';icons();
  return `<div class="soc ${p.icLabel?'lab':''} ${esc(p.icAnim)}" style="--is:${+p.icSize}px;--ig:${+p.icGap}px;--igl:${+p.icGlow}px;justify-content:${['flex-start','center','flex-end','space-evenly'].includes(p.icAlign)?p.icAlign:'center'}">${l.map(s=>{
    let c=p.icMode==='each'?hex(s.color,'#ffffff'):p.icMode==='custom'?hex(p.icColor):'#'+(brand(s.p)?.hex||'b9a2ff');
    const n=parseInt(c.slice(1),16);if(p.icMode==='brand'&&(n>>16)*.3+(n>>8&255)*.6+(n&255)*.1<70)c='#ffffff';
    return `<a href="${esc(parse(s.url).url)}" target="_blank" rel="noopener noreferrer" data-i="s-${s.p}" title="${PF[s.p].n}" aria-label="${PF[s.p].n}" style="color:${c}">${file(s.icon)?`<img src="${file(s.icon)}" alt="">`:`<span data-ico="${s.p}">${glyph(s.p)}</span>`}${p.icLabel||s.label?`<em>${esc(s.label||PF[s.p].n)}</em>`:''}</a>`}).join('')}</div>`;
}
function picker(d){
  return `<button data-pick="1" class="main">Add social</button><div id="lib" hidden><input id="find" placeholder="Search platforms" aria-label="Search platforms"><div class="lib">${Object.keys(PF).map(k=>`<button data-new="${k}"><span data-ico="${k}">${glyph(k)}</span>${PF[k].n}</button>`).join('')}</div></div>
  <div id="rows">${d.socials.map((s,i)=>`<div class="drop srow" data-row="${i}"><div class="row"><button class="grip" data-grip="${i}" aria-label="Drag to reorder, or use arrow keys">⠿</button><span class="ico" data-ico="${s.p}">${glyph(s.p)}</span><b style="margin-right:auto">${PF[s.p]?.n}</b><input type="checkbox" data-show="${i}" aria-label="Visible" ${s.show?'checked':''}></div><input data-s="${i}" value="${esc(s.url)}" placeholder="${PF[s.p]?.h[0]?'https://'+PF[s.p].h[0]+'/you':s.p==='email'?'you@example.com':'https://'}" aria-label="Link"><input data-lab="${i}" value="${esc(s.label||'')}" placeholder="Label (optional)" aria-label="Label" maxlength="30"><div class="row"><input type="color" data-col="${i}" value="${hex(s.color,'#ffffff')}" aria-label="Icon color (with Colors: each)" style="width:52px"><input type="file" data-up="icon-${i}" accept="image/svg+xml,image/png,image/webp" aria-label="Custom icon (SVG or PNG)"></div><div class="row"><small style="margin-right:auto">${s.url&&!okSocial(s)?'This isn’t a valid link for this platform.':''}</small><button data-rm="${i}">Remove</button></div></div>`).join('')}</div>
  <h3 style="margin-top:20px">Icon style</h3>${[R('icSize','Size',16,48),R('icGap','Spacing',4,32),S('icMode','Colors','brand,custom,each'),C('icColor','Custom color'),S('icAnim','Hover animation','lift,pop,wiggle,none'),R('icGlow','Glow',0,24),T('icLabel','Show labels'),S('icAlign','Alignment','center,flex-start,flex-end,space-evenly'),S('icPos','Position','top,bottom')].map(c=>control(c,d)).join('')}`;
}
function card(p,cls=''){
  if(p.minimal)p={...p,layout:'bare',banner:'',bannerGrad:false,badges:'',tags:'',note:'',clock:false};
  return `<article class="card ${cls} ${esc(p.layout)} ${p.gb?'gb':''} ${p.icons?'icons':''}" style="${vars(p)}">
  ${p.minimal?'<div style="height:70px"></div>':''}<div ${p.minimal?'hidden':''} class="ban ${p.par?'par':''}">${media(p,'banner')||(p.bannerGrad?'<div class="flow"></div>':'')}</div>
  <div class="av ${esc(p.avAnim)}">${media(p,'avatar')||esc((p.name||'?')[0])}</div>
  <h2 class="${esc(p.nameAnim)}">${esc(p.name||'Your name')}</h2>
  <div class="sub" style="color:var(--dim)">${STATUS[p.status]?`<i class="dot" style="background:${STATUS[p.status]}" title="${esc(p.status)}"></i>`:''}@${esc(p.handle||'username')}</div>
  <div class="tags">${list(p.badges)}</div>${p.bioPos==='top'?bio(p):''}
  <div class="tags">${list(p.tags)}</div>${p.icPos==='top'?socials(p):''}
  ${p.note?`<p class="g" style="margin:14px 20px 0;padding:10px">${esc(p.note)}</p>`:''}${p.clock?`<p style="padding-top:10px;color:var(--dim)">Visitor’s local time ${new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</p>`:''}
  ${p.bioPos==='bottom'?bio(p):''}${p.icPos==='bottom'?socials(p):''}</article>`;
}
const bio=p=>`<p class="${esc(p.bioAnim)}" style="padding:10px 20px 0;white-space:pre-line">${esc(p.bio)}</p>`;
let cfg=blank(),dots=[],bgKey='',mx=-999,my=-999;
function theme(p){
  cfg=p||{...blank(),g1:'#14225a',amount:110,power:.6,cursor:false,ovA:0};
  const root=document.documentElement.style,bg=$('#bg');
  $('#neb').style.display=cfg.neb?'block':'none';root.setProperty('--n1',hex(cfg.g1));root.setProperty('--n2',hex(cfg.g2));
  root.setProperty('--a',hex(cfg.color));root.setProperty('--nav',+cfg.nav);
  const key=[cfg.bg,cfg.bgGrad,still()].join();
  if(key!==bgKey){bgKey=key;bg.innerHTML=(media(cfg,'bg')||(cfg.bgGrad?'<div class="flow"></div>':''))+'<i></i>'}
  const m=bg.firstElementChild,o=bg.lastElementChild;
  if(m.tagName!=='I'){
    m.style.filter=`blur(${+cfg.bgBlur}px) brightness(${+cfg.bgBright}%) contrast(${+cfg.bgCon}%)`;m.style.opacity=cfg.bgOp;m.style.setProperty('--sp',cfg.speed);
    if(m.className==='flow')m.style.background=`linear-gradient(135deg,${hex(cfg.g1)},#03050b,${hex(cfg.g2)})`;
    if(m.tagName==='VIDEO')m.playbackRate=+cfg.speed;
  }
  o.style.background=p?hex(cfg.ov):'none';o.style.opacity=cfg.ovA;
  const n=cfg.fx==='none'||still()?0:+cfg.amount;
  while(dots.length<n)dots.push({x:Math.random(),y:Math.random(),s:Math.random()+.4});dots.length=n;
  $('#light').style.display=cfg.light&&!still()?'block':'none';
  const fine=matchMedia('(pointer:fine)').matches,img=file(cfg.cursorImg),c=$('#cur');
  c.style.display=cfg.cursor&&fine?'block':'none';c.style.backgroundImage=img?`url('${img}')`:'';c.style.borderColor=img?'transparent':'';
}
const cv=$('#fx'),cx=cv.getContext('2d');let meteor=null;
(function draw(t){
  if(cv.width!==innerWidth||cv.height!==innerHeight){cv.width=innerWidth;cv.height=innerHeight}
  cx.clearRect(0,0,cv.width,cv.height);cx.fillStyle=cx.strokeStyle=hex(cfg.color);
  const f=cfg.fx,sp=+cfg.power;
  for(const d of dots){
    if(f==='fireflies'){d.y-=.0004*d.s*sp;d.x+=Math.sin(t/900+d.s*9)*.0004*sp}else if(f==='stars')d.y+=.00003*d.s*sp;else d.y+=(f==='rain'?.012:.0014)*d.s*sp;
    d.y=(d.y+1)%1;let x=d.x*cv.width,y=d.y*cv.height;
    if(cfg.react){const dx=x-mx,dy=y-my,l=Math.hypot(dx,dy);if(l<110&&l){x+=dx/l*(110-l)*.5;y+=dy/l*(110-l)*.5}}
    if(f==='stars')cx.fillStyle='#fff';cx.globalAlpha=f==='stars'?.25+.6*Math.abs(Math.sin(t/900*sp+d.s*20)):.55;cx.beginPath();
    if(f==='rain'){cx.moveTo(x,y);cx.lineTo(x,y+14);cx.stroke()}else{cx.arc(x,y,d.s*(f==='stars'?.9:2),0,7);cx.fill()}
  }
  if(cfg.shoot&&!still()){
    if(!meteor&&Math.random()<.003)meteor={x:Math.random()*cv.width,y:Math.random()*cv.height*.4,a:1};
    if(meteor){const m=meteor,g=cx.createLinearGradient(m.x,m.y,m.x-110,m.y-50);g.addColorStop(0,'#fff');g.addColorStop(1,'transparent');cx.globalAlpha=m.a;cx.strokeStyle=g;cx.beginPath();cx.moveTo(m.x,m.y);cx.lineTo(m.x-110,m.y-50);cx.stroke();m.x+=9;m.y+=4;m.a-=.018;if(m.a<=0)meteor=null}
  }
  requestAnimationFrame(draw);
})(0);
addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;$('#cur').style.transform=`translate(${mx}px,${my}px)`;$('#light').style.cssText+=`;--x:${mx}px;--y:${my}px`});
addEventListener('scroll',()=>{if(!still())document.querySelectorAll('.par>*').forEach(e=>e.style.transform=`translateY(${Math.min(scrollY*.25,40)}px) scale(1.2)`)},{passive:true});
let ac;
function player(p){
  const l=p.tracks.filter(t=>file(t.url));if(!l.length)return;
  let i=0,an;const a=audio=new Audio(file(l[0].url));a.volume=.8;
  app.insertAdjacentHTML('beforeend',`<div class="g pad" id="pl" style="max-width:420px;margin:14px auto">${p.playerStyle==='vinyl'?'<div class="disc"></div>':''}<b id="tt"></b><div id="ar" style="color:var(--dim)"></div>${p.viz?'<canvas class="wave" width="360" height="46"></canvas>':''}<div class="row"><button id="back" aria-label="Previous">‹‹</button><button id="pp">Play</button><button id="fwd" aria-label="Next">››</button><button id="mute">Mute</button><span id="time">0:00</span></div><label>Position<input type="range" id="seek" value="0"></label><label>Volume<input type="range" id="vol" value="80"></label>${l.length>1?l.map((t,n)=>`<button data-t="${n}" style="display:block;width:100%;margin-top:4px;text-align:left">${esc(t.title||'Track '+(n+1))}</button>`).join(''):''}</div>`);
  const w=app.querySelector('.wave'),box=$('#pl');
  const info=()=>{$('#tt').textContent=l[i].title||'Soundtrack';$('#ar').textContent=l[i].artist||''};info();
  const viz=()=>{if(audio!==a||a.paused||!w)return;const d=new Uint8Array(32),g=w.getContext('2d');an.getByteFrequencyData(d);g.clearRect(0,0,360,46);g.fillStyle=hex(p.color);d.forEach((v,n)=>g.fillRect(n*11.3,44-v/6,6,v/6+2));requestAnimationFrame(viz)};
  const play=()=>a.play().catch(()=>say('Tap Play to start the music.'));
  const go=n=>{i=(n+l.length)%l.length;a.src=file(l[i].url);info();play()};
  $('#pp').onclick=()=>{if(!a.paused)return a.pause();if(w&&!an){ac??=new AudioContext();an=ac.createAnalyser();an.fftSize=64;ac.createMediaElementSource(a).connect(an);an.connect(ac.destination)}ac?.resume();play()};
  $('#back').onclick=()=>go(i-1);$('#fwd').onclick=()=>go(i+1);a.onended=()=>go(i+1);
  box.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>go(+b.dataset.t));
  a.onplay=()=>{$('#pp').textContent='Pause';box.classList.add('playing');if(an)viz()};a.onpause=()=>{box.classList.remove('playing');if(box.isConnected)$('#pp').textContent='Play'};
  a.ontimeupdate=()=>{if(audio!==a||!box.isConnected)return;$('#seek').value=a.currentTime/a.duration*100||0;$('#time').textContent=Math.floor(a.currentTime/60)+':'+String(Math.floor(a.currentTime%60)).padStart(2,'0')};
  $('#seek').oninput=e=>{if(a.duration)a.currentTime=a.duration*e.target.value/100};
  $('#vol').oninput=e=>a.volume=e.target.value/100;
  $('#mute').onclick=e=>{a.muted=!a.muted;e.target.textContent=a.muted?'Unmute':'Mute'};
  if(p.auto)play();
}
const sample=()=>({...blank(),name:'Mara Quill',handle:'sample',status:'online',bio:'Night photographer. Slow synths and long exposures.',badges:'Early member',socials:['instagram','spotify','youtube','github'].map(p=>({p,url:'https://'+PF[p].h[0],show:true}))});
function home(){
  app.innerHTML=`<section class="lead"><h1>A universe<br>with your name<br>on it.</h1><p>Vitrine is one page for everything you are: your links, your music, your sky.</p><div><a class="btn main" href="/edit">Claim your page</a> <a class="btn" href="/discover" style="margin-left:12px;text-decoration:underline">Explore pages</a></div></section>
  <section class="stage see"><div><h2>Same person,<br>another sky.</h2><p style="color:var(--dim);margin-top:12px">Try a look. This sample preview is the real profile renderer.</p><div class="picks">${Object.keys(PRESETS).map(k=>`<button data-pre="${k}">${k}</button>`).join('')}</div></div><div id="demo"></div></section>
  <section class="stage see"><h2>Change<br>almost anything.</h2><div class="spec">${[['Sky','Stars, meteors, nebulae, video'],['Sound','Playlists and a visualizer'],['Identity','Layouts, fonts, name effects'],['Socials','Brand or custom icons, any order'],['Sharing','QR code and profile link']].map(([a,b])=>`<div><b>${a}</b><span>${b}</span></div>`).join('')}</div></section>
  <section class="stage see"><h2>Your page is waiting.</h2><div><a class="btn main" href="/edit">Open the studio</a></div></section>`;
  const show=k=>{$('#demo').innerHTML=card({...sample(),...PRESETS[k]},'rise');app.querySelectorAll('[data-pre]').forEach(b=>b.className=b.dataset.pre===k?'on':'')};
  app.querySelectorAll('[data-pre]').forEach(b=>b.onclick=()=>show(b.dataset.pre));$('#demo').onclick=e=>e.preventDefault();show('Void');
  const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&e.target.classList.add('in')));app.querySelectorAll('.see').forEach(e=>io.observe(e));
}
function share(h,box){
  const url=location.origin+'/'+h;
  box.innerHTML=`<input readonly aria-label="Profile link" value="${esc(url)}"><button>Copy link</button><div class="qr"></div>`;
  box.querySelector('button').onclick=()=>navigator.clipboard.writeText(url).then(()=>say('Link copied'),()=>{box.querySelector('input').select();say('Select and copy the link.')});
  const draw=()=>{const q=qrcode(0,'M');q.addData(url);q.make();box.querySelector('.qr').innerHTML=q.createSvgTag({cellSize:4,margin:0,scalable:true})};
  if(window.qrcode)return draw();
  const sc=Object.assign(document.createElement('script'),{src:'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js',onload:draw,onerror:()=>say('QR code couldn’t load.')});document.head.append(sc);
}
function discover(){
  app.innerHTML=`<h1>Discover</h1><label>Search by name, username or interest<input id="q"></label><label>Sort<select id="sort"><option value="v">Most viewed</option><option value="n">Newest</option></select></label><div class="grid" id="list"></div>`;
  const show=()=>{
    const q=$('#q').value.toLowerCase(),n=$('#sort').value==='n';
    const l=profiles.filter(p=>p.listed&&(p.name+p.handle+p.tags).toLowerCase().includes(q)).sort((a,b)=>n?b.created-a.created:viewsOf(b.id)-viewsOf(a.id));
    $('#list').innerHTML=l.map(p=>`<a class="g tile" href="/${esc(p.handle)}"><h3>${esc(p.name)}</h3><div>@${esc(p.handle)}</div><small>${viewsOf(p.id)} views</small></a>`).join('')||'<p>No profiles found. <a href="/edit"><u>Create your page</u></a>.</p>';
  };
  $('#q').oninput=$('#sort').onchange=show;show();
}
async function profile(h){
  const n=turn,raw=await api('profiles/'+encodeURIComponent(h)).catch(()=>null);
  if(n!==turn)return;
  if(!raw){app.innerHTML='<h2>No page at this username.</h2><p><a href="/discover"><u>Browse profiles</u></a></p>';return}
  const p=prep(raw);profiles=[p];
  theme(p);app.innerHTML=card(p,p.anim)+`${p.showViews?`<p style="text-align:center;margin-top:10px">${viewsOf(p.id)} views</p>`:''}<p style="text-align:center;margin-top:8px"><button id="sh">Share</button> <a href="/"><u>Vitrine</u></a></p><div id="shbox" style="max-width:420px;margin:auto"></div>`;
  $('#sh').onclick=()=>share(p.handle,$('#shbox'));
  app.querySelectorAll('[data-i]').forEach(a=>a.onclick=()=>track(p.id,a.dataset.i));
  player(p);track(p.id);
  if(p.loader!=='none'&&!still()){const o=document.createElement('div');o.id='load';o.innerHTML=(p.loader==='orbit'?'<i></i>':'')+`<span>${esc(p.loadText||p.name)}</span>`;document.body.append(o);setTimeout(()=>o.style.opacity=0,900);setTimeout(()=>o.remove(),1400)}
}
async function stats(){
  if(!user)return go('/login');
  const r=await api('stats').catch(e=>(say(e.message),null));if(!r||location.pathname!=='/stats')return;
  const d=[6,5,4,3,2,1,0].map(day),n=d.map(x=>r.days.find(v=>v.day===x)?.n||0),max=Math.max(1,...n);
  app.innerHTML=`<h1>${r.total} views</h1><p>One per visitor per day. Your own visits don’t count.</p><div class="g pad" style="margin-top:16px"><h3>Last 7 days</h3><div class="bars">${n.map((v,i)=>`<div>${v}<i style="height:${v/max*100}px"></i>${d[i].slice(5)}</div>`).join('')}</div></div><div class="g pad" style="margin-top:16px"><h3>Social clicks</h3>${r.clicks.map(c=>`<div class="row"><span style="margin-right:auto">${esc(PF[c.key.slice(2)]?.n||c.key)}</span><b>${+c.n}</b></div>`).join('')||'<p>No clicks yet.</p>'}</div>`;
}
function auth(mode){
  const reg=mode==='register';
  app.innerHTML=`<form class="g pad" style="max-width:380px;margin:6vh auto"><h2>${reg?'Create your account':'Welcome back'}</h2><label>Username<input name="username" autocomplete="username" required autocapitalize="none" maxlength="20"></label><label>Password<input name="password" type="password" autocomplete="${reg?'new-password':'current-password'}" required minlength="8"></label><div class="row"><button class="main">${reg?'Register':'Log in'}</button><a href="/${reg?'login':'register'}"><u>${reg?'I have an account':'Create an account'}</u></a></div></form>`;
  app.querySelector('form').onsubmit=async e=>{e.preventDefault();try{await send(mode,'POST',Object.fromEntries(new FormData(e.target)));draft=null;await session();go('/edit')}catch(err){say(err.message)}};
}
const R=(k,t,min,max,step=1)=>({k,t,type:'range',x:`min="${min}" max="${max}" step="${step}"`});
const C=(k,t)=>({k,t,type:'color'}),T=(k,t)=>({k,t,type:'checkbox'}),X=(k,t,n=60)=>({k,t,type:'text',x:`maxlength="${n}"`});
const S=(k,t,o)=>({k,t,o:o.split(',')}),F=(k,t,accept)=>({k,t,accept});
const IMG='image/png,image/jpeg,image/webp,image/gif',ANY=IMG+',video/mp4,video/webm';
const TABS={
Profile:[F('avatar','Picture or GIF',IMG),X('name','Display name',40),X('handle','Username (a–z, 0–9, hyphens)',20),X('bio','Bio',240),S('bioPos','Bio position','top,bottom'),X('tags','Interests, comma separated',200),X('badges','Badges, comma separated',100),S('status','Status','none,online,away,busy'),X('note','Note widget',160),T('clock','Visitor clock widget'),T('showViews','Show view counter'),T('minimal','Minimal profile mode')],
Socials:[],
Appearance:[S('layout','Layout','center,left,compact,bare'),S('font','Font',FONTS.join()),R('size','Text size',.85,1.25,.05),C('color','Accent'),S('nameAnim','Name effect','none,shimmer,glow,reveal,track,neon'),S('bioAnim','Bio effect','none,glow,reveal'),R('ar','Picture roundness',0,50),R('ring','Picture border',0,8),R('ag','Picture glow',0,40),S('avAnim','Picture border motion','none,orbit,pulse,bob,spin'),S('shape','Widget corners','16,99,4'),R('gap','Spacing',4,28),R('op','Card fill',0,.6,.01),R('blur','Card blur',0,50),R('bo','Border opacity',0,1,.05),R('glow','Card glow',0,60),R('sh','Shadow',0,.8,.05),T('gb','Gradient border')],
Background:[T('neb','Nebulae and galaxy'),C('g1','Space tone one'),C('g2','Space tone two'),F('bg','Video, GIF or image',ANY),T('bgGrad','Animated space gradient (when no file)'),R('speed','Video and gradient speed',.25,2,.25),R('bgBlur','Blur',0,30),R('bgBright','Brightness',30,150),R('bgCon','Contrast',50,150),R('bgOp','Opacity',0,1,.05),C('ov','Overlay color'),R('ovA','Overlay strength',0,.9,.05)],
Banner:[F('banner','Video, GIF or image',ANY),T('bannerGrad','Animated gradient (when no file)'),R('bh','Height',70,260),R('bp','Vertical position',0,100),R('bb','Blur',0,20),R('bop','Opacity',0,1,.05),T('par','Parallax on scroll')],
Effects:[S('fx','Particles','stars,none,fireflies,snow,rain'),R('amount','Density',10,180,5),R('power','Speed',.25,3,.25),T('shoot','Shooting stars'),T('react','Particles avoid pointer'),T('light','Light follows pointer'),T('cursor','Custom cursor (mouse only)'),F('cursorImg','Cursor image',IMG),S('anim','Page entrance','rise,zoom,float,none'),S('loader','Loading screen','none,orbit,text'),X('loadText','Loading text',40)],
Music:[F('music','Add a track (MP3, MP4 or WebM)','audio/mpeg,audio/mp4,video/mp4,video/webm'),S('playerStyle','Player design','bar,vinyl'),T('viz','Visualizer'),T('auto','Try to autoplay')],
Account:[T('listed','Show in Discover')]};
const IC={Profile:'M12 12a4 4 0 100-8 4 4 0 000 8zm-8 9c1-9 15-9 16 0z',Socials:'M7 14a3 3 0 110-4l8-5a3 3 0 111 2l-8 4v2l8 4a3 3 0 11-1 2z',Appearance:'M12 2a10 10 0 100 20V2z',Background:'M12 2l2 8 8 2-8 2-2 8-2-8-8-2 8-2z',Banner:'M3 5h18v7H3zm0 10h18v2H3z',Effects:'M6 3l2 5 5 2-5 2-2 5-2-5-4-2 4-2zm12 9l1 3 3 1-3 1-1 3-1-3-3-1 3-1z',Music:'M9 3l11-1v14a3 3 0 11-2-3V6l-7 1v12a3 3 0 11-2-3z',Account:'M12 2l8 4v6c0 5-4 9-8 10-4-1-8-5-8-10V6z'};
let tab='Profile',hist=[],redo=[],last;
async function prepare(f,k){
  const video=f.type.startsWith('video')||f.type.startsWith('audio'),max=video?20:10;
  if(f.size>max*1048576)throw Error(`keep it under ${max} MB.`);
  if(video||f.type==='image/gif')return f;
  const img=await createImageBitmap(f),lim=k==='cursorImg'?32:k==='avatar'?512:1600,r=Math.min(1,lim/Math.max(img.width,img.height));
  const c=Object.assign(document.createElement('canvas'),{width:Math.round(img.width*r),height:Math.round(img.height*r)});c.getContext('2d').drawImage(img,0,0,c.width,c.height);
  return new Promise(ok=>c.toBlob(ok,'image/webp',.85));
}
function control(c,d){
  const v=d[c.k];
  if(c.accept)return `<div class="drop">${c.t}${file(v)?(c.k==='music'?`<audio controls src="${file(v)}" style="width:100%"></audio>`:media(d,c.k)):''}<input type="file" data-up="${c.k}" accept="${c.accept}" aria-label="${c.t}" ${assets?'':'disabled'}>${v?`<button data-clear="${c.k}">Remove</button>`:''}</div>`;
  if(c.o)return `<label>${c.t}<select data-k="${c.k}">${c.o.map(o=>`<option ${String(v)===o?'selected':''}>${o}</option>`).join('')}</select></label>`;
  return `<label>${c.t}<input data-k="${c.k}" type="${c.type}" ${c.x||''} ${c.type==='checkbox'?(v?'checked':''):`value="${esc(v)}"`}></label>`;
}
function edit(){
  if(!user)return go('/register');
  draft??={...blank(),name:user.username,handle:user.username,...JSON.parse(JSON.stringify(mine||{}))};
  migrate(draft);
  const d=draft;last=JSON.stringify(d);
  app.innerHTML=`<div class="shell"><div class="side">${Object.keys(TABS).map(t=>`<button data-tab="${t}" class="${t===tab?'on':''}"><svg viewBox="0 0 24 24" fill="currentColor"><path d="${IC[t]}"/></svg>${t}</button>`).join('')}<a class="btn" href="/stats">Analytics</a></div><div class="two"><div class="g pad studio">
  <div class="row"><button class="main" id="save">Publish</button><button id="undo">Undo</button><button id="redo">Redo</button><button id="reset">Reset</button><a id="view"></a></div>
  <h2 id="title" style="margin:16px 0 4px"></h2><div id="panel"></div></div><div id="prev"></div></div></div>`;
  const prev=()=>{$('#prev').innerHTML=card(d);theme(d)};
  const panel=()=>{
    $('#title').textContent=tab;
    $('#panel').innerHTML=tab==='Socials'?(icons(),picker(d)):TABS[tab].map(c=>control(c,d)).join('');
    if(tab==='Music')$('#panel').insertAdjacentHTML('beforeend',d.tracks.map((t,i)=>`<div class="drop"><audio controls preload="none" src="${file(t.url)}" style="width:100%"></audio><input data-tr="${i}" data-f="title" value="${esc(t.title)}" placeholder="Title" aria-label="Title"><input data-tr="${i}" data-f="artist" value="${esc(t.artist)}" placeholder="Artist" aria-label="Artist"><button data-cut="${i}">Remove track</button></div>`).join(''));
    if(tab==='Appearance')$('#panel').insertAdjacentHTML('afterbegin',`<label>Presets</label><div class="picks">${Object.keys(PRESETS).map(k=>`<button data-pre="${k}">${k}</button>`).join('')}${d.themes.map((t,i)=>`<button data-mine="${i}">★ ${esc(t.name)}</button><button data-unsave="${i}" aria-label="Delete theme">×</button>`).join('')}</div><div class="row"><input id="tname" placeholder="Theme name" maxlength="20" aria-label="Theme name"><button data-keep="1">Save theme</button></div>`);
    if(tab==='Account')$('#panel').insertAdjacentHTML('beforeend',`<p style="margin:12px 0">${me?'Signed in as @'+esc(user.username):''}</p>${mine?'<button data-share="1">Share and QR code</button><div id="shbox"></div>':'<p>Publish your page to get a share link.</p>'}<button data-out="1">Log out</button>`);
  };
  const commit=()=>{const now=JSON.stringify(d);if(now!==last){redo=[];hist.push(last);if(hist.length>50)hist.shift();last=now}};
  const form=app.querySelector('.shell');
  $('#prev').onclick=e=>e.preventDefault();
  form.oninput=e=>{
    const t=e.target;
    if(t.id==='find'){const q=t.value.toLowerCase();return form.querySelectorAll('[data-new]').forEach(b=>b.hidden=!b.textContent.toLowerCase().includes(q))}
    if(t.dataset.s){d.socials[t.dataset.s].url=t.value.trim();return prev()}
    if(t.dataset.show){d.socials[t.dataset.show].show=t.checked;return prev()}
    if(t.dataset.lab){d.socials[t.dataset.lab].label=t.value;return prev()}
    if(t.dataset.col){d.socials[t.dataset.col].color=t.value;return prev()}
    if(t.dataset.tr){d.tracks[t.dataset.tr][t.dataset.f]=t.value;return}
    if(!t.dataset.k)return;
    d[t.dataset.k]=t.type==='checkbox'?t.checked:t.type==='range'?+t.value:t.value;
    if(t.type==='range'||t.type==='color'){$('#prev .card').style.cssText=vars(d);theme(d)}else prev();
  };
  form.onchange=async e=>{
    const t=e.target,k=t.dataset.up,f=t.files?.[0];
    if(t.dataset.s){
      const s=d.socials[t.dataset.s],r=parse(s.url),row=t.closest('.srow');
      if(r){s.url=t.value=r.url;if(r.p!=='website'&&r.p!==s.p){s.p=r.p;row.querySelector('b').textContent=PF[r.p].n;const i=row.querySelector('.ico');i.dataset.ico=r.p;i.innerHTML=glyph(r.p)}}
      row.querySelector('small').textContent=!s.url||okSocial(s)?'':'This isn’t a valid link for this platform.';prev();
    }
    if(!k)return commit();
    if(!f)return;
    say('Uploading…');
    try{const up=await assets.upload(await prepare(f,k));if(k==='music')d.tracks.push({url:up.url,title:f.name.replace(/\.\w+$/,''),artist:''});else if(k.startsWith('icon-'))d.socials[k.slice(5)].icon=up.url;else{d[k]=up.url;d[k+'Type']=f.type.startsWith('video')?'v':'i'}commit();if(draft===d){panel();prev()}say('Uploaded. Publish to keep it.')}
    catch(err){say('Upload failed: '+err.message)}
  };
  form.onclick=async e=>{
    const b=e.target.closest('button'),x=b?.dataset||{},id=b?.id;
    if(!b)return;
    if(x.pick){$('#lib').hidden=!$('#lib').hidden;return}
    if(x.tab){tab=x.tab;form.querySelectorAll('[data-tab]').forEach(b=>b.className=b.dataset.tab===tab?'on':'');return panel()}
    if(x.clear)d[x.clear]='';
    else if(x.new){if(x.new!=='website'&&d.socials.some(s=>s.p===x.new))return say('Already added. Edit it below.');d.socials.push({p:x.new,url:'',show:true})}
    else if(x.rm)d.socials.splice(+x.rm,1);
    else if(x.cut)d.tracks.splice(+x.cut,1);
    else if(x.pre)Object.assign(d,PRESETS[x.pre]);
    else if(x.mine)Object.assign(d,d.themes[x.mine].s);
    else if(x.unsave)d.themes.splice(+x.unsave,1);
    else if(x.keep){const n=$('#tname').value.trim();if(!n)return say('Name the theme first.');d.themes.push({name:n,s:look(d)});say('Theme saved. Publish to keep it.')}
    else if(x.out){await send('logout','POST',{});draft=null;await session();return go('/')}
    else if(x.share)return share(mine.handle,$('#shbox'));
    else if(id==='undo'){if(!hist.length)return say('Nothing to undo.');redo.push(JSON.stringify(d));draft=JSON.parse(hist.pop());return edit()}
    else if(id==='redo'){if(!redo.length)return say('Nothing to redo.');hist.push(JSON.stringify(d));draft=JSON.parse(redo.pop());return edit()}
    else if(id==='reset'){Object.assign(d,look(blank()));commit();return edit()}
    else if(id==='save'){
      d.handle=d.handle.toLowerCase().trim();
      if(!String(d.name).trim()||!/^[a-z0-9-]{3,20}$/.test(d.handle))return say('Add a display name and a username of 3–20 letters, numbers or hyphens.');
      const btn=b;
      if(d.socials.some(x=>x.url&&!okSocial(x)))return say('Fix or remove the invalid social link first.');
      d.socials=d.socials.filter(x=>x.url);btn.disabled=true;
      try{const {id:_,views:__,...data}=d;await send('me','PUT',data);await session();say('Published');$('#view').innerHTML='<u>View page</u>';$('#view').href='/'+d.handle}
      catch(err){say(err.message)}
      btn.disabled=false;return;
    }else return;
    commit();panel();prev();
  };
  const move=(i,j)=>{if(j<0||j>=d.socials.length||i===j)return false;d.socials.splice(j,0,d.socials.splice(i,1)[0]);return true};
  form.onpointerdown=e=>{
    const g=e.target.closest('[data-grip]');if(!g)return;e.preventDefault();
    const from=+g.dataset.grip,row=g.closest('.srow');row.style.opacity=.5;
    const up=ev=>{
      removeEventListener('pointerup',up);removeEventListener('pointercancel',up);row.style.opacity='';
      const over=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('.srow');
      if(ev.type==='pointerup'&&over&&move(from,+over.dataset.row)){commit();panel();prev()}
    };
    addEventListener('pointerup',up);addEventListener('pointercancel',up);
  };
  form.onkeydown=e=>{const i=e.target.dataset.grip,n={ArrowUp:-1,ArrowDown:1}[e.key];if(i!=null&&n&&move(+i,+i+n)){e.preventDefault();commit();panel();prev();form.querySelector(`[data-grip="${+i+n}"]`).focus()}};
  panel();prev();
}
$('#calm').onclick=()=>{calm=!calm;try{localStorage.calm=calm?'1':'0'}catch(e){}setCalm();route()};
function setCalm(){document.body.classList.toggle('calm',calm);$('#calm').textContent=calm?'Effects off':'Effects on'}
setCalm();
let turn=0;
async function route(){
  const n=++turn,path=location.pathname.slice(1).replace(/\/$/,'');
  const page={'':home,discover,edit,stats,login:()=>auth('login'),register:()=>auth('register')}[path];
  audio?.pause();audio=null;theme();document.body.classList.toggle('solo',!page);$('#load')?.remove();
  if(path==='discover')await load();
  if(n!==turn)return;
  $('#acct').textContent=user?'@'+user.username:'Log in';$('#acct').href=user?'/edit':'/login';
  if(page)page();else await profile(path);
  scrollTo(0,0);
}
addEventListener('popstate',route);
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="/"]');if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey||a.target)return;e.preventDefault();go(a.getAttribute('href'))});
session().then(route);
