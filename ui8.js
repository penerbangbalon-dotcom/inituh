/* Orbit: ui8.js (batch 8, dimuat paling akhir)
   1) Tambah kontak digabung ke menu Kontak  2) Senyapkan dari notifikasi  3) Tema terang "Galaxy Permen" */

/* ---------- 1. Kontak ---------- */
const _vKontak8=vKontak;
vKontak=function(){
  const n=inc().length;
  return `<button class="addk" type="button" onclick="go('teman')"><span class="ai">${ic("padd",22)}</span><span class="sp"><b>Tambah kontak</b><small>${n?n+" permintaan menunggu jawabanmu":"Cari lewat kode, username, atau bagikan link"}</small></span>${n?`<span class="bd">${n}</span>`:""}</button>`+_vKontak8();
};
const _vTeman8=vTeman;
vTeman=function(){return `<button class="g s bkk" type="button" onclick="go('kontak')">${ic("back",18)} Kontak</button>`+_vTeman8()};
const _draw8=draw;
draw=function(s){
  _draw8(s);
  /* halaman Tambah kontak adalah bagian dari menu Kontak */
  if(view==="teman")document.querySelector('#tabs button[data-v="kontak"]')?.classList.add("on");
  if(view==="teman")$("#fab2").hidden=true;
};

/* ---------- 2. Senyapkan ---------- */
function muteFromNotif(id){
  if(!id)return;
  MUTE.add(id);delete MUTEU[id];sv("orbit-mute",[...MUTE]);sv("orbit-muteu",MUTEU);
  muteSync();if(me)draw(true);
  toast("Notifikasi obrolan ini disenyapkan.");
}
let muteLast="";
function muteSync(){
  if(window.ORBIT_BG)return;
  try{
    const N=window.OrbitNative;
    if(N&&N.takeMutes){
      const a=JSON.parse(N.takeMutes()||"[]");
      if(a.length){a.forEach(id=>{MUTE.add(id);delete MUTEU[id]});sv("orbit-mute",[...MUTE]);sv("orbit-muteu",MUTEU);if(me)draw(true)}
    }
    const o={};MUTE.forEach(id=>o[id]=MUTEU[id]||0);
    const j=JSON.stringify(o);
    if(j===muteLast)return;muteLast=j;
    if(N&&N.setMutes)N.setMutes(j);
    window.caches?.open("orbit-mute").then(c=>c.put("/__mute",new Response(j))).catch(()=>{muteLast=""});
  }catch(e){console.warn("muteSync",e)}
}
/* pesan yang dihapus lewat notifikasi saat aplikasi masih di latar */
function hidSync(){
  try{
    let ch=false;JSON.parse(localStorage.getItem("orbit-hid")||"[]").forEach(i=>{if(!HID.has(i)){HID.add(i);ch=true}});
    if(ch&&me){M=M.filter(x=>!HID.has(x.id));draw(true)}
  }catch{}
}
if(!window.ORBIT_BG){
  muteSync();setInterval(muteSync,3000);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden){hidSync();muteSync()}});
}
/* beri tahu bila APK yang terpasang masih versi lama */
const _permText8=permText;
permText=function(){
  const N=window.OrbitNative;
  if(N){let v=0;try{v=+N.version()}catch{}return v>=7?"APK Orbit 2.3 terpasang":"APK lama: pasang APK 2.3 agar tombol Balas, Senyapkan, Hapus lengkap"}
  return _permText8();
};

/* ---------- 3. Galaxy Permen (tema terang) ---------- */
const _setLook8=setLook;
setLook=function(k,v){
  if(k==="pal"&&v==="permen"){S.theme="light";const s=$("#s-theme");if(s)s.value="light"}
  _setLook8(k,v);
};
if(me)draw(true);

/* ---------- 4. Menu Media dari teman: lihat dan unduh ---------- */
let MD={peer:null,tab:"image",list:[]};
const MDT=[["image","Foto"],["video","Video"],["audio","Suara"],["doc","Dokumen"]];
const mdKind=x=>{const t=(x.file_type||"").split("/")[0];return t==="image"||t==="video"||t==="audio"?t:"doc"};
const mdName=x=>{
  const n=x.file_name||"file",d=new Date(x.created_at),z=v=>String(v).padStart(2,"0");
  /* beri tanggal pada nama agar unduhan tidak saling menimpa */
  return "Orbit-"+d.getFullYear()+z(d.getMonth()+1)+z(d.getDate())+"-"+z(d.getHours())+z(d.getMinutes())+z(d.getSeconds())+"-"+n;
};
async function mdOpen(from){
  MD={peer:from||null,tab:"image",list:[]};
  uxOpen(uxHead("Media dari teman")+`<div class="mu" style="padding:16px;text-align:center">Memuat…</div>`);
  let q=sb.from("messages").select("*").eq("recipient",me.id).not("file_path","is",null).order("created_at",{ascending:false}).limit(200);
  if(from)q=q.eq("sender",from);
  const {data,error}=await q;
  if(error)return uxOpen(uxHead("Media dari teman")+`<div class="mu" style="padding:16px">Gagal memuat: ${esc(error.message)}</div>`);
  MD.list=(data||[]).filter(x=>x.file_path&&!x.deleted_at&&x.kind!=="sticker"&&!HID.has(x.id)&&!clrHid(x)
    &&!(x.expires_at&&new Date(x.expires_at)<new Date())&&(from||!LOCKED.has(x.sender)));
  await loadProfs([...new Set(MD.list.map(x=>x.sender))].filter(i=>!P[i]));
  const first=MDT.find(([k])=>MD.list.some(x=>mdKind(x)===k));if(first)MD.tab=first[0];
  mdDraw();
}
function mdTab(k){MD.tab=k;mdDraw()}
function mdDraw(){
  const l=MD.list.filter(x=>mdKind(x)===MD.tab);
  const tabs=`<div class="seg">${MDT.map(([k,n])=>`<button class="${MD.tab===k?"on":""}" onclick="mdTab('${k}')">${n} ${MD.list.filter(x=>mdKind(x)===k).length}</button>`).join("")}</div>`;
  const body=l.length?`<button class="mdall" type="button" onclick="mdAll()">${ic("download",18)} Unduh semua (${l.length})</button>`
    +l.map(x=>`<div class="srow mdr"><div class="mdth" data-md="${esc(x.id)}">${ic(MD.tab==="image"?"photo":MD.tab==="video"?"video":MD.tab==="audio"?"mic":"doc",22)}</div><div class="tx"><b class="ell">${esc(x.file_name||"file")}</b><span>${esc(nm(x.sender))} · ${esc(dl(x.created_at))}, ${esc(hm(x.created_at))}</span></div><button class="s" type="button" onclick="mdGet('${esc(x.id)}')">Unduh</button></div>`).join("")
    :`<div class="mu" style="padding:18px;text-align:center">Belum ada kiriman di bagian ini.</div>`;
  uxOpen(uxHead("Media dari teman")+tabs+body);
  if(MD.tab==="image")l.slice(0,40).forEach(async x=>{
    const u=await mdUrl(x),e=document.querySelector(`[data-md="${CSS.escape(x.id)}"]`);
    if(u&&e&&!(typeof mediaBlocked==="function"&&mediaBlocked(x.file_path,x.file_type)))e.innerHTML=`<img src="${esc(u)}" alt="" loading="lazy">`;
  });
}
async function mdUrl(x){
  if(!U[x.file_path]){const {data}=await sb.storage.from("files").createSignedUrl(x.file_path,3600);if(data)U[x.file_path]=data.signedUrl}
  return U[x.file_path]||"";
}
async function mdSave(x){const u=await mdUrl(x);if(!u)return false;dlFile(u,mdName(x));return true}
async function mdGet(id){
  const x=MD.list.find(m=>m.id===id)||M.find(m=>m.id===id);if(!x)return;
  if(!await mdSave(x))toast("File tidak bisa diunduh. Mungkin sudah dihapus.");
}
async function mdAll(){
  const l=MD.list.filter(x=>mdKind(x)===MD.tab);
  if(!l.length||!confirm("Unduh "+l.length+" file ke perangkat ini?"))return;
  let ok=0;
  for(const x of l){if(await mdSave(x))ok++;await new Promise(r=>setTimeout(r,700))}
  toast(ok+" dari "+l.length+" file mulai diunduh.");
}
/* pintu masuk: menu titik tiga, menu di dalam obrolan, dan tekan lama pesan */
const _lm8=lmBuild;
lmBuild=function(){_lm8();$("#lm").insertAdjacentHTML("afterbegin",mi("mdOpen()","Media &amp; unduhan"))};
const _cm8=cmBuild;
cmBuild=function(){_cm8();if(peer)$("#cm").insertAdjacentHTML("afterbegin",mi("mdOpen(peer)","Media &amp; unduhan"))};
const _omm8=openMsgMenu;
openMsgMenu=function(id){
  const was=$("#ma").hidden;_omm8(id);
  const x=M.find(m=>m.id===id);
  if(!was||$("#ma").hidden||!x||x.deleted_at||!x.file_path||x.sender===me.id||x.kind==="sticker")return;
  const h=`<button onclick="maClose();mdGet('${esc(id)}')">${ic("download",20)}Unduh</button>`,rd=$("#mab").querySelector("button.rd");
  if(rd)rd.insertAdjacentHTML("beforebegin",h);else $("#mab").insertAdjacentHTML("beforeend",h);
};

/* ==================== 5. SERU BARENG: Kanvas, Main, Stiker Wajah, Orbit Teman, Peliharaan ==================== */
const funPair=()=>crypto.randomUUID().replace(/-/g,"").slice(0,16);
const sget=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const sput=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let FUN=null; /* layar seru yang sedang terbuka: {stop()} */

function funOpen(title,body,stop){
  let o=$("#fun");
  if(!o){
    document.body.insertAdjacentHTML("beforeend",`<div id="fun" class="ov fun" hidden><div class="fnh"><button class="i" type="button" onclick="funClose()" aria-label="Tutup">${ic("back",24)}</button><b class="sp ell" id="fnt"></b><span id="fnon"></span></div><div class="fnb" id="fnb"></div></div>`);
    o=$("#fun");
    /* tombol kembali Android menyembunyikan .ov: bereskan kamera/sambungan */
    new MutationObserver(()=>{if(o.hidden)funStop()}).observe(o,{attributes:true,attributeFilter:["hidden"]});
  }
  funStop();uxClose();$("#atm").hidden=true;
  $("#fnt").textContent=title;$("#fnon").textContent="";$("#fnb").innerHTML=body;
  FUN={stop:stop||(()=>{})};o.hidden=false;
}
function funStop(){const f=FUN;FUN=null;if(f)try{f.stop()}catch(e){console.warn(e)}}
function funClose(){funStop();const o=$("#fun");if(o)o.hidden=true}

/* ----- ruang langsung berdua (Supabase Realtime broadcast), tanpa tabel atau SQL baru ----- */
function liveRoom(room,onOp,onJoin){
  let q=[],ready=false,seen=0,dead=false;
  const ch=sb.channel("fun-"+room,{config:{broadcast:{self:false}}});
  ch.on("broadcast",{event:"m"},({payload:p})=>{
    if(dead||!p||!Array.isArray(p.ops))return;seen=Date.now();
    p.ops.forEach(o=>{if(o.t==="hello")onJoin&&onJoin();if(o.t!=="ping")onOp(o)});
  }).subscribe(s=>{if(s==="SUBSCRIBED"){ready=true;q.unshift({t:"hello"})}});
  /* dikirim berkelompok agar tidak melewati batas jumlah pesan per detik */
  const flush=setInterval(()=>{
    if(!ready||!q.length)return;
    ch.send({type:"broadcast",event:"m",payload:{ops:q.splice(0,25)}});
  },130);
  const beat=setInterval(()=>{
    q.push({t:"ping"});
    const e=$("#fnon"),on=Date.now()-seen<8000;
    if(e){e.textContent=on?"● teman ikut":"○ menunggu teman";e.className=on?"on":""}
  },2500);
  const e=$("#fnon");if(e)e.textContent="○ menunggu teman";
  return {send:o=>q.push(o),online:()=>Date.now()-seen<8000,close(){dead=true;clearInterval(flush);clearInterval(beat);sb.removeChannel(ch)}};
}

/* ----- ajakan: pesan biasa berisi kode ruang, ditampilkan sebagai kartu ----- */
const INVRE=/\[(kanvas|ttt|suit)#([a-z0-9]{16})\]/;
const INVN={kanvas:["🎨","Kanvas Bareng"],ttt:["⭕","Tic-tac-toe"],suit:["✊","Suit"]};
async function invite(kind){
  const f=peer;if(!f)return toast("Buka obrolan dulu.");
  const room=funPair();
  const {error}=await sb.from("messages").insert({sender:me.id,recipient:f,body:`${INVN[kind][0]} Ayo ${INVN[kind][1]} di Orbit! [${kind}#${room}]`,...rpx()});
  clearReply();
  if(error)return toast("Gagal mengirim ajakan: "+error.message);
  refresh();funJoin(kind,room,f,true);
}
function funJoin(kind,room,friend,host){
  uxClose();
  if(kind==="kanvas")kvOpen(room,friend);else gmOpen(kind,room,friend,host);
}
const _fill8=fillMsgs;
fillMsgs=function(){
  _fill8();
  document.querySelectorAll("#msgs .b[data-i]:not(.inv)").forEach(b=>{
    const x=M.find(m=>m.id===b.dataset.i);if(!x||x.deleted_at||x.file_path)return;
    const r=INVRE.exec(x.body||"");if(!r)return;
    const [,k,room]=r,mine=x.sender===me.id,friend=mine?x.recipient:x.sender,meta=b.querySelector("small")?.outerHTML||"";
    b.classList.add("inv");
    b.innerHTML=`<div class="invc"><span class="e">${INVN[k][0]}</span><div><b>${INVN[k][1]}</b><span>${mine?"Ajakan darimu":"Kamu diajak"}</span></div></div><button type="button" class="invb" onclick="event.stopPropagation();funJoin('${k}','${room}','${esc(friend)}',${mine})">${mine?"Buka ruang":"Ikut sekarang"}</button>${meta}`;
  });
};

/* ----- A. Kanvas Bareng ----- */
const KVS={},KVC=["#32205c","#ff4d6d","#ff9f1c","#ffd93d","#2ec27e","#2f9bff","#8b5cf6","#ff6fb5","#ffffff"],KVT=["⭐","🪐","🚀","🌙","👽","💖"];
let KV=null;
function kvOpen(room,friend){
  funOpen("Kanvas Bareng · "+nm(friend),`<div class="kvw"><canvas id="kvc" width="720" height="960"></canvas></div>
    <div class="kvt">${KVC.map(c=>`<button type="button" class="kvk" data-c="${c}" style="--c:${c}" aria-label="Warna"></button>`).join("")}</div>
    <div class="kvt">${KVT.map(s=>`<button type="button" class="kve" data-s="${s}">${s}</button>`).join("")}</div>
    <div class="kvt"><input type="range" id="kvr" min="3" max="48" value="9" aria-label="Tebal kuas"><button type="button" class="g s" id="kvu">Urungkan</button><button type="button" class="g s" id="kvx">Bersihkan</button><button type="button" class="s" id="kvk2">Kirim ke chat</button></div>`,
    ()=>{KV&&KV.net.close();KV=null});
  const L=KVS[room]||(KVS[room]=[]),cv=$("#kvc"),g=cv.getContext("2d");
  let color=KVC[0],stamp="",cur=null;
  const paint=()=>{
    g.fillStyle="#fbf8ff";g.fillRect(0,0,720,960);
    g.fillStyle="#d9ccff";for(let i=0;i<60;i++){g.beginPath();g.arc((i*197)%720,(i*331)%960,1.6+(i%3),0,7);g.fill()}
    L.forEach(s=>{
      if(s.s){g.font=s.w+"px sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillStyle="#000";g.fillText(s.s,s.p[0][0],s.p[0][1]);return}
      g.strokeStyle=s.c;g.lineWidth=s.w;g.lineCap=g.lineJoin="round";g.beginPath();g.moveTo(s.p[0][0],s.p[0][1]);
      s.p.forEach(q=>g.lineTo(q[0]+.01,q[1]));g.stroke();
    });
  };
  const net=liveRoom(room,o=>{
    if(o.t==="s"){
      let s=L.find(x=>x.id===o.id);
      if(!s)L.push(s={id:o.id,c:o.c,w:o.w,s:o.s,p:[]});
      o.p.forEach((q,i)=>s.p[o.at+i]=q);s.p=s.p.filter(Boolean);
    }else if(o.t==="undo"){const i=L.findIndex(x=>x.id===o.id);if(i>=0)L.splice(i,1)}
    else if(o.t==="clear")L.length=0;
    paint();
  },()=>L.forEach(s=>{for(let at=0;at<s.p.length||at===0;at+=60)net.send({t:"s",id:s.id,c:s.c,w:s.w,s:s.s,at,p:s.p.slice(at,at+60)})}));
  KV={net,L,mine:[]};
  const pos=e=>{const r=cv.getBoundingClientRect();return [Math.round((e.clientX-r.left)/r.width*720),Math.round((e.clientY-r.top)/r.height*960)]};
  const push=()=>{if(cur&&cur.sent<cur.p.length){net.send({t:"s",id:cur.id,c:cur.c,w:cur.w,at:cur.sent,p:cur.p.slice(cur.sent)});cur.sent=cur.p.length}};
  let last=0;
  cv.onpointerdown=e=>{
    e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch{}
    const w=+$("#kvr").value,id=funPair();KV.mine.push(id);
    if(stamp){const s={id,s:stamp,w:w*5+30,p:[pos(e)]};L.push(s);net.send({t:"s",id,s:s.s,w:s.w,at:0,p:s.p});paint();return}
    cur={id,c:color,w,p:[pos(e)],sent:0};L.push(cur);paint();
  };
  cv.onpointermove=e=>{if(!cur)return;cur.p.push(pos(e));paint();if(Date.now()-last>130){last=Date.now();push()}};
  cv.onpointerup=cv.onpointercancel=()=>{push();cur=null};
  const mark=()=>{
    document.querySelectorAll(".kvk").forEach(b=>b.classList.toggle("on",!stamp&&b.dataset.c===color));
    document.querySelectorAll(".kve").forEach(b=>b.classList.toggle("on",b.dataset.s===stamp));
  };
  document.querySelectorAll(".kvk").forEach(b=>b.onclick=()=>{color=b.dataset.c;stamp="";mark()});
  document.querySelectorAll(".kve").forEach(b=>b.onclick=()=>{stamp=stamp===b.dataset.s?"":b.dataset.s;mark()});
  $("#kvu").onclick=()=>{const id=KV.mine.pop();if(!id)return;const i=L.findIndex(x=>x.id===id);if(i>=0)L.splice(i,1);net.send({t:"undo",id});paint()};
  $("#kvx").onclick=()=>{if(!confirm("Bersihkan kanvas untuk kalian berdua?"))return;L.length=0;net.send({t:"clear"});paint()};
  $("#kvk2").onclick=()=>{
    if(!L.length)return toast("Gambar dulu, ya.");
    cv.toBlob(async b=>{
      if(!b)return toast("Gagal menyimpan gambar.");
      funClose();open1(friend);if(peer!==friend)return;
      await upl({files:[new File([b],"kanvas-"+Date.now()+".jpg",{type:"image/jpeg"})],value:""});
    },"image/jpeg",.92);
  };
  mark();paint();
}

/* ----- Suara permainan: dibuat langsung dengan Web Audio (tanpa file, tanpa internet) ----- */
const SND=(()=>{
  let ac=null,bus=null,fx=null,timer=0,step=0,next=0;
  const pref=Object.assign({music:true,sfx:true},sget("orbit-snd",{}));
  function ctx(){
    const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;
    if(!ac){ac=new A();fx=ac.createGain();fx.gain.value=.9;fx.connect(ac.destination)}
    if(ac.state==="suspended")ac.resume().catch(()=>{});
    return ac;
  }
  /* satu nada: frekuensi, mulai, lama, jenis gelombang, keras, keluaran, geser ke frekuensi */
  function tone(f,t,d,type,vol,out,to){
    const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);
    if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+d);
    o.connect(g);g.connect(out);o.start(t);o.stop(t+d+.03);
  }
  const FX={
    taruh:t=>tone(520,t,.13,"triangle",.28,fx,880),
    lawan:t=>tone(400,t,.15,"triangle",.24,fx,260),
    pilih:t=>{tone(660,t,.08,"square",.1,fx);tone(990,t+.07,.1,"square",.1,fx)},
    buka:t=>tone(220,t,.28,"sawtooth",.09,fx,880),
    menang:t=>{[523,659,784,1047].forEach((f,i)=>tone(f,t+i*.11,.2,"square",.13,fx));tone(1319,t+.46,.45,"triangle",.24,fx)},
    kalah:t=>[440,370,311,233].forEach((f,i)=>tone(f,t+i*.16,.24,"triangle",.22,fx)),
    seri:t=>{tone(440,t,.16,"triangle",.22,fx);tone(440,t+.2,.26,"triangle",.22,fx)}
  };
  /* musik latar bertema luar angkasa: 4 akor, 8 ketukan per akor */
  const CH=[[261.6,329.6,392,493.9],[220,261.6,329.6,392],[174.6,220,261.6,329.6],[196,246.9,293.7,392]],ARP=[0,1,2,3,2,1,3,2],BEAT=.27;
  function tick(){
    if(!bus)return;
    while(next<ac.currentTime+.35){
      const c=CH[(step>>3)%4],i=step%8;
      tone(c[ARP[i]]*2,next,.24,"triangle",.07,bus);
      if(i===0){tone(c[0]/2,next,BEAT*7,"sine",.13,bus);c.slice(1,3).forEach(f=>tone(f,next,BEAT*7,"sine",.025,bus))}
      if(i===6&&(step>>3)%2)tone(c[2]*4,next,.5,"sine",.03,bus);
      step++;next+=BEAT;
    }
  }
  function stopMusic(){
    clearInterval(timer);timer=0;
    if(bus){const b=bus;bus=null;b.gain.setTargetAtTime(.0001,ac.currentTime,.04);setTimeout(()=>b.disconnect(),400)}
  }
  let wanted=false;
  /* musik diam saat aplikasi di latar atau saat ada panggilan */
  const busy=()=>document.hidden||$("#cl")?.hidden===false;
  function sync(){
    const on=wanted&&pref.music&&!busy();
    if(on&&!bus&&ctx()){bus=ac.createGain();bus.gain.value=.8;bus.connect(ac.destination);step=0;next=ac.currentTime+.08;timer=setInterval(tick,90);tick()}
    else if(!on&&bus)stopMusic();
  }
  let watch=0;
  document.addEventListener("visibilitychange",sync);
  /* browser baru mengizinkan suara setelah layar disentuh */
  document.addEventListener("pointerdown",()=>{if(wanted)ctx()},true);
  return {
    pref,
    play(n){if(pref.sfx&&!busy()&&ctx())FX[n](ac.currentTime+.01)},
    start(){wanted=true;clearInterval(watch);watch=setInterval(sync,700);sync()},
    stop(){wanted=false;clearInterval(watch);stopMusic()},
    toggle(k){pref[k]=!pref[k];sput("orbit-snd",pref);ctx();sync();if(k==="sfx"&&pref.sfx)this.play("pilih")},
    playing:()=>!!bus
  };
})();
/* bunyikan efek sesuai perubahan keadaan permainan */
function gmSound(g,prev,s,my){
  if(!prev||!s)return;
  if(prev.rid!==s.rid)return SND.play("buka");
  let end=prev.win===null&&s.win!==null;
  if(g==="ttt"){
    const i=s.b.findIndex((v,i)=>v!==null&&prev.b[i]===null);
    if(i>=0)SND.play(s.b[i]===my?"taruh":"lawan");
  }else{
    if(prev.pick[my]===null&&s.pick[my]!==null)SND.play("pilih");
    if(end)SND.play("buka");
  }
  if(end)setTimeout(()=>SND.play(s.win===2?"seri":s.win===my?"menang":"kalah"),g==="ttt"?220:320);
}

/* ----- B. Main di Chat: tuan rumah (pengajak) menyimpan keadaan permainan ----- */
const GMS={};
const SUIT=["✊","✋","✌️"];
const tttWin=b=>{for(const [x,y,z] of [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]])if(b[x]!==null&&b[x]===b[y]&&b[x]===b[z])return b[x];return b.every(v=>v!==null)?2:null};
const gmNew=(first)=>({rid:funPair(),b:Array(9).fill(null),turn:first,pick:[null,null],win:null});
/* pemain 0 = tuan rumah, 1 = tamu; win: 0, 1, atau 2 (seri) */
function gmApply(g,s,who,a){
  if(a.again){if(s.win===null)return s;return gmNew(g==="ttt"?(s.win===2?1-s.turn:1-s.win):0)}
  if(a.rid!==s.rid||s.win!==null)return s;
  if(g==="ttt"){
    if(s.turn!==who||s.b[a.i]!==null)return s;
    s.b[a.i]=who;s.win=tttWin(s.b);if(s.win===null)s.turn=1-who;
  }else{
    if(s.pick[who]!==null||![0,1,2].includes(a.i))return s;
    s.pick[who]=a.i;
    if(s.pick[0]!==null&&s.pick[1]!==null){const d=(s.pick[0]-s.pick[1]+3)%3;s.win=d===0?2:d===1?0:1}
  }
  return s;
}
function gmOpen(g,room,friend,host){
  const my=host?0:1;
  let s=host?(GMS[room]||(GMS[room]=gmNew(0))):null,net;
  let prev=null;
  funOpen(INVN[g][1]+" · "+nm(friend),`<div class="kvt" id="gmsnd"></div><div class="gm" id="gm"></div>`,()=>{SND.stop();net&&net.close()});
  const sndBar=()=>{
    $("#gmsnd").innerHTML=[["music","🎵 Musik"],["sfx","🔊 Efek"]].map(([k,n])=>`<button type="button" class="g s sndb${SND.pref[k]?" on":""}" data-k="${k}" aria-pressed="${SND.pref[k]}">${n}: ${SND.pref[k]?"nyala":"mati"}</button>`).join("");
    $("#gmsnd").querySelectorAll("button").forEach(b=>b.onclick=()=>{SND.toggle(b.dataset.k);sndBar()});
  };
  sndBar();SND.start();
  /* pilihan suit lawan disembunyikan sampai keduanya memilih */
  const share=()=>net.send({t:"st",s:{...s,pick:s.win===null?[s.pick[0]===null?null:-1,s.pick[1]]:s.pick}});
  const score=()=>{
    const all=sget("orbit-skor",{}),key=g+":"+friend,c=all[key]||{m:0,k:0,s:0,done:[]};
    if(s&&s.win!==null&&!c.done.includes(s.rid)){
      c[s.win===2?"s":s.win===my?"m":"k"]++;c.done=c.done.concat(s.rid).slice(-30);all[key]=c;sput("orbit-skor",all);
    }
    return c;
  };
  const act=a=>{if(!s)return;if(host){s=GMS[room]=gmApply(g,s,0,a);share();draw8g()}else{
    if(g==="suit"&&!a.again&&s.pick[1]===null){s.pick[1]=a.i;draw8g()}
    net.send({t:"act",a})}};
  function draw8g(){
    const el=$("#gm");if(!el)return;
    if(!s){el.innerHTML=`<div class="gmw">🛰️<p>Menunggu ${esc(nm(friend))} membuka ruang…</p></div>`;return}
    const c=score();
    /* salinan keadaan, untuk mengetahui apa yang baru berubah */
    gmSound(g,prev,s,my);prev={rid:s.rid,win:s.win,b:s.b.slice(),pick:s.pick.slice()};
    const res=s.win===null?"":s.win===2?"Seri! 🤝":s.win===my?"Kamu menang! 🎉":nm(friend)+" menang 🌟";
    let h=`<div class="gms"><div><b>${c.m}</b><span>Kamu</span></div><div><b>${c.s}</b><span>Seri</span></div><div><b>${c.k}</b><span class="ell">${esc(nm(friend))}</span></div></div>`;
    if(g==="ttt"){
      h+=`<div class="gmi">${res||(s.turn===my?"Giliranmu ("+(my?"🪐":"⭐")+")":"Giliran "+esc(nm(friend)))}</div><div class="ttt">${s.b.map((v,i)=>`<button type="button" data-i="${i}" ${v!==null||s.win!==null||s.turn!==my?"disabled":""}>${v===null?"":v?"🪐":"⭐"}</button>`).join("")}</div>`;
    }else{
      const mine=s.pick[my],other=s.pick[1-my];
      h+=`<div class="gmi">${res||(mine===null?"Pilih jagoanmu":"Menunggu pilihan "+esc(nm(friend))+"…")}</div><div class="sdu"><span>${mine===null?"❔":SUIT[mine]}</span><i>vs</i><span>${s.win===null?"❔":SUIT[other]}</span></div><div class="sch">${SUIT.map((e,i)=>`<button type="button" data-i="${i}" class="${mine===i?"on":""}" ${mine!==null?"disabled":""}>${e}</button>`).join("")}</div>`;
    }
    if(s.win!==null)h+=`<button type="button" id="gma">Main lagi</button><button type="button" class="g" id="gmk">Kirim skor ke chat</button>`;
    el.innerHTML=h;
    el.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>act({rid:s.rid,i:+b.dataset.i}));
    if($("#gma"))$("#gma").onclick=()=>act({again:1});
    if($("#gmk"))$("#gmk").onclick=async()=>{
      const {error}=await sb.from("messages").insert({sender:me.id,recipient:friend,body:`${INVN[g][0]} Skor ${INVN[g][1]} — aku ${c.m}, kamu ${c.k}, seri ${c.s}`});
      toast(error?error.message:"Skor terkirim.");if(!error)refresh();
    };
  }
  net=liveRoom(room,o=>{
    if(host&&o.t==="act"){s=GMS[room]=gmApply(g,s,1,o.a);share();draw8g()}
    else if(host&&o.t==="hello")share();
    else if(host&&o.t==="need")share();
    else if(!host&&o.t==="st"){s=o.s;draw8g()}
  },()=>{if(host)share()});
  /* tamu meminta keadaan terbaru berkala, agar pulih bila ada kiriman yang hilang */
  if(!host){const t=setInterval(()=>{if(!FUN)return clearInterval(t);net.send({t:"need"})},3000);const c=net.close;net.close=()=>{clearInterval(t);c()}}
  draw8g();
}

/* ----- C. Stiker Wajah Planet ----- */
const SFR=[["helm","👩‍🚀 Helm"],["planet","🪐 Cincin"],["bintang","✨ Bintang"]];
function sfStar(g,x,y,r,c){const k=r*.28;g.fillStyle=c;g.beginPath();g.moveTo(x,y-r);g.quadraticCurveTo(x+k,y-k,x+r,y);g.quadraticCurveTo(x+k,y+k,x,y+r);g.quadraticCurveTo(x-k,y+k,x-r,y);g.quadraticCurveTo(x-k,y-k,x,y-r);g.fill()}
function sfPaint(g,src,st){
  g.clearRect(0,0,512,512);
  const R=st.frame==="planet"?166:186,w=src?src.videoWidth||src.width:0,h=src?src.videoHeight||src.height:0;
  const arc=(a,b,col,lw)=>{g.save();g.translate(256,300);g.rotate(-.28);g.strokeStyle=col;g.lineWidth=lw;g.lineCap="round";g.beginPath();g.ellipse(0,0,236,70,0,a,b);g.stroke();g.restore()};
  if(st.frame==="planet")arc(Math.PI,Math.PI*2,"#ffc94d",26);
  g.save();g.beginPath();g.arc(256,256,R,0,7);g.clip();g.fillStyle="#cdb8ff";g.fillRect(0,0,512,512);
  if(w&&h){const k=2*R/Math.min(w,h)*st.z,dw=w*k,dh=h*k;g.translate(256+st.x,256+st.y);if(st.mirror)g.scale(-1,1);g.drawImage(src,-dw/2,-dh/2,dw,dh)}
  g.restore();
  const ring=(r,c,lw)=>{g.strokeStyle=c;g.lineWidth=lw;g.beginPath();g.arc(256,256,r,0,7);g.stroke()};
  if(st.frame==="helm"){
    g.strokeStyle="#8d6fd6";g.lineWidth=10;g.beginPath();g.moveTo(386,108);g.lineTo(428,52);g.stroke();
    g.fillStyle="#ff6fb5";g.beginPath();g.arc(432,48,20,0,7);g.fill();
    ring(212,"#fff",44);ring(236,"#8d6fd6",8);ring(R,"#b18cff",10);
    [[44,256],[468,256]].forEach(([x,y])=>{g.fillStyle="#ff9fd0";g.beginPath();g.arc(x,y,34,0,7);g.fill()});
    g.strokeStyle="rgba(255,255,255,.75)";g.lineWidth=16;g.lineCap="round";g.beginPath();g.arc(256,256,152,3.6,4.35);g.stroke();
  }else if(st.frame==="planet"){
    ring(R+6,"#b18cff",14);arc(0,Math.PI,"#ffc94d",26);
    sfStar(g,66,84,34,"#ff8fcf");sfStar(g,444,430,28,"#6ec8ff");
  }else{
    ring(R+8,"#fff",18);ring(R+20,"#b18cff",8);
    const C=["#ffc94d","#ff8fcf","#6ec8ff","#b18cff"];
    for(let i=0;i<10;i++){const a=i/10*Math.PI*2-.3;sfStar(g,256+Math.cos(a)*218,256+Math.sin(a)*218,i%2?24:38,C[i%4])}
  }
}
function sfOpen(){
  if(!peer)return toast("Buka obrolan dulu.");
  const friend=peer,st={frame:"helm",z:1.1,x:0,y:0,mirror:false};
  let src=null,stream=null,raf=0,alive=true;
  const stopCam=()=>{if(stream)stream.getTracks().forEach(t=>t.stop());stream=null};
  funOpen("Stiker Wajah Planet",`<div class="sfw"><canvas id="sfc" width="512" height="512"></canvas></div>
    <div class="kvt">${SFR.map(([k,n])=>`<button type="button" class="g s sff" data-f="${k}">${n}</button>`).join("")}</div>
    <div class="kvt"><span>Zoom</span><input type="range" id="sfz" min="100" max="300" value="110"></div>
    <div class="kvt"><button type="button" class="g" id="sfs">📸 Selfie</button><button type="button" class="g" id="sfp">🖼️ Pilih foto</button><button type="button" id="sfj" hidden>Jepret</button></div>
    <div class="kvt"><button type="button" id="sfsend">Simpan &amp; kirim</button></div>
    <div class="mu" style="text-align:center">Geser wajah di lingkaran untuk mengatur posisi.</div>
    <input type="file" id="sff" accept="image/*" hidden>`,()=>{alive=false;cancelAnimationFrame(raf);stopCam()});
  const cv=$("#sfc"),g=cv.getContext("2d");
  const paint=()=>{sfPaint(g,src,st);document.querySelectorAll(".sff").forEach(b=>b.classList.toggle("on",b.dataset.f===st.frame))};
  const loop=()=>{if(!alive||!stream)return;paint();raf=requestAnimationFrame(loop)};
  document.querySelectorAll(".sff").forEach(b=>b.onclick=()=>{st.frame=b.dataset.f;paint()});
  $("#sfz").oninput=e=>{st.z=e.target.value/100;paint()};
  let d=null;
  cv.onpointerdown=e=>{d=[e.clientX,e.clientY];try{cv.setPointerCapture(e.pointerId)}catch{}};
  cv.onpointermove=e=>{if(!d)return;const k=512/cv.getBoundingClientRect().width;st.x+=(e.clientX-d[0])*k;st.y+=(e.clientY-d[1])*k;d=[e.clientX,e.clientY];paint()};
  cv.onpointerup=cv.onpointercancel=()=>d=null;
  $("#sfs").onclick=async()=>{
    try{
      stopCam();
      const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:"user",width:{ideal:1280},height:{ideal:960}},audio:false});
      if(!alive)return s.getTracks().forEach(t=>t.stop());
      stream=s;const v=document.createElement("video");v.muted=true;v.playsInline=true;v.srcObject=s;await v.play();
      src=v;st.mirror=true;st.x=st.y=0;$("#sfj").hidden=false;loop();
    }catch(e){toast("Tidak bisa membuka kamera. Izinkan akses kamera.")}
  };
  $("#sfj").onclick=()=>{
    if(!stream||!src.videoWidth)return;
    const c=document.createElement("canvas");c.width=src.videoWidth;c.height=src.videoHeight;c.getContext("2d").drawImage(src,0,0);
    cancelAnimationFrame(raf);stopCam();src=c;$("#sfj").hidden=true;paint();
  };
  $("#sfp").onclick=()=>$("#sff").click();
  $("#sff").onchange=async e=>{
    const f=e.target.files[0];e.target.value="";if(!f)return;
    try{const im=await createImageBitmap(f);cancelAnimationFrame(raf);stopCam();src=im;st.mirror=false;st.x=st.y=0;$("#sfj").hidden=true;paint()}catch{toast("Foto tidak bisa dibuka.")}
  };
  $("#sfsend").onclick=()=>{
    if(!src)return toast("Ambil selfie atau pilih foto dulu.");
    paint();MYSTK.unshift(cv.toDataURL("image/webp",.85));MYSTK=MYSTK.slice(0,40);
    try{localStorage.setItem("orbit-mystk",JSON.stringify(MYSTK))}catch{MYSTK.shift();return toast("Penyimpanan perangkat penuh. Hapus beberapa stiker.")}
    funClose();open1(friend);if(peer===friend)stkSendMy(0);
  };
  paint();
}
const _stk8=stkOpen;
stkOpen=function(tab){
  _stk8(tab);
  if(stkTab==="mine"&&peer)$("#uxb .stkg")?.insertAdjacentHTML("beforebegin",`<button type="button" class="mdall" onclick="sfOpen()">🪐 Buat Stiker Wajah Planet</button>`);
};

/* ----- D. Orbit Teman ----- */
let ORB_EDIT=false;
const ORBN=["Lintasan dalam","Lintasan tengah","Lintasan luar","Disembunyikan"];
function orbOpen(){ORB_EDIT=false;funOpen("Orbit Teman",`<div id="orb"></div>`,()=>clearInterval(orbT));orbDraw();clearInterval(orbT);orbT=setInterval(orbDraw,5000)}
let orbT=0,orbSig="";
function orbRing(id,pref){return pref[id]??(FAV.has(id)?0:1)}
function orbDraw(force){
  const el=$("#orb");if(!el)return;
  const pref=sget("orbit-orb",{}),all=friends().filter(i=>!LOCKED.has(i));
  const un=id=>M.filter(x=>x.sender===id&&x.recipient===me.id&&!x.read_at).length;
  const sig=JSON.stringify([ORB_EDIT,pref,all.map(i=>[i,un(i)])]);
  if(!force&&sig===orbSig&&el.firstChild)return;orbSig=sig;
  const last=id=>M.find(x=>x.sender===id||x.recipient===id)?.created_at||"";
  const rings=[[],[],[]],hid=[],cap=[5,8,11];
  all.sort((a,b)=>last(b).localeCompare(last(a))).forEach(id=>{
    let r=orbRing(id,pref);if(r===3)return hid.push(id);
    while(r<2&&rings[r].length>=cap[r])r++;
    if(rings[r].length<cap[r])rings[r].push(id);else hid.push(id);
  });
  const rad=[19,31.5,43.5],off=[-90,-55,-72];
  const planets=rings.map((l,r)=>l.map((id,i)=>{
    const a=(off[r]+i*360/l.length)*Math.PI/180,n=un(id);
    return `<button type="button" class="orp r${r}${n?" new":""}" data-id="${esc(id)}" style="left:${(50+rad[r]*Math.cos(a)).toFixed(2)}%;top:${(50+rad[r]*Math.sin(a)).toFixed(2)}%;animation-delay:-${(i*.7+r).toFixed(1)}s">${avx(id,"sm")}${n?`<em>${n}</em>`:""}<small>${esc(nm(id).split(" ")[0])}</small></button>`;
  }).join("")).join("");
  el.innerHTML=`<div class="orbs">${rad.map(r=>`<i style="width:${r*2}%;height:${r*2}%"></i>`).join("")}<div class="orme">${av(me.id,"sm")}<small>Kamu</small></div>${planets}</div>
    ${all.length?"":`<div class="mu" style="text-align:center">Belum ada teman. Tambahkan lewat menu Kontak.</div>`}
    <div class="kvt"><button type="button" class="${ORB_EDIT?"":"g"}" id="ore">${ORB_EDIT?"Selesai mengatur":"Atur lintasan"}</button></div>
    <div class="mu" style="text-align:center">${ORB_EDIT?"Ketuk planet untuk memindahkan: dalam → tengah → luar → sembunyikan.":"Ketuk planet untuk mengobrol. Susunan ini hanya terlihat olehmu."}</div>
    ${hid.length?`<h4>Tidak tampil (${hid.length})</h4><div class="kvt">${hid.map(id=>`<button type="button" class="g s orh" data-id="${esc(id)}">${esc(nm(id))}</button>`).join("")}</div>`:""}`;
  el.querySelectorAll(".orp,.orh").forEach(b=>b.onclick=()=>{
    const id=b.dataset.id;
    if(ORB_EDIT){const p=sget("orbit-orb",{});p[id]=(orbRing(id,p)+1)%4;sput("orbit-orb",p);toast(nm(id)+": "+ORBN[p[id]]);orbDraw(true)}
    else{funClose();go("chat");open1(id)}
  });
  $("#ore").onclick=()=>{ORB_EDIT=!ORB_EDIT;orbDraw(true)};
}

/* ----- E. Peliharaan Orbit: tumbuh dari jumlah pesan berdua, tanpa hukuman ----- */
const PETL=[[0,"Telur bintang"],[10,"Bayi alien"],[40,"Alien pesta"],[120,"Alien keren"],[300,"Alien astronaut"],[700,"Raja galaksi"]];
function petSvg(l){
  const eye=(x)=>`<circle cx="${x}" cy="104" r="12" fill="#32205c"/><circle cx="${x+4}" cy="100" r="4" fill="#fff"/>`;
  const smile=`<path d="M86 128q14 14 28 0" fill="none" stroke="#32205c" stroke-width="5" stroke-linecap="round"/><ellipse cx="62" cy="125" rx="9" ry="6" fill="#ff7fb5" opacity=".6"/><ellipse cx="138" cy="125" rx="9" ry="6" fill="#ff7fb5" opacity=".6"/>`;
  let b;
  if(!l)b=`<path d="M100 38c34 0 56 50 56 86a56 52 0 0 1-112 0c0-36 22-86 56-86z" fill="#fff3d6" stroke="#ffc94d" stroke-width="5"/><circle cx="76" cy="84" r="8" fill="#ff9fd0"/><circle cx="130" cy="146" r="11" fill="#9fdcff"/><circle cx="124" cy="76" r="5" fill="#c9b0ff"/>${smile}<path d="M76 108q8-8 16 0M108 108q8-8 16 0" fill="none" stroke="#32205c" stroke-width="5" stroke-linecap="round"/>`;
  else{
    b=`<path d="M76 66L62 36M124 66l14-30" stroke="#5fcf9a" stroke-width="7" stroke-linecap="round"/><circle cx="60" cy="33" r="10" fill="#ff8fcf"/><circle cx="140" cy="33" r="10" fill="#ff8fcf"/>
    <ellipse cx="78" cy="174" rx="17" ry="10" fill="#5fcf9a"/><ellipse cx="122" cy="174" rx="17" ry="10" fill="#5fcf9a"/>
    <ellipse cx="100" cy="115" rx="64" ry="60" fill="#9ff0c4" stroke="#5fcf9a" stroke-width="5"/>${eye(78)}${eye(122)}${smile}`;
    if(l===2)b+=`<path d="M100 14l26 48H74z" fill="#ff6fb5"/><circle cx="100" cy="13" r="8" fill="#ffc94d"/><circle cx="96" cy="45" r="5" fill="#fff"/>`;
    if(l===3)b+=`<g fill="#32205c" stroke="#ff8fcf" stroke-width="4"><rect x="56" y="88" width="40" height="30" rx="12"/><rect x="104" y="88" width="40" height="30" rx="12"/></g><path d="M96 100h8" stroke="#ff8fcf" stroke-width="5"/><path d="M64 96l10 0M112 96l10 0" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`;
    if(l===4)b+=`<circle cx="100" cy="108" r="86" fill="rgba(160,220,255,.18)" stroke="#8d6fd6" stroke-width="6"/><path d="M42 74q14-30 44-40" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`;
    if(l===5)b+=`<path d="M62 62l4-42 18 20 16-28 16 28 18-20 4 42q-38-12-76 0z" fill="#ffc94d" stroke="#e8a317" stroke-width="4" stroke-linejoin="round"/><circle cx="100" cy="45" r="6" fill="#ff6fb5"/>`;
  }
  return `<svg viewBox="0 0 200 200" width="220" height="220">${b}</svg>`;
}
async function petOpen(friend){
  friend=friend||peer;if(!friend)return toast("Buka obrolan dulu.");
  funOpen("Peliharaan Orbit · "+nm(friend),`<div class="pet" id="pet"><div class="mu">Memanggil peliharaan…</div></div>`);
  const a=me.id,{count,error}=await sb.from("messages").select("id",{count:"exact",head:true}).or(`and(sender.eq.${a},recipient.eq.${friend}),and(sender.eq.${friend},recipient.eq.${a})`);
  const el=$("#pet");if(!el)return;
  const all=sget("orbit-pet",{}),p=all[friend]||{n:"",c:0};
  /* tidak pernah menyusut walau pesan lama dihapus */
  p.c=Math.max(p.c,error?0:count||0);all[friend]=p;sput("orbit-pet",all);
  let l=0;PETL.forEach(([m],i)=>{if(p.c>=m)l=i});
  const next=PETL[l+1],pct=next?Math.round((p.c-PETL[l][0])/(next[0]-PETL[l][0])*100):100;
  el.innerHTML=`<button type="button" class="petb" id="petb" aria-label="Elus">${petSvg(l)}</button><div class="pets" id="pets">Ketuk untuk mengelus</div>
    <h3>${esc(p.n||PETL[l][1])}</h3><div class="mu">Tahap ${l+1} dari ${PETL.length}: ${PETL[l][1]}</div>
    <div class="petp"><i style="width:${pct}%"></i></div>
    <div class="mu">${next?`${next[0]-p.c} pesan lagi menuju ${next[1]}`:"Sudah tahap tertinggi!"} · ${p.c} pesan berdua</div>
    <div class="row"><input id="petn" maxlength="20" placeholder="Beri nama" value="${esc(p.n)}"><button type="button" class="s" id="petsv">Simpan</button></div>
    <button type="button" class="g" id="petsh">Pamerkan di chat</button>
    ${error?`<div class="mu">Jumlah pesan belum bisa dimuat. Periksa internet.</div>`:""}`;
  const say=["Hihi, geli!","Aku senang kamu mampir ✨","Ayo cerita ke "+nm(friend)+"!","Bip bip! 👽","Peluk antargalaksi 💖"];
  $("#petb").onclick=()=>{const b=$("#petb");b.classList.remove("hop");void b.offsetWidth;b.classList.add("hop");$("#pets").textContent=say[Math.floor(Math.random()*say.length)];try{navigator.vibrate?.(15)}catch{}};
  $("#petsv").onclick=()=>{p.n=$("#petn").value.trim();all[friend]=p;sput("orbit-pet",all);toast("Nama disimpan.");petOpen(friend)};
  $("#petsh").onclick=async()=>{
    const {error}=await sb.from("messages").insert({sender:me.id,recipient:friend,body:`👽 Peliharaan Orbit kita${p.n?" ("+p.n+")":""} sudah jadi ${PETL[l][1]}! ${p.c} pesan berdua ✨`});
    toast(error?error.message:"Terkirim.");if(!error)refresh();
  };
}

/* ----- pintu masuk ----- */
function seruOpen(){
  if(!peer)return toast("Buka obrolan dulu.");
  $("#atm").hidden=true;
  const row=(e,t,s,fn)=>`<div class="srow" onclick="${fn}"><span class="sre">${e}</span><div class="tx"><b>${t}</b><span>${s}</span></div></div>`;
  uxOpen(uxHead("Seru bareng "+esc(nm(peer)))
    +row("🎨","Kanvas Bareng","Gambar berdua secara langsung","invite('kanvas')")
    +row("⭕","Tic-tac-toe","Bintang lawan planet","invite('ttt')")
    +row("✊","Suit","Batu, kertas, gunting","invite('suit')")
    +row("🪐","Stiker Wajah Planet","Fotomu jadi stiker","sfOpen()")
    +row("👽","Peliharaan Orbit","Alien kecil milik kalian berdua","petOpen()"));
}
const _lm9=lmBuild;
lmBuild=function(){_lm9();$("#lm").insertAdjacentHTML("afterbegin",mi("orbOpen()","Orbit Teman"))};
const _cm9=cmBuild;
cmBuild=function(){_cm9();if(peer)$("#cm").insertAdjacentHTML("afterbegin",mi("seruOpen()","Seru bareng"))};
(function(){
  const atm=$("#atm");if(atm&&!atm.querySelector(".a5"))atm.insertAdjacentHTML("beforeend",`<button class="a5" type="button" onclick="seruOpen()"><i data-ic="rocket"></i>Seru</button>`);
  IC.rocket="M12 2C8 5 7 10 7.500 14L5 17v3l3.500-1.500h7L19 20v-3l-2.500-3C17 10 16 5 12 2zm0 6a2 2 0 110 4 2 2 0 010-4z";
  const more=document.querySelector(".side>.top button[data-pop]");
  if(more&&!$("#orbb"))more.insertAdjacentHTML("beforebegin",`<button class="i" id="orbb" type="button" onclick="orbOpen()" title="Orbit Teman" aria-label="Orbit Teman"><span style="font-size:21px">🪐</span></button>`);
  const _go9=go;go=function(v){_go9(v);const b=$("#orbb");if(b)b.hidden=v!=="chat"};
  icons();
})();
