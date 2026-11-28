/* Orbit: ui.js (dimuat paling akhir)
   Menu ala WhatsApp, mode pilih obrolan (tekan lama), arsip, bisukan, pesan berbintang,
   teruskan pesan, cari di obrolan, dan panel Tema & tampilan.
   Semua pengaturan baru tersimpan di perangkat ini (localStorage). */

/* ----- ikon tambahan ----- */
Object.assign(IC,{
  bell:"M12 22a2 2 0 002-2h-4a2 2 0 002 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4a1.5 1.5 0 00-3 0v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z",
  bellx:"M12 22a2 2 0 002-2h-4a2 2 0 002 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4a1.5 1.5 0 00-3 0v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2zM4.3 2.9L2.9 4.3l16.8 16.8 1.4-1.4z",
  archive:"M20.54 5.23l-1.39-1.68A1.45 1.45 0 0018 3H6c-.47 0-.88.21-1.16.55L3.46 5.23A1.99 1.99 0 003 6.5V19a2 2 0 002 2h14a2 2 0 002-2V6.5c0-.48-.17-.93-.46-1.27zM12 17.5L6.5 12H10v-2h4v2h3.5L12 17.5zM5.12 5l.81-1h12l.94 1H5.12z",
  star:"M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z",
  forward:"M12 8V4l8 8-8 8v-4H4V8z"
});
icons();

/* ----- penyimpanan lokal ----- */
const ld=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch{return d}};
const sv=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let ARC=new Set(ld("orbit-arc",[])),MUTE=new Set(ld("orbit-mute",[])),STAR=ld("orbit-star",{}),SEL=new Set();
const saveFav=()=>sv("orbit-fav",[...FAV]);

/* ----- menu titik tiga (muncul di atas bubble, tutup bila klik di luar) ----- */
const POPS=["lm","cm","sm"];
function closePops(except){POPS.forEach(i=>{if(i!==except){const e=document.getElementById(i);if(e)e.hidden=true}})}
function togPop(id,build,e){
  if(e)e.stopPropagation();
  const m=document.getElementById(id),open=m.hidden;
  closePops(id);
  if(open){if(build)build();m.hidden=false}else m.hidden=true;
}
document.addEventListener("click",e=>{if(!e.target.closest(".pop,[data-pop]"))closePops()},true);
const mi=(fn,label,cls="")=>`<button class="${cls}" onclick="closePops();${fn}">${label}</button>`;

/* menu daftar obrolan */
function lmBuild(){
  const n=inc().length;
  $("#lm").innerHTML=
    mi("openGroup()","Panggilan grup")
   +mi("go('teman')","Tambah teman"+(n?`<span class="mu">${n}</span>`:""))
   +mi("starOpen()","Pesan berbintang")
   +mi("readAll()","Baca semua")
   +mi("go('chat');setChip('arc')","Diarsipkan"+(ARC.size?`<span class="mu">${ARC.size}</span>`:""))
   +"<hr>"
   +mi("openLook()","Tema &amp; tampilan")
   +mi("setOpen(true)","Pengaturan")
   +"<hr>"
   +mi("logoutAsk()","Keluar","rd");
}
/* menu di dalam obrolan */
function cmBuild(){
  if(!peer)return;
  $("#cm").innerHTML=
    mi("viewProfile(peer)","Info kontak")
   +mi("nickOpen(peer)","Ubah nama kontak")
   +mi("csOpen()","Cari")
   +mi("togFav(peer)",FAV.has(peer)?"Hapus dari favorit":"Tambah ke favorit")
   +mi("togMute(peer)",MUTE.has(peer)?"Aktifkan notifikasi":"Bisukan notifikasi")
   +mi("openLook()","Tema obrolan")
   +mi("clearChat(peer)","Bersihkan obrolan")
   +"<hr>"
   +mi("report()","Laporkan")
   +mi("block()","Blokir","rd");
}
/* menu lainnya di mode pilih */
function smBuild(){
  $("#sm").innerHTML=(SEL.size===1?mi("nickOpen([...SEL][0])","Ubah nama kontak"):"")+mi("selAll()","Pilih semua")+mi("selRead()","Tandai sudah dibaca");
}
function logoutAsk(){if(confirm("Keluar dari Orbit di perangkat ini?"))logout()}
async function readAll(){
  const {error}=await sb.from("messages").update({read_at:new Date().toISOString()}).eq("recipient",me.id).is("read_at",null);
  toast(error?error.message:"Semua obrolan ditandai sudah dibaca.");refresh();
}

/* ----- bisukan / arsip / bersihkan ----- */
function togMute(id){
  if(MUTE.has(id)){MUTE.delete(id);toast("Notifikasi diaktifkan.")}else{MUTE.add(id);toast("Notifikasi obrolan ini dibisukan di perangkat ini.")}
  sv("orbit-mute",[...MUTE]);draw(true);
}
function clearChat(id){
  if(!id||!confirm("Bersihkan semua pesan dengan "+nm(id)+" di perangkat ini? Pesan di perangkat teman tidak terhapus."))return;
  doClear([id]);toast("Obrolan dibersihkan.");
}
function doClear(ids){
  ids.forEach(id=>{
    const l=M.filter(x=>x.sender===id||x.recipient===id).map(x=>x.created_at).sort();
    if(l.length)CLR[id]=l[l.length-1];
  });
  sv("orbit-clr",CLR);M=M.filter(x=>!clrHid(x));draw(true);
}

/* ----- mode pilih obrolan: tekan lama (atau klik kanan) ----- */
let lpT=null,lpF=false,lpAt=0,lx=0,ly=0;
function toggleSel(id){SEL.has(id)?SEL.delete(id):SEL.add(id);draw(true)}
function clearSel(){SEL.clear();draw(true)}
function selAll(){document.querySelectorAll("#main .it[data-id]").forEach(e=>SEL.add(e.dataset.id));draw(true)}
function itTap(id){if(lpF){lpF=false;return}if(SEL.size)toggleSel(id);else open1(id)}
function selFav(){
  const ids=[...SEL],all=ids.every(i=>FAV.has(i));
  ids.forEach(i=>all?FAV.delete(i):FAV.add(i));saveFav();SEL.clear();draw(true);
}
function selMute(){
  const ids=[...SEL],all=ids.every(i=>MUTE.has(i));
  ids.forEach(i=>all?MUTE.delete(i):MUTE.add(i));sv("orbit-mute",[...MUTE]);SEL.clear();draw(true);
  toast(all?"Notifikasi diaktifkan.":"Notifikasi dibisukan di perangkat ini.");
}
function selArc(){
  const ids=[...SEL],all=ids.every(i=>ARC.has(i));
  ids.forEach(i=>all?ARC.delete(i):ARC.add(i));sv("orbit-arc",[...ARC]);SEL.clear();
  if(!ARC.size&&chip==="arc")chip="all";draw(true);
  toast(all?"Dikeluarkan dari arsip.":"Obrolan diarsipkan.");
}
function selDel(){
  const ids=[...SEL];
  if(!confirm("Hapus semua pesan di "+ids.length+" obrolan ini dari perangkat ini? Pesan di perangkat teman tidak ikut terhapus."))return;
  SEL.clear();doClear(ids);toast("Pesan obrolan dihapus.");
}
async function selRead(){
  closePops();const ids=[...SEL];SEL.clear();
  for(const id of ids)await sb.from("messages").update({read_at:new Date().toISOString()}).eq("sender",id).eq("recipient",me.id).is("read_at",null);
  toast("Ditandai sudah dibaca.");refresh();
}
(function(){
  const main=document.getElementById("main");
  const stop=()=>{clearTimeout(lpT);lpT=null};
  main.addEventListener("pointerdown",e=>{
    const it=e.target.closest(".it[data-id]");if(!it||(e.pointerType==="mouse"&&e.button!==0))return;
    lx=e.clientX;ly=e.clientY;stop();lpF=false;
    lpT=setTimeout(()=>{lpT=null;lpF=true;lpAt=Date.now();toggleSel(it.dataset.id);try{navigator.vibrate?.(15)}catch{}},450);
  });
  main.addEventListener("pointermove",e=>{if(lpT&&Math.hypot(e.clientX-lx,e.clientY-ly)>10)stop()});
  ["pointerup","pointercancel","pointerleave","scroll"].forEach(t=>main.addEventListener(t,stop,true));
  main.addEventListener("contextmenu",e=>{
    const it=e.target.closest(".it[data-id]");if(!it)return;
    e.preventDefault();stop();
    /* di HP, tekan lama memicu timer DAN contextmenu: jangan pilih dua kali (itu membatalkan pilihan) */
    if(Date.now()-lpAt<1200)return;
    lpF=true;lpAt=Date.now();toggleSel(it.dataset.id);
  });
})();

/* ----- daftar obrolan (menggantikan vChat bawaan) ----- */
vChat=function(){
  const q=($("#gq")?.value||"").trim().toLowerCase();
  let l=friends().map(id=>({id,last:M.find(x=>x.sender===id||x.recipient===id),un:M.filter(x=>x.sender===id&&x.recipient===me.id&&!x.read_at).length}));
  if(!l.length)return `<div class="card mu">Belum ada teman. Ketuk tombol obrolan baru di kanan bawah, lalu masukkan kode atau username temanmu.</div>`;
  const arcN=l.filter(x=>ARC.has(x.id)).length;
  if(chip==="arc")l=l.filter(x=>ARC.has(x.id));else if(!q)l=l.filter(x=>!ARC.has(x.id));
  if(chip==="unread")l=l.filter(x=>x.un);if(chip==="fav")l=l.filter(x=>FAV.has(x.id));
  if(q)l=l.filter(x=>(nm(x.id)+" "+(P[x.id]?.display_name||"")).toLowerCase().includes(q));
  l.sort((a,b)=>(FAV.has(b.id)-FAV.has(a.id))||(b.last?.created_at||"").localeCompare(a.last?.created_at||""));
  const head=chip==="arc"?`<div class="arh" onclick="setChip('all')">${ic("back",22)}<b>Diarsipkan</b></div>`
    :(arcN&&!q&&chip==="all"?`<div class="arr" onclick="setChip('arc')">${ic("archive",22)}<b class="sp">Diarsipkan</b><span class="mu">${arcN}</span></div>`:"");
  if(!l.length)return head+`<div class="mu" style="padding:18px;text-align:center">${q?"Tidak ada obrolan yang cocok. Mau menambah teman baru? Ketuk tombol obrolan baru.":chip==="arc"?"Tidak ada obrolan yang diarsipkan.":chip==="unread"?"Tidak ada pesan yang belum dibaca.":"Belum ada favorit. Tekan lama sebuah obrolan, lalu ketuk ikon pin."}</div>`;
  return head+l.map(({id,last,un})=>{
    const mine=last&&last.sender===me.id;
    const tk=mine?`<span class="tk ${last.read_at?"rd":""}">${ic(last.read_at?"ticks":"tick",16)}</span>`:"";
    const ty=isTyping(id);
    const kind=last?.deleted_at?"":last?.kind==="location"?ic("loc",15):last?.kind==="contact"?ic("user",15):last?.file_path?(isVoice(last)?ic("mic",15):(last.file_type||"").startsWith("image/")?ic("photo",15):ic("doc",15)):"";
    const txt=last?.deleted_at?"Pesan ini telah dihapus":last?.kind==="location"?"Lokasi":last?.kind==="contact"?"Kontak: "+(last.meta?.name||""):last?.file_path?(isVoice(last)?"Pesan suara "+mmss(vdur(last)):(last.file_type||"").startsWith("image/")?"Foto":last.file_name||"File"):lbl(last);
    const sel=SEL.has(id),muted=MUTE.has(id);
    return `<div class="it ${peer===id?"on":""}${sel?" sel":""}" data-id="${esc(id)}" onclick="itTap('${esc(id)}')">${av(id)}<span class="ck">${ic("tick",14)}</span><div class="sp"><div class="row"><b class="sp ell" style="font-weight:500">${esc(nm(id))}</b><span class="tm ${un&&!muted?"un":""}">${last?lt(last.created_at):""}</span></div><div class="row"><span class="pv sp ${ty?"ty":""}">${ty?"":tk}${ty?"":kind}<span class="ell">${ty?"mengetik…":esc(txt)}</span></span>${muted?`<span class="pi">${ic("bellx",15)}</span>`:""}${FAV.has(id)?`<span class="pi">${ic("pin",16)}</span>`:""}${un?`<span class="bd" ${muted?'style="background:var(--mu);box-shadow:none"':""}>${un}</span>`:""}<button class="chv" onclick="event.stopPropagation();togFav('${esc(id)}')" title="${FAV.has(id)?"Hapus dari favorit":"Tambah ke favorit"}">${ic("chev",20)}</button></div></div></div>`;
  }).join("");
};

/* ----- sinkron tampilan setelah draw() ----- */
const _draw=draw;
draw=function(s){_draw(s);uiSync()};
const _go=go;
go=function(v){SEL.clear();closePops();_go(v)};
const _open1=open1;
open1=function(id){closePops();csClose();_open1(id)};
const _back=back;
back=function(){closePops();csClose();_back()};
function uiSync(){
  const n=SEL.size,ids=[...SEL];
  $("#selbar").hidden=!n;
  if(n){
    $("#selc").textContent=n;
    $("#sb-fav").title=ids.every(i=>FAV.has(i))?"Lepas dari favorit":"Jadikan favorit";
    $("#sb-mute").title=ids.every(i=>MUTE.has(i))?"Aktifkan notifikasi":"Bisukan notifikasi";
    $("#sb-arc").title=ids.every(i=>ARC.has(i))?"Keluarkan dari arsip":"Arsipkan";
  }
  $("#fab2").hidden=!(view==="chat"||view==="kontak")||n>0;
}

/* ----- cari di dalam obrolan ----- */
let CSL=[],csI=0;
function csOpen(){$("#csb").hidden=false;const i=$("#csi");i.value="";$("#csn").textContent="";i.focus()}
function csClose(){
  const b=$("#csb");if(!b||b.hidden)return;
  b.hidden=true;CSL=[];document.querySelectorAll("#msgs .b.hit").forEach(e=>e.classList.remove("hit","cur"));
}
function csShow(scroll){
  CSL.forEach(b=>b.classList.remove("cur"));
  if(!CSL.length){$("#csn").textContent="0";return}
  const b=CSL[csI];b.classList.add("cur");$("#csn").textContent=(csI+1)+"/"+CSL.length;
  if(scroll)b.scrollIntoView({block:"center",behavior:"smooth"});
}
function csRun(keep){
  const q=$("#csi").value.trim().toLowerCase(),box=$("#msgs");
  box.querySelectorAll(".b.hit").forEach(b=>b.classList.remove("hit","cur"));
  if(!q){CSL=[];$("#csn").textContent="";return}
  CSL=[...box.querySelectorAll(".b[data-i]")].filter(b=>[...b.childNodes].filter(n=>n.nodeName!=="SMALL").map(n=>n.textContent).join(" ").toLowerCase().includes(q));
  CSL.forEach(b=>b.classList.add("hit"));
  if(!keep||csI>=CSL.length)csI=CSL.length-1;
  csShow(!keep);
}
function csGo(d){if(!CSL.length)return;csI=(csI+d+CSL.length)%CSL.length;csShow(true)}

/* ----- pesan berbintang & teruskan (ditambahkan ke menu tekan-lama pesan) ----- */
function decorate(){
  document.querySelectorAll("#msgs .b[data-i]").forEach(b=>{
    const s=b.querySelector("small");if(!s)return;
    const has=s.querySelector(".st");
    if(STAR[b.dataset.i]&&!has)s.insertAdjacentHTML("afterbegin",`<span class="st">${ic("star",12)}</span>`);
    else if(!STAR[b.dataset.i]&&has)has.remove();
  });
}
new MutationObserver(()=>{decorate();if(!$("#csb").hidden)csRun(true)}).observe($("#msgs"),{childList:true});
const _omm=openMsgMenu;
openMsgMenu=function(id){
  const was=$("#ma").hidden;_omm(id);
  if(!was||$("#ma").hidden)return;
  const x=M.find(m=>m.id===id);if(!x||x.deleted_at)return;
  let h=`<button onclick="msgStar('${esc(id)}')">${ic("star",20)}${STAR[id]?"Hapus bintang":"Beri bintang"}</button>`;
  if(x.body&&!x.file_path&&x.kind!=="contact"&&x.kind!=="location")h+=`<button onclick="fwdOpen('${esc(id)}')">${ic("forward",20)}Teruskan</button>`;
  const rd=$("#mab").querySelector("button.rd");
  if(rd)rd.insertAdjacentHTML("beforebegin",h);else $("#mab").insertAdjacentHTML("beforeend",h);
};
function msgStar(id){
  maClose();const x=M.find(m=>m.id===id);if(!x)return;
  if(STAR[id]){delete STAR[id];toast("Bintang dihapus.")}
  else{STAR[id]={b:lbl(x),t:x.created_at,s:x.sender,p:x.sender===me.id?x.recipient:x.sender};toast("Pesan diberi bintang.")}
  sv("orbit-star",STAR);decorate();
}

/* ----- panel umum (#ux) ----- */
const uxOpen=h=>{$("#uxb").innerHTML=h;$("#ux").hidden=false};
const uxClose=()=>{$("#ux").hidden=true};
const uxHead=t=>`<div class="row" style="margin-bottom:8px"><b class="sp" style="font-size:18px">${t}</b><button class="i" onclick="uxClose()" aria-label="Tutup">${ic("close")}</button></div>`;
function starOpen(){
  const l=Object.entries(STAR).sort((a,b)=>String(b[1].t).localeCompare(String(a[1].t)));
  uxOpen(uxHead("Pesan berbintang")+(l.length?l.map(([id,x])=>`<div class="srow" onclick="uxClose();open1('${esc(x.p)}')">${avx(x.p,"sm")}<div class="tx"><b>${x.s===me.id?"Kamu":esc(nm(x.s))}</b><span>${esc(x.b)}</span><small>${esc(dl(x.t))}, ${esc(hm(x.t))}</small></div><button class="i" onclick="event.stopPropagation();unstar('${esc(id)}')" title="Hapus bintang">${ic("star",20)}</button></div>`).join(""):`<div class="mu" style="padding:16px;text-align:center">Belum ada pesan berbintang. Tekan lama sebuah pesan, lalu pilih <b>Beri bintang</b>.</div>`));
}
function unstar(id){delete STAR[id];sv("orbit-star",STAR);decorate();starOpen()}
function fwdOpen(id){
  maClose();const l=friends().sort((a,b)=>nm(a).localeCompare(nm(b),"id"));
  uxOpen(uxHead("Teruskan ke…")+(l.length?l.map(f=>`<div class="srow" onclick="fwdSend('${esc(id)}','${esc(f)}')">${avx(f,"sm")}<div class="tx"><b>${esc(nm(f))}</b></div></div>`).join(""):`<div class="mu" style="padding:16px;text-align:center">Belum ada teman.</div>`));
}
async function fwdSend(mid,to){
  const x=M.find(m=>m.id===mid);if(!x)return uxClose();
  const {error}=await sb.from("messages").insert({sender:me.id,recipient:to,body:x.body});
  uxClose();toast(error?error.message:"Pesan diteruskan ke "+nm(to)+".");if(!error)refresh();
}

/* ----- Tema & tampilan ----- */
const PAL=[["orbit","Orbit Neon",["#22d3ee","#3b82f6","#a855f7"]],["samudra","Samudra",["#2dd4bf","#0ea5e9","#3b82f6"]],["hutan","Hutan",["#34d399","#22c55e","#16a34a"]],["senja","Senja",["#fbbf24","#fb923c","#f43f5e"]],["sakura","Sakura",["#f9a8d4","#f472b6","#c084fc"]],["galaksi","Galaksi",["#a78bfa","#8b5cf6","#6366f1"]],["amoled","Hitam Pekat",["#22d3ee","#111111","#7c3aed"]]];
const WALL=[["gradien","Gradien"],["polos","Polos"],["titik","Titik"],["garis","Garis"],["kotak","Kotak"],["bintang","Bintang"]];
const FS=[["kecil","Kecil"],["sedang","Sedang"],["besar","Besar"]];
const BUB=[["neon","Neon"],["datar","Datar"]];
const MODE=[["dark","Gelap"],["light","Terang"],["auto","Otomatis"]];
const seg=(k,list,cur)=>`<div class="seg">${list.map(([v,n])=>`<button class="${cur===v?"on":""}" onclick="setLook('${k}','${v}')">${n}</button>`).join("")}</div>`;
function openLook(){
  const t=S.theme||"dark",p=S.pal||"orbit",w=S.wall||"gradien",f=S.fs||"sedang",b=S.bub||"neon";
  uxOpen(uxHead("Tema &amp; tampilan")+`<div class="lk">
    <div class="pvbox"><div class="b">Halo! Tema barunya bagus ya 👋<small>10.20</small></div><div class="b me">Setuju, suka banget ✨<small>10.21<span class="tk rd">${ic("ticks",16)}</span></small></div></div>
    <h4>Mode</h4>${seg("theme",MODE,t)}
    <h4>Warna tema</h4><div class="pals">${PAL.map(([k,n,c])=>`<button class="${p===k?"on":""}" onclick="setLook('pal','${k}')"><i style="background:linear-gradient(135deg,${c[0]},${c[1]} 55%,${c[2]})"></i>${n}</button>`).join("")}</div>
    <h4>Latar obrolan</h4>${seg("wall",WALL,w)}
    <h4>Ukuran teks pesan</h4>${seg("fs",FS,f)}
    <h4>Gaya gelembung</h4>${seg("bub",BUB,b)}
    <div class="row" style="margin-top:14px"><button class="g s" onclick="resetLook()">Kembalikan ke bawaan</button></div></div>`);
}
function setLook(k,v){
  S[k]=v;saveS();applyTheme();
  if(k==="theme"){const s=$("#s-theme");if(s)s.value=v}
  const sc=$("#uxb").scrollTop;openLook();$("#uxb").scrollTop=sc;
}
function resetLook(){Object.assign(S,{theme:"dark",pal:"orbit",wall:"gradien",fs:"sedang",bub:"neon"});saveS();applyTheme();openLook()}

/* ----- tombol Esc ----- */
addEventListener("keydown",e=>{
  if(e.key!=="Escape")return;
  closePops();if(!$("#ux").hidden)uxClose();else if(SEL.size)clearSel();else csClose();
});
uiSync();

/* ----- Ubah nama kontak (nama panggilan, hanya terlihat olehmu di perangkat ini) ----- */
function nickOpen(id){
  id=id||peer;if(!id||id===me.id)return;
  pvClose();
  const real=P[id]?.display_name||"Pengguna";
  uxOpen(uxHead("Ubah nama kontak")+`<div class="mu" style="margin-bottom:10px">Nama asli: <b>${esc(real)}</b>. Nama yang kamu isi hanya terlihat olehmu di perangkat ini.</div>
    <input id="nki" maxlength="40" value="${esc(NICK[id]||"")}" placeholder="${esc(real)}" autocomplete="off" onkeydown="if(event.key==='Enter')nickSave('${esc(id)}')">
    <div class="row" style="margin-top:12px"><button class="sp" onclick="nickSave('${esc(id)}')">Simpan</button>${NICK[id]?`<button class="g" onclick="nickSave('${esc(id)}',true)">Kembalikan nama asli</button>`:""}</div>`);
  SEL.clear();setTimeout(()=>{const i=$("#nki");if(i){i.focus();i.select()}},60);
}
function nickSave(id,reset){
  const v=reset?"":($("#nki").value||"").trim();
  if(v)NICK[id]=v;else delete NICK[id];
  sv("orbit-nick",NICK);uxClose();
  if(peer===id){$("#ct").textContent=nm(id);$("#ca").innerHTML=av(id,"sm");$("#msgs").dataset.sig=""}
  draw(true);toast(v?"Nama kontak disimpan.":"Nama asli dikembalikan.");
}
const _vp=viewProfile;
viewProfile=function(id){
  _vp(id);
  const p=P[id],inf=document.querySelector("#pvb .inf");
  if(!p||!inf||id===me.id||!friends().includes(id))return;
  inf.insertAdjacentHTML("beforeend",(NICK[id]?`<div class="mu" style="margin-top:6px">Nama asli: ${esc(p.display_name||"")}</div>`:"")+`<div class="row"><button class="g" onclick="nickOpen('${esc(id)}')">✏️ Ubah nama kontak</button></div>`);
};
