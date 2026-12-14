const base="https://www.youtube.com/@mr.informative/search?query=";
const chips=document.getElementById("chips");
for(const t of chips?["Space","History","Human body","Technology","Mystery","India"]:[]){
  const a=document.createElement("a");a.textContent=t;a.href=base+encodeURIComponent(t);a.target="_blank";a.rel="noopener";
  document.getElementById("chips").appendChild(a);
}
document.getElementById("ask")?.addEventListener("submit",e=>{
  e.preventDefault();
  const q=document.getElementById("q").value.trim(),out=document.getElementById("out");
  out.textContent="";
  if(!q){out.textContent="Type a topic first.";return}
  const a=document.createElement("a");a.href=base+encodeURIComponent(q);a.target="_blank";a.rel="noopener";
  a.textContent="Open results for “"+q+"” on YouTube ↗";out.appendChild(a);a.click();
});

const DECK=[["3","An octopus has three hearts."],["8 min","Sunlight takes just over eight minutes to reach Earth."],["243","Venus takes about 243 Earth days to spin once, longer than its year."],["206","A typical adult skeleton has 206 bones."],["2023","Chandrayaan-3 landed near the Moon's south pole."],["Berry","A banana is a berry. A strawberry is not."]];
let di=0;
const dcard=document.getElementById("dcard");
if(document.getElementById("deck"))document.getElementById("deck").onclick=()=>{
  di=(di+1)%DECK.length;
  document.getElementById("dbig").textContent=DECK[di][0];document.getElementById("dtext").textContent=DECK[di][1];
  if(!matchMedia("(prefers-reduced-motion: reduce)").matches)dcard.animate([{transform:"translateX(70px) rotate(9deg)",opacity:.2},{transform:"none",opacity:1}],{duration:380,easing:"cubic-bezier(.2,.8,.2,1)"});
};
const NEWS={
  "India":["The Hindu","https://www.thehindu.com/news/national/feeder/default.rss","https://www.thehindu.com/news/national/"],
  "World":["BBC News","https://feeds.bbci.co.uk/news/world/rss.xml","https://www.bbc.com/news/world"],
  "Science":["BBC News","https://feeds.bbci.co.uk/news/science_and_environment/rss.xml","https://www.bbc.com/news/science_and_environment"],
  "Technology":["BBC News","https://feeds.bbci.co.uk/news/technology/rss.xml","https://www.bbc.com/news/technology"],
  "Business":["BBC News","https://feeds.bbci.co.uk/news/business/rss.xml","https://www.bbc.com/news/business"]};
const newsCache={};let newsTopic="India",newsReady=false;
function openNews(){
  if(!newsReady){
    newsReady=true;
    for(const t in NEWS){const b=document.createElement("button");b.type="button";b.textContent=t;b.onclick=()=>{newsTopic=t;openNews()};document.getElementById("news-tabs").appendChild(b)}
  }
  document.querySelectorAll("#news-tabs button").forEach(b=>b.setAttribute("aria-pressed",b.textContent===newsTopic));
  showNews(newsTopic);
}
function newsCard(item,source){
  const el=(t,cls,text)=>{const n=document.createElement(t);if(cls)n.className=cls;if(text)n.textContent=text;return n};
  const ok=/^https:\/\//.test(item.link||""),row=el(ok?"a":"div","headline");
  if(ok){row.href=item.link;row.target="_blank";row.rel="noopener"}
  const parse=h=>new DOMParser().parseFromString(h||"","text/html").body.textContent.trim();
  const when=item.pubDate?new Date(item.pubDate.replace(" ","T")+"Z"):null;
  const d=parse(item.description);
  row.append(el("h3","",parse(item.title)));
  if(d)row.append(el("p","",d.length>140?d.slice(0,137).trim()+"…":d));
  row.append(el("small","",source+(when&&!isNaN(when)?" · "+when.toLocaleString("en-IN",{day:"numeric",month:"short",hour:"numeric",minute:"2-digit"}):"")));
  return row;
}
function newsFallback(topic,message){
  const[source,,home]=NEWS[topic],grid=document.getElementById("news-grid"),stat=document.getElementById("news-stat");
  if(!grid||!stat)return;
  stat.textContent=message;
  const a=document.createElement("a");a.className="btn red";a.href=home;a.target="_blank";a.rel="noopener";a.textContent="Read "+topic+" news on "+source+" ↗";
  grid.replaceChildren(a);
}
async function showNews(topic){
  const grid=document.getElementById("news-grid"),stat=document.getElementById("news-stat"),[source,feed]=NEWS[topic];
  if(!grid||!stat)return;
  if(window.claude){newsFallback(topic,"Live headlines load on your hosted website. This preview can't fetch them.");return}
  const hit=newsCache[topic];
  if(!hit||Date.now()-hit.at>600000){
    grid.replaceChildren();stat.textContent="Loading headlines…";
    try{
      const r=await fetch("https://api.rss2json.com/v1/api.json?rss_url="+encodeURIComponent(feed));
      const d=await r.json();if(d.status!=="ok"||!d.items?.length)throw new Error("feed");
      newsCache[topic]={at:Date.now(),items:d.items};
    }catch{if(newsTopic===topic)newsFallback(topic,"Headlines couldn't load right now. Try again in a few minutes.");return}
  }
  if(newsTopic!==topic)return;
  stat.textContent="Headlines from "+source+". Tap a headline to read the story.";
  grid.replaceChildren(...newsCache[topic].items.map(i=>newsCard(i,source)));
}
function setMenu(open){
  document.querySelector('nav[aria-label="Main"]').classList.toggle("open",open);
  document.querySelector(".menu").setAttribute("aria-expanded",open);
}
document.querySelector(".menu").onclick=e=>setMenu(e.currentTarget.getAttribute("aria-expanded")!=="true");
document.getElementById("menu-links").addEventListener("click",e=>{if(e.target.closest("a"))setMenu(false)});
addEventListener("keydown",e=>{if(e.key==="Escape")setMenu(false)});
function route(){
  const names=["home","facts","videos","exclusive","purchase","development","jobs","news"],h=location.hash.slice(1);
  const file=location.pathname.split("/").pop()||"index.html";
  const pageByFile={"index.html":"home","facts.html":"facts","videos.html":"videos","news.html":"news","exclusive.html":"exclusive","books.html":"purchase","apps.html":"development","jobs.html":"jobs"};
  const n=h.startsWith("fact-")?"facts":pageByFile[file]||"home";
  document.querySelectorAll(".page").forEach(p=>p.hidden=p.dataset.page!==n);
  document.querySelectorAll(".links a").forEach(a=>a.getAttribute("href")===file?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current"));
  scrollTo({top:0,behavior:"instant"});
  setMenu(false);
  if(n==="news")openNews();
  showFact();
}
function showFact(){const h=location.hash.slice(1);if(h.startsWith("fact-"))document.getElementById(h)?.scrollIntoView()}
addEventListener("hashchange",route);
route();

/* ===== FACT IMAGES: paste your Supabase values here ===== */
const SUPABASE_URL="";   // e.g. https://abcd1234.supabase.co
const SUPABASE_KEY="";   // publishable (or anon) key. Never the secret key.
const BUCKET="facts";
/* ======================================================== */
const live=Boolean(SUPABASE_URL&&SUPABASE_KEY);
const store={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k){try{localStorage.setItem(k,"1")}catch{}}};
const dl=window.claude?.use?window.claude.use("downloads"):Promise.resolve(null);
function api(path,body){
  const headers={apikey:SUPABASE_KEY,"Content-Type":"application/json"};
  if(SUPABASE_KEY.startsWith("eyJ"))headers.Authorization="Bearer "+SUPABASE_KEY;
  return fetch(SUPABASE_URL+path,{method:body?"POST":"GET",headers,body:body&&JSON.stringify(body)})
    .then(r=>{if(!r.ok)throw new Error(r.status);return r.json()});
}
async function liveFacts(){
  const files=[];
  for(let offset=0;;offset+=100){
    const part=await api("/storage/v1/object/list/"+BUCKET,{prefix:"",limit:100,offset,sortBy:{column:"created_at",order:"desc"}});
    files.push(...part);if(part.length<100)break;
  }
  const likes={};
  (await api("/rest/v1/fact_likes?select=image,likes")).forEach(r=>likes[r.image]=r.likes);
  return files.filter(f=>/\.(png|jpe?g|webp|gif)$/i.test(f.name)).map(f=>({
    file:f.name,title:f.name.replace(/\.\w+$/,"").replace(/[-_]+/g," "),
    src:SUPABASE_URL+"/storage/v1/object/public/"+BUCKET+"/"+encodeURIComponent(f.name),likes:likes[f.name]||0}));
}
function sampleFacts(){
  return [["8 min","Sunlight takes just over eight minutes to reach Earth."],["243","Venus takes about 243 Earth days to spin once, longer than its year."],["3","An octopus has three hearts."],["206","A typical adult skeleton has 206 bones."],["2023","Chandrayaan-3 landed near the Moon's south pole."],["Berry","A banana is a berry. A strawberry is not."]].map(([big,text],i)=>{
    const cv=document.createElement("canvas");cv.width=800;cv.height=1000;const g=cv.getContext("2d");
    const bg=g.createLinearGradient(0,0,800,1000);bg.addColorStop(0,"#050304");bg.addColorStop(1,"#8d0a12");g.fillStyle=bg;g.fillRect(0,0,800,1000);
    g.textAlign="center";g.fillStyle="#ff4d55";g.font="800 190px system-ui,sans-serif";g.fillText(big,400,420);
    g.fillStyle="#fff";g.font="40px system-ui,sans-serif";let line="",y=560;
    for(const w of text.split(" ")){if(g.measureText(line+w).width>640){g.fillText(line.trim(),400,y);y+=58;line=""}line+=w+" "}
    g.fillText(line.trim(),400,y);g.font="600 30px system-ui,sans-serif";g.fillStyle="#b7a3a5";g.fillText("MR INFORMATIVE",400,930);
    return{file:"fact-sample-"+(i+1)+".png",title:text,src:cv.toDataURL("image/png"),likes:0};
  });
}
async function toBlob(src){
  if(src.startsWith("data:")){const bin=atob(src.split(",")[1]);return new Blob([Uint8Array.from(bin,c=>c.charCodeAt(0))],{type:"image/png"})}
  const r=await fetch(src);if(!r.ok)throw new Error(r.status);return r.blob();
}
async function download(f,note){
  try{
    const data=await toBlob(f.src),saver=await dl;
    if(saver){await saver.save({filename:f.file,data});note.textContent="Saved."}
    else if(window.claude?.use){note.textContent="Downloading isn't available in this view."}
    else{const a=document.createElement("a");a.href=URL.createObjectURL(data);a.download=f.file;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
  }catch(e){note.textContent=e?.code==="declined"?"Download cancelled.":"Download failed. Try again."}
}
async function share(f,id,note){
  const page=window.claude?"https://claude.ai/artifact/GWMaARDh7tFgQcRqsgeYBt":location.origin+location.pathname;
  const url=page+"#"+id;
  if(navigator.share){try{await navigator.share({title:"Mr Informative",text:f.title,url});return}catch(e){if(e.name==="AbortError")return}}
  try{await navigator.clipboard.writeText(url);note.textContent="Link copied."}catch{note.textContent=url}
}
function card(f){
  const id="fact-"+f.file.replace(/[^a-z0-9]+/gi,"-").replace(/^fact-/,"");
  const el=(t,cls,text)=>{const n=document.createElement(t);if(cls)n.className=cls;if(text)n.textContent=text;return n};
  const fig=el("figure","fact");fig.id=id;
  const img=el("img");img.src=f.src;img.alt=f.title;img.loading="lazy";
  const acts=el("div","acts"),note=el("div","note");note.setAttribute("aria-live","polite");
  const like=el("button"),sh=el("button","","↗ Share"),down=el("button","","↓ Download");
  [like,sh,down].forEach(b=>b.type="button");
  const key="liked:"+f.file;let liked=store.get(key)==="1",count=f.likes+(liked&&!live?1:0);
  const paint=()=>{like.textContent=(liked?"♥ ":"♡ ")+count;like.setAttribute("aria-pressed",liked);like.setAttribute("aria-label","Like, "+count+" so far")};
  paint();
  like.onclick=async()=>{
    if(liked)return;liked=true;count++;paint();
    try{if(live)count=await api("/rest/v1/rpc/like_fact",{img:f.file});store.set(key);paint()}
    catch{liked=false;count--;paint();note.textContent="Couldn't save your like. Try again."}
  };
  sh.onclick=()=>share(f,id,note);down.onclick=()=>download(f,note);
  acts.append(like,sh,down);fig.append(img,el("figcaption","",f.title),acts,note);return fig;
}
(async()=>{
  const grid=document.getElementById("facts-grid"),stat=document.getElementById("fstat");
  if(!grid||!stat)return;
  try{
    const list=live?await liveFacts():sampleFacts();
    grid.append(...list.map(card));
    stat.textContent=!live?"Sample images. Yours will appear here once your cloud storage is connected.":list.length?"Like, share or save any fact.":"No facts yet. Check back soon.";
    showFact();
  }catch{stat.textContent="Facts couldn't load. Refresh the page to try again."}
})();

/* ===== VIDEOS: rows come from the "videos" table in Supabase ===== */
function youtubeId(u){return u.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/)([\w-]{11})/)?.[1]}
function thumbUrl(v){
  const t=(v.thumbnail||"").trim();
  if(t.startsWith("https://"))return t;
  if(t)return SUPABASE_URL+"/storage/v1/object/public/thumbnails/"+encodeURIComponent(t);
  const id=youtubeId(v.link);return id?"https://i.ytimg.com/vi/"+id+"/hqdefault.jpg":"";
}
function sampleVideos(){
  const base="https://www.youtube.com/@mr.informative/";
  const make=(title,short)=>{
    const w=short?360:640,h=short?640:360,cv=document.createElement("canvas");cv.width=w;cv.height=h;const g=cv.getContext("2d");
    const bg=g.createLinearGradient(0,0,w,h);bg.addColorStop(0,"#050304");bg.addColorStop(1,"#8d0a12");g.fillStyle=bg;g.fillRect(0,0,w,h);
    const x=w/2,y=h*.42;g.fillStyle="#e3101c";g.beginPath();g.arc(x,y,44,0,7);g.fill();
    g.fillStyle="#fff";g.beginPath();g.moveTo(x-14,y-23);g.lineTo(x+22,y);g.lineTo(x-14,y+23);g.fill();
    g.textAlign="center";g.font="700 34px system-ui,sans-serif";g.fillText(title,x,h*.78);
    return{title,short,link:base+(short?"shorts":"videos"),src:cv.toDataURL("image/png")};
  };
  return [...["Space","History","Science","Mystery","Technology","India"].map(t=>make(t,true)),...["Science","Documentary","Economy"].map(t=>make(t,false))];
}
function videoCard(v){
  const a=document.createElement("a");a.className="vid";a.href=v.link;a.target="_blank";a.rel="noopener";
  const img=document.createElement("img");img.src=v.src;img.alt="";img.loading="lazy";
  const t=document.createElement("span");t.textContent=v.title||"Watch video";
  a.append(img,t);return a;
}
for(const [id,dir] of [["sprev",-1],["snext",1]]){const b=document.getElementById(id);if(b)b.onclick=()=>{const r=document.getElementById("shorts-row");r?.scrollBy({left:dir*r.clientWidth*.8,behavior:"smooth"})}}
(async()=>{
  const grid=document.getElementById("videos-grid"),stat=document.getElementById("vstat");
  if(!grid||!stat)return;
  try{
    const list=live?(await api("/rest/v1/videos?select=*&order=created_at.desc"))
      .filter(v=>/^https:\/\//.test(v.link||"")).map(v=>({...v,short:Boolean(v.is_short)||v.link.includes("/shorts/"),src:thumbUrl(v)})):sampleVideos();
    const shorts=document.getElementById("shorts-row");
    shorts?.append(...list.filter(v=>v.short).map(videoCard));
    grid.append(...list.filter(v=>!v.short).map(videoCard));
    stat.textContent=!live?"Sample thumbnails. Yours will appear here once your cloud storage is connected.":list.length?"Tap a thumbnail to watch.":"No videos yet. Check back soon.";
  }catch{stat.textContent="Videos couldn't load. Refresh the page to try again."}
})();

/* ===== EXCLUSIVE: rows come from the "stories" table. This table is public:
   never store the paid video link in it. ===== */
function razorpayUrl(u){
  try{const x=new URL(u);return x.protocol==="https:"&&/(^|\.)(razorpay\.com|razorpay\.me|rzp\.io)$/.test(x.hostname)?x.href:""}catch{return""}
}
function sampleCover(n){
  const cv=document.createElement("canvas");cv.width=800;cv.height=450;const g=cv.getContext("2d");
  const sky=g.createLinearGradient(0,0,0,450);sky.addColorStop(0,"#0a0304");sky.addColorStop(1,"#b0121c");g.fillStyle=sky;g.fillRect(0,0,800,450);
  let r=n*97;const rnd=()=>(r=(r*9301+49297)%233280)/233280;
  g.fillStyle="#fff";for(let i=0;i<70;i++){g.globalAlpha=.2+rnd()*.7;g.fillRect(rnd()*800,rnd()*260,2,2)}g.globalAlpha=1;
  g.fillStyle="#ffd9d9";g.beginPath();g.arc([600,190,400][n-1],130,58,0,7);g.fill();
  g.fillStyle="#050304";g.beginPath();g.moveTo(0,450);
  if(n===1){for(let x=0;x<=800;x+=100)g.lineTo(x,x%200?230+rnd()*60:340)}
  else if(n===2){for(let x=0;x<800;x+=50){const h=240+rnd()*110;g.lineTo(x,h);g.lineTo(x+50,h)}}
  else{for(let x=0;x<=800;x+=40){g.lineTo(x,350);g.lineTo(x+20,270+rnd()*50)}}
  g.lineTo(800,450);g.fill();
  return cv.toDataURL("image/png");
}
function storyCard(v){
  const el=(t,cls,text)=>{const n=document.createElement(t);if(cls)n.className=cls;if(text)n.textContent=text;return n};
  const card=el("article","story-card"),body=el("div","body"),foot=el("div","foot");
  const c=(v.cover||"").trim();
  if(v.sample){const img=el("img");img.alt="";img.src=v.sample;card.append(img)}
  if(c){const img=el("img");img.alt="";img.loading="lazy";img.src=c.startsWith("https://")?c:SUPABASE_URL+"/storage/v1/object/public/covers/"+encodeURIComponent(c);card.append(img)}
  body.append(el("h3","",v.title),el("p","",v.about));
  const url=razorpayUrl(v.payment_link);
  if(url){const a=el("a","btn red","Watch now");a.href=url;a.target="_blank";a.rel="noopener";foot.append(a)}
  else{const b=el("button","btn red","Watch now"),note=el("p");b.type="button";note.setAttribute("aria-live","polite");
    b.onclick=()=>note.textContent=live?"Payment isn't open for this story yet.":"Sample story. Your Razorpay page will open from this button.";
    foot.append(b);body.append(note)}
  body.append(foot);card.append(body);return card;
}
(async()=>{
  const grid=document.getElementById("stories-grid"),stat=document.getElementById("xstat");
  if(!grid||!stat)return;
  try{
    const list=live?await api("/rest/v1/stories?select=*&order=created_at.desc"):[1,2,3].map(n=>({title:"Sample story "+n,about:"A short teaser about your story goes here, enough to make viewers curious.",sample:sampleCover(n)}));
    grid.append(...list.map(storyCard));
    stat.textContent=!live?"Sample stories. Yours will appear here once your cloud is connected.":list.length?"Pick a story and press Watch now.":"No stories yet. Check back soon.";
  }catch{stat.textContent="Stories couldn't load. Refresh the page to try again."}
})();

/* ===== BOOKS: rows come from the "books" table.
   Free book: set "pdf". Paid book: set "payment_link" and do NOT upload the PDF to the public bucket. ===== */
function samplePdf(title){
  const text="BT /F1 24 Tf 72 700 Td ("+title+" - sample PDF) Tj ET";
  const objs=["<</Type/Catalog/Pages 2 0 R>>","<</Type/Pages/Kids[3 0 R]/Count 1>>","<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</Font<</F1 4 0 R>>>>/Contents 5 0 R>>","<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>","<</Length "+text.length+">>stream\n"+text+"\nendstream"];
  let out="%PDF-1.4\n";const at=objs.map((o,i)=>{const p=out.length;out+=(i+1)+" 0 obj"+o+"endobj\n";return p});
  const x=out.length;out+="xref\n0 6\n0000000000 65535 f \n"+at.map(p=>String(p).padStart(10,"0")+" 00000 n \n").join("")+"trailer<</Size 6/Root 1 0 R>>\nstartxref\n"+x+"\n%%EOF";
  return new Blob([out],{type:"application/pdf"});
}
function sampleBookCover(n){
  const cv=document.createElement("canvas");cv.width=600;cv.height=800;const g=cv.getContext("2d");
  const bg=g.createLinearGradient(0,0,600,800);bg.addColorStop(0,["#b0121c","#1a0507","#6d0a12"][n-1]);bg.addColorStop(1,["#140304","#a30f19","#050304"][n-1]);g.fillStyle=bg;g.fillRect(0,0,600,800);
  g.strokeStyle="rgba(255,255,255,.45)";g.lineWidth=3;g.strokeRect(36,36,528,728);
  for(let r=60;r<=180;r+=40){g.beginPath();g.arc(300,330,r,0,7);g.stroke()}
  g.fillStyle="#fff";g.textAlign="center";g.font="800 64px system-ui,sans-serif";g.fillText("Sample",300,620);g.fillText("Book "+n,300,695);
  return cv.toDataURL("image/png");
}
async function getBook(b,note){
  note.textContent="Preparing…";
  try{
    const data=b.sample?samplePdf(b.title):await toBlob(SUPABASE_URL+"/storage/v1/object/public/books/"+encodeURIComponent(b.pdf)),saver=await dl;
    const filename=b.sample?b.title.replace(/\s+/g,"-")+".pdf":b.pdf;
    if(saver){await saver.save({filename,data});note.textContent="Saved."}
    else if(window.claude?.use)note.textContent="Downloading isn't available in this view.";
    else{const a=document.createElement("a");a.href=URL.createObjectURL(data);a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);note.textContent="Download started."}
  }catch(e){note.textContent=e?.code==="declined"?"Download cancelled.":"Download failed. Try again."}
}
function bookCard(v){
  const el=(t,cls,text)=>{const n=document.createElement(t);if(cls)n.className=cls;if(text)n.textContent=text;return n};
  const card=el("article","story-card book"),body=el("div","body"),foot=el("div","foot");
  const c=(v.cover||"").trim();
  const src=v.sample||(c.startsWith("https://")?c:c?SUPABASE_URL+"/storage/v1/object/public/covers/"+encodeURIComponent(c):"");
  if(src){const img=el("img");img.alt="Cover of "+v.title;img.loading="lazy";img.src=src;card.append(img)}
  const note=el("p");note.setAttribute("aria-live","polite");
  body.append(el("h3","",v.title),el("p","",v.about));
  const url=razorpayUrl(v.payment_link);
  if(url){const a=el("a","btn red","Download now");a.href=url;a.target="_blank";a.rel="noopener";foot.append(a)}
  else{const b=el("button","btn red","Download now");b.type="button";
    b.onclick=()=>v.sample||(v.pdf&&!v.payment_link)?getBook(v,note):note.textContent="This book isn't available yet.";foot.append(b)}
  body.append(foot,note);card.append(body);return card;
}
(async()=>{
  const grid=document.getElementById("books-grid"),stat=document.getElementById("bstat");
  if(!grid||!stat)return;
  try{
    const list=live?await api("/rest/v1/books?select=*&order=created_at.desc"):[1,2,3].map(n=>({title:"Sample Book "+n,about:"A few lines about what this book covers and who it is for.",sample:sampleBookCover(n)}));
    grid.append(...list.map(bookCard));
    stat.textContent=!live?"Sample books. Yours will appear here once your cloud is connected.":list.length?"Pick a book and download it.":"No books yet. Check back soon.";
  }catch{stat.textContent="Books couldn't load. Refresh the page to try again."}
})();

/* ===== DEVELOPMENT and JOBS: rows come from the "apps" and "jobs" tables ===== */
function safeUrl(u,hosts){
  try{const x=new URL(u);return x.protocol==="https:"&&(!hosts||hosts.test(x.hostname))?x.href:""}catch{return""}
}
function sampleImage(label,n){
  const cv=document.createElement("canvas");cv.width=800;cv.height=450;const g=cv.getContext("2d");
  const bg=g.createLinearGradient(0,0,800,450);bg.addColorStop(0,"#0a0304");bg.addColorStop(1,"#a30f19");g.fillStyle=bg;g.fillRect(0,0,800,450);
  g.fillStyle="rgba(255,255,255,.08)";for(let i=0;i<5;i++){g.beginPath();g.arc(120+i*170,n%2?90:360,110,0,7);g.fill()}
  g.fillStyle="#fff";g.textAlign="center";g.font="800 60px system-ui,sans-serif";g.fillText(label,400,245);
  return cv.toDataURL("image/png");
}
function listingCard(v,url,label,missing){
  const el=(t,cls,text)=>{const n=document.createElement(t);if(cls)n.className=cls;if(text)n.textContent=text;return n};
  const card=el("article","story-card"),body=el("div","body"),foot=el("div","foot"),note=el("p");
  note.setAttribute("aria-live","polite");
  const c=(v.image||"").trim();
  const src=v.sample||(c.startsWith("https://")?c:c?SUPABASE_URL+"/storage/v1/object/public/covers/"+encodeURIComponent(c):"");
  if(src){const img=el("img");img.alt="";img.loading="lazy";img.src=src;card.append(img)}
  body.append(el("h3","",v.title),el("p","",v.about));
  if(url){const a=el("a","btn red",label);a.href=url;a.target="_blank";a.rel="noopener";foot.append(a)}
  else{const b=el("button","btn red",label);b.type="button";b.onclick=()=>note.textContent=missing;foot.append(b)}
  body.append(foot,note);card.append(body);return card;
}
async function listing(name,table,samples,toCard,ready,empty){
  const grid=document.getElementById(name+"-grid"),stat=document.getElementById(name+"-stat");
  if(!grid||!stat)return;
  try{
    const list=live?await api("/rest/v1/"+table+"?select=*&order=created_at.desc"):samples();
    grid.append(...list.map(toCard));
    stat.textContent=!live?"Sample entries. Yours will appear here once your cloud is connected.":list.length?ready:empty;
  }catch{stat.textContent="This list couldn't load. Refresh the page to try again."}
}
if(document.getElementById("development-grid"))listing("development","apps",
  ()=>[1,2,3].map(n=>({title:"Sample app "+n,about:"A few lines about what this app does.",sample:sampleImage("App "+n,n)})),
  v=>listingCard(v,safeUrl(v.link),"Get app",live?"The link for this app isn't ready yet.":"Sample app. Your app link will open from this button."),
  "Apps I have built.","No apps listed yet. Check back soon.");
if(document.getElementById("jobs-grid"))listing("jobs","jobs",
  ()=>[1,2,3].map(n=>({title:"Sample job "+n,about:"Role, location, what the work involves and who should apply.",sample:sampleImage("Job "+n,n)})),
  v=>listingCard(v,safeUrl(v.form_link,/^(docs\.google\.com|forms\.gle)$/),"Apply now",live?"Applications aren't open for this job yet.":"Sample job. Your Google Form will open from this button."),
  "Open roles. Apply through the form.","No openings right now. Check back soon.");

/* ===== FOOTER: paste your links here ===== */
const INSTAGRAM="";  // e.g. https://www.instagram.com/yourname
const FACEBOOK="";   // e.g. https://www.facebook.com/yourpage
const X_LINK="";     // e.g. https://x.com/yourname
const SNAPCHAT="";   // e.g. https://www.snapchat.com/add/yourname
const EMAIL="";      // e.g. hello@yourdomain.com
/* ======================================== */
(()=>{
  const logo=document.getElementById("flogo"),mark=document.querySelector("nav .mark");
  if(logo&&mark)logo.src=mark.src;
  const note=document.getElementById("fnote"),social=document.getElementById("social"),mail=document.getElementById("mail");
  const links=[["Instagram",INSTAGRAM,"fab fa-instagram"],["Facebook",FACEBOOK,"fab fa-facebook-f"],["X",X_LINK,"fab fa-x-twitter"],["Email",EMAIL?"mailto:"+EMAIL:"","fas fa-envelope"],["Snapchat",SNAPCHAT,"fab fa-snapchat"],["YouTube","https://www.youtube.com/@mr.informative","fab fa-youtube"]];
  for(const [name,url,icon] of links){
    const n=document.createElement(url?"a":"button"),g=document.createElement("i"),t=document.createElement("span");
    n.setAttribute("aria-label",name);n.title=name;g.className=icon;g.setAttribute("aria-hidden","true");t.className="fallback";t.textContent=name;
    if(url){n.href=url;if(!url.startsWith("mailto:")){n.target="_blank";n.rel="noopener"}}
    else{n.type="button";n.onclick=()=>{if(note)note.textContent=name+(name==="Email"?" address":" link")+" coming soon."}}
    n.append(g,t);social.appendChild(n);
  }
  if(!EMAIL||!mail)return;
  const a=document.createElement("a");a.href="mailto:"+EMAIL;a.textContent=EMAIL;
  const c=document.createElement("button");c.type="button";c.textContent="Copy";
  c.onclick=async()=>{try{await navigator.clipboard.writeText(EMAIL);note.textContent="Email copied."}catch{note.textContent="Select the address to copy it."}};
  mail.append(a,c);
})();

/* card light follows the pointer; back to top */
document.querySelector("main")?.addEventListener("pointermove",e=>{
  const c=e.target.closest(".fact,.vid,.story-card,.tile");if(!c)return;
  const r=c.getBoundingClientRect();c.style.setProperty("--mx",e.clientX-r.left+"px");c.style.setProperty("--my",e.clientY-r.top+"px");
});
(()=>{
  const b=document.createElement("button");b.type="button";b.className="totop";b.textContent="↑";b.hidden=true;b.setAttribute("aria-label","Back to top");
  b.onclick=()=>scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
  document.body.appendChild(b);addEventListener("scroll",()=>b.hidden=scrollY<500,{passive:true});
})();
