/* Orbit: ui7.js (batch 7, dimuat paling akhir)
   Speaker: di Android, jalur suara panggilan ditentukan oleh "mikrofon" yang dibuka
   (Speakerphone = pengeras suara, Headset earpiece = telinga). Cara ini bekerja di Chrome/PWA
   dan di APK lama maupun baru, tanpa harus memasang APK baru. */

(function(){
  /* gradasi untuk ikon menu yang aktif */
  document.body.insertAdjacentHTML("beforeend",`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="orbln" gradientUnits="userSpaceOnUse" x1="3" y1="3" x2="21" y2="21"><stop offset="0" stop-color="#22d3ee"/><stop offset=".55" stop-color="#5b8cff"/><stop offset="1" stop-color="#c46bff"/></linearGradient></defs></svg>`);
  icons();
})();

const isAndroid=()=>/Android/i.test(navigator.userAgent);
const hasNativeSpk=()=>!!(window.OrbitNative&&typeof OrbitNative.setSpeaker==="function");

async function routeDevs(){
  if(!isAndroid()||!navigator.mediaDevices?.enumerateDevices)return {};
  const l=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==="audioinput"&&d.deviceId);
  const find=re=>l.find(d=>re.test(d.label||""));
  const ear=find(/earpiece|handset|receiver/i);
  return {
    spk:find(/speaker ?phone|loud ?speaker|pengeras/i),
    ear,
    head:l.find(d=>d!==ear&&/bluetooth|wired|usb|headset|headphone/i.test(d.label||""))
  };
}

/* Buka ulang mikrofon pada jalur yang dipilih, lalu pasang di semua sambungan. */
async function swapMic(c,dev){
  const base={echoCancellation:true,noiseSuppression:true,autoGainControl:true};
  const old=c.stream.getAudioTracks()[0];
  if(old)old.stop(); /* Android hanya mengizinkan satu jalur suara komunikasi sekaligus */
  let s,ok=true;
  try{s=await navigator.mediaDevices.getUserMedia({audio:{...base,deviceId:{exact:dev.deviceId}}})}
  catch(e){
    console.warn("speaker",e);ok=false;
    try{s=await navigator.mediaDevices.getUserMedia({audio:base})}
    catch(e2){console.warn("mikrofon",e2);toast("Mikrofon terputus. Akhiri lalu ulangi panggilan.");return false}
  }
  const nt=s.getAudioTracks()[0];
  if(CL!==c||c.done){nt.stop();return false}
  nt.enabled=!c.muted;
  if(old)c.stream.removeTrack(old);
  c.stream.addTrack(nt);
  await Promise.all(Object.values(c.pp||{}).flatMap(pr=>pr.pc.getSenders()
    .filter(x=>x.track&&x.track.kind==="audio")
    .map(x=>x.replaceTrack(nt).catch(e=>console.warn("ganti trek",e)))));
  return ok;
}

async function setRoute(c,want){
  let done=false;
  try{
    const d=await routeDevs(),dev=want?d.spk:(d.head||d.ear);
    if(CL!==c)return false;
    if(dev){done=await swapMic(c,dev);if(!done&&!hasNativeSpk())return null}
  }catch(e){console.warn("speaker",e)}
  if(CL===c&&hasNativeSpk()){
    try{
      OrbitNative.setSpeaker(want);done=true;
      /* diulang sebentar kemudian karena WebView bisa mengatur ulang jalur saat mikrofon dibuka */
      setTimeout(()=>{if(CL===c&&c.spk===want)try{OrbitNative.setSpeaker(want)}catch{}},700);
    }catch(e){console.warn("speaker",e)}
  }
  return done;
}

callSpeaker=async function(){
  const c=CL;if(!c||c.routing)return;
  if(!c.stream){toast("Mikrofon belum siap. Tunggu sebentar.");return}
  c.routing=true;
  const want=!c.spk;
  try{
    const r=await setRoute(c,want);
    if(r===null){if(CL===c)toast("Speaker gagal diganti. Coba ketuk sekali lagi.");return}
    if(r){
      if(CL!==c)return;
      c.spk=want;hap();showCall();
      toast(want?"Speaker aktif":"Speaker dimatikan");
      return;
    }
    if(CL!==c)return;
    if(canSink()){
      const {o}=await loadDevs(false);
      const sp=o.find(x=>/speaker|loud|pengeras/i.test(x.label||""));
      if(sp){S.out=want?sp.deviceId:"";saveS();applyOut();c.spk=want;hap();showCall();toast(want?"Speaker aktif":"Speaker dimatikan");return}
      cycOut();return;
    }
    toast("Perangkat ini tidak menyediakan pilihan speaker.");
  }finally{c.routing=false}
};

/* Awal panggilan: suara di telinga, video di speaker, headset tetap dipakai bila terpasang.
   Dengan begitu tombol Speaker selalu sesuai dengan suara yang terdengar. */
async function initRoute(c){
  if(c.routing)return;
  c.routing=true;
  try{
    const d=await routeDevs();
    if(CL!==c||(!hasNativeSpk()&&!(d.spk&&(d.ear||d.head))))return;
    const want=!!c.video;
    if(d.head)return; /* headset terpasang: biarkan Android yang mengarahkan */
    if(await setRoute(c,want)&&CL===c){c.spk=want;showCall()}
  }catch(e){console.warn("speaker",e)}
  finally{c.routing=false}
}
const _showCall7=showCall;
showCall=function(){
  _showCall7();
  const c=CL;
  if(!c||c.routeWatch||!isAndroid())return;
  c.routeWatch=setInterval(()=>{
    if(CL!==c||c.done)return clearInterval(c.routeWatch);
    if(c.stream&&(c.dir==="out"||c.live)){clearInterval(c.routeWatch);initRoute(c)}
  },400);
};
