/* Orbit: ui3.js (dimuat setelah calls.js dan ui2.js)
   Layar panggilan ala WhatsApp: tombol kecilkan (minimize), tambah peserta, avatar besar,
   dan panel 6 tombol (Speaker, Video, Senyapkan, Lainnya, Bagikan, Akhiri). */

Object.assign(IC,{
  volume:"M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0014 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z",
  videooff:"M21 6.5l-4 4V7a1 1 0 00-1-1H9.82L21 17.18V6.5zM3.27 2L2 3.27 4.73 6H4a1 1 0 00-1 1v10a1 1 0 001 1h12c.21 0 .39-.08.54-.18L19.73 21 21 19.73 3.27 2z",
  micoff:"M19 11h-1.7c0 .74-.16 1.43-.43 2.05l1.23 1.23c.56-.98.9-2.09.9-3.28zm-4.02.17c0-.06.02-.11.02-.17V5c0-1.66-1.34-3-3-3S9 3.34 9 5v.18l5.98 5.99zM4.27 3L3 4.27l6.01 6.01V11c0 1.66 1.33 3 2.99 3 .22 0 .44-.03.65-.08l1.66 1.66c-.71.33-1.5.52-2.31.52-2.76 0-5.3-2.1-5.3-5.1H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c.91-.13 1.77-.45 2.54-.9L19.73 21 21 19.73 4.27 3z",
  more3:"M6 10c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm12 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm-6 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z",
  share2:"M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2zm-7 4l4 4h-3v4h-2v-4H8l4-4z",
  callend:"M12 9c-1.6 0-3.15.25-4.6.72v3.1c0 .39-.23.74-.56.9-.98.49-1.87 1.12-2.66 1.85-.18.18-.43.28-.7.28-.28 0-.53-.11-.71-.29L.29 13.08a.956.956 0 01-.29-.7c0-.28.11-.53.29-.71C3.34 8.78 7.46 7 12 7s8.66 1.78 11.71 4.67c.18.18.29.43.29.71 0 .28-.11.53-.29.71l-2.48 2.48c-.18.18-.43.29-.71.29-.27 0-.52-.11-.7-.28a11.27 11.27 0 00-2.67-1.85.996.996 0 01-.56-.9v-3.1C15.15 9.25 13.6 9 12 9z",
  shrink:"M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z"
});

let CLMIN=false,CLLAST=null;

/* ----- panel tombol ----- */
function callPanel(c){
  const cam=(c.stream&&c.stream.getVideoTracks?c.stream.getVideoTracks():[]),hasCam=cam.length>0,camOn=hasCam&&!c.camoff;
  const b=(cls,fn,icon,label,on)=>`<button class="cbn ${cls} ${on?"on":""}" onclick="${fn}" aria-label="${label}"><i>${ic(icon,28)}</i><span>${label}</span></button>`;
  return b("","callSpeaker()","volume","Speaker",!!c.spk)
    +b("",hasCam?"togCam()":"upVideo()",camOn||!hasCam?"video":"videooff","Video",camOn)
    +b("","togMute()",c.muted?"micoff":"mic","Senyapkan",!!c.muted)
    +b("","callMore()","more3","Lainnya",false)
    +b("","callShare()","share2","Bagikan",!!c.sharing)
    +b("end","hangup()","callend","Akhiri",false);
}

/* ----- bungkus showCall: tampilan baru untuk panggilan berjalan / keluar ----- */
const _showCall=showCall;
showCall=function(){
  const c=CL;
  _showCall();
  const o=document.getElementById("cl");
  if(!c){CLMIN=false;CLLAST=null;o.classList.remove("cv2");pillSync();return}
  if(CLLAST!==c.cid){CLLAST=c.cid;CLMIN=false}
  const ringIn=c.dir==="in"&&!c.live&&c.state==="ring";
  o.classList.toggle("cv2",!ringIn);
  const cc=document.getElementById("cc");
  if(ringIn){cc.className="cc";removeTop()}
  else{cc.className="cc cpanel";cc.innerHTML=callPanel(c);ensureTop(c)}
  if(CLMIN&&!ringIn)o.hidden=true;
  pillSync();
};
function removeTop(){document.querySelectorAll("#cl .ctop").forEach(e=>e.remove())}
function ensureTop(c){
  const o=document.getElementById("cl");
  if(!o.querySelector(".ctop.l"))o.insertAdjacentHTML("beforeend",`<button class="ctop l" onclick="callMin()" aria-label="Kecilkan panggilan">${ic("shrink",24)}</button><button class="ctop r" onclick="callAddOpen()" aria-label="Tambah peserta">${ic("padd",24)}</button>`);
  const r=o.querySelector(".ctop.r");
  if(r)r.hidden=!(c.live&&c.members.length<MAXP);
}

/* ----- kecilkan ke bilah mengambang ----- */
function callMin(){if(!CL)return;CLMIN=true;document.getElementById("cl").hidden=true;pillSync()}
function callRestore(){CLMIN=false;showCall()}
function pillSync(){
  let p=document.getElementById("cpill");
  if(!CL||!CLMIN){if(p)p.remove();return}
  if(!p){
    document.body.insertAdjacentHTML("beforeend",`<div id="cpill" class="cpill" onclick="callRestore()"><span class="pdot"></span><b id="cpn"></b><span id="cpt" class="sp"></span><button onclick="event.stopPropagation();hangup()" aria-label="Akhiri">${ic("callend",18)}</button></div>`);
    p=document.getElementById("cpill");
  }
  document.getElementById("cpn").textContent=document.getElementById("cn").textContent;
  document.getElementById("cpt").textContent=document.getElementById("cs").textContent;
}
const _tick=tick;
tick=function(){_tick();if(CLMIN)pillSync()};

/* ----- Speaker ----- */
async function callSpeaker(){
  const c=CL;if(!c)return;
  const want=!c.spk;
  try{
    if(window.OrbitNative&&typeof OrbitNative.setSpeaker==="function"){OrbitNative.setSpeaker(want);c.spk=want;showCall();return}
  }catch{}
  if(canSink()){
    try{
      const {o}=await loadDevs(false);
      const sp=o.find(x=>/speaker|loud|pengeras/i.test(x.label||""));
      if(sp){S.out=want?sp.deviceId:"";saveS();applyOut();c.spk=want;showCall();return}
    }catch{}
  }
  cycOut();
}

/* ----- Video: nyalakan/matikan kamera, atau ubah panggilan suara menjadi video ----- */
async function renegotiate(c){
  for(const id of Object.keys(c.pp)){
    const pr=c.pp[id];if(!pr||pr.pc.signalingState!=="stable")continue;
    try{const o=await pr.pc.createOffer();await pr.pc.setLocalDescription(o);sig(id,{t:"offer",sdp:{type:o.type,sdp:o.sdp}},c.cid)}catch(e){console.warn(e)}
  }
}
async function upVideo(){
  const c=CL;if(!c||!c.stream)return;
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return toast("Kamera tidak tersedia di perangkat ini.");
  try{
    const vs=await navigator.mediaDevices.getUserMedia({video:{facingMode:"user"}});
    const t=vs.getVideoTracks()[0];if(!t)return;
    c.stream.addTrack(t);c.video=true;c.camoff=false;
    Object.values(c.pp).forEach(pr=>{try{pr.pc.addTrack(t,c.stream)}catch{}});
    const lv=document.getElementById("lv");lv.srcObject=c.stream;lv.hidden=false;
    await renegotiate(c);showCall();
  }catch{toast("Tidak bisa membuka kamera. Izinkan akses kamera.")}
}
async function flipCam(){
  const c=CL;if(!c||!c.stream)return;
  const old=c.stream.getVideoTracks()[0];if(!old)return toast("Kamera belum aktif.");
  c.face=c.face==="environment"?"user":"environment";
  try{
    const ns=await navigator.mediaDevices.getUserMedia({video:{facingMode:c.face}});
    const nt=ns.getVideoTracks()[0];
    Object.values(c.pp).forEach(pr=>pr.pc.getSenders().forEach(s=>{if(s.track&&s.track.kind==="video")s.replaceTrack(nt)}));
    c.stream.removeTrack(old);old.stop();c.stream.addTrack(nt);
    document.getElementById("lv").srcObject=c.stream;showCall();
  }catch{toast("Tidak bisa mengganti kamera.")}
}

/* ----- Bagikan layar (jika didukung perangkat) ----- */
async function callShare(){
  const c=CL;if(!c||!c.stream)return;
  if(c.sharing){stopShare(c);return}
  if(!navigator.mediaDevices||!navigator.mediaDevices.getDisplayMedia)return toast("Berbagi layar belum didukung di perangkat ini. Coba lewat browser komputer.");
  try{
    const ds=await navigator.mediaDevices.getDisplayMedia({video:true});
    const t=ds.getVideoTracks()[0];if(!t)return;
    c.shareTrack=t;c.sharing=true;
    let used=false;
    Object.values(c.pp).forEach(pr=>pr.pc.getSenders().forEach(s=>{if(s.track&&s.track.kind==="video"){s.replaceTrack(t);used=true}}));
    if(!used){
      Object.values(c.pp).forEach(pr=>{try{pr.sh=pr.pc.addTrack(t,c.stream)}catch{}});
      await renegotiate(c);
    }
    t.onended=()=>stopShare(c);
    showCall();toast("Layarmu dibagikan.");
  }catch{toast("Berbagi layar dibatalkan.")}
}
function stopShare(c){
  if(!c||!c.sharing)return;
  c.sharing=false;
  try{c.shareTrack&&c.shareTrack.stop()}catch{}
  const cam=c.stream.getVideoTracks()[0];
  Object.values(c.pp).forEach(pr=>pr.pc.getSenders().forEach(s=>{if(s.track===c.shareTrack)s.replaceTrack(cam||null)}));
  c.shareTrack=null;showCall();
}

/* ----- Menu Lainnya ----- */
function callMore(){
  const c=CL;if(!c)return;
  const cam=c.stream&&c.stream.getVideoTracks&&c.stream.getVideoTracks().length;
  const other=others(c)[0];
  uxOpen(uxHead("Lainnya")
    +(c.live&&c.members.length<MAXP?hrow("padd","Tambah peserta","Ajak teman lain ke panggilan ini","callAddOpen()"):"")
    +(cam?hrow("chev","Ganti kamera","Depan / belakang","uxClose();flipCam()"):"")
    +hrow("volume","Keluaran suara","Pilih speaker, headset, atau otomatis","uxClose();cycOut()")
    +(other?hrow("chat","Kirim pesan","Buka obrolan sambil tetap menelepon","callChat()"):""));
}
function callChat(){
  const id=others(CL)[0];uxClose();if(!id)return;
  callMin();
  try{go("chat")}catch{}open1(id);
}

/* ----- Tambah peserta saat panggilan berjalan ----- */
function callAddOpen(){
  const c=CL;if(!c)return;
  if(!c.live)return toast("Tunggu sampai panggilan tersambung.");
  if(c.members.length>=MAXP)return toast("Maksimal "+MAXP+" peserta.");
  const l=friends().filter(f=>!c.members.includes(f)).sort((a,b)=>nm(a).localeCompare(nm(b),"id"));
  uxOpen(uxHead("Tambah peserta")+`<div class="mu" style="margin-bottom:6px">Pilih teman untuk diajak ke panggilan ini (maks. ${MAXP} orang).</div>`
    +(l.length?l.map(f=>`<div class="srow" onclick="addToCall('${esc(f)}')">${avx(f,"sm")}<div class="tx"><b>${esc(nm(f))}</b></div></div>`).join(""):`<div class="mu" style="padding:16px;text-align:center">Tidak ada teman lain untuk ditambahkan.</div>`));
}
async function addToCall(id){
  const c=CL;uxClose();
  if(!c||!c.live||c.members.includes(id)||c.members.length>=MAXP)return;
  c.names=c.names||{};c.names[id]=(P[id]&&P[id].display_name)||"Pengguna";
  c.members.push(id);c.st[id]="calling";
  /* beri tahu peserta yang sudah ada agar mau menerima "hello" dari anggota baru */
  others(c).filter(x=>x!==id&&(c.pp[x]||c.joined.has(x))).forEach(x=>sig(x,{t:"add",id,names:c.names},c.cid).then(ok=>{
    if(!ok)toast("Tambah peserta butuh perbaikan-panggilan-tambah.sql di Supabase.");
  }));
  showCall();
  const ok=await sig(id,{t:"invite",video:c.video,members:c.members,names:c.names},c.cid);
  if(!ok){c.st[id]="failed";toast("Gagal mengundang "+nm(id)+".");renderTiles();return}
  setTimeout(()=>{if(CL===c&&PEND.includes(c.st[id])){sig(id,{t:"cancel"},c.cid);c.st[id]="noanswer";renderTiles()}},45000);
}
const _onSig=onSig;
onSig=async function(p){
  if(p&&p.t==="add"){
    const c=CL;
    if(!c||c.cid!==p.cid||!c.members.includes(p.from)||!p.id||p.id===me.id||c.members.includes(p.id)||c.members.length>=MAXP)return;
    c.members.push(p.id);c.names=Object.assign(c.names||{},p.names||{});c.st[p.id]="calling";
    try{if(!P[p.id]&&typeof loadProfs==="function")loadProfs([p.id])}catch{}
    showCall();return;
  }
  return _onSig(p);
};

/* matikan speaker saat panggilan selesai */
const _finish=finish;
finish=function(c,why){
  try{if(window.OrbitNative&&typeof OrbitNative.setSpeaker==="function")OrbitNative.setSpeaker(false)}catch{}
  if(c&&c.sharing){try{c.shareTrack&&c.shareTrack.stop()}catch{}}
  return _finish(c,why);
};
