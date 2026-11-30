/* Orbit: ui5.js (batch 5, dimuat paling akhir setelah ui4.js)
   1) Ikon yang kosong (mis. stiker) diisi ulang, ikon stiker dibuat berbeda dari emoji.
   2) Kolom ketik seperti WhatsApp: textarea yang otomatis membesar ke bawah (maks. ±6 baris).
   3) Cincin status pada foto profil teman (daftar obrolan, header obrolan, kontak);
      ketuk foto bercincin untuk langsung melihat status tanpa membuka menu Status.
   4) Layar Status ala WhatsApp: deretan kartu status dengan pratinjau + cincin berwarna Orbit.
   5) Tombol panggilan (Speaker, Video, Senyapkan, dst.) dibuat tahan ketukan dan memberi umpan balik. */

/* =====================  1. IKON  ===================== */
Object.assign(IC,{
  sticker:"M19 3H4.99C3.89 3 3 3.9 3 5l.01 14c0 1.1.89 2 1.99 2h10l6-6V5c0-1.1-.9-2-2-2zM7 8h10v2H7V8zm5 6H7v-2h5v2zm2 5.5V14h5.5L14 19.5z",
  plus:IC.plus||"M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"
});
/* icons() milik app.js hanya mengisi elemen yang masih kosong; ikon yang sempat dibuat sebelum
   path-nya terdaftar (jalur kosong) tidak pernah diisi ulang. Fungsi ini memperbaikinya. */
function refreshIcons(){
  document.querySelectorAll("i[data-ic]").forEach(e=>{
    const k=e.dataset.ic,p=e.querySelector("path");
    if(IC[k]&&(!p||!p.getAttribute("d")))e.innerHTML=ic(k,e.closest("#tabs")?24:22);
  });
}
refreshIcons();

/* =====================  2. KOLOM KETIK  ===================== */
const MI_MAX=140;
function miFit(){
  const t=document.getElementById("mi");if(!t)return;
  const box=document.getElementById("msgs");
  const near=box&&(box.scrollHeight-box.scrollTop-box.clientHeight<220);
  t.style.height="auto";
  const h=Math.min(t.scrollHeight,MI_MAX);
  t.style.height=Math.max(h,40)+"px";
  t.style.overflowY=t.scrollHeight>MI_MAX?"auto":"hidden";
  if(near&&box)box.scrollTop=box.scrollHeight;
}
const _barSync5=barSync;
barSync=function(){_barSync5();miFit()};
/* Di HP, Enter = baris baru (kirim lewat tombol, seperti WhatsApp). Di komputer, Enter = kirim, Shift+Enter = baris baru. */
function miKey(e){
  if(e.key!=="Enter"||e.shiftKey||e.isComposing)return;
  let desk=false;try{desk=matchMedia("(hover:hover) and (pointer:fine)").matches}catch{}
  if(desk){e.preventDefault();send()}
}
(function(){
  const s=document.getElementById("snd");
  /* tombol kirim tidak mencuri fokus supaya keyboard tetap terbuka */
  if(s)["pointerdown","mousedown"].forEach(ev=>s.addEventListener(ev,e=>e.preventDefault()));
  miFit();
})();

/* =====================  3. CINCIN STATUS PADA FOTO PROFIL  ===================== */
function ringGrad(n,seen){
  n=Math.max(1,n);
  const GRY="#8e93ad",PAL=["#22d3ee","#3b82f6","#a855f7"];
  if(n===1)return seen>=1?GRY:"conic-gradient(#22d3ee,#3b82f6,#a855f7,#22d3ee)";
  const seg=360/n,gap=Math.min(14,seg*.3),parts=[];
  for(let i=0;i<n;i++){
    const a=(i*seg+gap/2).toFixed(2),b=((i+1)*seg-gap/2).toFixed(2),c=i<seen?GRY:PAL[i%PAL.length];
    parts.push(`transparent ${(i*seg).toFixed(2)}deg ${a}deg`,`${c} ${a}deg ${b}deg`,`transparent ${b}deg ${((i+1)*seg).toFixed(2)}deg`);
  }
  return `conic-gradient(${parts.join(",")})`;
}
const AV_SKIP="#tabs,#pv,#cp,#gl,#cl,#sv,#ux .stv";
function stDecor(){
  if(!me||typeof STO==="undefined")return;
  let fr;try{fr=friends()}catch{return}
  const by={};
  STO.forEach(s=>{if(s.owner!==me.id&&fr.includes(s.owner))(by[s.owner]=by[s.owner]||[]).push(s)});
  document.querySelectorAll(".av[data-pid]").forEach(a=>{
    if(a.closest(AV_SKIP))return;
    const l=by[a.dataset.pid];
    if(!l||!l.length){
      if(a.classList.contains("hs")){a.classList.remove("hs");a.style.removeProperty("--sr");delete a.dataset.sk;a.removeAttribute("role")}
      return;
    }
    const seen=l.filter(s=>SV.has(s.id)).length,key=l.length+":"+seen;
    if(a.dataset.sk!==key){a.dataset.sk=key;a.style.setProperty("--sr",ringGrad(l.length,seen))}
    a.classList.add("hs");
    a.classList.toggle("hs-seen",seen>=l.length);
  });
}
/* Ketuk foto bercincin -> langsung buka status. Didaftarkan di window (fase capture) agar lebih dulu dari
   penampil foto profil di app.js. */
window.addEventListener("click",e=>{
  const a=e.target&&e.target.closest?e.target.closest(".av.hs[data-pid]"):null;
  if(!a||a.closest(AV_SKIP)||!me)return;
  const id=a.dataset.pid;
  if(id===me.id||!stOf(id).length)return;
  e.stopImmediatePropagation();e.preventDefault();
  stOpen(id);
},true);
/* perbarui cincin saat data status berubah (updStBadge dipanggil setiap loadStories / svClose) */
const _updStBadge5=updStBadge;
updStBadge=function(){_updStBadge5();stDecor()};
let _decT=0;
new MutationObserver(()=>{cancelAnimationFrame(_decT);_decT=requestAnimationFrame(stDecor)}).observe(document.body,{childList:true,subtree:true});

/* =====================  4. LAYAR STATUS ALA WHATSAPP  ===================== */
(function(){
  if(document.getElementById("orbg-defs"))return;
  document.body.insertAdjacentHTML("beforeend",`<svg id="orbg-defs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="orbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22d3ee"/><stop offset=".55" stop-color="#3b82f6"/><stop offset="1" stop-color="#a855f7"/></linearGradient></defs></svg>`);
})();
/* cincin berputus untuk daftar status: gradasi neon Orbit (belum dilihat) / abu-abu (sudah dilihat) */
ringAv=function(id,total,seen,size){
  size=size||58;
  const r=(size-4)/2,c=size/2,C=2*Math.PI*r,n=Math.max(1,total),gap=n>1?Math.min(8,C/n*.25):0,len=C/n-gap;
  let segs="";
  for(let i=0;i<n;i++){
    segs+=`<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${i<seen?"#8e93ad":"url(#orbg) #22d3ee"}" stroke-width="3" stroke-dasharray="${len} ${C-len}" stroke-dashoffset="${-(i*C/n+gap/2)}" transform="rotate(-90 ${c} ${c})"/>`;
  }
  return `<div class="strg" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${segs}</svg>${avx(id,"sm")}</div>`;
};
function stBg(s){
  if(!s){
    const u=SAFEIMG(P[me.id]&&P[me.id].avatar_url);
    return `<div class="stth ph"${u?` style="background-image:url('${esc(u)}')"`:""}></div>`;
  }
  if(s.kind==="text")return `<div class="stth tx" style="background:${bgCss(s.bg)}"><span>${esc((s.body||"").slice(0,70))}</span></div>`;
  const u=STU[s.file_path]||"";
  if(s.kind==="image")return `<div class="stth" data-fp="${esc(s.file_path)}" data-k="image"${u?` style="background-image:url('${esc(u)}')"`:""}></div>`;
  return `<div class="stth" data-fp="${esc(s.file_path)}" data-k="video">${u?`<video src="${esc(u)}#t=0.1" muted playsinline preload="metadata"></video>`:""}</div>`;
}
async function stThumbs(){
  const els=[...document.querySelectorAll("#main .stth[data-fp]")].filter(e=>!e.dataset.done);
  await Promise.all(els.map(async el=>{
    try{
      const u=await stUrl(el.dataset.fp);
      if(!u||!el.isConnected)return;
      el.dataset.done="1";
      if(el.dataset.k==="image")el.style.backgroundImage=`url('${u}')`;
      else if(!el.querySelector("video"))el.innerHTML=`<video src="${esc(u)}#t=0.1" muted playsinline preload="metadata"></video>`;
    }catch{}
  }));
}
vStatus=function(){
  const mine=stOwn(),fr=friends(),by={};
  STO.forEach(s=>{if(s.owner!==me.id&&fr.includes(s.owner))(by[s.owner]=by[s.owner]||[]).push(s)});
  const all=Object.keys(by).map(o=>{const l=by[o];return {o,l,seen:l.filter(s=>SV.has(s.id)).length,un:l.some(s=>!SV.has(s.id)),t:l[l.length-1].created_at}});
  const byT=(a,b)=>String(b.t).localeCompare(String(a.t));
  const fresh=all.filter(x=>x.un).sort(byT),old=all.filter(x=>!x.un).sort(byT);
  const plus=`<span class="stp2" role="button" aria-label="Tambah status" onclick="event.stopPropagation();stNew()">${ic("plus",16)}</span>`;
  const my=mine.length?mine[mine.length-1]:null;
  /* deretan kartu: kartu pertama = status saya / tambah status */
  let cards=`<div class="stc2 mine" role="button" tabindex="0" onclick="${my?`stOpen('${me.id}')`:"stNew()"}">${stBg(my)}<div class="stsh"></div><div class="stav2">${my?ringAv(me.id,mine.length,0,50):`<div class="strg" style="width:50px;height:50px">${avx(me.id,"sm")}</div>`}${plus}</div><b class="stnm">${my?"Status saya":"Tambah status"}</b></div>`;
  cards+=fresh.concat(old).map(x=>{
    const last=x.l[x.l.length-1];
    return `<div class="stc2${x.un?"":" seen"}" role="button" tabindex="0" onclick="stOpen('${esc(x.o)}')">${stBg(last)}<div class="stsh"></div><div class="stav2">${ringAv(x.o,x.l.length,x.seen,50)}</div><b class="stnm">${esc(nm(x.o))}</b></div>`;
  }).join("");
  const row=x=>`<div class="it stv" onclick="stOpen('${esc(x.o)}')">${ringAv(x.o,x.l.length,x.seen)}<div class="sp"><b>${esc(nm(x.o))}</b><div class="mu">${esc(ago(x.t))}${x.l.length>1?" · "+x.l.length+" status":""}</div></div></div>`;
  let h=`<div class="stsec first">Status</div><div class="stcs">${cards}</div>`;
  if(mine.length)h+=`<div class="it stv" onclick="stOpen('${me.id}')"><div class="stme">${ringAv(me.id,mine.length,0)}</div><div class="sp"><b>Status saya</b><div class="mu">${mine.length} status · ${esc(ago(mine[mine.length-1].created_at))}</div></div><button class="i" type="button" onclick="event.stopPropagation();stNew()" aria-label="Tambah status">${ic("plus",22)}</button></div>`;
  if(fresh.length)h+=`<div class="stsec">Pembaruan terbaru</div>`+fresh.map(row).join("");
  if(old.length)h+=`<div class="stsec">Sudah dilihat</div>`+old.map(row).join("");
  if(!all.length)h+=`<div class="mu" style="padding:18px;text-align:center">Belum ada status dari teman.</div>`;
  h+=`<div class="mu" style="margin:14px 6px 90px;font-size:12px;text-align:center">Status hilang otomatis setelah 24 jam.</div>`;
  return h;
};
const _draw5=draw;
draw=function(s){
  _draw5(s);
  if(view==="status")stThumbs();
  refreshIcons();stDecor();
};

/* =====================  5. PANGGILAN: TOMBOL TAHAN KETUKAN  ===================== */
/* showCall() menulis ulang panel tombol setiap dipanggil. Bila terjadi di antara jari menyentuh dan
   melepas, ketukan hilang (tombol "tidak berfungsi"). Di sini isi panel dipertahankan bila HTML-nya sama. */
const _showCall5=showCall;
showCall=function(){
  const cc=document.getElementById("cc");
  if(!cc){_showCall5();return}
  const oldH=cc.innerHTML,oldC=cc.className,nodes=Array.from(cc.childNodes);
  _showCall5();
  if(nodes.length&&cc.innerHTML===oldH&&cc.className===oldC){
    while(cc.firstChild)cc.removeChild(cc.firstChild);
    nodes.forEach(n=>cc.appendChild(n));
  }
};
const hap=()=>{try{navigator.vibrate&&navigator.vibrate(14)}catch{}};
/* Senyapkan: ubah semua trek audio (stream lokal dan pengirim WebRTC) + umpan balik */
togMute=function(){
  const c=CL;if(!c)return;
  if(!c.stream){toast("Mikrofon belum siap. Tunggu sebentar.");return}
  c.muted=!c.muted;
  c.stream.getAudioTracks().forEach(t=>{t.enabled=!c.muted});
  Object.values(c.pp||{}).forEach(pr=>{try{pr.pc.getSenders().forEach(s=>{if(s.track&&s.track.kind==="audio")s.track.enabled=!c.muted})}catch{}});
  hap();showCall();
  toast(c.muted?"🔇 Mikrofon dimatikan":"🎤 Mikrofon menyala");
};
togCam=function(){
  const c=CL;if(!c||!c.stream)return;
  c.camoff=!c.camoff;
  c.stream.getVideoTracks().forEach(t=>{t.enabled=!c.camoff});
  hap();showCall();
  toast(c.camoff?"📷 Kamera dimatikan":"📷 Kamera menyala");
};
/* Speaker: lewat aplikasi Android (OrbitNative) bila ada; selain itu lewat pilihan keluaran browser */
callSpeaker=async function(){
  const c=CL;if(!c)return;
  const want=!c.spk;
  try{
    if(window.OrbitNative&&typeof OrbitNative.setSpeaker==="function"){
      OrbitNative.setSpeaker(want);c.spk=want;hap();showCall();
      toast(want?"🔊 Speaker aktif":"📞 Speaker dimatikan");
      return;
    }
  }catch(e){console.warn("speaker",e)}
  if(canSink()){
    try{
      const {o}=await loadDevs(false);
      const sp=o.find(x=>/speaker|loud|pengeras/i.test(x.label||""));
      if(sp){S.out=want?sp.deviceId:"";saveS();applyOut();c.spk=want;hap();showCall();toast(want?"🔊 Speaker aktif":"📞 Speaker dimatikan");return}
    }catch{}
    cycOut();return;
  }
  toast("Speaker belum bisa diganti dari sini. Pasang APK Orbit terbaru, atau ganti lewat pengaturan perangkat.");
};
/* setelah panggilan selesai, kembalikan mode audio Android ke normal (hanya APK terbaru) */
const _finish5=finish;
finish=function(c,why){
  const r=_finish5(c,why);
  try{if(window.OrbitNative&&typeof OrbitNative.callEnded==="function")OrbitNative.callEnded()}catch{}
  return r;
};

stDecor();
