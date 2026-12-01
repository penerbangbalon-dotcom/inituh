/* Orbit: ui6.js (batch 6, dimuat setelah ui5.js)
   Kamera di dalam obrolan: foto & video langsung, filter ala TikTok (geser kiri/kanan atau pilih di bawah),
   flash, pewaktu hitung mundur, garis bantu, kecerahan, ganti kamera, dan galeri. Hasil dikirim lewat upl() milik app.js. */

Object.assign(IC,{
  bolt:"M7 2v11h3v9l7-12h-4l4-8z",
  boltoff:"M17 10h-4l4-8H7v2.17l9.6 9.6L17 10zM3.27 3L2 4.27l5 5V13h3v9l3.58-6.14L17.73 20 19 18.73 3.27 3z",
  grid:"M20 2H4a2 2 0 00-2 2v16a2 2 0 002 2h16a2 2 0 002-2V4a2 2 0 00-2-2zM8 20H4v-4h4v4zm0-6H4v-4h4v4zm0-6H4V4h4v4zm6 12h-4v-4h4v4zm0-6h-4v-4h4v4zm0-6h-4V4h4v4zm6 12h-4v-4h4v4zm0-6h-4v-4h4v4zm0-6h-4V4h4v4z",
  sun:"M20 8.69V4h-4.69L12 .69 8.69 4H4v4.69L.69 12 4 15.31V20h4.69L12 23.31 15.31 20H20v-4.69L23.31 12 20 8.69zM12 18a6 6 0 110-12 6 6 0 010 12zm0-10a4 4 0 100 8 4 4 0 000-8z",
  flip:"M12 6v3l4-4-4-4v3c-4.42 0-8 3.58-8 8 0 1.57.46 3.03 1.24 4.26L6.7 14.8A5.87 5.87 0 016 12c0-3.31 2.69-6 6-6zm6.76 1.74L17.3 9.2c.44.84.7 1.79.7 2.8 0 3.31-2.69 6-6 6v-3l-4 4 4 4v-3c4.42 0 8-3.58 8-8 0-1.57-.46-3.03-1.24-4.26z",
  wand:"M7.5 5.6L10 7 8.6 4.5 10 2 7.5 3.4 5 2l1.4 2.5L5 7zm12 9.8L17 14l1.4 2.5L17 19l2.5-1.4L22 19l-1.4-2.5L22 14zM22 2l-2.5 1.4L17 2l1.4 2.5L17 7l2.5-1.4L22 7l-1.4-2.5zm-7.63 5.29a1 1 0 00-1.41 0L1.29 18.96a1 1 0 000 1.41l2.34 2.34c.39.39 1.02.39 1.41 0L16.7 11.05a1 1 0 000-1.41l-2.33-2.35zm-1.03 5.49l-2.12-2.12 2.44-2.44 2.12 2.12-2.44 2.44z"
});

/* ----- daftar filter: f = filter CSS (dipakai di pratinjau dan kanvas), t = [warna, mode campur], v = vinyet ----- */
const CF=[
  {id:"normal",n:"Asli",f:""},
  {id:"cerah",n:"Cerah",f:"brightness(1.1) contrast(1.05) saturate(1.25)"},
  {id:"halus",n:"Halus",f:"blur(.7px) brightness(1.08) contrast(.95) saturate(1.12)",t:["rgba(255,190,200,.18)","soft-light"]},
  {id:"hangat",n:"Hangat",f:"sepia(.25) saturate(1.3) brightness(1.05)",t:["rgba(255,150,40,.22)","soft-light"]},
  {id:"dingin",n:"Dingin",f:"saturate(1.1) hue-rotate(-12deg) brightness(1.03)",t:["rgba(40,120,255,.25)","soft-light"]},
  {id:"retro",n:"Retro",f:"sepia(.5) contrast(.92) saturate(1.3) hue-rotate(-12deg)",v:1},
  {id:"drama",n:"Drama",f:"contrast(1.35) saturate(1.35) brightness(.95)",v:1},
  {id:"pudar",n:"Pudar",f:"contrast(.85) brightness(1.1) saturate(.8)",t:["rgba(255,255,255,.12)","screen"]},
  {id:"mono",n:"Mono",f:"grayscale(1) contrast(1.1)"},
  {id:"noir",n:"Noir",f:"grayscale(1) contrast(1.45) brightness(.9)",v:1},
  {id:"neon",n:"Neon",f:"saturate(1.8) contrast(1.15) hue-rotate(-30deg)",t:["rgba(168,85,247,.28)","overlay"]},
  {id:"cyber",n:"Cyber",f:"saturate(1.6) contrast(1.2) hue-rotate(165deg)",t:["rgba(34,211,238,.25)","overlay"]},
  {id:"senja",n:"Senja",f:"sepia(.3) saturate(1.7) hue-rotate(-18deg) brightness(1.05)",t:["rgba(255,90,60,.28)","soft-light"]},
  {id:"mimpi",n:"Mimpi",f:"blur(1px) brightness(1.15) saturate(1.3)",t:["rgba(190,140,255,.25)","soft-light"]}
];
const CAMMAX=60;
let CM=null;
const cq=s=>document.querySelector(s);

function camEnsure(){
  if(cq("#cam"))return;
  document.body.insertAdjacentHTML("beforeend",`<div id="cam" class="ov cam" hidden>
    <div class="cm-stage" id="camst">
      <video id="camv" autoplay playsinline muted disableremoteplayback poster="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"></video>
      <div class="cm-tint" id="camtint"></div><div class="cm-vig" id="camvig"></div>
      <div class="cm-grid" id="camgrid" hidden></div>
      <div class="cm-fl" id="camfl"></div>
      <div class="cm-ct" id="camct" hidden></div>
      <div class="cm-fn" id="camfn"></div>
      <img id="camimg" class="cm-rv" alt="" hidden><video id="camrvv" class="cm-rv" playsinline controls hidden></video>
    </div>
    <div class="cm-top" id="camtop">
      <button class="cm-b" type="button" onclick="camClose()" aria-label="Tutup">${ic("close",26)}</button>
      <span class="cm-rt" id="camrt" hidden><i></i><b id="camrtt">0:00</b></span>
      <div class="cm-set">
        <button class="cm-b" id="camflb" type="button" onclick="camFlash()" aria-label="Flash"></button>
        <button class="cm-b" id="camtmb" type="button" onclick="camTimer()" aria-label="Pewaktu">${ic("timer",24)}<em id="camtmv"></em></button>
        <button class="cm-b" id="camrab" type="button" onclick="camRatio()" aria-label="Ukuran bingkai"></button>
        <button class="cm-b" id="camgdb" type="button" onclick="camGrid()" aria-label="Garis bantu">${ic("grid",22)}</button>
        <button class="cm-b" id="cambrb" type="button" onclick="camBrTog()" aria-label="Kecerahan">${ic("sun",24)}</button>
      </div>
    </div>
    <div class="cm-br" id="cambr" hidden>${ic("sun",18)}<input type="range" id="cambri" min="70" max="140" value="100" oninput="camBright(this.value)"></div>
    <div class="cm-bot" id="cambot">
      <div class="cm-fs" id="camfs"></div>
      <div class="cm-row">
        <button class="cm-b big" type="button" onclick="cq('#camgal').click()" aria-label="Galeri">${ic("photo",28)}</button>
        <button class="cm-sh" id="camsh" type="button" onclick="camShoot()" aria-label="Ambil"></button>
        <button class="cm-b big" type="button" onclick="camFlip()" aria-label="Ganti kamera">${ic("flip",28)}</button>
      </div>
      <div class="cm-md"><button type="button" data-m="video" onclick="camMode('video')">Video</button><button type="button" data-m="foto" onclick="camMode('foto')">Foto</button></div>
    </div>
    <div class="cm-rev" id="camrev" hidden>
      <button class="g" type="button" onclick="camRetake()">${ic("close",20)} Ulangi</button>
      <button type="button" onclick="camSend()">${ic("send",20)} Kirim</button>
    </div>
    <input type="file" id="camgal" accept="image/*,video/*" hidden onchange="camGallery(this)">
  </div>`);
  cq("#camfs").innerHTML=CF.map((f,i)=>`<button class="cm-f" type="button" data-i="${i}" onclick="camPick(${i},true)"><span class="sw" style="filter:${f.f||"none"}"></span><small>${f.n}</small></button>`).join("");
  cq("#camv").addEventListener("playing",()=>cq("#camv").classList.add("live"));
  cq("#camv").addEventListener("emptied",()=>cq("#camv").classList.remove("live"));
  cq("#camv").addEventListener("resize",camFit);cq("#camv").addEventListener("loadedmetadata",camFit);addEventListener("resize",camFit);
  /* geser kiri/kanan pada layar = ganti filter, ketuk = tutup panel kecerahan */
  const st=cq("#camst");let x0=0,y0=0,on=false;
  st.addEventListener("pointerdown",e=>{x0=e.clientX;y0=e.clientY;on=true});
  st.addEventListener("pointerup",e=>{
    if(!on||!CM)return;on=false;
    const dx=e.clientX-x0,dy=e.clientY-y0;
    if(Math.abs(dx)>70&&Math.abs(dy)<70&&!CM.res){const n=CF.length,i=(CF.findIndex(f=>f.id===CM.fid)+(dx<0?1:-1)+n)%n;camPick(i,true)}
    else if(Math.abs(dx)<10&&Math.abs(dy)<10)cq("#cambr").hidden=true;
  });
  new MutationObserver(()=>{if(cq("#cam").hidden)camCleanup()}).observe(cq("#cam"),{attributes:true,attributeFilter:["hidden"]});
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&cq("#cam")&&!cq("#cam").hidden&&CM&&CM.rec)camRecStop()});
}

/* ----- buka / tutup ----- */
async function camOpen(){
  if(!peer)return toast("Buka obrolan dulu.");
  if(typeof CL!=="undefined"&&CL)return toast("Sedang dalam panggilan.");
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return toast("Kamera butuh HTTPS dan browser yang mendukung.");
  camEnsure();
  const keep=CM||{};
  CM={facing:keep.facing||"environment",flash:keep.flash||"off",timer:keep.timer||0,grid:!!keep.grid,full:!!keep.full,mode:"foto",fid:keep.fid||"normal",bright:keep.bright||1};
  cq("#atm")&&(cq("#atm").hidden=true);
  cq("#cam").hidden=false;camRevOff();camUI();
  try{await camStart()}catch(e){console.warn("kamera",e);toast("Tidak bisa membuka kamera. Izinkan akses kamera.");camClose()}
}
function camClose(){const c=cq("#cam");if(c)c.hidden=true}
function camStopStream(){
  if(CM&&CM.stream){try{CM.stream.getTracks().forEach(t=>t.stop())}catch{}}
  if(CM){CM.stream=null;CM.track=null}
  const v=cq("#camv");if(v){v.classList.remove("live");v.srcObject=null}
}
function camCleanup(){
  if(CM&&CM.rec){CM.rec.cancel=true;camRecStop()}
  camStopStream();camRevClear();
  const fl=cq("#camfl");if(fl)fl.style.opacity=0;
}
async function camStart(){
  camStopStream();
  let s;
  try{s=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:CM.facing},width:{ideal:1920},height:{ideal:1440}},audio:false})}
  catch(e){s=await navigator.mediaDevices.getUserMedia({video:true,audio:false})}
  if(cq("#cam").hidden){s.getTracks().forEach(t=>t.stop());return}
  CM.stream=s;CM.track=s.getVideoTracks()[0];
  const st=(CM.track.getSettings&&CM.track.getSettings())||{};
  CM.front=st.facingMode?st.facingMode==="user":CM.facing==="user";
  CM.caps=(CM.track.getCapabilities&&CM.track.getCapabilities())||{};
  const v=cq("#camv");v.srcObject=s;v.style.transform=CM.front?"scaleX(-1)":"none";
  try{await v.play()}catch{}
  /* mulai dari sudut pandang terlebar kamera utama, tanpa zoom */
  if(CM.caps.zoom){
    const z=Math.max(CM.caps.zoom.min,Math.min(CM.caps.zoom.max,1));
    try{await CM.track.applyConstraints({advanced:[{zoom:z}]})}catch{}
  }
  camApply();camUI();camFit();
}

/* ----- bingkai pratinjau: "utuh" = seluruh gambar kamera (tidak dipotong), "penuh" = memenuhi layar ----- */
function camFit(){
  const st=cq("#camst"),v=cq("#camv"),c=cq("#cam");if(!st||!v||!CM)return;
  st.style.cssText="";
  const W=c.clientWidth,H=c.clientHeight,vw=v.videoWidth,vh=v.videoHeight;
  if(CM.full||CM.res||!vw||!vh||!W||!H)return;
  const k=Math.min(W/vw,H/vh),w=vw*k,h=vh*k;
  /* sedikit di atas tengah supaya tidak tertutup tombol bawah */
  st.style.cssText=`inset:auto;left:${(W-w)/2}px;top:${(H-h)*.3}px;width:${w}px;height:${h}px`;
}
function camRatio(){if(CM.rec||CM.busy)return;CM.full=!CM.full;camUI();camFit()}

/* ----- filter ----- */
const camF=()=>CF.find(f=>f.id===CM.fid)||CF[0];
function camFilterStr(){
  const f=camF().f,b=CM.bright!==1?"brightness("+CM.bright+")":"";
  return (f+" "+b).trim()||"none";
}
function camApply(){
  const F=camF(),v=cq("#camv"),t=cq("#camtint"),g=cq("#camvig");
  v.style.filter=camFilterStr();
  t.style.background=F.t?F.t[0]:"transparent";t.style.mixBlendMode=F.t?F.t[1]:"normal";
  g.style.opacity=F.v?1:0;
}
function camPick(i,say){
  if(!CM)return;
  CM.fid=CF[i].id;camApply();camUI();
  if(say){const n=cq("#camfn");n.textContent=CF[i].n;n.classList.remove("on");void n.offsetWidth;n.classList.add("on")}
}
function camBright(v){CM.bright=Math.max(.7,Math.min(1.4,v/100));camApply()}
function camBrTog(){const b=cq("#cambr");b.hidden=!b.hidden;cq("#cambri").value=Math.round(CM.bright*100)}

/* ----- pengaturan ----- */
function camFlash(){
  CM.flash=CM.flash==="on"?"off":"on";camUI();
  if(CM.flash==="on"&&!CM.front&&!(CM.caps&&CM.caps.torch))toast("Flash kamera belakang tidak didukung perangkat ini.");
}
function camTimer(){CM.timer=CM.timer===0?3:CM.timer===3?10:0;camUI()}
function camGrid(){CM.grid=!CM.grid;camUI()}
async function camFlip(){
  if(CM.rec||CM.busy)return;
  CM.facing=CM.facing==="user"?"environment":"user";
  try{await camStart()}catch{toast("Tidak bisa mengganti kamera.");CM.facing=CM.facing==="user"?"environment":"user"}
}
function camMode(m){if(CM.rec||CM.busy)return;CM.mode=m;camUI()}
function camUI(){
  if(!CM)return;
  const fb=cq("#camflb");fb.innerHTML=ic(CM.flash==="on"?"bolt":"boltoff",24);fb.classList.toggle("on",CM.flash==="on");
  cq("#camtmv").textContent=CM.timer?CM.timer+"d":"";cq("#camtmb").classList.toggle("on",!!CM.timer);
  cq("#camrab").textContent=CM.full?"Penuh":"Utuh";
  cq("#camgdb").classList.toggle("on",CM.grid);cq("#camgrid").hidden=!CM.grid;
  cq("#cambrb").classList.toggle("on",CM.bright!==1);
  document.querySelectorAll("#cam .cm-md button").forEach(b=>b.classList.toggle("on",b.dataset.m===CM.mode));
  cq("#camsh").classList.toggle("vid",CM.mode==="video");cq("#camsh").classList.toggle("rec",!!CM.rec);
  document.querySelectorAll("#camfs .cm-f").forEach(b=>{
    const on=CF[+b.dataset.i].id===CM.fid;b.classList.toggle("on",on);
    if(on&&b.scrollIntoView)try{b.scrollIntoView({inline:"center",block:"nearest",behavior:"smooth"})}catch{}
  });
  cq("#cam .cm-md").hidden=!!CM.rec;cq("#camfs").hidden=!!CM.rec;
}

/* ----- bingkai: potong sesuai bentuk layar agar hasil = pratinjau ----- */
function camGeom(){
  const v=cq("#camv"),vw=v.videoWidth||720,vh=v.videoHeight||1280,r=cq("#camst").getBoundingClientRect();
  const sr=r.width/Math.max(1,r.height),vr=vw/vh;let sw=vw,sh=vh,sx=0,sy=0;
  if(vr>sr){sw=vh*sr;sx=(vw-sw)/2}else{sh=vw/sr;sy=(vh-sh)/2}
  return {sx,sy,sw,sh};
}
function camPaint(ctx,w,h,g){
  const F=camF(),v=cq("#camv");
  ctx.save();
  try{ctx.filter=camFilterStr()}catch{}
  if(CM.front){ctx.translate(w,0);ctx.scale(-1,1)}
  ctx.drawImage(v,g.sx,g.sy,g.sw,g.sh,0,0,w,h);
  ctx.restore();
  ctx.filter="none";
  if(F.t){ctx.globalCompositeOperation=F.t[1];ctx.fillStyle=F.t[0];ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation="source-over"}
  if(F.v){
    const gr=ctx.createRadialGradient(w/2,h/2,Math.min(w,h)*.35,w/2,h/2,Math.max(w,h)*.7);
    gr.addColorStop(0,"rgba(0,0,0,0)");gr.addColorStop(1,"rgba(0,0,0,.55)");
    ctx.fillStyle=gr;ctx.fillRect(0,0,w,h);
  }
}

/* ----- flash & hitung mundur ----- */
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function camFlashOn(){
  if(CM.flash!=="on")return;
  if(!CM.front&&CM.caps&&CM.caps.torch){try{await CM.track.applyConstraints({advanced:[{torch:true}]});CM.torchOn=true;await wait(350)}catch{}}
  else if(CM.front){const f=cq("#camfl");f.style.opacity=.92;await wait(280)}
}
async function camFlashOff(){
  const f=cq("#camfl");if(f)f.style.opacity=0;
  if(CM&&CM.torchOn){CM.torchOn=false;try{await CM.track.applyConstraints({advanced:[{torch:false}]})}catch{}}
}
async function camCountdown(n){
  const c=cq("#camct");c.hidden=false;
  for(let i=n;i>0;i--){
    if(cq("#cam").hidden||CM.cancel){c.hidden=true;throw new Error("batal")}
    c.textContent=i;c.classList.remove("pop");void c.offsetWidth;c.classList.add("pop");await wait(1000);
  }
  c.hidden=true;
}

/* ----- ambil foto / rekam video ----- */
async function camShoot(){
  if(!CM||CM.busy||CM.res||!CM.stream)return;
  if(CM.mode==="video")return camRecToggle();
  CM.busy=true;CM.cancel=false;
  try{
    if(CM.timer)await camCountdown(CM.timer);
    await camFlashOn();
    const g=camGeom(),k=Math.min(1,1280/Math.max(g.sw,g.sh)),w=Math.round(g.sw*k),h=Math.round(g.sh*k);
    const cv=document.createElement("canvas");cv.width=w;cv.height=h;
    camPaint(cv.getContext("2d"),w,h,g);
    await camFlashOff();
    try{navigator.vibrate&&navigator.vibrate(20)}catch{}
    const b=await new Promise(res=>cv.toBlob(res,"image/jpeg",.92));
    if(!b)throw new Error("kosong");
    camShowReview(b,"image");
  }catch(e){await camFlashOff();if(e&&e.message!=="batal")toast("Gagal mengambil foto.")}
  finally{if(CM)CM.busy=false;const c=cq("#camct");if(c)c.hidden=true}
}
async function camRecToggle(){
  if(CM.rec){camRecStop();return}
  if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream)return toast("Perekaman video belum didukung di perangkat ini.");
  CM.busy=true;CM.cancel=false;
  try{
    if(CM.timer)await camCountdown(CM.timer);
    let a=null;
    try{a=await navigator.mediaDevices.getUserMedia({audio:true})}catch{toast("Mikrofon tidak diizinkan, video tanpa suara.")}
    if(cq("#cam").hidden){if(a)a.getTracks().forEach(t=>t.stop());return}
    await camFlashOn();
    const g=camGeom(),k=Math.min(1,720/Math.max(g.sw,g.sh)),w=2*Math.round(g.sw*k/2),h=2*Math.round(g.sh*k/2);
    const cv=document.createElement("canvas");cv.width=w;cv.height=h;
    const ctx=cv.getContext("2d"),out=cv.captureStream(30);
    if(a)a.getAudioTracks().forEach(t=>out.addTrack(t));
    const mt=["video/webm;codecs=vp8,opus","video/webm;codecs=vp9,opus","video/webm","video/mp4"].find(t=>MediaRecorder.isTypeSupported(t))||"";
    const rec=new MediaRecorder(out,mt?{mimeType:mt,videoBitsPerSecond:1500000}:{videoBitsPerSecond:1500000}),chunks=[];
    const R=CM.rec={rec,a,t0:Date.now(),raf:0,tm:0,cancel:false};
    rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
    rec.onstop=()=>{
      cancelAnimationFrame(R.raf);clearInterval(R.tm);
      if(R.a)R.a.getTracks().forEach(t=>t.stop());
      camFlashOff();
      if(CM&&CM.rec===R)CM.rec=null;
      cq("#camrt").hidden=true;camUI();
      if(R.cancel||!chunks.length)return;
      camShowReview(new Blob(chunks,{type:(mt||"video/webm").split(";")[0]}),"video");
    };
    const loop=()=>{if(CM&&CM.rec===R){try{camPaint(ctx,w,h,g)}catch{}R.raf=requestAnimationFrame(loop)}};
    loop();
    rec.start(500);
    cq("#camrt").hidden=false;
    R.tm=setInterval(()=>{
      const s=Math.floor((Date.now()-R.t0)/1000);
      cq("#camrtt").textContent=Math.floor(s/60)+":"+String(s%60).padStart(2,"0");
      if(s>=CAMMAX)camRecStop();
    },300);
    camUI();
  }catch(e){if(e&&e.message!=="batal")toast("Gagal merekam video.");await camFlashOff()}
  finally{if(CM)CM.busy=false;const c=cq("#camct");if(c)c.hidden=true}
}
function camRecStop(){
  const R=CM&&CM.rec;if(!R)return;
  try{if(R.rec.state!=="inactive")R.rec.stop()}catch{}
}

/* ----- tinjau, ulangi, kirim ----- */
function camRevClear(){
  if(CM&&CM.res){try{URL.revokeObjectURL(CM.res.url)}catch{}CM.res=null}
  const im=cq("#camimg"),vv=cq("#camrvv");
  if(im){im.hidden=true;im.removeAttribute("src")}
  if(vv){try{vv.pause()}catch{}vv.hidden=true;vv.removeAttribute("src")}
}
function camRevOff(){camRevClear();cq("#camrev").hidden=true;cq("#cambot").hidden=false;cq("#camtop").hidden=false;cq("#cambr").hidden=true}
function camShowReview(blob,kind){
  camRevClear();
  CM.res={blob,kind,url:URL.createObjectURL(blob)};
  const im=cq("#camimg"),vv=cq("#camrvv");
  if(kind==="image"){im.src=CM.res.url;im.hidden=false;vv.hidden=true}
  else{vv.src=CM.res.url;vv.hidden=false;im.hidden=true;try{vv.play()}catch{}}
  cq("#camrev").hidden=false;cq("#cambot").hidden=true;cq("#camtop").hidden=true;cq("#cambr").hidden=true;camFit();
  /* beri tombol close di tinjauan lewat tombol Ulangi */
}
function camRetake(){camRevOff();camUI();camFit()}
function camGallery(inp){
  const f=inp.files[0];inp.value="";if(!f)return;
  const kind=f.type.startsWith("video/")?"video":f.type.startsWith("image/")?"image":null;
  if(!kind)return toast("Pilih foto atau video.");
  camShowReview(f,kind);
}
async function camSend(){
  const r=CM&&CM.res;if(!r)return;
  const ext=r.kind==="image"?"jpg":(/mp4/.test(r.blob.type)?"mp4":"webm");
  const f=r.blob instanceof File?r.blob:new File([r.blob],(r.kind==="image"?"foto-":"video-")+Date.now()+"."+ext,{type:r.blob.type||(r.kind==="image"?"image/jpeg":"video/webm")});
  camClose();
  await upl({files:[f],value:""});
}

/* ----- tombol kamera di kolom ketik + menu lampiran ----- */
(function(){
  try{
    const cpl=cq(".cpl");
    if(cpl&&!cq("#camb")){
      const btns=cpl.querySelectorAll("button.i"),last=btns[btns.length-1];
      last.insertAdjacentHTML("afterend",`<button class="i" id="camb" type="button" onclick="camOpen()" title="Kamera" aria-label="Kamera"><i data-ic="camera"></i></button>`);
    }
    const atm=cq("#atm");
    if(atm&&!atm.querySelector(".a4"))atm.insertAdjacentHTML("afterbegin",`<button class="a4" type="button" onclick="cq('#atm').hidden=true;camOpen()"><i data-ic="camera"></i>Kamera</button>`);
    refreshIcons();
  }catch(e){console.warn("camb",e)}
})();
/* kamera hanya tampil di kolom ketik saat kosong (seperti WhatsApp) */
const _barSync6=barSync;
barSync=function(){_barSync6();const b=cq("#camb");if(b)b.hidden=!!cq("#mi").value.trim()};
