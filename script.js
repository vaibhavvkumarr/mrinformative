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
function setMenu(open){
  document.querySelector('nav[aria-label="Main"]').classList.toggle("open",open);
  document.querySelector(".menu").setAttribute("aria-expanded",open);
}
document.querySelector(".menu").onclick=e=>setMenu(e.currentTarget.getAttribute("aria-expanded")!=="true");
document.getElementById("menu-links").addEventListener("click",e=>{if(e.target.closest("a"))setMenu(false)});
addEventListener("keydown",e=>{if(e.key==="Escape")setMenu(false)});
function route(){
  const names=["home","facts","videos","exclusive","purchase","development","jobs","arena","explore","3d"],h=location.hash.slice(1);
  const file=location.pathname.split("/").pop()||"index.html";
  const pageByFile={"index.html":"home","facts.html":"facts","videos.html":"videos","3d.html":"3d","arena.html":"arena","exclusive.html":"exclusive","books.html":"purchase","apps.html":"development","jobs.html":"jobs","explore.html":"explore"};
  const n=h.startsWith("fact-")?"facts":pageByFile[file]||"home";
  document.querySelectorAll(".page").forEach(p=>p.hidden=p.dataset.page!==n);
  document.querySelectorAll(".links a").forEach(a=>a.getAttribute("href")===file?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current"));
  scrollTo({top:0,behavior:"instant"});
  setMenu(false);
  showFact();
}
function showFact(){const h=location.hash.slice(1);if(h.startsWith("fact-"))document.getElementById(h)?.scrollIntoView()}
addEventListener("hashchange",route);
route();

/* ===== FACT IMAGES: paste your Supabase values here ===== */
const SUPABASE_URL="https://xhisjdpgrwoldwjeapsl.supabase.co";
const SUPABASE_KEY="sb_publishable_W2dFWogJu7xFwzY8OiegCg_flUOfF5r";   // publishable key. Never the secret key.
// Your live website address, e.g. "https://mrinformative.netlify.app/". Email confirmation links open here.
// Leave "" to send people back to the page they signed up on. Also add it in Supabase > Authentication > URL Configuration.
const SITE_URL="";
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
// rows from Supabase, or none if it is off or unreachable (the entries written in this file always show)
async function fromCloud(load){if(!live)return[];try{return await load()}catch{return[]}}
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
    src:SUPABASE_URL+"/storage/v1/object/public/"+BUCKET+"/"+encodeURIComponent(f.name),likes:likes[f.name]||0,live:true}));
}
function sampleFacts(){
  // Add each Cloudinary URL to that fact's image field; duplicate an entry to add a card.
  const facts=[
    {big:"7",title:"Why the bride and groom go round the fire 7 times.",image:"https://res.cloudinary.com/dvvbfvvl1/image/upload/v1798026521/22_onuvcr.jpg"},
    {big:"1922",title:"The unbroken seal on Tutankhamun's tomb, untouched for 3,245 years.",image:"https://res.cloudinary.com/dvvbfvvl1/image/upload/v1798026519/9_c6icw2.jpg"},
    {big:"🙏",title:"Hanuman Ji's footprints in Thailand.",image:"https://res.cloudinary.com/dvvbfvvl1/image/upload/v1798026519/12_lapkne.jpg"},
    {big:"1962",title:"A 1962 Datsun Bluebird Deluxe cost Rs. 9,700.",image:"https://res.cloudinary.com/dvvbfvvl1/image/upload/v1798026516/3_zmgceu.jpg"},
    {big:"1956",title:"Lata Mangeshkar on the cover of Vogue, March 1956.",image:"https://res.cloudinary.com/dvvbfvvl1/image/upload/v1798026516/2_zxw2tt.jpg"},
    {big:"1993",title:"The most iconic photograph: do you know the story behind it?",image:"https://res.cloudinary.com/dvvbfvvl1/image/upload/v1798026517/5_ah9clv.jpg"},
    {big:"9.19.13",title:"Nothing can satisfy a lusty mind: Srimad Bhagavatam 9.19.13.",image:"https://res.cloudinary.com/dvvbfvvl1/image/upload/v1798026521/18_yy5ehx.jpg"},
    {big:"UFO",title:"UFO-shaped carved rocks found in Iran.",image:"https://res.cloudinary.com/dvvbfvvl1/image/upload/v1798026521/20_thlu34.jpg"},
    {big:"🥜",title:"There is no butter in peanut butter.",image:"https://res.cloudinary.com/dvvbfvvl1/image/upload/v1798026631/18_ygihdv.png",old:true},
    {big:"226",title:"Koi, one of the world's most expensive fish, can live up to 226 years.",image:"https://res.cloudinary.com/dvvbfvvl1/image/upload/v1798026631/19_osuqta.png",old:true},
    {big:"🪱",title:"In ancient China, fever was treated with hot earthworm soup.",image:"https://res.cloudinary.com/dvvbfvvl1/image/upload/v1798026633/20_gvja2c.png",old:true},
    {big:"🍂",title:"Why leaves change colour in autumn.",image:"https://res.cloudinary.com/dvvbfvvl1/image/upload/v1798026650/21_aeit8q.png",old:true},
    {big:"Z",title:"The letter Z was removed from the alphabet for 200 years.",image:"https://res.cloudinary.com/dvvbfvvl1/image/upload/v1798026627/12_qqej8j.png",old:true},
    {big:"$25K",title:"The most expensive dish in the world: Grand Velas tacos, about $25,000.",image:"https://res.cloudinary.com/dvvbfvvl1/image/upload/v1798026628/13_fsxjkw.png",old:true},
    {big:"🍎",title:"An apple can last up to 10 months.",image:"https://res.cloudinary.com/dvvbfvvl1/image/upload/v1798026628/11_apucol.png",old:true},
    {big:"36 kg",title:"A tiger can eat more than 36 kg of meat in one meal.",image:"https://res.cloudinary.com/dvvbfvvl1/image/upload/v1798026629/16_obccxo.png",old:true},
    {big:"30,000",title:"A dragonfly eye has 30,000 lenses; a human eye has only one.",image:"https://res.cloudinary.com/dvvbfvvl1/image/upload/v1798026629/14_qk37nc.png",old:true},
    {big:"🐆",title:"A cheetah can accelerate faster than a race car.",image:"https://res.cloudinary.com/dvvbfvvl1/image/upload/v1798026630/15_vbaz0n.png",old:true},
    {big:"Barbie",title:"Barbie is named after her inventor's daughter, Barbara.",image:"https://res.cloudinary.com/dvvbfvvl1/image/upload/v1798026631/17_tmg7ic.png",old:true},
  ];
  return facts.map(({big,title,image,old},i)=>{
    const text=title;
    const cv=document.createElement("canvas");cv.width=800;cv.height=1000;const g=cv.getContext("2d");
    const bg=g.createLinearGradient(0,0,800,1000);bg.addColorStop(0,"#050304");bg.addColorStop(1,"#8d0a12");g.fillStyle=bg;g.fillRect(0,0,800,1000);
    g.textAlign="center";g.fillStyle="#ff4d55";g.font="800 190px system-ui,sans-serif";g.fillText(big,400,420);
    g.fillStyle="#fff";g.font="40px system-ui,sans-serif";let line="",y=560;
    for(const w of text.split(" ")){if(g.measureText(line+w).width>640){g.fillText(line.trim(),400,y);y+=58;line=""}line+=w+" "}
    g.fillText(line.trim(),400,y);g.font="600 30px system-ui,sans-serif";g.fillStyle="#b7a3a5";g.fillText("MR INFORMATIVE",400,930);
    return{file:"fact-sample-"+(i+1)+".png",title:text,src:image||cv.toDataURL("image/png"),likes:0,old:!!old};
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
  const key="liked:"+f.file;let liked=store.get(key)==="1",count=f.likes+(liked&&!f.live?1:0);
  const paint=()=>{like.textContent=(liked?"♥ ":"♡ ")+count;like.setAttribute("aria-pressed",liked);like.setAttribute("aria-label","Like, "+count+" so far")};
  paint();
  like.onclick=async()=>{
    if(liked)return;liked=true;count++;paint();
    try{if(f.live)count=await api("/rest/v1/rpc/like_fact",{img:f.file});store.set(key);paint()}
    catch{liked=false;count--;paint();note.textContent="Couldn't save your like. Try again."}
  };
  sh.onclick=()=>share(f,id,note);down.onclick=()=>download(f,note);
  acts.append(like,sh,down);fig.append(img,el("figcaption","",f.title),acts,note);return fig;
}
(async()=>{
  const grid=document.getElementById("facts-grid"),stat=document.getElementById("fstat");
  if(!grid||!stat)return;
  try{
    const list=[...sampleFacts(),...await fromCloud(liveFacts)];
    // cards marked old:true go to the separate "older posts" grid below
    const oldGrid=document.getElementById("old-facts-grid"),older=oldGrid?list.filter(f=>f.old):[];
    grid.append(...list.filter(f=>!older.includes(f)).map(card));
    // shuffle only the older posts, fresh on each visit (Fisher-Yates)
    for(let i=older.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[older[i],older[j]]=[older[j],older[i]]}
    if(older.length){oldGrid.append(...older.map(card));oldGrid.closest(".old-facts").hidden=false}
    showFact();
  }catch{grid.replaceChildren()}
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
  const links=[
    
    "https://youtube.com/shorts/YiJMM-MGPsc?si=CMh7sHhdh0bclRC5",
    "https://youtube.com/shorts/0gWCi_G_QBU?si=5RLQTtMMcficQl1V",
    "https://youtube.com/shorts/gwNsJV1_PNI?si=8BEyhd4r4x10_2PG",
    "https://youtube.com/shorts/X7NsGXUJVMI?si=0BCZMEZznBIJycK8",
    "https://youtube.com/shorts/dMusSTLmEfs?si=aGOX5eUHgOCVAL7l",
    "https://youtube.com/shorts/8XGENgvV9jg?si=giq8a7v1cVxjIfqU"
  ];
  return links.map(link=>{const video={short:true,link};return{...video,src:thumbUrl(video)}});
}
function videoCard(v){
  const a=document.createElement("a");a.className="vid";a.href=v.link;a.target="_blank";a.rel="noopener";
  const img=document.createElement("img");img.src=v.src;img.alt="";img.loading="lazy";
  a.append(img);
  if(v.title){const t=document.createElement("span");t.textContent=v.title;a.append(t)}
  return a;
}
{
  const row=document.getElementById("shorts-row");let timer=0,direction=1;
  row?.addEventListener("mouseenter",()=>{
    if(matchMedia("(pointer: coarse)").matches||timer)return;
    timer=setInterval(()=>{
      const end=row.scrollWidth-row.clientWidth;
      if(end<=0)return;
      if(row.scrollLeft>=end-4)direction=-1;
      else if(row.scrollLeft<=4)direction=1;
      row.scrollBy({left:direction*Math.max(140,row.clientWidth*.7),behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
    },2200);
  });
  row?.addEventListener("mouseleave",()=>{clearInterval(timer);timer=0});
}
(async()=>{
  const grid=document.getElementById("videos-grid"),stat=document.getElementById("vstat");
  if(!grid||!stat)return;
  try{
    const suppliedShorts=sampleVideos();
    const list=live?(await api("/rest/v1/videos?select=*&order=created_at.desc"))
      .filter(v=>/^https:\/\//.test(v.link||"")).map(v=>({...v,short:Boolean(v.is_short)||v.link.includes("/shorts/"),src:thumbUrl(v)})):suppliedShorts;
    const shortsList=live?[...suppliedShorts,...list.filter(v=>v.short&&!suppliedShorts.some(s=>s.link===v.link))]:suppliedShorts;
    const shorts=document.getElementById("shorts-row");
    shorts?.append(...shortsList.map(videoCard));
    grid.append(...list.filter(v=>!v.short).map(videoCard));
  }catch{grid.replaceChildren()}
})();

/* ===== 3D SHORTS: thumbnails are in images/3d. Replace DEMO_3D on each line with that Short's own link ===== */
{
  const DEMO_3D="https://www.youtube.com/@mr.informative/shorts"; // demo link, opens the channel's Shorts tab
  const SHORTS_3D=[
    {title:"Why do roads have these yellow strips?",img:"road-strips.jpg",link:DEMO_3D},
    {title:"What if you get the wrong blood?",img:"galat-khoon.jpg",link:DEMO_3D,home:true},
    {title:"Bihar 1981: India's deadliest train accident",img:"bihar-train-1981.jpg",link:DEMO_3D},
    {title:"Why does your stomach tickle on a swing ride?",img:"jhoola-gudgudi.jpg",link:DEMO_3D,home:true},
    {title:"Can welding light make you blind?",img:"welding-eyes.jpg",link:DEMO_3D},
    {title:"Why do runners start at different points?",img:"race-start.jpg",link:DEMO_3D},
    {title:"What is inside a pimple?",img:"pimple.jpg",link:DEMO_3D},
    {title:"Kalpana Chawla's last flight",img:"kalpana-chawla.jpg",link:DEMO_3D,home:true},
    {title:"The world's biggest cave: a 747 could fly in it",img:"biggest-cave-747.jpg",link:DEMO_3D,home:true},
    {title:"This is eating your teeth",img:"tooth-germs.jpg",link:DEMO_3D},
    {title:"₹5.78 crore looted from a moving train",img:"train-robbery-2016.jpg",link:DEMO_3D},
    {title:"Why do teeth decay?",img:"tooth-decay.jpg",link:DEMO_3D},
    {title:"Lane 1 vs lane 8: the 26 m difference",img:"race-start-2.jpg",link:DEMO_3D},
    {title:"Bihar 1981: the train that fell into the river",img:"bihar-train-1981-2.jpg",link:DEMO_3D},
    {title:"Where is the centre point of India?",img:"india-centre-point.jpg",link:DEMO_3D},
  ];
  const card3d=v=>videoCard({title:v.title,link:v.link,src:"images/3d/"+v.img});
  document.getElementById("grid-3d")?.append(...SHORTS_3D.map(card3d));
  document.getElementById("home-3d")?.append(...SHORTS_3D.filter(v=>v.home).map(card3d)); // home:true also shows it on the home page

  /* Home page: 3D wall of these thumbnails behind the hero. Neighbouring columns drift in opposite directions. */
  const wall=document.getElementById("wall");
  if(wall){
    const cols=innerWidth<700?7:13,each=7;
    wall.append(...Array.from({length:cols},(_,c)=>{
      const col=document.createElement("div"),strip=document.createElement("div");
      col.className="col";strip.className="strip";
      col.style.setProperty("--i",c-(cols-1)/2);
      col.style.setProperty("--at",(c*.37%1).toFixed(2));
      // every column holds its thumbnails twice, so the drift loops without a jump
      for(let i=0;i<each*2;i++){
        const img=document.createElement("img");
        img.alt="";img.decoding="async";
        img.src="images/3d/"+SHORTS_3D[(c*each+i%each)%SHORTS_3D.length].img;
        strip.append(img);
      }
      col.append(strip);
      return col;
    }));
    const bg=wall.parentElement;
    new IntersectionObserver(([e])=>bg.classList.toggle("paused",!e.isIntersecting)).observe(bg); // rest when scrolled away
    if(matchMedia("(hover:hover) and (prefers-reduced-motion:no-preference)").matches)addEventListener("pointermove",e=>{
      if(bg.classList.contains("paused"))return;
      wall.style.setProperty("--ry",((e.clientX/innerWidth-.5)*7).toFixed(2));
      wall.style.setProperty("--rx",((.5-e.clientY/innerHeight)*5).toFixed(2));
    },{passive:true});
  }
}

/* ===== EXCLUSIVE: rows come from the "stories" table. This table is public:
   never store the paid video link in it. ===== */
function razorpayUrl(u){
  try{const x=new URL(u);return x.protocol==="https:"&&/(^|\.)(razorpay\.com|razorpay\.me|rzp\.io)$/.test(x.hostname)?x.href:""}catch{return""}
}
function storyCard(v){
  const el=(t,cls,text)=>{const n=document.createElement(t);if(cls)n.className=cls;if(text)n.textContent=text;return n};
  const card=el("article","story-card"),body=el("div","body"),foot=el("div","foot");
  if(v.comingSoon){body.append(el("h3","",v.title),el("p","",v.about));card.append(body);return card}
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
  const grid=document.getElementById("stories-grid");
  if(!grid)return;
  // Duplicate an entry here to add another exclusive story later.
  const exclusiveStories=[
    {title:"Coming Soon...",about:"More exclusive stories are on the way.",comingSoon:true}
  ];
  grid.append(...exclusiveStories.map(storyCard));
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
  const src=(v.cover||"").startsWith("https://")?v.cover:c?SUPABASE_URL+"/storage/v1/object/public/covers/"+encodeURIComponent(c):"";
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
    // Edit each book independently. To add another, duplicate one object and change its fields.
    const sampleBooks=[
      {title:"Bhavishya Malika",about:"The future was already written. Read the Bhavishya Malika and see what's coming. Centuries ago, it was written. Today, it's unfolding. Discover what the Bhavishya Malika foretells about the age we're living in.",cover:"https://res.cloudinary.com/dvvbfvvl1/image/upload/v1777653051/1_1_ptvp5y.png",pdf:"",payment_link:"https://rzp.io/l/bmalika",sample:true},
      {title:"Black Magic",about:"Rituals, symbols and forbidden traditions. Uncover the shadowy side of the occult, if you dare to read on. Think twice before performing it.",cover:"https://res.cloudinary.com/dvvbfvvl1/image/upload/v1777653058/2_1_slex16.png",pdf:"",payment_link:"https://rzp.io/rzp/blackmagicmrinformative",sample:true},
      {title:"Kamasutra (ENG)",about:"Written over 1,500 years ago, still the world's most famous guide to love. Rediscover the Kamasutra, the art of intimacy, connection and living well.",cover:"https://res.cloudinary.com/dvvbfvvl1/image/upload/v1777653053/3_1_m9uoa5.png",pdf:"",payment_link:"https://rzp.io/rzp/kamasutrabymrinformative",sample:true}
    ];
    const cloud=await fromCloud(()=>api("/rest/v1/books?select=*&order=created_at.desc"));
    const list=[...sampleBooks,...cloud.filter(b=>!sampleBooks.some(s=>s.title===b.title))];
    grid.append(...list.map(bookCard));
  }catch{grid.replaceChildren();}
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
  const card=el("article",v.horizontal?"story-card horizontal-listing":"story-card"),body=el("div","body"),foot=el("div","foot"),note=el("p");
  note.setAttribute("aria-live","polite");
  const c=(v.image||"").trim();
  const src=v.sample||(c.startsWith("https://")?c:c?SUPABASE_URL+"/storage/v1/object/public/covers/"+encodeURIComponent(c):"");
  if(v.horizontal&&!src)card.classList.add("text-only");
  if(src){const img=el("img");img.alt="";img.loading="lazy";img.src=src;card.append(img)}
  body.append(el("h3","",v.title),el("p","",v.about));
  if(url){const a=el("a","btn red",label);a.href=url;a.target="_blank";a.rel="noopener";foot.append(a)}
  else{const b=el("button","btn red",label);b.type="button";b.onclick=()=>note.textContent=missing;foot.append(b)}
  body.append(foot,note);card.append(body);return card;
}
async function listing(name,table,samples,toCard,ready,empty,subtitle){
  const grid=document.getElementById(name+"-grid"),stat=document.getElementById(name+"-stat");
  if(!grid||!stat)return;
  try{
    const own=samples(),cloud=await fromCloud(()=>api("/rest/v1/"+table+"?select=*&order=created_at.desc"));
    const list=[...own,...cloud.filter(r=>!own.some(o=>o.title===r.title))];
    grid.append(...list.map(toCard));
    stat.textContent=subtitle||(list.length?ready:empty);
  }catch{stat.textContent="This list couldn't load. Refresh the page to try again."}
}
if(document.getElementById("development-grid"))listing("development","apps",
  // Edit each app independently. To add another, duplicate one object and change its fields.
  ()=>[
    {title:"Ridr",about:"A vehicle rental manager app.",image:"https://res.cloudinary.com/dvvbfvvl1/image/upload/v1797318501/app_icon_vaef26.png",link:"https://play.google.com/store/apps/details?id=com.mrinformative.ridr"},
    {title:"Binaural Beats",about:"Tune your brain to focus mode.",image:"https://res.cloudinary.com/dvvbfvvl1/image/upload/v1797318765/bb_yodk8w.png",link:"https://play.google.com/store/apps/details?id=com.vaibhavkumar.binauralbeats"},
    // {title:"Sample app 3",about:"A few lines about what this app does.",image:sampleImage("App 3",3),link:""}
  ],
  v=>listingCard(v,safeUrl(v.link),"Get app",live?"The link for this app isn't ready yet.":"Sample app. Your app link will open from this button."),
  "Apps I have built.","No apps listed yet. Check back soon.","Simple, useful apps you can download today");
if(document.getElementById("jobs-grid"))listing("jobs","jobs",
  // Edit each job independently. To add another, duplicate one object and change its fields.
  ()=>[
    {title:"Full-Time Social Media Creator",about:"Create engaging content for Mr Informative across Instagram, YouTube and other social platforms.\n\nWhat you’ll do:\n• Edit short-form videos, reels and longer videos.\n• Create thumbnails, graphics and social media posts.\n• Help plan content, write captions and keep up with trends.\n\nWhat you’ll need:\n• Hands-on experience with Adobe Premiere Pro and Photoshop.\n• Familiarity with tools such as After Effects, Canva or similar is a plus.\n• A strong eye for storytelling, design and social media trends.\n\nSalary:\n₹20,000 per month for the first 3 months, then ₹30,000 per month for the full-time role.",image:"",form_link:"https://forms.gle/YyL7xVw9m2VQWcio7",horizontal:true}
  ],
  v=>listingCard(v,safeUrl(v.form_link,/^(docs\.google\.com|forms\.gle)$/),"Apply now",live?"Applications aren't open for this job yet.":"Sample job. Your Google Form will open from this button."),
  "Open roles. Apply through the form.","No openings right now. Check back soon.");

/* ===== FOOTER: paste your links here ===== */
const INSTAGRAM="https://www.instagram.com/mrinformative/";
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
    n.append(g,t);social?.appendChild(n);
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

/* ===== macOS dock-style magnification for navbar links ===== */
(()=>{
  const nav=document.querySelector('nav[aria-label="Main"]'),box=document.getElementById("menu-links");
  if(!nav||!box)return;
  const items=[...box.querySelectorAll("a")];
  const MAX=0.32,RANGE=120,PAD=6; // extra scale at cursor, reach in px, gap kept from nav edge
  const ok=matchMedia("(hover:hover) and (min-width:921px) and (prefers-reduced-motion:no-preference)");
  let frame=0,x=null;
  const reset=()=>items.forEach(a=>a.style.transform="");
  function render(){
    frame=0;
    if(x===null||!ok.matches)return reset();
    const top=items[0].offsetTop;
    if(items.some(a=>a.offsetTop!==top))return reset(); // links wrapped onto two rows
    const m=items.map(a=>{
      const c=a.offsetLeft+a.offsetWidth/2,d=Math.abs(x-c);
      const t=Math.max(0,1-d/RANGE),s=1+MAX*(Math.cos((1-t)*Math.PI/2)**2);
      return{c,w:a.offsetWidth,s,e:(s-1)*a.offsetWidth};
    });
    let k=0;m.forEach((v,i)=>{if(Math.abs(x-v.c)<Math.abs(x-m[k].c))k=i});
    const shift=m.map(()=>0);
    for(let i=k-1,acc=m[k].e/2;i>=0;i--){acc+=m[i].e/2;shift[i]=-acc;acc+=m[i].e/2}
    for(let i=k+1,acc=m[k].e/2;i<m.length;i++){acc+=m[i].e/2;shift[i]=acc;acc+=m[i].e/2}
    // keep the spread inside the pill
    const nb=nav.getBoundingClientRect(),bb=box.getBoundingClientRect(),first=m[0],last=m[m.length-1];
    const leftEdge=bb.left+first.c-first.w/2+shift[0]-first.e/2,rightEdge=bb.left+last.c+last.w/2+shift[m.length-1]+last.e/2;
    const brand=nav.querySelector(".brand").getBoundingClientRect();
    const next=box.nextElementSibling; // account button sits after the links
    const minL=brand.right+PAD,maxR=(next?next.getBoundingClientRect().left:nb.right-14)-PAD;
    let fix=0;
    if(rightEdge>maxR)fix=maxR-rightEdge;
    if(leftEdge+fix<minL)fix=minL-leftEdge;
    items.forEach((a,i)=>a.style.transform=`translateX(${(shift[i]+fix).toFixed(1)}px) scale(${m[i].s.toFixed(3)})`);
  }
  const queue=()=>{if(!frame)frame=requestAnimationFrame(render)};
  box.addEventListener("mousemove",e=>{x=e.clientX-box.getBoundingClientRect().left;queue()});
  box.addEventListener("mouseleave",()=>{x=null;queue()});
  ok.addEventListener?.("change",()=>{x=null;queue()});
})();

/* ===== premium effects: tilt, glare, reveal, count-up, progress, cursor glow ===== */
(()=>{
  const still=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine=matchMedia("(hover:hover) and (pointer:fine)").matches;
  const CARDS=".fact,.vid,.story-card,.tile";

  // scroll progress bar
  const bar=document.createElement("div");bar.className="progress";bar.setAttribute("aria-hidden","true");document.body.appendChild(bar);
  const prog=()=>{const h=document.documentElement.scrollHeight-innerHeight;bar.style.setProperty("--p",h>0?Math.min(1,scrollY/h):0)};
  addEventListener("scroll",prog,{passive:true});addEventListener("resize",prog);prog();

  if(fine&&!still){
    // soft red light that follows the cursor
    const glow=document.createElement("div");glow.className="cursor-glow";glow.setAttribute("aria-hidden","true");document.body.appendChild(glow);
    let gx=0,gy=0,tx=0,ty=0,run=false;
    const step=()=>{gx+=(tx-gx)*.14;gy+=(ty-gy)*.14;glow.style.setProperty("--cx",gx+"px");glow.style.setProperty("--cy",gy+"px");
      if(Math.abs(tx-gx)+Math.abs(ty-gy)>.5)requestAnimationFrame(step);else run=false};
    addEventListener("pointermove",e=>{tx=e.clientX;ty=e.clientY;glow.classList.add("on");if(!run){run=true;requestAnimationFrame(step)}},{passive:true});
    document.addEventListener("pointerleave",()=>glow.classList.remove("on"));

    // 3D tilt on cards (the light position --mx/--my is already set above)
    const main=document.querySelector("main");
    main?.addEventListener("pointermove",e=>{
      const c=e.target.closest(CARDS);if(!c)return;
      const r=c.getBoundingClientRect(),px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;
      c.style.setProperty("--rx",(-py*8).toFixed(2)+"deg");c.style.setProperty("--ry",(px*10).toFixed(2)+"deg");
    });
    main?.addEventListener("pointerout",e=>{const c=e.target.closest(CARDS);if(c&&!c.contains(e.relatedTarget)){c.style.removeProperty("--rx");c.style.removeProperty("--ry")}});

    // hero deck tilt + moving glare
    const deck=document.getElementById("deck"),top=document.getElementById("dcard");
    if(deck&&top){
      deck.addEventListener("pointermove",e=>{
        const r=deck.getBoundingClientRect(),px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;
        deck.style.setProperty("--rx",((.5-py)*16).toFixed(2)+"deg");deck.style.setProperty("--ry",((px-.5)*18).toFixed(2)+"deg");
        top.style.setProperty("--gx",px*100+"%");top.style.setProperty("--gy",py*100+"%");
      });
      deck.addEventListener("pointerleave",()=>{["--rx","--ry"].forEach(p=>deck.style.removeProperty(p))});
    }
  }

  // reveal on scroll, including cards that load later
  if(still||!("IntersectionObserver" in window))return;
  const SEL="main h2,main .sub,.lede,.cta,.stats,.tile,.story blockquote,.story .txt,.end,"+CARDS+",.headline,.row,.news-feature,footer .fcol";
  const io=new IntersectionObserver(es=>es.forEach(en=>{
    if(!en.isIntersecting)return;
    const t=en.target;io.unobserve(t);t.classList.add("in");
    setTimeout(()=>{t.classList.remove("rv","in");t.style.removeProperty("--d")},900+(parseInt(t.style.getPropertyValue("--d"))||0));
  }),{rootMargin:"0px 0px -8% 0px",threshold:.08});
  const seen=new WeakSet();
  const scan=root=>{
    const list=[...(root.querySelectorAll?root.querySelectorAll(SEL):[])];
    if(root.matches?.(SEL))list.unshift(root);
    list.forEach(n=>{
      if(seen.has(n)||n.closest(".page[hidden]"))return;seen.add(n);
      const sibs=[...n.parentElement.children].filter(s=>s.matches(SEL));
      n.style.setProperty("--d",Math.min(sibs.indexOf(n),6)*70+"ms");
      n.classList.add("rv");io.observe(n);
    });
  };
  scan(document.body);
  new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>n.nodeType===1&&scan(n)))).observe(document.querySelector("main")||document.body,{childList:true,subtree:true});

  // count-up for the stats row
  document.querySelectorAll(".stats b").forEach(b=>{
    const m=b.textContent.trim().match(/^(\d+)(\D*)$/);if(!m||m[1].length===4)return; // skip years like 2016
    const end=+m[1],suf=m[2];
    const o=new IntersectionObserver(([en])=>{
      if(!en.isIntersecting)return;o.disconnect();
      const t0=performance.now(),D=1600;
      const tick=t=>{const k=Math.min(1,(t-t0)/D),e=1-Math.pow(1-k,3);b.textContent=Math.round(end*e)+suf;if(k<1)requestAnimationFrame(tick)};
      requestAnimationFrame(tick);
    });o.observe(b);
  });
})();

/* ===== global visit counter in the footer (free Abacus counter, no sign-up) ===== */
(()=>{
  const legal=document.querySelector("footer .legal"); // the home page has no footer: its visits are counted but not shown
  const NS="mrinformative-website",KEY="opens";
  const local=location.protocol==="file:"||/^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(location.hostname);
  let counted=false;try{counted=sessionStorage.getItem("mi-counted")==="1"}catch{}
  const hit=!local&&!counted; // count once per visit, not on every page change; never count local testing
  if(!legal&&!hit)return;
  fetch(`https://abacus.jasoncameron.dev/${hit?"hit":"get"}/${NS}/${KEY}`)
    .then(r=>{if(!r.ok)throw 0;return r.json()})
    .then(({value})=>{
      if(typeof value!=="number")return;
      if(hit)try{sessionStorage.setItem("mi-counted","1")}catch{}
      if(!legal)return;
      const box=document.createElement("span");box.className="visits";box.title="Total visits to this website";
      const n=document.createElement("b");box.append("👁 ",n,value===1?" visit worldwide":" visits worldwide");legal.append(box);
      const fmt=v=>Math.round(v).toLocaleString("en-IN");
      if(matchMedia("(prefers-reduced-motion: reduce)").matches)return n.textContent=fmt(value);
      const t0=performance.now();
      const tick=t=>{const k=Math.min(1,(t-t0)/1400);n.textContent=fmt(value*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(tick)};
      requestAnimationFrame(tick);
    })
    .catch(()=>{}); // if the counter service is down, show nothing
})();

/* ===== ACCOUNTS: sign up, log in, log out (Supabase Auth, uses SUPABASE_URL and SUPABASE_KEY above) ===== */
(()=>{
  const nav=document.querySelector('nav[aria-label="Main"]'),links=document.getElementById("menu-links");
  if(!nav||!links)return;
  const mk=(t,cls,text)=>{const n=document.createElement(t);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
  const nameOf=u=>u.user_metadata?.username||u.email?.split("@")[0]||"friend";

  // did we just arrive from the confirmation email? (read now, before Supabase clears the link)
  const back=new URLSearchParams(location.hash.slice(1)+"&"+location.search.slice(1));
  let justConfirmed=back.get("type")==="signup";
  const linkError=back.get("error_description");

  // navbar button, right after "Jobs"
  const btn=mk("button","acct");btn.type="button";btn.setAttribute("aria-haspopup","dialog");
  links.after(btn);

  // welcome bar under the navbar
  const bar=mk("section","welcome");bar.hidden=true;bar.setAttribute("aria-label","Welcome");

  nav.after(bar);

  // log in / sign up popup
  const dlg=mk("dialog","auth");dlg.setAttribute("aria-labelledby","auth-title");
  dlg.innerHTML=`<button type="button" class="auth-x" aria-label="Close">&times;</button>
  <div class="auth-view" data-view="out">
    <span class="auth-badge" aria-hidden="true"><i class="fas fa-user"></i></span>
    <h2 id="auth-title" class="auth-title">Join Mr Informative</h2>
    <p class="auth-sub">Log in or create a free account.</p>
    <div class="auth-tabs" role="tablist">
      <button type="button" role="tab" data-tab="login">Log in</button>
      <button type="button" role="tab" data-tab="signup">Sign up</button>
      <span class="auth-slider" aria-hidden="true"></span>
    </div>
    <form class="auth-form" novalidate>
      <label data-only="signup"><span>Username</span><input name="username" autocomplete="nickname" maxlength="20" placeholder="e.g. space_fan"></label>
      <label><span>Email</span><input name="email" type="email" autocomplete="email" placeholder="you@example.com"></label>
      <label><span>Password</span><input name="password" type="password" minlength="6" placeholder="At least 6 characters"></label>
      <p class="auth-msg" role="status" aria-live="polite"></p>
      <button class="auth-go" type="submit">Log in</button>
    </form>
    <a class="emp-link" href="https://vaibhavvkumarr.github.io/mr-informative-employee-login/"><i class="fas fa-briefcase" aria-hidden="true"></i><span class="emp-text">Employee Login</span><span class="emp-arrow" aria-hidden="true">→</span></a>
  </div>
  <div class="auth-view" data-view="in" hidden>
    <span class="auth-ava" aria-hidden="true"></span>
    <h2 class="auth-name"></h2>
    <p class="auth-mail"></p>
    <button type="button" class="auth-go auth-out">Log out</button>
  </div>`;
  document.body.append(dlg);
  const $=s=>dlg.querySelector(s),form=$(".auth-form"),msg=$(".auth-msg"),go=$(".auth-go");
  let mode="login",user=null;

  const say=(t,bad)=>{msg.textContent=t||"";msg.classList.toggle("bad",!!bad)};
  function setTab(m){
    mode=m;
    dlg.querySelectorAll("[data-tab]").forEach(b=>b.setAttribute("aria-selected",b.dataset.tab===m));
    $(".auth-tabs").dataset.on=m;
    form.querySelector("[data-only=signup]").hidden=m!=="signup";
    form.password.autocomplete=m==="signup"?"new-password":"current-password";
    go.textContent=m==="signup"?"Create account":"Log in";
    say("");
  }
  dlg.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>setTab(b.dataset.tab));
  setTab("login");

  // Supabase client, loaded only when the keys are filled in
  let client=null;
  const ready=!live?Promise.resolve(null):import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm")
    .then(m=>{client=m.createClient(SUPABASE_URL,SUPABASE_KEY);client.auth.onAuthStateChange((_e,s)=>show(s?.user||null));return client})
    .catch(()=>null);

  // welcome bar: shown for 4 s once per login (not on every page), then fades away
  const SEEN="mi-welcomed",SHOW_MS=4000,OUT_MS=750,calm=matchMedia("(prefers-reduced-motion: reduce)");
  let shownFor=null,byeTimer=0,left=0,started=0;
  function leave(){
    started=0;
    if(calm.matches){bar.hidden=true;return}
    bar.classList.add("bye");
    byeTimer=setTimeout(()=>{bar.hidden=true;bar.classList.remove("bye")},OUT_MS);
  }
  function run(){started=Date.now();clearTimeout(byeTimer);byeTimer=setTimeout(leave,left)}
  function hold(){if(!started)return;clearTimeout(byeTimer);left=Math.max(0,left-(Date.now()-started));started=0}
  // pause while hovered or focused (the countdown line pauses with it in CSS)
  bar.addEventListener("mouseenter",hold);bar.addEventListener("focusin",hold);
  const resume=()=>{if(!bar.hidden&&!bar.classList.contains("bye")&&!started&&!bar.matches(":hover,:focus-within"))run()};
  bar.addEventListener("mouseleave",resume);bar.addEventListener("focusout",()=>setTimeout(resume));
  // keep the bar just under the navbar wherever the page is scrolled
  const place=()=>{if(!bar.hidden)bar.style.setProperty("--wtop",Math.round(nav.getBoundingClientRect().bottom+10)+"px")};
  addEventListener("scroll",place,{passive:true});addEventListener("resize",place);
  // big "welcome aboard" popup, shown once right after the email is confirmed
  function hello(u,n){
    justConfirmed=false;
    try{sessionStorage.setItem(SEEN,u.id||u.email)}catch{} // the big popup replaces the small bar this time
    const d=mk("dialog","auth hello");d.setAttribute("aria-labelledby","hello-title");
    const h=greeting();
    d.innerHTML=`<button type="button" class="auth-x" aria-label="Close">&times;</button>
    <span class="hello-sparks" aria-hidden="true">${"<i></i>".repeat(14)}</span>
    <div class="auth-view">
      <span class="hello-ring" aria-hidden="true"><span class="auth-ava"></span></span>
      <span class="hello-tag"><i class="fas fa-circle-check" aria-hidden="true"></i> Email confirmed</span>
      <p class="hello-greet"></p>
      <h2 id="hello-title" class="hello-title">Welcome aboard, <span class="hello-name"></span>!</h2>
      <p class="auth-sub">Your Mr Informative account is ready. Thanks for joining a community that never stops asking <em>why</em>. A new fact is waiting for you every day.</p>
      <nav class="hello-go" aria-label="Start here">
        <a href="facts.html"><i class="fas fa-lightbulb" aria-hidden="true"></i>Facts</a>
        <a href="videos.html"><i class="fas fa-play" aria-hidden="true"></i>Videos</a>
        <a href="books.html"><i class="fas fa-book" aria-hidden="true"></i>Books</a>
        <a href="explore.html"><i class="fas fa-compass" aria-hidden="true"></i>Explore</a>
      </nav>
      <button type="button" class="auth-go">Start exploring</button>
    </div>`;
    d.querySelector(".auth-ava").textContent=n[0].toUpperCase();
    d.querySelector(".hello-name").textContent=n;
    d.querySelector(".hello-greet").textContent=h+"!";
    const close=()=>d.close();
    d.querySelector(".auth-x").onclick=close;d.querySelector(".auth-go").onclick=close;
    d.addEventListener("click",e=>{if(e.target===d)close()});
    d.addEventListener("close",()=>d.remove());
    document.body.append(d);dlg.open&&dlg.close();d.showModal();d.querySelector(".auth-go").focus();
  }
  function welcome(u,n){
    if(justConfirmed)return hello(u,n);
    const id=u.id||u.email;
    let seen=false;try{seen=sessionStorage.getItem(SEEN)===id}catch{}
    if(seen||shownFor===id)return;
    shownFor=id;try{sessionStorage.setItem(SEEN,id)}catch{}
    const ava=mk("span","w-ava",n[0].toUpperCase()),txt=mk("span","w-txt"),out=mk("button","w-out"),time=mk("span","w-time");
    ava.setAttribute("aria-hidden","true");time.setAttribute("aria-hidden","true");
    txt.append(mk("small",null,greeting()+","),mk("strong",null,n));
    out.type="button";out.append(mk("span",null,"Log out"));out.onclick=logout;
    bar.replaceChildren(mk("span","w-dot"),ava,txt,out,time);
    bar.classList.remove("bye");bar.hidden=false;place();
    left=SHOW_MS;run();
  }
  // let other parts of the page (Explore) know who is signed in
  const subs=new Set();
  window.miAuth={ready,get user(){return user},onChange(f){subs.add(f)},open(m){setTab(m||"signup");btn.onclick()}};
  function greeting(){const h=new Date().getHours();return h<5?"Up late":h<12?"Good morning":h<17?"Good afternoon":"Good evening"}
  function show(u){
    user=u;
    btn.replaceChildren();
    btn.classList.toggle("in",!!u);
    if(u){
      const n=nameOf(u);
      btn.setAttribute("aria-label","Your account, "+n);btn.title=n;
      btn.append(mk("span","acct-ava",n[0].toUpperCase()));
      welcome(u,n);
    }else{
      btn.setAttribute("aria-label","Log in or sign up");btn.title="Log in / Sign up";
      const i=mk("i","fas fa-user");i.setAttribute("aria-hidden","true");btn.append(i);
      clearTimeout(byeTimer);started=0;bar.hidden=true;bar.classList.remove("bye");bar.replaceChildren();shownFor=null;
      try{sessionStorage.removeItem(SEEN)}catch{}
    }
    if(dlg.open)view();
    subs.forEach(f=>{try{f(u)}catch{}});
  }
  function view(){
    $('[data-view="out"]').hidden=!!user;$('[data-view="in"]').hidden=!user;
    if(user){const n=nameOf(user);$(".auth-ava").textContent=n[0].toUpperCase();$(".auth-name").textContent=n;$(".auth-mail").textContent=user.email||""}
  }

  // show the saved session straight away, before the library finishes loading
  // (skipped when coming back from the email: the new session arrives from the link instead)
  if(!justConfirmed)try{
    for(let i=0;i<localStorage.length;i++){
      const k=localStorage.key(i);
      if(/^sb-.+-auth-token$/.test(k)){const s=JSON.parse(localStorage.getItem(k));if(s?.user)show(s.user);break}
    }
  }catch{}
  if(!user)show(null);

  btn.onclick=()=>{view();say("");dlg.showModal();if(!user)(mode==="signup"?form.username:form.email).focus()};
  $(".auth-x").onclick=()=>dlg.close();
  dlg.addEventListener("click",e=>{if(e.target===dlg)dlg.close()}); // click outside to close
  $(".auth-out").onclick=logout;

  // confirmation link expired or already used: say so and offer to log in
  if(linkError){
    history.replaceState(null,"",location.pathname);
    setTab("login");view();dlg.showModal();
    say(/expired|invalid/i.test(linkError)?"That confirmation link has expired or was already used. Try logging in, or sign up again for a new link.":linkError,1);
  }

  async function logout(){
    const c=await ready;
    if(c)await c.auth.signOut().catch(()=>{});
    show(null);dlg.close();
  }
  function friendly(err){
    const m=String(err?.message||err||"");
    if(/invalid login/i.test(m))return"Wrong email or password.";
    if(/not confirmed/i.test(m))return"Please confirm your email first. Check your inbox.";
    if(/already registered/i.test(m))return"This email already has an account. Log in instead.";
    if(/rate limit|too many/i.test(m))return"Too many tries. Please wait a minute and try again.";
    if(/fetch|network/i.test(m))return"Couldn't connect. Check your internet and try again.";
    return m||"Something went wrong. Please try again.";
  }

  form.onsubmit=async e=>{
    e.preventDefault();
    const email=form.email.value.trim(),pw=form.password.value,un=form.username.value.trim();
    if(mode==="signup"&&!/^[A-Za-z0-9_.]{3,20}$/.test(un))return say("Username: 3–20 letters, numbers, _ or .",1);
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return say("Enter a valid email address.",1);
    if(pw.length<6)return say("Password needs at least 6 characters.",1);
    go.disabled=true;say(mode==="signup"?"Creating your account…":"Logging in…");
    try{
      const c=await ready;
      if(!c)throw new Error(live?"Couldn't load the login service. Check your internet.":"Accounts aren't switched on yet. Add "+(!SUPABASE_URL&&!SUPABASE_KEY?"SUPABASE_URL and SUPABASE_KEY":!SUPABASE_URL?"SUPABASE_URL":"SUPABASE_KEY")+" in script.js.");
      if(mode==="signup"){
        const options={data:{username:un}};
        if(SITE_URL)options.emailRedirectTo=SITE_URL;
        else if(/^https?:$/.test(location.protocol))options.emailRedirectTo=location.href.split(/[?#]/)[0];
        const {data,error}=await c.auth.signUp({email,password:pw,options});
        if(error)throw error;
        if(data.user&&data.user.identities?.length===0)throw new Error("already registered");
        if(data.session){show(data.user);dlg.close()}
        else{form.reset();setTab("login");say("Almost done! We sent a confirmation link to "+email+". Open it, then log in.")}
      }else{
        const {data,error}=await c.auth.signInWithPassword({email,password:pw});
        if(error)throw error;
        show(data.user);form.reset();dlg.close();
      }
    }catch(err){say(friendly(err),1)}
    finally{go.disabled=false}
  };
})();

/* ===== LOGO STORY: paste image links here to show them like an Instagram story ===== */
const STORY_IMAGES=[
  "https://picsum.photos/seed/mrinformative1/1080/1920",   // TEST image: replace with your own link
  "https://picsum.photos/seed/mrinformative2/1600/900",    // TEST image: replace or delete this line
  // e.g. https://xhisjdpgrwoldwjeapsl.supabase.co/storage/v1/object/public/covers/story.jpg
];
const STORY_SECONDS=5;   // how long each image stays
/* ================================================================================== */
(()=>{
  const list=STORY_IMAGES.map(s=>String(s||"").trim()).filter(Boolean);
  const brand=document.querySelector('nav[aria-label="Main"] .brand');
  if(!brand||!list.length)return;
  const mk=(t,cls)=>{const n=document.createElement(t);if(cls)n.className=cls;return n};
  const KEY="mi-story-seen",SIG=list.join("|"),MS=Math.max(1,STORY_SECONDS)*1000;
  const seen=()=>{try{return localStorage.getItem(KEY)===SIG}catch{return false}};
  brand.classList.add("has-story");brand.classList.toggle("seen",seen());
  brand.setAttribute("aria-label","View Mr Informative story");brand.setAttribute("aria-haspopup","dialog");
  new Image().src=list[0]; // preload

  // viewer
  const dlg=mk("dialog","sv");dlg.setAttribute("aria-label","Story");
  const frame=mk("div","sv-frame"),bg=mk("img","sv-bg"),img=mk("img","sv-img"),bars=mk("div","sv-bars"),head=mk("div","sv-head");
  const ava=mk("img","sv-ava"),name=mk("strong","sv-name"),x=mk("button","sv-x"),spin=mk("span","sv-spin");
  bg.alt="";bg.setAttribute("aria-hidden","true");img.alt="Story image";
  ava.src=brand.querySelector("img")?.src||"";ava.alt="";
  name.textContent="mr.informative";
  x.type="button";x.setAttribute("aria-label","Close story");x.textContent="×";
  const fills=list.map(()=>{const b=mk("span"),f=mk("i");b.append(f);bars.append(b);return f});
  head.append(ava,name,x);
  frame.tabIndex=-1;frame.autofocus=true; // focus the story itself on open, not the close button
  frame.append(bg,img,spin,bars,head);dlg.append(frame);document.body.append(dlg);

  let at=0,timer=0,left=MS,started=0,downAt=0;
  function fill(f,state){f.className=state;if(state==="on"){f.style.animation="none";f.offsetWidth;f.style.animation=""}}
  function run(){started=Date.now();clearTimeout(timer);timer=setTimeout(()=>go(at+1),left);frame.classList.remove("held")}
  function hold(){if(started){clearTimeout(timer);left=Math.max(0,left-(Date.now()-started));started=0}frame.classList.add("held")}
  function go(i){
    if(i>=list.length)return dlg.close();
    at=Math.max(0,i);clearTimeout(timer);started=0;left=MS;
    fills.forEach((f,j)=>fill(f,j<at?"done":j===at?"wait":""));
    frame.classList.add("loading");frame.classList.remove("held");
    const src=list[at];
    img.onload=()=>{if(list[at]!==src)return;frame.classList.remove("loading");fill(fills[at],"on");run()};
    img.onerror=()=>{if(list[at]===src)go(at+1)}; // broken link: skip it
    bg.src=src;img.src=src;
    if(list[at+1])new Image().src=list[at+1];
  }
  function open(){dlg.style.setProperty("--sv-dur",MS+"ms");dlg.showModal();go(0)}
  dlg.addEventListener("close",()=>{
    clearTimeout(timer);started=0;img.removeAttribute("src");bg.removeAttribute("src");
    try{localStorage.setItem(KEY,SIG)}catch{}
    brand.classList.add("seen");brand.focus({preventScroll:true});
  });

  brand.addEventListener("click",e=>{e.preventDefault();open()});
  x.addEventListener("click",()=>dlg.close());
  // tap right = next, tap left = back, press and hold = pause
  frame.addEventListener("pointerdown",e=>{if(e.target.closest(".sv-x"))return;downAt=Date.now();hold()});
  frame.addEventListener("pointerup",e=>{
    if(!downAt||e.target.closest(".sv-x"))return;
    const quick=Date.now()-downAt<250;downAt=0;
    if(frame.classList.contains("loading"))return;
    if(!quick)return run();
    const r=frame.getBoundingClientRect();
    go(e.clientX<r.left+r.width/3?at-1:at+1);
  });
  frame.addEventListener("pointercancel",()=>{downAt=0;if(!frame.classList.contains("loading"))run()});
  dlg.addEventListener("click",e=>{if(e.target===dlg)dlg.close()}); // click the dark area to close
  dlg.addEventListener("keydown",e=>{if(e.key==="ArrowRight")go(at+1);else if(e.key==="ArrowLeft")go(at-1)});
  document.addEventListener("visibilitychange",()=>{if(!dlg.open||frame.classList.contains("loading"))return;document.hidden?hold():run()});
})();

/* ===== SHORTS ROW: side arrows, edge fade and page dots instead of a scrollbar ===== */
(()=>{
  const row=document.getElementById("shorts-row");if(!row)return;
  const smooth=()=>matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth";
  const wrap=document.createElement("div");wrap.className="shorts-wrap at-start";
  row.before(wrap);wrap.append(row);
  const arrow=(dir,label)=>{
    const b=document.createElement("button");b.type="button";b.className="sh-arrow "+(dir<0?"prev":"next");b.setAttribute("aria-label",label);
    b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(dir<0?"M15 5l-7 7 7 7":"M9 5l7 7-7 7")+'"/></svg>';
    b.onclick=()=>row.scrollBy({left:dir*row.clientWidth*.8,behavior:smooth()});
    return b;
  };
  wrap.append(arrow(-1,"Previous Shorts"),arrow(1,"Next Shorts"));
  const dots=document.createElement("div");dots.className="sh-dots";wrap.after(dots);
  let pages=0,frame=0;
  function update(){
    frame=0;
    const max=row.scrollWidth-row.clientWidth;
    wrap.classList.toggle("at-start",row.scrollLeft<=4);
    wrap.classList.toggle("at-end",max<=4||row.scrollLeft>=max-4);
    const n=max>4?Math.ceil(row.scrollWidth/row.clientWidth-.05):0;
    if(n!==pages){
      pages=n;
      dots.replaceChildren(...Array.from({length:n},(_,i)=>{
        const d=document.createElement("button");d.type="button";d.setAttribute("aria-label","Shorts, part "+(i+1)+" of "+n);
        d.onclick=()=>row.scrollTo({left:n>1?i/(n-1)*(row.scrollWidth-row.clientWidth):0,behavior:smooth()});
        return d;
      }));
    }
    const on=pages>1?Math.round(row.scrollLeft/max*(pages-1)):0;
    [...dots.children].forEach((d,i)=>d.toggleAttribute("aria-current",i===on));
  }
  const queue=()=>{if(!frame)frame=requestAnimationFrame(update)};
  row.addEventListener("scroll",queue,{passive:true});
  addEventListener("resize",queue);
  new MutationObserver(queue).observe(row,{childList:true});
  update();
})();

/* ===== EXPLORE: community posts (tables come from explore.sql) ===== */
(()=>{
  const feed=document.getElementById("feed"),composer=document.getElementById("composer");
  if(!feed||!composer)return;
  const stat=document.getElementById("feed-stat"),more=document.getElementById("feed-more"),auth=window.miAuth;
  const MAX=280,PAGE=20,COLS="id,user_id,username,body,likes,created_at";
  const mk=(t,cls,text)=>{const n=document.createElement(t);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
  const nameOf=u=>u?.user_metadata?.username||u?.email?.split("@")[0]||"you";
  const hue=s=>[...String(s)].reduce((h,c)=>(h*31+c.charCodeAt(0))%360,7);
  const busy=b=>feed.setAttribute("aria-busy",b);
  if(!auth||!live){stat.textContent="The community feed isn't switched on yet.";busy(false);return}
  let client=null,me=null,oldest=null,loading=false;const liked=new Set();

  function ago(iso){
    const d=new Date(iso),s=(Date.now()-d)/1000;
    if(s<45)return"now";if(s<3600)return Math.round(s/60)+"m";if(s<86400)return Math.round(s/3600)+"h";if(s<604800)return Math.round(s/86400)+"d";
    return d.toLocaleDateString("en-IN",{day:"numeric",month:"short",...(d.getFullYear()!==new Date().getFullYear()&&{year:"numeric"})});
  }
  function avatar(name){const a=mk("span","xp-ava",(name||"?")[0].toUpperCase());a.style.setProperty("--h",hue(name));a.setAttribute("aria-hidden","true");return a}
  function friendly(err){
    const m=String(err?.message||err||"");
    if(/wait a few seconds/i.test(m))return"Please wait a few seconds before posting again.";
    if(/row-level security|JWT|sign in/i.test(m))return"Please log in again to post.";
    if(/check constraint|char_length/i.test(m))return"Posts can be 1 to "+MAX+" characters.";
    if(/fetch|network/i.test(m))return"Couldn't connect. Check your internet and try again.";
    return"Something went wrong. Please try again.";
  }
  const missingTable=e=>/PGRST205|42P01|does not exist|schema cache/i.test((e?.code||"")+" "+(e?.message||""));

  /* composer */
  function renderComposer(){
    composer.replaceChildren();
    if(!me){
      const box=mk("div","xp-join"),txt=mk("div","xp-join-txt"),acts=mk("div","xp-join-acts");
      txt.append(mk("strong",null,"Join the conversation"),mk("span",null,"Sign up free to post, like and be part of the community."));
      const su=mk("button","btn red","Sign up to post"),li=mk("button","xp-link","Log in");
      su.type=li.type="button";su.onclick=()=>auth.open("signup");li.onclick=()=>auth.open("login");
      acts.append(su,li);box.append(txt,acts);composer.append(box);return;
    }
    const n=nameOf(me),form=mk("form","xp-form"),ta=mk("textarea"),foot=mk("div","xp-form-foot"),count=mk("span","xp-count"),go=mk("button","btn red","Post"),msg=mk("p","xp-msg");
    ta.name="body";ta.rows=3;ta.maxLength=MAX;ta.placeholder="What's on your mind, "+n+"?";ta.setAttribute("aria-label","Write a post");
    go.type="submit";msg.setAttribute("role","status");
    const upd=()=>{const left=MAX-ta.value.length;count.textContent=left;count.classList.toggle("low",left<=20);go.disabled=!ta.value.trim()};
    ta.addEventListener("input",()=>{upd();ta.style.height="auto";ta.style.height=ta.scrollHeight+"px"});
    ta.addEventListener("keydown",e=>{if(e.key==="Enter"&&(e.ctrlKey||e.metaKey)){e.preventDefault();form.requestSubmit()}});
    const fields=mk("div","xp-fields");fields.append(ta);
    foot.append(mk("span","xp-hint","Ctrl + Enter to post"),count,go);
    form.append(avatar(n),fields,foot,msg);
    form.onsubmit=async e=>{
      e.preventDefault();const body=ta.value.trim();if(!body)return;
      if(!client)client=await auth.ready;if(!client){msg.textContent="Couldn't connect. Refresh the page and try again.";msg.classList.add("bad");return}
      go.disabled=true;go.textContent="Posting…";msg.textContent="";msg.classList.remove("bad");
      try{
        const {data,error}=await client.from("posts").insert({body}).select(COLS).single();
        if(error)throw error;
        ta.value="";ta.style.height="";upd();
        stat.textContent="";const c=card(data);c.classList.add("xp-new");feed.prepend(c);
      }catch(err){msg.textContent=missingTable(err)?"The community feed isn't set up yet.":friendly(err);msg.classList.add("bad")}
      finally{go.textContent="Post";upd()}
    };
    upd();composer.append(form);
  }

  /* one post */
  function card(p){
    const art=mk("article","xp-post"),main=mk("div","xp-main"),head=mk("div","xp-head"),acts=mk("div","xp-acts");
    art.dataset.id=p.id;
    const time=mk("time","xp-time",ago(p.created_at));time.dateTime=p.created_at;time.title=new Date(p.created_at).toLocaleString("en-IN");
    head.append(mk("strong","xp-name",p.username||"member"),mk("span","xp-sep","·"),time);
    const like=mk("button","xp-like");like.type="button";
    let n=p.likes||0;
    const paint=()=>{const on=liked.has(p.id);like.replaceChildren(mk("span","xp-heart",on?"♥":"♡"),mk("span",null,String(n)));like.classList.toggle("on",on);like.setAttribute("aria-pressed",on);like.setAttribute("aria-label",(on?"Unlike":"Like")+", "+n+(n===1?" like":" likes"))};
    paint();
    like.onclick=async()=>{
      if(!me)return auth.open("signup");
      const on=!liked.has(p.id);on?liked.add(p.id):liked.delete(p.id);n+=on?1:-1;paint();
      if(on){like.classList.remove("pop");like.offsetWidth;like.classList.add("pop")}
      const q=on?client.from("post_likes").insert({post_id:p.id}):client.from("post_likes").delete().eq("post_id",p.id).eq("user_id",me.id);
      const {error}=await q;
      if(error&&!/duplicate/i.test(error.message)){on?liked.delete(p.id):liked.add(p.id);n+=on?-1:1;paint()}
    };
    acts.append(like);
    if(me&&p.user_id===me.id){
      const del=mk("button","xp-del","Delete");del.type="button";del.setAttribute("aria-label","Delete your post");
      del.onclick=async()=>{
        if(!confirm("Delete this post? This can't be undone."))return;
        del.disabled=true;
        const {error}=await client.from("posts").delete().eq("id",p.id);
        if(error){del.disabled=false;alert("Couldn't delete the post. Please try again.");return}
        art.classList.add("xp-gone");setTimeout(()=>{art.remove();if(!feed.children.length)stat.textContent="No posts yet. Be the first to share something!"},350);
      };
      acts.append(del);
    }
    main.append(head,mk("p","xp-body",p.body),acts);
    art.append(avatar(p.username),main);
    return art;
  }

  /* feed */
  async function load(reset){
    if(loading)return;loading=true;busy(true);more.disabled=true;
    if(reset){oldest=null;liked.clear()}
    try{
      let q=client.from("posts").select(COLS).order("created_at",{ascending:false}).limit(PAGE);
      if(oldest)q=q.lt("created_at",oldest);
      const {data,error}=await q;if(error)throw error;
      if(me&&data.length){
        const {data:mine}=await client.from("post_likes").select("post_id").in("post_id",data.map(p=>p.id));
        (mine||[]).forEach(r=>liked.add(r.post_id));
      }
      if(reset)feed.replaceChildren();
      feed.append(...data.map(card));
      oldest=data.length?data[data.length-1].created_at:oldest;
      more.hidden=data.length<PAGE;
      stat.textContent=feed.children.length?"":"No posts yet. Be the first to share something!";
    }catch(err){
      stat.textContent=missingTable(err)?"The community feed isn't set up yet. Check back soon.":"Posts couldn't load. Refresh the page to try again.";
    }finally{loading=false;busy(false);more.disabled=false}
  }
  more.onclick=()=>load(false);
  setInterval(()=>feed.querySelectorAll("time.xp-time").forEach(t=>t.textContent=ago(t.dateTime)),60000);

  auth.ready.then(c=>{
    if(!c){stat.textContent="Couldn't connect to the community feed. Refresh the page to try again.";busy(false);return}
    client=c;me=auth.user;renderComposer();load(true);
    auth.onChange(u=>{if((u?.id||null)===(me?.id||null))return;me=u;renderComposer();load(true)});
  });
  renderComposer();
})();

/* ===== ARENA: edit your challenges here =====
   Fields: title, about, prize (optional), ends ("YYYY-MM-DD", optional),
   link (where "Take part" goes: a page of this site like "explore.html", or an https:// link; optional) */
const CHALLENGES=[
  {title:"Mr Informative Rocks",about:"Sign up, then post “Mr Informative rocks” on the Explore page. 5 random winners will win wireless speakers!",prize:"5 wireless speakers",ends:"2027-01-23",link:"explore.html"},
  // {title:"Fact Hunt",about:"Find the most surprising fact about space and post it on Explore.",prize:"₹1,000",ends:"2027-02-28",link:"https://forms.gle/..."},
];
/* ============================================= */
(()=>{
  const box=document.getElementById("challenges");
  if(!box)return;
  const mk=(t,cls,text)=>{const n=document.createElement(t);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
  const empty=(icon,title,text)=>{const e=mk("div","ar-empty"),i=mk("i","fas "+icon);i.setAttribute("aria-hidden","true");e.append(i,mk("strong",null,title),mk("span",null,text));return e};
  function endsLabel(d){
    if(!d)return null;
    const end=new Date(d+"T23:59:59"),days=Math.ceil((end-Date.now())/864e5);
    if(isNaN(end))return null;
    if(days<0)return["Ended","over"];
    if(days===0)return["Ends today","soon"];
    return[days===1?"1 day left":days+" days left",days<=3?"soon":""];
  }
  // open challenges first, ended ones after
  const list=CHALLENGES.filter(c=>c&&c.title).map(c=>({...c,_e:endsLabel(c.ends)}))
    .sort((a,b)=>(a._e?.[1]==="over")-(b._e?.[1]==="over"));
  if(!list.length)box.append(empty("fa-flag-checkered","No challenges live right now","New challenges are coming soon. Check back here."));
  for(const c of list){
    const card=mk("article","ar-card"),top=mk("div","ar-top"),foot=mk("div","ar-foot");
    const over=c._e?.[1]==="over";if(over)card.classList.add("over");
    top.append(mk("span","ar-tag "+(c._e?.[1]||""),c._e?.[0]||"Open"));
    if(c.prize){const p=mk("span","ar-prize"),i=mk("i","fas fa-trophy");i.setAttribute("aria-hidden","true");p.append(i," "+c.prize);top.append(p)}
    card.append(top,mk("h3",null,c.title),mk("p",null,c.about||""));
    if(c.ends&&!over){const d=new Date(c.ends+"T00:00:00");if(!isNaN(d))card.append(mk("span","ar-date","Open till "+d.toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric"})))}
    const link=String(c.link||"").trim(),ext=/^https:\/\//.test(link),inner=/^[\w-]+\.html(#[\w-]*)?$/.test(link);
    if(over)foot.append(mk("span","ar-done","This challenge has ended"));
    else if(ext||inner){const a=mk("a","btn red","Take part");a.href=link;if(ext){a.target="_blank";a.rel="noopener"}foot.append(a)}
    else foot.append(mk("span","ar-done","Details coming soon"));
    card.append(foot);box.append(card);
  }
})();

/* ===== ARENA: previous winners. Paste a photo link and the winner's name =====
   Fields: name, image (photo link), prize (what they won, optional), challenge (which challenge, optional) */
const PREVIOUS_WINNERS=[
  // {name:"Riya Sharma",image:"https://res.cloudinary.com/.../riya.jpg",prize:"Wireless speaker",challenge:"Mr Informative Rocks"},
];
/* ============================================================================ */
(()=>{
  const box=document.getElementById("winners");if(!box)return;
  const mk=(t,cls,text)=>{const n=document.createElement(t);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
  const list=PREVIOUS_WINNERS.filter(w=>w&&w.name);
  if(!list.length){
    const e=mk("div","ar-empty"),i=mk("i","fas fa-medal");i.setAttribute("aria-hidden","true");
    e.append(i,mk("strong",null,"Winners will appear here"),mk("span",null,"Take part in a challenge and you could be next!"));
    box.append(e);return;
  }
  for(const w of list){
    const fig=mk("figure","ar-winner"),ph=mk("div","ar-photo"),cap=mk("figcaption");
    const src=String(w.image||"").trim();
    const initial=()=>{ph.replaceChildren(mk("span","ar-initial",w.name[0].toUpperCase()))};
    if(src){const img=mk("img");img.src=src;img.alt="Photo of "+w.name;img.loading="lazy";img.onerror=initial;ph.append(img)}else initial();
    ph.append(mk("span","ar-badge","🏆"));
    cap.append(mk("strong","ar-wname",w.name));
    if(w.prize)cap.append(mk("span","ar-wprize",w.prize));
    if(w.challenge)cap.append(mk("span","ar-wchal",w.challenge));
    fig.append(ph,cap);box.append(fig);
  }
})();
