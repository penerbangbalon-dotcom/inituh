/* Orbit: ui4.js (batch 4, dimuat setelah ui3.js)
   1) Menu emoji: bar reaksi yang selalu terlihat + tombol ＋ (semua emoji) + tombol emoji di kolom ketik.
   2) Status ala WhatsApp: cincin berputus per status, "Status saya" dengan tombol +, bagian
      "Pembaruan terbaru" / "Sudah dilihat", tombol pensil (teks) + kamera, penampil layar penuh,
      balas / komentar / reaksi emoji pada status, dan tambah musik pada status.
   Butuh perbaikan-status-v9.sql di Supabase untuk musik dan daftar balasan di status. */

Object.assign(IC,{
  smile:"M12 2a10 10 0 100 20 10 10 0 000-20zm-3.5 8.5a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm7 0a1.5 1.5 0 110-3 1.5 1.5 0 010 3zM12 18a6 6 0 01-5.2-3h10.4A6 6 0 0112 18z",
  music:"M12 3v10.55A4 4 0 1014 17V7h4V3h-6z",
  pencil:"M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 000-1.41l-2.34-2.34a1 1 0 00-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z",
  camera:"M12 15.2a3.2 3.2 0 100-6.4 3.2 3.2 0 000 6.4zM9 2L7.17 4H4a2 2 0 00-2 2v12a2 2 0 002 2h16a2 2 0 002-2V6a2 2 0 00-2-2h-3.17L15 2H9zm3 15a5 5 0 110-10 5 5 0 010 10z",
  plus:"M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z",
  vol:"M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0014 8v8a4.5 4.5 0 002.5-4z",
  mute:"M16.5 12A4.5 4.5 0 0014 8v2.2l2.45 2.45c.03-.2.05-.41.05-.65zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a8.99 8.99 0 003.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"
});
icons();

/* =====================  1. MENU EMOJI  ===================== */
const EMO={
  "Wajah":"😀 😃 😄 😁 😆 😅 😂 🤣 😊 🙂 😉 😍 🥰 😘 😋 😜 🤪 😎 🤩 🥳 😏 😒 😞 😔 😟 😕 🙁 😣 😖 😫 😩 🥺 😢 😭 😤 😠 😡 🤯 😳 🥵 🥶 😱 😨 😰 😥 😓 🤗 🤔 🤭 🤫 😶 😐 😑 😬 🙄 😯 😴 🤤 😷 🤒 🤕 🤢 🤮 🥴 😇 🤠 🤑 😈 💀 👻 🤖".split(" "),
  "Tangan":"👍 👎 👌 ✌️ 🤞 🤟 🤘 🤙 👈 👉 👆 👇 ☝️ ✋ 🤚 🖖 👋 🤝 🙏 👏 🙌 👐 🤲 💪 ✍️ 🤳".split(" "),
  "Hati":"❤️ 🧡 💛 💚 💙 💜 🖤 🤍 🤎 💔 ❣️ 💕 💞 💓 💗 💖 💘 💝 💯 💢 💥 💫 💦 💤 🔥 ✨ ⭐ 🌟".split(" "),
  "Alam":"🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐨 🐯 🦁 🐮 🐷 🐸 🐵 🐔 🐧 🐦 🦆 🦅 🐢 🐍 🐠 🐬 🐳 🦋 🌸 🌹 🌻 🌴 🌳 🍀 🌈 ☀️ 🌙 ⛅ ☁️ ⚡ ❄️ 🌊".split(" "),
  "Makanan":"🍎 🍌 🍉 🍇 🍓 🍒 🥭 🍍 🥥 🥑 🍅 🌽 🥕 🍞 🧀 🍗 🍖 🍔 🍟 🍕 🌮 🍜 🍣 🍚 🍩 🍪 🎂 🍫 🍿 ☕ 🍵 🥤 🍺 🍹".split(" "),
  "Aktivitas":"⚽ 🏀 🏈 ⚾ 🎾 🏐 🎱 🏓 🏸 🥊 🎮 🎯 🎲 🎵 🎶 🎤 🎧 🎸 🎹 🎬 🎉 🎊 🎁 🏆 🥇 ✈️ 🚗 🚲 🏍️ 🏠 📱 💻 📷 💡 📚 ✅ ❌ ❓ ❗".split(" ")
};
const EMK="orbit-emrecent";
const emRecent=()=>{try{return JSON.parse(localStorage.getItem(EMK)||"[]")}catch{return []}};
let EMT="Wajah",EMCB=null,EMKEEP=false;

/* emojiOpen(cb, keep): cb(emoji) dipanggil saat emoji dipilih; tanpa cb emoji dimasukkan ke kolom ketik.
   keep=true menjaga panel tetap terbuka agar bisa memilih beberapa emoji. */
function emojiOpen(cb,keep){
  if(typeof cb==="function"){EMCB=cb;EMKEEP=!!keep}else{EMCB=null;EMKEEP=true}
  emojiRender();
}
function emojiTab(t){EMT=t;emojiRender()}
function emojiRender(){
  const rec=emRecent();
  const tabs=(rec.length?["Terbaru"]:[]).concat(Object.keys(EMO));
  if(!tabs.includes(EMT))EMT=tabs[0];
  const list=EMT==="Terbaru"?rec:EMO[EMT];
  uxOpen(uxHead("Emoji")
    +`<div class="emt">${tabs.map(t=>`<button type="button" class="${t===EMT?"on":""}" onclick="emojiTab('${t}')">${t}</button>`).join("")}</div>`
    +`<div class="emg">${list.map(e=>`<button type="button" onclick="emojiPick(this.textContent)">${e}</button>`).join("")}</div>`);
}
function emojiPick(e){
  if(!e)return;
  const r=emRecent().filter(x=>x!==e);r.unshift(e);
  try{localStorage.setItem(EMK,JSON.stringify(r.slice(0,24)))}catch{}
  if(EMCB){const f=EMCB;if(!EMKEEP)uxClose();f(e);return}
  /* kolom ketik */
  const mi=document.getElementById("mi");if(!mi)return;
  const a=mi.selectionStart!=null?mi.selectionStart:mi.value.length,b=mi.selectionEnd!=null?mi.selectionEnd:a;
  mi.value=mi.value.slice(0,a)+e+mi.value.slice(b);
  const p=a+e.length;try{mi.setSelectionRange(p,p)}catch{}
  try{barSync()}catch{}try{typingPing()}catch{}
}

/* Bar reaksi cepat pada menu pesan (tekan lama): dibuat ulang dengan gaya sendiri agar selalu terlihat */
const _omm4=openMsgMenu;
openMsgMenu=function(id){
  const was=$("#ma").hidden;_omm4(id);
  if(!was||$("#ma").hidden)return;
  const mab=$("#mab");
  mab.querySelectorAll(".rxp,.rxq").forEach(n=>n.remove());
  const x=M.find(m=>m.id===id);if(!x||x.deleted_at)return;
  const cur=((typeof RX!=="undefined"&&RX[id])||[]).find(r=>r.user_id===me.id)?.emoji;
  const E=["👍","❤️","😂","😮","😢","🙏"];
  const row=`<div class="rxq">${E.map(e=>`<button type="button" class="${cur===e?"on":""}" onclick="reactTo('${esc(id)}','${e}')">${e}</button>`).join("")}<button type="button" class="more" aria-label="Emoji lain" onclick="rxMore('${esc(id)}')">${ic("plus",22)}</button></div>`;
  const pv=mab.querySelector(".pvw");
  if(pv)pv.insertAdjacentHTML("afterend",row);else mab.insertAdjacentHTML("afterbegin",row);
};
function rxMore(id){maClose();emojiOpen(e=>reactTo(id,e),false)}

/* Tombol emoji di kolom ketik */
(function(){
  try{
    const mi=document.getElementById("mi");
    if(mi&&!document.getElementById("emb")){
      mi.insertAdjacentHTML("beforebegin",`<button class="i" id="emb" type="button" onclick="emojiOpen()" title="Emoji" aria-label="Emoji">${ic("smile",24)}</button>`);
    }
  }catch(e){console.warn("emoji btn",e)}
})();

/* =====================  2. STATUS ALA WHATSAPP  ===================== */
const SGREEN="#25d366";
let STCM={},STMUTE=false;

/* Cincin berputus: satu ruas per status; ruas yang sudah dilihat berwarna abu-abu */
function ringAv(id,total,seen,size){
  size=size||58;
  const r=(size-4)/2,c=size/2,C=2*Math.PI*r,n=Math.max(1,total),gap=n>1?Math.min(8,C/n*.25):0,len=C/n-gap;
  let segs="";
  for(let i=0;i<n;i++){
    segs+=`<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${i<seen?"#8e93ad":SGREEN}" stroke-width="3" stroke-dasharray="${len} ${C-len}" stroke-dashoffset="${-(i*C/n+gap/2)}" transform="rotate(-90 ${c} ${c})"/>`;
  }
  return `<div class="strg" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${segs}</svg>${avx(id,"sm")}</div>`;
}

function vStatus(){
  const mine=stOwn(),fr=friends(),by={};
  STO.forEach(s=>{if(s.owner!==me.id&&fr.includes(s.owner))(by[s.owner]=by[s.owner]||[]).push(s)});
  const all=Object.keys(by).map(o=>{const l=by[o];return {o,l,seen:l.filter(s=>SV.has(s.id)).length,un:l.some(s=>!SV.has(s.id)),t:l[l.length-1].created_at}});
  const byT=(a,b)=>String(b.t).localeCompare(String(a.t));
  const fresh=all.filter(x=>x.un).sort(byT),old=all.filter(x=>!x.un).sort(byT);
  const row=x=>`<div class="it stv" onclick="stOpen('${esc(x.o)}')">${ringAv(x.o,x.l.length,x.seen)}<div class="sp"><b>${esc(nm(x.o))}</b><div class="mu">${esc(ago(x.t))}${x.l.length>1?" · "+x.l.length+" status":""}</div></div></div>`;
  const plus=`<button class="stplus" type="button" onclick="event.stopPropagation();stNew()" aria-label="Tambah status">${ic("plus",14)}</button>`;
  let h=mine.length
    ?`<div class="it stv" onclick="stOpen('${me.id}')"><div class="stme">${ringAv(me.id,mine.length,0)}${plus}</div><div class="sp"><b>Status saya</b><div class="mu">${mine.length} status · ${esc(ago(mine[mine.length-1].created_at))}</div></div></div>`
    :`<div class="it stv" onclick="stNew()"><div class="stme"><div class="strg" style="width:58px;height:58px">${avx(me.id,"sm")}</div>${plus}</div><div class="sp"><b>Status saya</b><div class="mu">Ketuk untuk menambahkan pembaruan status</div></div></div>`;
  if(fresh.length)h+=`<div class="stsec">Pembaruan terbaru</div>`+fresh.map(row).join("");
  if(old.length)h+=`<div class="stsec">Sudah dilihat</div>`+old.map(row).join("");
  if(!all.length)h+=`<div class="mu" style="padding:18px;text-align:center">Belum ada status dari teman.</div>`;
  h+=`<div class="mu" style="margin:14px 6px 80px;font-size:12px;text-align:center">Status hilang otomatis setelah 24 jam.</div>`;
  return h;
}

/* Tombol melayang: pensil (status teks) di atas kamera (status foto/video) */
(function(){
  try{
    const side=document.querySelector(".side");
    if(side&&!document.getElementById("fabs")){
      side.insertAdjacentHTML("beforeend",`<div class="fabs" id="fabs" hidden><button class="fabt" type="button" onclick="stText()" title="Status teks" aria-label="Status teks">${ic("pencil",22)}</button><button class="fab2" type="button" onclick="stNew()" title="Status baru" aria-label="Status baru">${ic("camera",26)}</button></div>`);
    }
    const _d4=draw;
    draw=function(s){_d4(s);const f=document.getElementById("fabs");if(f)f.hidden=view!=="status"};
    const f0=document.getElementById("fabs");if(f0)f0.hidden=view!=="status";
  }catch(e){console.warn("fabs",e)}
})();

/* ----- membuat status ----- */
function stNew(){
  uxOpen(uxHead("Status baru")
    +`<div class="srow" onclick="document.getElementById('stf').click()"><span class="hi2">${ic("photo",22)}</span><div class="tx"><b>Galeri</b><span>Foto atau video dari galeri</span></div></div>
    <div class="srow" onclick="document.getElementById('stfc').click()"><span class="hi2">${ic("camera",22)}</span><div class="tx"><b>Kamera</b><span>Ambil foto atau video baru</span></div></div>
    <div class="srow" onclick="stText()"><span class="hi2">${ic("pencil",22)}</span><div class="tx"><b>Teks</b><span>Tulis status dengan latar warna</span></div></div>
    <input type="file" id="stf" accept="image/*,video/*" hidden onchange="stPick(this)">
    <input type="file" id="stfc" accept="image/*,video/*" capture="environment" hidden onchange="stPick(this)">`);
}

/* Lagu bawaan (folder musik/ di Vercel): status hanya menyimpan "preset:<id>", tanpa unggah ke Supabase */
const PRESET=[
  ["santai","Santai Sore","Lembut, piano santai"],["ceria","Hari Ceria","Riang, bertempo sedang"],
  ["semangat","Semangat Pagi","Energik, beat cepat"],["lofi","Lo-fi Hujan","Santai ala lo-fi"],
  ["malam","Malam Tenang","Pelan dan menenangkan"],["petualang","Petualangan","Berderap, penuh semangat"],
  ["galau","Rindu","Syahdu dan haru"],["riang","Jalan-jalan","Ringan dan ceria"]
];
const presetUrl=id=>"musik/"+id+".mp3";
let PVA=null,PVID="";
function stPvStop(){if(PVA){try{PVA.pause()}catch{}PVA=null}PVID=""}
function stMusicPicker(){
  stPvStop();
  uxOpen(uxHead("Pilih musik")
    +PRESET.map(p=>`<div class="srow"><button class="i" type="button" id="pv-${p[0]}" onclick="stPreview('${p[0]}')" aria-label="Putar contoh">${ic("vol",22)}</button><div class="tx" onclick="stPresetPick('${p[0]}')" style="cursor:pointer"><b>${esc(p[1])}</b><span>${esc(p[2])}</span></div><button class="s" type="button" onclick="stPresetPick('${p[0]}')">Pilih</button></div>`).join("")
    +`<div class="row" style="margin-top:10px"><button class="g sp" type="button" onclick="stBack()">Kembali</button></div>`);
}
function stPreview(id){
  if(PVID===id){stPvStop();return}
  stPvStop();PVID=id;PVA=new Audio(presetUrl(id));PVA.volume=.9;PVA.play().catch(()=>toast("Musik tidak bisa diputar."));
  PVA.onended=()=>{PVID=""};
}
function stPresetPick(id){
  stPvStop();const p=PRESET.find(x=>x[0]===id);if(!p||!STC)return;
  if(STC.music&&STC.music.url&&STC.music.f)URL.revokeObjectURL(STC.music.url);
  STC.music={preset:id,url:presetUrl(id),name:p[1]};STC.mstart=STC.mstart||0;stBack();
}
function stBack(){stPvStop();STC.kind==="text"?stComposeText():stCompose()}

/* blok musik di layar membuat status */
function stMusicHtml(){
  const m=STC.music;
  if(!m)return `<button class="g stmadd" type="button" onclick="stMusicPicker()">${ic("music",18)} Pilih musik</button><button class="g stmadd" type="button" onclick="document.getElementById('stmf').click()">${ic("plus",18)} Dari file di HP</button><input type="file" id="stmf" accept="audio/*" hidden onchange="stMusicPick(this)">`;
  return `<div class="stmu"><span class="mi">${ic("music",18)}</span><input id="stmn" value="${esc(m.name)}" maxlength="60" aria-label="Judul musik" oninput="STC.music.name=this.value"><button class="i" type="button" onclick="stMusicDel()" aria-label="Hapus musik">${ic("close",18)}</button></div>
    <audio id="stma" src="${m.url}" controls preload="metadata"></audio>
    <div class="lk"><h4>Mulai putar dari menit</h4>${seg("mstart",[["0","0:00"],["15","0:15"],["30","0:30"],["60","1:00"],["90","1:30"]],String(STC.mstart||0),"stSet")}</div>${STC.kind==="video"?`<div class="mu" style="font-size:12px">Suara asli video dimatikan saat memakai musik.</div>`:""}`;
}
function stMusicPick(inp){
  const f=inp.files[0];inp.value="";if(!f||!STC)return;
  if(!/^audio\//.test(f.type)&&!/\.(mp3|m4a|aac|wav|ogg|opus|flac)$/i.test(f.name))return toast("Pilih file audio (mp3, m4a, wav, ogg).");
  if(f.size>5*1048576)return toast("Ukuran musik maksimal 5 MB.");
  if(STC.music&&STC.music.url)URL.revokeObjectURL(STC.music.url);
  STC.music={f,url:URL.createObjectURL(f),name:f.name.replace(/\.[^.]+$/,"").slice(0,60)};
  STC.mstart=STC.mstart||0;
  STC.kind==="text"?stComposeText():stCompose();
}
function stMusicDel(){
  if(!STC||!STC.music)return;
  if(STC.music.f)URL.revokeObjectURL(STC.music.url);STC.music=null;STC.mstart=0;
  STC.kind==="text"?stComposeText():stCompose();
}
function stCompose(){
  const opts=STC.kind==="video"?[["30","30 detik"],["60","60 detik"],["90","90 detik"]]:[["7","7 detik"],["15","15 detik"],["30","30 detik"]];
  uxOpen(uxHead("Status baru")+`<div class="stpv">${STC.kind==="video"?`<video src="${STC.url}" controls playsinline${STC.music?" muted":""}></video>`:`<img src="${STC.url}" alt="">`}</div>
    <div class="lk"><h4>${STC.kind==="video"?"Durasi putar maksimal":"Durasi tampil"}</h4>${seg("dur",opts,String(STC.dur),"stSet")}</div>
    <input id="stc" maxlength="120" placeholder="Tambahkan keterangan (opsional)" value="${esc(STC.caption)}" oninput="STC.caption=this.value" style="margin-top:8px">
    ${stMusicHtml()}
    <div class="row" style="margin-top:12px"><button class="sp" type="button" onclick="stPost()">${ic("send",18)} Kirim ke status</button></div>`);
}
function stComposeText(){
  uxOpen(uxHead("Status teks")+`<div class="sttx" style="background:${bgCss(STC.bg)}"><textarea id="stt" maxlength="200" rows="4" placeholder="Ketik statusmu…" oninput="STC.body=this.value">${esc(STC.body)}</textarea></div>
    <div class="bgs">${Object.keys(BGS).map(k=>`<button type="button" class="${STC.bg===k?"on":""}" style="background:${bgCss(k)}" onclick="STC.bg='${k}';stComposeText()" aria-label="Warna ${k}"></button>`).join("")}</div>
    <div class="lk"><h4>Durasi tampil</h4>${seg("dur",[["7","7 detik"],["15","15 detik"],["30","30 detik"]],String(STC.dur),"stSet")}</div>
    ${stMusicHtml()}
    <div class="row" style="margin-top:12px"><button class="sp" type="button" onclick="stPost()">${ic("send",18)} Kirim ke status</button></div>`);
}
async function stPost(){
  const c=STC;if(!c)return;
  if(c.kind==="text"&&!(c.body||"").trim())return toast("Tulis sesuatu dulu.");
  uxClose();toast("Mengunggah status…");
  let path=null,type=null,mpath=null;
  if(c.kind!=="text"){
    const ext=c.kind==="video"?((c.f.type.split("/")[1]||"mp4").replace(/[^a-z0-9]/gi,"")||"mp4"):"jpg";
    path=`${me.id}/${crypto.randomUUID()}.${ext}`;
    const u=await sb.storage.from("stories").upload(path,c.f,{contentType:c.f.type||"application/octet-stream"});
    if(u.error)return toast("Gagal unggah: "+u.error.message+sh2(u.error.message));
    type=c.f.type;
  }
  if(c.music&&c.music.preset){mpath="preset:"+c.music.preset}
  else if(c.music){
    const ext=((c.music.f.name.match(/\.([a-z0-9]+)$/i)||[])[1]||"mp3").toLowerCase();
    mpath=`${me.id}/${crypto.randomUUID()}.${ext}`;
    const u=await sb.storage.from("stories").upload(mpath,c.music.f,{contentType:c.music.f.type||"audio/mpeg"});
    if(u.error){mpath=null;toast("Musik gagal diunggah: "+u.error.message)}
  }
  const row={owner:me.id,kind:c.kind,file_path:path,file_type:type,body:c.kind==="text"?c.body.trim():(c.caption||null),bg:c.bg||null,dur:c.dur};
  if(mpath){row.music_path=mpath;row.music_name=((c.music.name||"").trim()||"Musik").slice(0,60);row.music_start=c.mstart||0}
  let {error}=await sb.from("stories").insert(row);
  let note="";
  if(error&&mpath&&/music_/i.test(error.message)){
    /* kolom musik belum ada di database: kirim tanpa musik */
    if(!/^preset:/.test(mpath))sb.storage.from("stories").remove([mpath]).then(()=>{},()=>{});
    delete row.music_path;delete row.music_name;delete row.music_start;mpath=null;
    ({error}=await sb.from("stories").insert(row));
    note=" Musik tidak ikut: jalankan perbaikan-status-v9.sql di Supabase.";
  }
  if(error){if(path)sb.storage.from("stories").remove([path]);if(mpath&&!/^preset:/.test(mpath))sb.storage.from("stories").remove([mpath]);return toast(error.message+sh2(error.message))}
  if(c.url)URL.revokeObjectURL(c.url);if(c.music&&c.music.f&&c.music.url)URL.revokeObjectURL(c.music.url);STC=null;
  toast("Status terkirim. Hilang otomatis dalam 24 jam."+note);loadStories();
}

/* ----- penampil status layar penuh ----- */
function svEnsure(){
  if(document.getElementById("sv"))return;
  const quick=["❤️","😂","😮","😢","👏","🔥"];
  document.body.insertAdjacentHTML("beforeend",`<div id="sv" class="ov sv" hidden>
    <div class="svp" id="svp"></div>
    <div class="svh"><button class="i" type="button" onclick="svClose()" aria-label="Kembali">${ic("back",24)}</button><div id="sva"></div><div class="sp"><b id="svn"></b><div class="mu" id="svt"></div></div><button class="i" type="button" id="svmute" onclick="stMute()" aria-label="Suara" hidden></button></div>
    <div class="svmu" id="svmu" hidden><span class="eq"><i></i><i></i><i></i></span><span id="svmun"></span></div>
    <div class="svc" id="svc"></div>
    <div class="svcap" id="svcap"></div>
    <div class="svf" id="svf" hidden></div>
    <div class="svr" id="svr" hidden>
      <div class="svq">${quick.map(e=>`<button type="button" onclick="stQuick('${e}')">${e}</button>`).join("")}</div>
      <div class="svin"><button class="i" type="button" onclick="stEmoji()" aria-label="Emoji">${ic("smile",24)}</button><input id="svi" placeholder="Balas status…" maxlength="300" autocomplete="off" onfocus="stHold(true)" onblur="stHold(false)" onkeydown="if(event.key==='Enter')stReply()"><button class="rb" type="button" onclick="stReply()" aria-label="Kirim balasan">${ic("send",20)}</button></div>
    </div>
    <div class="svfx" id="svfx"></div></div>`);
  const c=document.getElementById("svc");let t0=0,x0=0,y0=0;
  c.addEventListener("pointerdown",e=>{t0=Date.now();x0=e.clientX;y0=e.clientY;stPause(true)});
  c.addEventListener("pointerup",e=>{
    if(!STY)return;stPause(false);
    const dy=e.clientY-y0;
    if(dy>110){svClose();return}
    if(Date.now()-t0<250&&Math.abs(dy)<20){const r=c.getBoundingClientRect();(x0-r.left)<r.width*.33?stPrev():stNext()}
  });
  c.addEventListener("pointercancel",()=>stPause(false));
  new MutationObserver(()=>{if(document.getElementById("sv").hidden&&STY)svClose(true)}).observe(document.getElementById("sv"),{attributes:true,attributeFilter:["hidden"]});
  new MutationObserver(()=>{if(document.getElementById("ux").hidden&&STY&&STY.mp){STY.mp=false;stSync()}}).observe(document.getElementById("ux"),{attributes:true,attributeFilter:["hidden"]});
}
function stOpen(owner){
  const list=stOf(owner);if(!list.length)return;
  svEnsure();
  const i=owner===me.id?0:Math.max(0,list.findIndex(s=>!SV.has(s.id)));
  STY={list,owner,i,paused:false,touch:false,hold:false,mp:false,el:0,dur:7000,ready:false,raf:0,last:0,vid:null,aud:null};
  document.getElementById("sv").hidden=false;stShow(i);
}
/* jeda: sentuhan, kolom balasan aktif, atau panel terbuka */
function stSync(){
  if(!STY)return;
  const p=!!(STY.touch||STY.hold||STY.mp);STY.paused=p;
  [STY.vid,STY.aud].forEach(m=>{if(!m)return;try{if(p)m.pause();else{const r=m.play&&m.play();if(r&&r.catch)r.catch(()=>{})}}catch{}});
}
function stPause(on){if(STY){STY.touch=!!on;stSync()}}
function stHold(on){if(STY){STY.hold=!!on;stSync()}}
function stAudStop(){
  if(STY&&STY.aud){try{STY.aud.pause();STY.aud.removeAttribute("src");STY.aud.load()}catch{}STY.aud=null}
}
async function stAudStart(s){
  const pm=/^preset:(.+)$/.exec(s.music_path||"");
  const u=pm?presetUrl(pm[1].replace(/[^a-z0-9_-]/gi,"")):await stUrl(s.music_path);
  if(!STY||STY.list[STY.i]!==s||!u)return;
  const a=new Audio(u),st=s.music_start||0;
  a.preload="auto";a.muted=STMUTE;STY.aud=a;
  a.addEventListener("loadedmetadata",()=>{try{if(st<a.duration)a.currentTime=st}catch{}},{once:true});
  a.addEventListener("ended",()=>{try{a.currentTime=(st<a.duration?st:0);a.play().catch(()=>{})}catch{}});
  stSync();
}
function stMuteIcon(){const b=document.getElementById("svmute");if(b)b.innerHTML=ic(STMUTE?"mute":"vol",22)}
function stMute(){
  STMUTE=!STMUTE;
  if(STY){if(STY.aud)STY.aud.muted=STMUTE;if(STY.vid&&!STY.list[STY.i].music_path)STY.vid.muted=STMUTE}
  stMuteIcon();
}
async function stShow(i){
  if(!STY)return;
  cancelAnimationFrame(STY.raf);
  const s=STY.list[i];if(!s)return svClose();
  stAudStop();
  STY.i=i;STY.el=0;STY.ready=false;STY.vid=null;
  const mine=STY.owner===me.id;
  document.getElementById("svp").innerHTML=STY.list.map((_,k)=>`<i><b style="width:${k<i?100:0}%"></b></i>`).join("");
  document.getElementById("svn").textContent=mine?"Status saya":nm(STY.owner);
  document.getElementById("sva").innerHTML=avx(STY.owner,"sm");
  document.getElementById("svt").textContent=ago(s.created_at);
  document.getElementById("svcap").textContent=s.kind==="text"?"":(s.body||"");
  document.getElementById("svr").hidden=mine;
  document.getElementById("svf").hidden=!mine;
  const mu=document.getElementById("svmu");mu.hidden=!s.music_path;
  if(s.music_path)document.getElementById("svmun").textContent=s.music_name||"Musik";
  const mb=document.getElementById("svmute");mb.hidden=!(s.music_path||s.kind==="video");stMuteIcon();
  const c=document.getElementById("svc");c.innerHTML="";
  STY.dur=(s.dur||7)*1000;
  if(s.kind==="text"){c.innerHTML=`<div class="svtx" style="background:${bgCss(s.bg)}"><span>${esc(s.body||"")}</span></div>`;STY.ready=true}
  else{
    const u=await stUrl(s.file_path);if(!STY||STY.list[STY.i]!==s)return;
    if(!u){c.innerHTML='<div class="svtx"><span>Media tidak tersedia</span></div>';STY.ready=true}
    else if(s.kind==="image"){c.innerHTML=`<img src="${esc(u)}" alt="">`;c.firstChild.onload=()=>{if(STY)STY.ready=true};c.firstChild.onerror=()=>{if(STY)STY.ready=true}}
    else{
      c.innerHTML=`<video src="${esc(u)}" playsinline autoplay></video>`;const v=c.firstChild;STY.vid=v;
      v.muted=!!s.music_path||STMUTE;
      v.onloadedmetadata=()=>{if(!STY)return;STY.dur=Math.min((v.duration||s.dur)*1000,(s.dur||30)*1000);STY.ready=true};
      v.onended=()=>stNext();v.onerror=()=>{if(STY)STY.ready=true};
      const pr=v.play&&v.play();if(pr&&pr.catch)pr.catch(()=>{});
    }
  }
  if(s.music_path)stAudStart(s);
  if(!mine)stSeen(s);else stOwnerBar(s);
  STY.last=performance.now();STY.raf=requestAnimationFrame(stTick);
  stSync();
}
function svClose(fromHidden){
  if(STY){cancelAnimationFrame(STY.raf);if(STY.vid)STY.vid.pause();stAudStop()}
  STY=null;
  const sv=document.getElementById("sv");if(sv&&!fromHidden)sv.hidden=true;
  if(sv){
    document.getElementById("svc").innerHTML="";document.getElementById("svf").hidden=true;document.getElementById("svr").hidden=true;
    const i=document.getElementById("svi");if(i){i.value="";i.blur()}
  }
  updStBadge();if(view==="status")draw(true);
}

/* ----- balas, komentar, dan reaksi emoji pada status ----- */
async function stSend(text){
  const s=STY&&STY.list[STY.i];if(!s||s.owner===me.id)return false;
  text=(text||"").trim();if(!text)return false;
  const ctx=s.kind==="text"?(s.body||""):(s.body||(s.kind==="video"?"video":"foto"));
  const quote="↩️ Membalas status"+(ctx?" “"+ctx.slice(0,40)+(ctx.length>40?"…":"")+"”":"");
  /* masuk ke obrolan pemilik status (sama seperti WhatsApp), sehingga ada notifikasinya */
  const {error}=await sb.from("messages").insert({sender:me.id,recipient:s.owner,body:text.slice(0,1800)+"\n\n"+quote});
  if(error){toast("Gagal mengirim: "+error.message);return false}
  /* juga disimpan sebagai komentar yang terlihat di layar status pemilik (butuh perbaikan-status-v9.sql) */
  sb.from("story_comments").insert({story_id:s.id,author:me.id,body:text.slice(0,500)}).then(()=>{},()=>{});
  return true;
}
async function stReply(){
  const i=document.getElementById("svi");if(!i)return;
  const t=i.value.trim();if(!t)return;
  i.disabled=true;
  const ok=await stSend(t);
  i.disabled=false;
  if(ok){i.value="";i.blur();stHold(false);toast("Balasan terkirim.")}
}
function stFly(e){
  const fx=document.getElementById("svfx");if(!fx)return;
  for(let k=0;k<5;k++){
    const sp=document.createElement("span");sp.textContent=e;
    sp.style.left=(15+Math.random()*70)+"%";sp.style.animationDelay=(k*.12)+"s";
    fx.appendChild(sp);setTimeout(()=>sp.remove(),2000);
  }
}
async function stQuick(e){
  stFly(e);
  const ok=await stSend(e);
  if(!ok)return;
}
function stEmoji(){
  if(STY){STY.mp=true;stSync()}
  emojiOpen(e=>{const i=document.getElementById("svi");if(i){i.value+=e;i.focus()}},true);
}

/* ----- bar pemilik status: dilihat, balasan, hapus ----- */
async function stOwnerBar(s){
  const f=document.getElementById("svf");f.hidden=false;
  const paint=()=>{f.innerHTML=`<button class="g" type="button" onclick="stViewers('${esc(s.id)}')">${ic("eye",18)} <span>${(STV[s.id]||[]).length}</span></button><button class="g" type="button" onclick="stViewers('${esc(s.id)}')">${ic("chat",18)} <span>${(STCM[s.id]||[]).length}</span></button><span class="sp"></span><button class="g" type="button" onclick="stDel('${esc(s.id)}')">${ic("trash",18)} Hapus</button>`};
  paint();
  const [v,c]=await Promise.all([
    sb.from("story_views").select("viewer,viewed_at").eq("story_id",s.id).order("viewed_at",{ascending:false}),
    sb.from("story_comments").select("author,body,created_at").eq("story_id",s.id).order("created_at",{ascending:true})
  ]);
  STV[s.id]=v.data||[];STCM[s.id]=c.error?[]:(c.data||[]);
  if(STY&&STY.list[STY.i]===s)paint();
}
function stViewers(id){
  if(STY){STY.mp=true;stSync()}
  const v=STV[id]||[],c=STCM[id]||[];
  uxOpen(uxHead("Aktivitas status")
    +`<div class="stsec" style="margin:4px 4px">Dilihat oleh ${v.length}</div>`
    +(v.length?v.map(x=>`<div class="srow">${avx(x.viewer,"sm")}<div class="tx"><b>${esc(nm(x.viewer))}</b><small>${esc(ago(x.viewed_at))}</small></div></div>`).join(""):`<div class="mu" style="padding:10px;text-align:center">Belum ada yang melihat.</div>`)
    +`<div class="stsec" style="margin:12px 4px 4px">Balasan ${c.length}</div>`
    +(c.length?c.map(x=>`<div class="srow">${avx(x.author,"sm")}<div class="tx"><b>${esc(nm(x.author))}</b><span style="white-space:normal">${esc(x.body)}</span><small>${esc(ago(x.created_at))}</small></div></div>`).join(""):`<div class="mu" style="padding:10px;text-align:center">Belum ada balasan.</div>`));
}
async function stDel(id){
  if(!confirm("Hapus status ini?"))return;
  const s=STO.find(x=>x.id===id);
  const fps=[s&&s.file_path,s&&s.music_path].filter(x=>x&&!/^preset:/.test(x));
  if(fps.length)sb.storage.from("stories").remove(fps).then(()=>{},()=>{});
  const {error}=await sb.from("stories").delete().eq("id",id);
  if(error)return toast(error.message);
  STO=STO.filter(x=>x.id!==id);
  if(STY){stAudStop();STY.list=STY.list.filter(x=>x.id!==id);STY.list.length?stShow(Math.min(STY.i,STY.list.length-1)):svClose()}
  toast("Status dihapus.");
}
