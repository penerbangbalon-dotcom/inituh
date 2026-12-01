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
