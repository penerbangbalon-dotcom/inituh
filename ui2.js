/* Orbit: ui2.js (batch 2, dimuat setelah ui.js)
   Reaksi emoji, ubah pesan, sematkan pesan, pesan sementara, sinkron pengaturan,
   link undangan, penampil foto/video + unduh, Status (24 jam), dan stiker.
   Butuh perbaikan-batch2.sql di Supabase untuk fitur yang memakai database. */

Object.assign(IC,{
  sticker:"M12 2a10 10 0 100 20 10 10 0 000-20zm-3.5 8a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm7 0a1.5 1.5 0 110-3 1.5 1.5 0 010 3zM12 18c-2.3 0-4.3-1.4-5.1-3.5h10.2C16.3 16.6 14.3 18 12 18z",
  eye:"M12 4.5C7 4.5 2.7 7.6 1 12c1.7 4.4 6 7.5 11 7.5s9.3-3.1 11-7.5c-1.7-4.4-6-7.5-11-7.5zM12 17a5 5 0 110-10 5 5 0 010 10zm0-8a3 3 0 100 6 3 3 0 000-6z",
  download:"M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z",
  edit:"M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 000-1.41l-2.34-2.34a1 1 0 00-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z",
  timer:"M15 1H9v2h6V1zm-4 13h2V8h-2v6zm8.03-6.61l1.42-1.42c-.43-.51-.9-.99-1.41-1.41l-1.42 1.42A8.96 8.96 0 0012 4a9 9 0 100 18 9 9 0 007.03-14.61zM12 20a7 7 0 110-14 7 7 0 010 14z"
});
icons();

const sh2=m=>/react_message|edit_message|pin_message|set_chat_ttl|user_prefs|stories|story_views|chat_ttl|message_reactions|edited_at|pinned_at|messages_kind_chk|bucket/i.test(m||"")?" — jalankan perbaikan-batch2.sql di Supabase.":"";
const q$=s=>document.querySelector(s);

/* =====================  REAKSI EMOJI  ===================== */
let RX={};
async function loadRx(){
  if(!peer)return;
  const ids=M.filter(x=>x.sender===peer||x.recipient===peer).slice(0,300).map(x=>x.id);
  if(!ids.length){RX={};decorate2();return}
  const {data,error}=await sb.from("message_reactions").select("message_id,user_id,emoji").in("message_id",ids);
  if(error)return;
  RX={};(data||[]).forEach(r=>{(RX[r.message_id]=RX[r.message_id]||[]).push(r)});
  decorate2();
}
async function reactTo(id,emoji){
  maClose();
  const cur=(RX[id]||[]).find(r=>r.user_id===me.id)?.emoji,e=cur===emoji?"":emoji;
  RX[id]=(RX[id]||[]).filter(r=>r.user_id!==me.id);
  if(e)RX[id].push({message_id:id,user_id:me.id,emoji:e});
  decorate2();
  const {error}=await sb.rpc("react_message",{p_id:id,p_emoji:e});
  if(error){toast(error.message+sh2(error.message));loadRx()}
}

/* =====================  STIKER (tampilan di bubble)  ===================== */
const STK=[["🔥","Mantap!"],["😂","Wkwk"],["❤️","Sayang"],["👍","Siap!"],["🙏","Makasih"],["😴","Ngantuk"],["🤔","Hmm…"],["😭","Huhu"],["🎉","Selamat!"],["💪","Semangat"],["😎","Santai"],["🥰","Gemes"],["😡","Kesel"],["🤝","Sepakat"],["⏰","Sebentar"],["🍜","Lapar"],["🚗","OTW"],["✅","Beres"],["❓","Kenapa?"],["👋","Halo"],["🌙","Malam"],["☀️","Pagi"],["💤","Zzz"],["🙌","Yeay!"]];
const stkArt=m=>`<div class="stkart c${(+m.c||0)%6}"><span class="e">${esc(m.e||"✨")}</span><b>${esc(m.t||"")}</b></div>`;

/* =====================  DEKORASI BUBBLE  ===================== */
function decorate2(){
  document.querySelectorAll("#msgs .b[data-i]").forEach(b=>{
    const id=b.dataset.i,x=M.find(m=>m.id===id);if(!x)return;
    if(x.kind==="sticker"&&!x.deleted_at){
      b.classList.add("stk");
      if(!x.file_path&&!b.querySelector(".stkart")){const sm=b.querySelector("small");b.innerHTML=stkArt(x.meta||{})+(sm?sm.outerHTML:"")}
    }
    const sm=b.querySelector("small");
    if(sm&&x.edited_at&&!sm.querySelector(".ed"))sm.insertAdjacentHTML("afterbegin",'<span class="ed">diedit</span> ');
    b.querySelector(".rxs")?.remove();
    const rs=RX[id];
    if(rs&&rs.length){
      const g={};rs.forEach(r=>{g[r.emoji]=(g[r.emoji]||0)+1});
      b.insertAdjacentHTML("beforeend",`<div class="rxs">${Object.entries(g).map(([e,n])=>`<button class="${rs.some(r=>r.user_id===me.id&&r.emoji===e)?"mine":""}" onclick="reactTo('${esc(id)}','${e}')">${e}${n>1?" "+n:""}</button>`).join("")}</div>`);
    }
  });
  pinSync();
}
new MutationObserver(decorate2).observe(document.getElementById("msgs"),{childList:true});

/* =====================  SEMATKAN PESAN  ===================== */
function pinSync(){
  const bar=document.getElementById("pinb");if(!bar)return;
  if(!peer){bar.hidden=true;return}
  const x=M.filter(m=>(m.sender===peer||m.recipient===peer)&&m.pinned_at&&!m.deleted_at).sort((a,b)=>String(b.pinned_at).localeCompare(String(a.pinned_at)))[0];
  if(!x){bar.hidden=true;return}
  bar.hidden=false;
  bar.innerHTML=`${ic("pin",16)}<div class="sp" onclick="jumpTo('${esc(x.id)}')"><b>Pesan tersemat</b><span class="ell">${esc(lbl(x))}</span></div><button class="i" onclick="pinMsg('${esc(x.id)}',false)" aria-label="Lepas sematan">${ic("close",18)}</button>`;
}
async function pinMsg(id,on){
  maClose();
  const {error}=await sb.rpc("pin_message",{p_id:id,p_on:on});
  if(error)return toast(error.message+sh2(error.message));
  toast(on?"Pesan disematkan.":"Sematan dilepas.");refresh();
}

/* =====================  UBAH PESAN  ===================== */
function editOpen(id){
  maClose();const x=M.find(m=>m.id===id);if(!x)return;
  uxOpen(uxHead("Ubah pesan")+`<textarea id="edt" maxlength="2000" rows="4">${esc(x.body)}</textarea><div class="mu" style="font-size:12px;margin:6px 0 10px">Pesan hanya bisa diubah dalam 15 menit setelah dikirim.</div><div class="row"><button class="sp" onclick="editSave('${esc(id)}')">Simpan</button></div>`);
  setTimeout(()=>{const t=document.getElementById("edt");if(t){t.focus();t.setSelectionRange(t.value.length,t.value.length)}},60);
}
async function editSave(id){
  const v=document.getElementById("edt").value.trim();if(!v)return;
  const {error}=await sb.rpc("edit_message",{p_id:id,p_body:v});
  if(error)return toast(error.message+sh2(error.message));
  uxClose();toast("Pesan diubah.");refresh();
}

/* =====================  MENU PESAN (tekan lama): reaksi, sematkan, ubah  ===================== */
const _omm2=openMsgMenu;
openMsgMenu=function(id){
  const was=$("#ma").hidden;_omm2(id);
  if(!was||$("#ma").hidden)return;
  const x=M.find(m=>m.id===id);if(!x||x.deleted_at)return;
  const mab=$("#mab"),mine=x.sender===me.id;
  const cur=(RX[id]||[]).find(r=>r.user_id===me.id)?.emoji;
  const row=`<div class="rxp">${["👍","❤️","😂","😮","😢","🙏"].map(e=>`<button class="${cur===e?"on":""}" onclick="reactTo('${esc(id)}','${e}')">${e}</button>`).join("")}</div>`;
  const pv=mab.querySelector(".pvw");
  if(pv)pv.insertAdjacentHTML("afterend",row);else mab.insertAdjacentHTML("afterbegin",row);
  let h=`<button onclick="pinMsg('${esc(id)}',${x.pinned_at?"false":"true"})">${ic("pin",20)}${x.pinned_at?"Lepas sematan":"Sematkan"}</button>`;
  if(mine&&!x.file_path&&(x.kind||"text")==="text"&&Date.now()-new Date(x.created_at)<15*60000)h+=`<button onclick="editOpen('${esc(id)}')">${ic("edit",20)}Ubah pesan</button>`;
  const rd=mab.querySelector("button.rd");
  if(rd)rd.insertAdjacentHTML("beforebegin",h);else mab.insertAdjacentHTML("beforeend",h);
};

/* =====================  PESAN SEMENTARA  ===================== */
let TTL={};
const TTLS=[[0,"Mati"],[86400,"24 jam"],[604800,"7 hari"],[7776000,"90 hari"]];
const ttlLabel=s=>(TTLS.find(t=>t[0]===+s)||[0,s+" dtk"])[1];
const ttlHid=x=>{const p=x.sender===me.id?x.recipient:x.sender,t=TTL[p];return !!t&&Date.now()-new Date(x.created_at).getTime()>t*1000};
async function loadTtl(){
  const {data,error}=await sb.from("chat_ttl").select("*");if(error)return;
  TTL={};(data||[]).forEach(r=>{TTL[r.user_a===me.id?r.user_b:r.user_a]=r.ttl_seconds});
}
function ttlOpen(){
  if(!peer)return;
  uxOpen(uxHead("Pesan sementara")+`<div class="lk"><div class="mu">Pesan di obrolan dengan ${esc(nm(peer))} otomatis hilang setelah waktu yang dipilih. Berlaku untuk kedua pihak.</div>${seg("ttl",TTLS.map(([v,n])=>[String(v),n]),String(TTL[peer]||0),"setTtl")}</div>`);
}
async function setTtl(k,v){
  const {error}=await sb.rpc("set_chat_ttl",{p_peer:peer,p_ttl:+v});
  if(error)return toast(error.message+sh2(error.message));
  TTL[peer]=+v;ttlOpen();M=M.filter(x=>!clrHid(x));draw(true);
  toast(+v?"Pesan sementara aktif: "+ttlLabel(v)+".":"Pesan sementara dimatikan.");
}
setInterval(()=>{if(!me)return;const n=M.length;M=M.filter(x=>!clrHid(x));if(M.length!==n)draw(true)},30000);

/* =====================  SINKRON PENGATURAN  ===================== */
const PK=["orbit-fav","orbit-arc","orbit-mute","orbit-muteu","orbit-nick","orbit-star","orbit-clr"];
const LOOKK=["theme","pal","wall","fs","bub","bc","av","anim"];
const lookObj=()=>{const o={};LOOKK.forEach(k=>{o[k]=S[k]});return o};
const snap=()=>JSON.stringify([...PK.map(k=>localStorage.getItem(k)),JSON.stringify(lookObj())]);
let prefsReady=false,lastSnap="",prefsBusy=false;
function applyPrefs(d){
  PK.forEach(k=>{if(d[k]==null)localStorage.removeItem(k);else localStorage.setItem(k,d[k])});
  FAV.clear();ld("orbit-fav",[]).forEach(i=>FAV.add(i));
  ARC=new Set(ld("orbit-arc",[]));MUTE=new Set(ld("orbit-mute",[]));MUTEU=ld("orbit-muteu",{});STAR=ld("orbit-star",{});
  Object.keys(NICK).forEach(k=>delete NICK[k]);Object.assign(NICK,ld("orbit-nick",{}));
  Object.keys(CLR).forEach(k=>delete CLR[k]);Object.assign(CLR,ld("orbit-clr",{}));
  if(d.look){Object.assign(S,d.look);saveS();applyTheme()}
  lastSnap=snap();
}
async function prefsPull(){
  if(prefsBusy)return;prefsBusy=true;
  try{
    const {data,error}=await sb.from("user_prefs").select("*").eq("user_id",me.id).maybeSingle();
    if(error)return;
    const lts=+ld("orbit-prefs-ts",0),rts=data?new Date(data.updated_at).getTime():0;
    if(data&&rts>lts){applyPrefs(Object.assign({},data.data));sv("orbit-prefs-ts",rts);draw(true)}
    else if(!prefsReady)lastSnap=snap();
    const first=!prefsReady;prefsReady=true;
    if(first&&!data&&snap()!==emptySnap)prefsPush();
  }finally{prefsBusy=false}
}
const emptySnap=JSON.stringify([...PK.map(()=>null),JSON.stringify({theme:"dark",pal:"orbit",wall:"gradien",fs:"sedang",bub:"neon",bc:"auto",av:"polos",anim:"pop"})]);
async function prefsPush(){
  const d={};PK.forEach(k=>{const v=localStorage.getItem(k);if(v!==null)d[k]=v});d.look=lookObj();
  const {data,error}=await sb.from("user_prefs").upsert({user_id:me.id,data:d,updated_at:new Date().toISOString()}).select("updated_at").single();
  if(!error&&data){sv("orbit-prefs-ts",new Date(data.updated_at).getTime());lastSnap=snap()}
}
setInterval(()=>{if(me&&prefsReady&&snap()!==lastSnap)prefsPush()},8000);
setInterval(()=>{if(me&&prefsReady)prefsPull()},60000);
document.addEventListener("visibilitychange",()=>{if(document.hidden&&me&&prefsReady&&snap()!==lastSnap)prefsPush()});

/* =====================  LINK UNDANGAN  ===================== */
(function(){try{const u=new URL(location.href),c=u.searchParams.get("add");if(c){sv("orbit-pendadd",c);u.searchParams.delete("add");history.replaceState(null,"",u.pathname+u.search+u.hash)}}catch{}})();
const INV=()=>`https://orbit-obrolan.vercel.app/?add=${encodeURIComponent(prof?.code||"")}`;
async function shareInvite(){
  if(!prof?.code)return toast("Kode kamu belum ada.");
  const text=`Ayo chat denganku di Orbit! Buka link ini untuk menambahkan aku sebagai teman:\n${INV()}`;
  try{if(window.OrbitNative&&typeof OrbitNative.share==="function"){OrbitNative.share(text);return}}catch{}
  try{if(navigator.share){await navigator.share({title:"Orbit",text});return}}catch(e){if(e&&e.name==="AbortError")return}
  try{await navigator.clipboard.writeText(text);toast("Link undangan disalin. Tempel ke WhatsApp atau chat lain.")}catch{prompt("Salin link undangan:",INV())}
}
async function pendAdd(){
  const c=ld("orbit-pendadd",null);if(!c||!me||!prof||!prof.code)return;
  try{localStorage.removeItem("orbit-pendadd")}catch{}
  if(c===prof.code)return toast("Ini kode milikmu sendiri.");
  const {data}=await sb.rpc("find_profile",{q:c}),f=data&&data[0];
  if(!f)return toast("Link undangan tidak valid.");
  P[f.id]=f;
  if(friends().includes(f.id)){toast("Kamu sudah berteman dengan "+f.display_name+".");open1(f.id);return}
  if(confirm("Tambahkan "+f.display_name+" sebagai teman?"))addContact(c);
}
(function(){
  const _vt=vTeman;
  vTeman=function(){return _vt()+`<div class="row" style="margin:12px 2px"><button class="g" onclick="shareInvite()">${ic("share",18)} Bagikan link undangan</button></div>`};
})();

/* =====================  PENAMPIL FOTO/VIDEO + UNDUH  ===================== */
function dlFile(url,name){
  try{if(window.OrbitNative&&typeof OrbitNative.download==="function"){OrbitNative.download(url,name||"orbit-file","");toast("Mengunduh ke folder Download/Orbit…");return}}catch{}
  fetch(url).then(r=>r.blob()).then(b=>{const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=name||"file";document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);toast("Mengunduh…")}).catch(()=>window.open(url,"_blank"));
}
function dlPath(p){
  const el=[...document.querySelectorAll("[data-p]")].find(e=>e.dataset.p===p);
  if(el&&U[p])dlFile(U[p],el.dataset.n);
}
const _media=media;
media=function(el,u){
  const t=el.dataset.t||"",n=el.dataset.n||"",p=esc(el.dataset.p||"");
  if(t.startsWith("audio/"))return _media(el,u);
  const eu=esc(u);
  if(/^stiker/i.test(n)&&t.startsWith("image/")){el.innerHTML=`<img class="stkimg" src="${eu}" alt="Stiker">`;return}
  if(t.startsWith("image/")){el.innerHTML=`<img class="mth" src="${eu}" onclick="mvOpen('${p}')" alt="">`;return}
  if(t.startsWith("video/")){el.innerHTML=`<div class="vth" onclick="mvOpen('${p}')"><video src="${eu}#t=0.1" preload="metadata" muted playsinline></video><span class="play">▶</span></div>`;return}
  el.innerHTML=`<a class="dlf" onclick="dlPath('${p}')">📄 ${esc(n)} ${ic("download",16)}</a>`;
};
let MV=[],mvI=0;
function mvEnsure(){
  if(document.getElementById("mv"))return;
  document.body.insertAdjacentHTML("beforeend",`<div id="mv" class="ov mv" hidden>
    <div class="mvt"><button class="i" onclick="mvClose()" aria-label="Tutup">${ic("close",22)}</button><span class="sp ell" id="mvn"></span><span class="mu" id="mvc"></span><button class="i" onclick="mvDl()" aria-label="Unduh" title="Unduh">${ic("download",22)}</button></div>
    <div class="mvb" id="mvb"></div>
    <button class="i mvl" onclick="mvGo(-1)" aria-label="Sebelumnya" style="transform:rotate(90deg)">${ic("chev",26)}</button>
    <button class="i mvr" onclick="mvGo(1)" aria-label="Berikutnya" style="transform:rotate(-90deg)">${ic("chev",26)}</button></div>`);
  let sx=0;const b=document.getElementById("mvb");
  b.addEventListener("touchstart",e=>{sx=e.touches[0].clientX},{passive:true});
  b.addEventListener("touchend",e=>{const dx=(e.changedTouches[0].clientX-sx);if(Math.abs(dx)>70)mvGo(dx<0?1:-1)});
  new MutationObserver(()=>{if(document.getElementById("mv").hidden){const v=document.querySelector("#mvb video");if(v)v.pause()}}).observe(document.getElementById("mv"),{attributes:true,attributeFilter:["hidden"]});
}
function mvOpen(path){
  mvEnsure();
  MV=[...document.querySelectorAll("#msgs [data-p]")].filter(e=>/^(image|video)\//.test(e.dataset.t||"")&&!/^stiker/i.test(e.dataset.n||"")&&U[e.dataset.p]).map(e=>({p:e.dataset.p,t:e.dataset.t,n:e.dataset.n,u:U[e.dataset.p]}));
  mvI=Math.max(0,MV.findIndex(m=>m.p===path));
  mvShow();document.getElementById("mv").hidden=false;
}
function mvShow(){
  const it=MV[mvI];if(!it)return;
  document.getElementById("mvn").textContent=it.n||"";document.getElementById("mvc").textContent=(mvI+1)+"/"+MV.length;
  document.getElementById("mvb").innerHTML=it.t.startsWith("video/")?`<video src="${esc(it.u)}" controls autoplay playsinline></video>`:`<img src="${esc(it.u)}" alt="">`;
  q$(".mvl").hidden=q$(".mvr").hidden=MV.length<2;
}
const mvGo=d=>{if(MV.length<2)return;mvI=(mvI+d+MV.length)%MV.length;mvShow()};
const mvClose=()=>{document.getElementById("mv").hidden=true};
const mvDl=()=>{const it=MV[mvI];if(it)dlFile(it.u,it.n)};

/* =====================  STATUS (24 jam)  ===================== */
let STO=[],SV=new Set(),STU={},STC=null,STY=null,STV={};
const BGS={a:["#2563ff","#ff2bd6"],b:["#00c8ff","#0057ff"],c:["#00d36a","#4dff9e"],d:["#fb923c","#f43f5e"],e:["#8b5cf6","#22d3ee"],f:["#111827","#374151"]};
const bgCss=k=>{const c=BGS[k]||BGS.a;return `linear-gradient(135deg,${c[0]},${c[1]})`};
const ago=t=>{const m=Math.round((Date.now()-new Date(t))/60000);return m<1?"Baru saja":m<60?m+" menit lalu":m<1440?Math.floor(m/60)+" jam lalu":"Kemarin"};
const stOwn=()=>STO.filter(s=>s.owner===me.id);
const stOf=o=>STO.filter(s=>s.owner===o);
function updStBadge(){
  const n=STO.filter(s=>s.owner!==me.id&&friends().includes(s.owner)&&!SV.has(s.id)).length,b=document.getElementById("stb");
  if(b){b.hidden=!n;b.textContent=n}
}
async function loadStories(){
  if(!me)return;
  const {data,error}=await sb.from("stories").select("*").gt("expires_at",new Date().toISOString()).order("created_at",{ascending:true});
  if(error){STO=[];return}
  STO=data||[];
  const ids=STO.map(s=>s.id);
  if(ids.length){const r=await sb.from("story_views").select("story_id").eq("viewer",me.id).in("story_id",ids);SV=new Set((r.data||[]).map(x=>x.story_id))}
  updStBadge();if(view==="status"&&!STY)draw(true);
  cleanOwnStories();
}
async function cleanOwnStories(){
  const {data}=await sb.from("stories").select("id,file_path").eq("owner",me.id).lte("expires_at",new Date().toISOString());
  if(!data||!data.length)return;
  const fps=data.map(s=>s.file_path).filter(Boolean);
  if(fps.length)sb.storage.from("stories").remove(fps).then(()=>{},()=>{});
  sb.from("stories").delete().in("id",data.map(s=>s.id)).then(()=>{},()=>{});
}
function vStatus(){
  const mine=stOwn(),fr=friends(),by={};
  STO.forEach(s=>{if(s.owner!==me.id&&fr.includes(s.owner))(by[s.owner]=by[s.owner]||[]).push(s)});
  const list=Object.keys(by).map(o=>({o,l:by[o],un:by[o].some(s=>!SV.has(s.id)),t:by[o][by[o].length-1].created_at})).sort((a,b)=>(b.un-a.un)||String(b.t).localeCompare(String(a.t)));
  const row=(id,title,sub,ring,fn,extra="")=>`<div class="it" onclick="${fn}"><div class="stav ${ring}">${avx(id,"sm")}</div><div class="sp"><b>${esc(title)}</b><div class="mu">${esc(sub)}</div></div>${extra}</div>`;
  let h=row(me.id,"Status saya",mine.length?mine.length+" status · "+ago(mine[mine.length-1].created_at):"Ketuk untuk menambahkan status",mine.length?"":"none",mine.length?`stOpen('${me.id}')`:"stNew()",mine.length?`<button class="i" onclick="event.stopPropagation();stNew()" aria-label="Tambah status" style="font-size:24px">＋</button>`:"");
  h+=`<div class="mu" style="margin:14px 6px 4px;font-size:13px">Pembaruan terbaru</div>`;
  h+=list.length?list.map(x=>row(x.o,nm(x.o),ago(x.t)+(x.l.length>1?" · "+x.l.length+" status":""),x.un?"":"seen",`stOpen('${esc(x.o)}')`)).join(""):`<div class="mu" style="padding:16px;text-align:center">Belum ada status dari teman.</div>`;
  h+=`<div class="mu" style="margin:14px 6px;font-size:12px">Status hilang otomatis setelah 24 jam.</div>`;
  return h;
}
const stUrl=async p=>{if(STU[p])return STU[p];const {data}=await sb.storage.from("stories").createSignedUrl(p,3600);if(data)STU[p]=data.signedUrl;return STU[p]||""};

/* ----- membuat status ----- */
function stNew(){
  uxOpen(uxHead("Status baru")+`<div class="srow" onclick="document.getElementById('stf').click()"><div class="tx"><b>Foto atau video</b><span>Dari galeri atau kamera</span></div></div>
    <div class="srow" onclick="stText()"><div class="tx"><b>Teks</b><span>Tulis status dengan latar warna neon</span></div></div>
    <input type="file" id="stf" accept="image/*,video/*" hidden onchange="stPick(this)">`);
}
async function stPick(inp){
  let f=inp.files[0];inp.value="";if(!f)return;
  const kind=f.type.startsWith("video/")?"video":f.type.startsWith("image/")?"image":null;
  if(!kind)return toast("Pilih foto atau video.");
  if(kind==="image")f=await shrink(f,1280,.75);
  if(f.size>25*1048576)return toast("Ukuran maksimal 25 MB. Pilih video yang lebih pendek.");
  STC={f,kind,url:URL.createObjectURL(f),dur:kind==="video"?30:7,caption:""};
  stCompose();
}
const stSet=(k,v)=>{STC[k]=+v;STC.kind==="text"?stComposeText():stCompose()};
function stCompose(){
  const opts=STC.kind==="video"?[["30","30 detik"],["60","60 detik"],["90","90 detik"]]:[["7","7 detik"],["15","15 detik"],["30","30 detik"]];
  uxOpen(uxHead("Status baru")+`<div class="stpv">${STC.kind==="video"?`<video src="${STC.url}" controls playsinline></video>`:`<img src="${STC.url}" alt="">`}</div>
    <div class="lk"><h4>${STC.kind==="video"?"Durasi putar maksimal":"Durasi tampil"}</h4>${seg("dur",opts,String(STC.dur),"stSet")}</div>
    <input id="stc" maxlength="120" placeholder="Tambahkan keterangan (opsional)" value="${esc(STC.caption)}" oninput="STC.caption=this.value" style="margin-top:8px">
    <div class="row" style="margin-top:12px"><button class="sp" onclick="stPost()">Kirim ke status</button></div>`);
}
function stText(){STC=STC&&STC.kind==="text"?STC:{kind:"text",body:"",bg:"a",dur:7};stComposeText()}
function stComposeText(){
  uxOpen(uxHead("Status teks")+`<div class="sttx" style="background:${bgCss(STC.bg)}"><textarea id="stt" maxlength="200" rows="4" placeholder="Ketik statusmu…" oninput="STC.body=this.value">${esc(STC.body)}</textarea></div>
    <div class="bgs">${Object.keys(BGS).map(k=>`<button class="${STC.bg===k?"on":""}" style="background:${bgCss(k)}" onclick="STC.bg='${k}';stComposeText()" aria-label="Warna ${k}"></button>`).join("")}</div>
    <div class="lk"><h4>Durasi tampil</h4>${seg("dur",[["7","7 detik"],["15","15 detik"],["30","30 detik"]],String(STC.dur),"stSet")}</div>
    <div class="row" style="margin-top:12px"><button class="sp" onclick="stPost()">Kirim ke status</button></div>`);
}
async function stPost(){
  const c=STC;if(!c)return;
  if(c.kind==="text"&&!(c.body||"").trim())return toast("Tulis sesuatu dulu.");
  uxClose();toast("Mengunggah status…");
  let path=null,type=null;
  if(c.kind!=="text"){
    const ext=c.kind==="video"?((c.f.type.split("/")[1]||"mp4").replace(/[^a-z0-9]/gi,"")||"mp4"):"jpg";
    path=`${me.id}/${crypto.randomUUID()}.${ext}`;
    const u=await sb.storage.from("stories").upload(path,c.f,{contentType:c.f.type||"application/octet-stream"});
    if(u.error)return toast("Gagal unggah: "+u.error.message+sh2(u.error.message));
    type=c.f.type;
  }
  const {error}=await sb.from("stories").insert({owner:me.id,kind:c.kind,file_path:path,file_type:type,body:c.kind==="text"?c.body.trim():(c.caption||null),bg:c.bg||null,dur:c.dur});
  if(error){if(path)sb.storage.from("stories").remove([path]);return toast(error.message+sh2(error.message))}
  if(c.url)URL.revokeObjectURL(c.url);STC=null;
  toast("Status terkirim. Hilang otomatis dalam 24 jam.");loadStories();
}

/* ----- penampil status ----- */
function svEnsure(){
  if(document.getElementById("sv"))return;
  document.body.insertAdjacentHTML("beforeend",`<div id="sv" class="ov sv" hidden>
    <div class="svp" id="svp"></div>
    <div class="svh"><div id="sva"></div><div class="sp"><b id="svn"></b><div class="mu" id="svt"></div></div><button class="i" onclick="svClose()" aria-label="Tutup">${ic("close",24)}</button></div>
    <div class="svc" id="svc"></div>
    <div class="svcap" id="svcap"></div>
    <div class="svf" id="svf" hidden></div></div>`);
  const c=document.getElementById("svc");let t0=0,x0=0;
  c.addEventListener("pointerdown",e=>{t0=Date.now();x0=e.clientX;if(STY)stPause(true)});
  c.addEventListener("pointerup",e=>{
    if(!STY)return;stPause(false);
    if(Date.now()-t0<250){const r=c.getBoundingClientRect();(x0-r.left)<r.width*.33?stPrev():stNext()}
  });
  c.addEventListener("pointercancel",()=>{if(STY)stPause(false)});
  new MutationObserver(()=>{if(document.getElementById("sv").hidden&&STY)svClose(true)}).observe(document.getElementById("sv"),{attributes:true,attributeFilter:["hidden"]});
  new MutationObserver(()=>{if(document.getElementById("ux").hidden&&STY&&STY.mp){STY.mp=false;stPause(false)}}).observe(document.getElementById("ux"),{attributes:true,attributeFilter:["hidden"]});
}
function stOpen(owner){
  const list=stOf(owner);if(!list.length)return;
  svEnsure();
  let i=owner===me.id?0:Math.max(0,list.findIndex(s=>!SV.has(s.id)));
  STY={list,owner,i,paused:false,el:0,dur:7000,ready:false,raf:0,last:0,vid:null,mp:false};
  document.getElementById("sv").hidden=false;stShow(i);
}
async function stShow(i){
  if(!STY)return;
  cancelAnimationFrame(STY.raf);
  const s=STY.list[i];if(!s)return svClose();
  STY.i=i;STY.el=0;STY.ready=false;STY.vid=null;
  document.getElementById("svp").innerHTML=STY.list.map((_,k)=>`<i><b style="width:${k<i?100:0}%"></b></i>`).join("");
  document.getElementById("svn").textContent=STY.owner===me.id?"Status saya":nm(STY.owner);
  document.getElementById("sva").innerHTML=avx(STY.owner,"sm");
  document.getElementById("svt").textContent=ago(s.created_at);
  document.getElementById("svcap").textContent=s.kind==="text"?"":(s.body||"");
  const c=document.getElementById("svc");c.innerHTML="";
  STY.dur=(s.dur||7)*1000;
  if(s.kind==="text"){c.innerHTML=`<div class="svtx" style="background:${bgCss(s.bg)}"><span>${esc(s.body||"")}</span></div>`;STY.ready=true}
  else{
    const u=await stUrl(s.file_path);if(!STY||STY.list[STY.i]!==s)return;
    if(!u){c.innerHTML='<div class="svtx"><span>Media tidak tersedia</span></div>';STY.ready=true}
    else if(s.kind==="image"){c.innerHTML=`<img src="${esc(u)}" alt="">`;c.firstChild.onload=()=>{if(STY)STY.ready=true};c.firstChild.onerror=()=>{if(STY)STY.ready=true}}
    else{
      c.innerHTML=`<video src="${esc(u)}" playsinline autoplay></video>`;const v=c.firstChild;STY.vid=v;
      v.onloadedmetadata=()=>{if(!STY)return;STY.dur=Math.min((v.duration||s.dur)*1000,(s.dur||30)*1000);STY.ready=true};
      v.onended=()=>stNext();v.onerror=()=>{if(STY)STY.ready=true};
      const pr=v.play&&v.play();if(pr&&pr.catch)pr.catch(()=>{});
    }
  }
  if(STY.owner!==me.id)stSeen(s);else stOwnerBar(s);
  STY.last=performance.now();STY.raf=requestAnimationFrame(stTick);
}
function stTick(now){
  if(!STY)return;
  const dt=now-STY.last;STY.last=now;
  if(!STY.paused&&STY.ready){if(STY.vid)STY.el=STY.vid.currentTime*1000;else STY.el+=dt}
  const f=Math.min(1,STY.el/STY.dur),b=document.getElementById("svp").children[STY.i];
  if(b&&b.firstChild)b.firstChild.style.width=(f*100)+"%";
  if(f>=1){stNext();return}
  STY.raf=requestAnimationFrame(stTick);
}
function stPause(on){if(!STY)return;STY.paused=on;if(STY.vid){on?STY.vid.pause():STY.vid.play&&STY.vid.play()}}
function stNext(){if(!STY)return;STY.i+1<STY.list.length?stShow(STY.i+1):svClose()}
function stPrev(){if(!STY)return;stShow(Math.max(0,STY.i-1))}
function svClose(fromHidden){
  if(STY){cancelAnimationFrame(STY.raf);if(STY.vid)STY.vid.pause()}
  STY=null;
  const sv=document.getElementById("sv");if(sv&&!fromHidden)sv.hidden=true;
  if(sv){document.getElementById("svc").innerHTML="";document.getElementById("svf").hidden=true}
  updStBadge();if(view==="status")draw(true);
}
function stSeen(s){
  if(SV.has(s.id))return;SV.add(s.id);
  sb.from("story_views").upsert({story_id:s.id,viewer:me.id},{onConflict:"story_id,viewer",ignoreDuplicates:true}).then(()=>{},()=>{});
  updStBadge();
}
async function stOwnerBar(s){
  const f=document.getElementById("svf");f.hidden=false;
  f.innerHTML=`<button class="g" onclick="stViewers('${esc(s.id)}')">${ic("eye",18)} <span id="svn2">${(STV[s.id]||[]).length}</span></button><span class="sp"></span><button class="g" onclick="stDel('${esc(s.id)}')">${ic("trash",18)} Hapus</button>`;
  const {data}=await sb.from("story_views").select("viewer,viewed_at").eq("story_id",s.id).order("viewed_at",{ascending:false});
  STV[s.id]=data||[];const n=document.getElementById("svn2");if(n)n.textContent=STV[s.id].length;
}
function stViewers(id){
  if(STY){STY.mp=true;stPause(true)}
  const l=STV[id]||[];
  uxOpen(uxHead("Dilihat oleh "+l.length)+(l.length?l.map(v=>`<div class="srow">${avx(v.viewer,"sm")}<div class="tx"><b>${esc(nm(v.viewer))}</b><small>${esc(ago(v.viewed_at))}</small></div></div>`).join(""):`<div class="mu" style="padding:16px;text-align:center">Belum ada yang melihat.</div>`));
}
async function stDel(id){
  if(!confirm("Hapus status ini?"))return;
  const s=STO.find(x=>x.id===id);
  if(s&&s.file_path)sb.storage.from("stories").remove([s.file_path]).then(()=>{},()=>{});
  const {error}=await sb.from("stories").delete().eq("id",id);
  if(error)return toast(error.message);
  STO=STO.filter(x=>x.id!==id);
  if(STY){STY.list=STY.list.filter(x=>x.id!==id);STY.list.length?stShow(Math.min(STY.i,STY.list.length-1)):svClose()}
  toast("Status dihapus.");
}

/* =====================  STIKER (pilih & kirim)  ===================== */
let MYSTK=ld("orbit-mystk",[]),stkTab="orbit";
function stkOpen(tab){
  if(!peer)return;
  stkTab=typeof tab==="string"?tab:stkTab;
  const tabs=`<div class="seg"><button class="${stkTab==="orbit"?"on":""}" onclick="stkOpen('orbit')">Orbit</button><button class="${stkTab==="mine"?"on":""}" onclick="stkOpen('mine')">Milikku</button></div>`;
  let body;
  if(stkTab==="orbit")body=`<div class="stkg">${STK.map((s,i)=>`<button onclick="stkSend(${i})">${stkArt({e:s[0],t:s[1],c:i})}</button>`).join("")}</div>`;
  else body=`<div class="stkg"><button class="stkadd" onclick="document.getElementById('stkf').click()">＋<span>Dari foto</span></button>${MYSTK.map((d,i)=>`<div class="stkm"><button onclick="stkSendMy(${i})"><img src="${d}" alt="Stiker"></button><span class="x" onclick="stkDel(${i})" aria-label="Hapus">✕</span></div>`).join("")}</div><input type="file" id="stkf" accept="image/*" hidden onchange="stkMake(this)"><div class="mu" style="font-size:12px;margin-top:8px">Stiker buatanmu tersimpan di perangkat ini.</div>`;
  uxOpen(uxHead("Stiker")+tabs+body);
}
async function stkSend(i){
  const s=STK[i];if(!s||!peer)return;
  const {error}=await sb.from("messages").insert({sender:me.id,recipient:peer,body:"Stiker",kind:"sticker",meta:{e:s[0],t:s[1],c:i},...rpx()});
  clearReply();uxClose();
  if(error)return toast(error.message+sh2(error.message));
  refresh();
}
function stkRR(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
async function stkMake(inp){
  const f=inp.files[0];inp.value="";if(!f||!f.type.startsWith("image/"))return;
  const im=await createImageBitmap(f),m=Math.min(im.width,im.height),c=document.createElement("canvas");c.width=c.height=512;
  const g=c.getContext("2d");
  g.fillStyle="#fff";stkRR(g,8,8,496,496,64);g.fill();
  g.save();stkRR(g,22,22,468,468,52);g.clip();g.drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,22,22,468,468);g.restore();
  const d=c.toDataURL("image/webp",.85);
  MYSTK.unshift(d);MYSTK=MYSTK.slice(0,40);
  try{localStorage.setItem("orbit-mystk",JSON.stringify(MYSTK))}catch{MYSTK.shift();return toast("Penyimpanan perangkat penuh. Hapus beberapa stiker.")}
  stkOpen("mine");toast("Stiker dibuat.");
}
function stkDel(i){MYSTK.splice(i,1);sv("orbit-mystk",MYSTK);stkOpen("mine")}
async function stkSendMy(i){
  const d=MYSTK[i];if(!d||!peer)return;
  uxClose();toast("Mengirim stiker…");
  const blob=await (await fetch(d)).blob(),ext=blob.type==="image/png"?"png":"webp";
  const path=`${me.id}/${peer}/${crypto.randomUUID()}-stiker.${ext}`;
  const u=await sb.storage.from("files").upload(path,blob,{contentType:blob.type});
  if(u.error)return toast("Gagal unggah: "+u.error.message);
  const {error}=await sb.from("messages").insert({sender:me.id,recipient:peer,body:"Stiker",kind:"sticker",file_path:path,file_name:"stiker."+ext,file_type:blob.type,...rpx()});
  clearReply();
  if(error)return toast(error.message+sh2(error.message));
  refresh();
}

/* =====================  KAIT KE ALUR APLIKASI  ===================== */
(function(){
  document.querySelector(".side").insertAdjacentHTML("beforeend",`<button class="fab2" id="fab3" onclick="stNew()" title="Status baru" aria-label="Status baru" hidden><i data-ic="photo"></i></button>`);
  icons();
})();
const _drawB=draw;
draw=function(s){_drawB(s);document.getElementById("fab3").hidden=view!=="status";if(peer)pinSync()};
const _goB=go;
go=function(v){_goB(v);if(v==="status")loadStories()};
const _open1b=open1;
open1=function(id){_open1b(id);loadRx();loadTtl()};

/* tombol kembali Android / Esc menutup penampil lebih dulu */
function orbitBack(){
  const mv=document.getElementById("mv"),sv=document.getElementById("sv");
  if(mv&&!mv.hidden){mvClose();return true}
  if(sv&&!sv.hidden){svClose();return true}
  return false;
}
addEventListener("keydown",e=>{if(e.key==="Escape")orbitBack()});

/* mulai setelah login */
(function boot(){
  let n=0;
  const t=setInterval(async()=>{
    if(++n>400){clearInterval(t);return}
    if(typeof me==="undefined"||!me||typeof prof==="undefined"||!prof||!prof.code&&n<6)return;
    clearInterval(t);
    prefsPull();loadTtl();loadStories();pendAdd();
    sb.channel("rx2").on("postgres_changes",{event:"*",schema:"public",table:"message_reactions"},()=>loadRx()).on("postgres_changes",{event:"*",schema:"public",table:"stories"},()=>loadStories()).subscribe();
    setInterval(loadStories,90000);
  },1500);
})();

/* =====================  BATCH 3: balas dari notifikasi, hub Pengaturan ala WhatsApp  ===================== */
Object.assign(IC,{
  info:"M12 2a10 10 0 100 20 10 10 0 000-20zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z",
  palette:"M12 3a9 9 0 000 18 1.5 1.5 0 001.1-2.5 1.5 1.5 0 011.1-2.5H16a5 5 0 005-5c0-4.4-4-8-9-8zM6.5 12a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm3-4a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm5 0a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm3 4a1.5 1.5 0 110-3 1.5 1.5 0 010 3z",
  logout:"M10 17l5-5-5-5v3H3v4h7v3zm9-14H12v2h7v14h-7v2h7a2 2 0 002-2V5a2 2 0 00-2-2z"
});
icons();

/* ----- mode latar (dipakai saat membalas dari notifikasi Android) ----- */
async function quickReply(p,t){
  if(!me||!p||!t)return false;
  const {error}=await sb.from("messages").insert({sender:me.id,recipient:p,body:String(t).slice(0,2000)});
  return !error;
}

/* ----- getar mengikuti pengaturan ----- */
(function(){
  try{
    const vb=navigator.vibrate&&navigator.vibrate.bind(navigator);
    if(vb)navigator.vibrate=function(p){return S.vib===false?false:vb(p)};
  }catch{}
})();

/* ----- Jangan ganggu ----- */
function dndNow(){
  if(!S.dnd)return false;
  const t=new Date(),n=t.getHours()*60+t.getMinutes();
  const p=s=>{const a=String(s||"").split(":").map(Number);return (a[0]||0)*60+(a[1]||0)};
  const a=p(S.dndf||"22:00"),b=p(S.dndt||"06:00");
  return a<=b?(n>=a&&n<b):(n>=a||n<b);
}

/* ----- Bisukan dengan durasi ----- */
let MUTEU=ld("orbit-muteu",{});
function pruneMute(){
  let ch=false;
  Object.keys(MUTEU).forEach(id=>{
    if(!MUTE.has(id)){delete MUTEU[id];ch=true}
    else if(MUTEU[id]&&MUTEU[id]<Date.now()){MUTE.delete(id);delete MUTEU[id];ch=true}
  });
  if(ch){sv("orbit-mute",[...MUTE]);sv("orbit-muteu",MUTEU);if(me)draw(true)}
}
setInterval(pruneMute,60000);pruneMute();
togChatMute=function(id){
  if(MUTE.has(id)){
    MUTE.delete(id);delete MUTEU[id];sv("orbit-mute",[...MUTE]);sv("orbit-muteu",MUTEU);
    toast("Notifikasi diaktifkan.");draw(true);return;
  }
  window.__muteId=id;
  uxOpen(uxHead("Bisukan notifikasi")+`<div class="lk"><div class="mu">Notifikasi dari ${esc(nm(id))} dibisukan di perangkat ini.</div>${seg("mu",[["8","8 jam"],["168","1 minggu"],["0","Selalu"]],"","muteSet")}</div>`);
};
function muteSet(k,v){
  const id=window.__muteId;if(!id)return;
  MUTE.add(id);if(+v)MUTEU[id]=Date.now()+(+v)*3600000;else delete MUTEU[id];
  sv("orbit-mute",[...MUTE]);sv("orbit-muteu",MUTEU);uxClose();
  toast(+v?"Dibisukan "+(+v>=168?"1 minggu":"8 jam")+".":"Dibisukan.");draw(true);
}

/* ----- Unduh otomatis media & kualitas foto ----- */
const ALLOWMEDIA=new Set();
const isWifi=()=>{const c=navigator.connection;return !c||!c.type||c.type==="wifi"||c.type==="ethernet"};
const mediaBlocked=(p,t)=>{
  if(ALLOWMEDIA.has(p)||t.startsWith("audio/"))return false;
  const m=S.autodl||"all";
  return m==="off"||(m==="wifi"&&!isWifi());
};
hyd=function(){
  document.querySelectorAll("[data-p]").forEach(async el=>{
    const p=el.dataset.p,t=el.dataset.t||"";
    if(!U[p]&&mediaBlocked(p,t)){
      if(!el.querySelector(".dlph"))el.innerHTML=`<button class="dlph" onclick="loadMedia(event,'${esc(p)}')">${ic("download",18)}<span>${t.startsWith("image/")?"Foto":t.startsWith("video/")?"Video":"File"}<small>ketuk untuk memuat</small></span></button>`;
      return;
    }
    if(!U[p]){const {data}=await sb.storage.from("files").createSignedUrl(p,3600);if(!data)return;U[p]=data.signedUrl}
    media(el,U[p]);
  });
};
function loadMedia(e,p){if(e)e.stopPropagation();ALLOWMEDIA.add(p);hyd()}
const _shrink=shrink;
shrink=function(f,max,q){
  const m=({hemat:[960,.6],hd:[1920,.85]})[S.imgq];
  return _shrink(f,m?m[0]:max,m?m[1]:q);
};

/* ----- Ekspor obrolan ----- */
function exportPick(){
  const l=friends().sort((a,b)=>nm(a).localeCompare(nm(b),"id"));
  uxOpen(subHead("Ekspor obrolan","chatHub()")+`<div class="mu" style="margin-bottom:6px">Pilih obrolan (hingga 500 pesan terakhir).</div>`+(l.length?l.map(f=>`<div class="srow" onclick="exportChat('${esc(f)}')">${avx(f,"sm")}<div class="tx"><b>${esc(nm(f))}</b></div></div>`).join(""):`<div class="mu" style="padding:16px;text-align:center">Belum ada teman.</div>`));
}
function exportChat(id){
  if(!id)return;uxClose();closePops();
  const l=M.filter(x=>(x.sender===id||x.recipient===id)&&!x.deleted_at).sort((a,b)=>String(a.created_at).localeCompare(String(b.created_at)));
  if(!l.length)return toast("Belum ada pesan untuk diekspor.");
  const txt=`Obrolan Orbit dengan ${nm(id)}\n\n`+l.map(x=>`[${new Date(x.created_at).toLocaleString("id-ID")}] ${x.sender===me.id?"Saya":nm(id)}: ${x.kind==="sticker"?"<Stiker>":x.file_path?"<Media: "+(x.file_name||"file")+">":lbl(x)}`).join("\n");
  try{if(window.OrbitNative&&typeof OrbitNative.share==="function"){OrbitNative.share(txt);return}}catch{}
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([txt],{type:"text/plain;charset=utf-8"}));
  a.download="Obrolan Orbit - "+nm(id).replace(/[^\w\- ]+/g,"")+".txt";document.body.appendChild(a);a.click();
  setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);toast("Obrolan diekspor.");
}

/* ----- Daftar kontak diblokir ----- */
async function blockedOpen(){
  uxOpen(subHead("Kontak diblokir","privHub()")+`<div class="mu" style="padding:12px 4px">Memuat…</div>`);
  const {data,error}=await sb.from("blocks").select("blocked").eq("blocker",me.id);
  if(error)return uxOpen(subHead("Kontak diblokir","privHub()")+`<div class="mu" style="padding:12px 4px">${esc(error.message)}</div>`);
  const ids=(data||[]).map(r=>r.blocked);
  if(ids.length&&typeof loadProfs==="function")await loadProfs(ids.filter(i=>!P[i]));
  uxOpen(subHead("Kontak diblokir","privHub()")+(ids.length?ids.map(i=>`<div class="srow">${avx(i,"sm")}<div class="tx"><b>${esc(P[i]?.display_name||"Pengguna")}</b></div><button class="g s" onclick="unblock('${esc(i)}')">Buka blokir</button></div>`).join(""):`<div class="mu" style="padding:16px;text-align:center">Tidak ada kontak yang diblokir.</div>`));
}
async function unblock(id){
  const {error}=await sb.from("blocks").delete().eq("blocker",me.id).eq("blocked",id);
  if(error)return toast(error.message);
  toast("Blokir dibuka.");blockedOpen();refresh();
}

/* ----- Hub Pengaturan ----- */
let HUBCUR="hubOpen";
const hrow=(i,t,s,fn,cls="")=>`<div class="hrow ${cls}" onclick="${fn}"><span class="hi">${ic(i,22)}</span><div class="tx"><b>${t}</b>${s?`<span>${s}</span>`:""}</div></div>`;
const trow=(t,s,on,fn)=>`<label class="trow"><div class="tx"><b>${t}</b>${s?`<span>${s}</span>`:""}</div><input type="checkbox" ${on?"checked":""} onchange="${fn}"></label>`;
const subHead=(t,back)=>`<div class="row" style="margin-bottom:8px"><button class="i" onclick="${back}" aria-label="Kembali">${ic("back")}</button><b class="sp" style="font-size:18px">${t}</b><button class="i" onclick="uxClose()" aria-label="Tutup">${ic("close")}</button></div>`;
function setTg(k,v){S[k]=v;saveS();window[HUBCUR]&&window[HUBCUR]()}
function setTgS(k,v){S[k]=v;saveS();window[HUBCUR]&&window[HUBCUR]()}
function setTime(k,v){S[k]=v;saveS()}
function chgField(sel,v){setOpen(true);setOpen(false);document.querySelector(sel).checked=v;chg();window[HUBCUR]&&window[HUBCUR]()}
function hubOpen(){
  HUBCUR="hubOpen";closePops();
  uxOpen(uxHead("Pengaturan")+`<div class="hrow hprof" onclick="uxClose();go('prof')">${avx(me.id,"sm")}<div class="tx"><b>${esc(prof?.display_name||"Saya")}</b><span>${esc(prof?.status_text||"Ketuk untuk mengubah profil")}</span></div></div>`
   +hrow("lock","Akun &amp; privasi","Terakhir dilihat, tanda dibaca, kunci, kontak diblokir","privHub()")
   +hrow("chat","Obrolan","Tema, latar, ukuran teks, arsip, ekspor","chatHub()")
   +hrow("bell","Notifikasi","Pesan, suara, getar, jangan ganggu","notifHub()")
   +hrow("download","Penyimpanan &amp; data","Unduh otomatis media, kualitas foto, cache","dataHub()")
   +hrow("padd","Undang teman","Bagikan link Orbit","uxClose();shareInvite()")
   +hrow("info","Bantuan","Tentang Orbit, muat ulang","aboutHub()")
   +`<hr class="hr">`+hrow("logout","Keluar","","uxClose();logoutAsk()","rdr"));
}
function privHub(){
  HUBCUR="privHub";
  uxOpen(subHead("Akun &amp; privasi","hubOpen()")
   +trow("Sembunyikan terakhir dilihat &amp; online","Jika diaktifkan, kamu juga tidak bisa melihat milik teman",!!S.hide,"chgField('#s-hide',this.checked)")
   +trow("Tanda sudah dibaca","Jika dimatikan, temanmu tidak melihat centang biru dari kamu",S.rcpt!==false,"setTg('rcpt',this.checked)")
   +hrow("lock","Kunci aplikasi &amp; Chat terkunci",PINH?"Aktif":"Belum aktif","privOpen()")
   +hrow("user","Kontak diblokir","","blockedOpen()")
   +hrow("star","Pesan berbintang","","starOpen()"));
}
function chatHub(){
  HUBCUR="chatHub";
  uxOpen(subHead("Obrolan","hubOpen()")
   +hrow("palette","Tema &amp; tampilan","Warna, latar, ukuran teks, gelembung, bingkai avatar","openLook()")
   +hrow("archive","Obrolan diarsipkan",ARC.size?ARC.size+" obrolan":"","uxClose();go('chat');setChip('arc')")
   +hrow("star","Pesan berbintang","","starOpen()")
   +hrow("forward","Ekspor obrolan","Simpan atau kirim riwayat obrolan sebagai teks","exportPick()")
   +`<div class="mu" style="font-size:12px;margin:10px 6px">Tip: geser pesan ke kanan untuk membalas. Tekan lama pesan untuk reaksi, sematkan, atau ubah.</div>`);
}
function notifHub(){
  HUBCUR="notifHub";
  uxOpen(subHead("Notifikasi","hubOpen()")
   +trow("Notifikasi pesan &amp; undangan","",S.notif,"chgField('#s-notif',this.checked)")
   +trow("Suara pesan","",S.snd,"chgField('#s-snd',this.checked)")
   +trow("Getar","",S.vib!==false,"setTg('vib',this.checked)")
   +trow("Pratinjau pesan","Tampilkan isi pesan di notifikasi dalam aplikasi",S.prev!==false,"setTg('prev',this.checked)")
   +trow("Jangan ganggu","Tanpa notifikasi dan suara pesan pada jam tertentu",!!S.dnd,"setTg('dnd',this.checked)")
   +(S.dnd?`<div class="dndr"><input type="time" aria-label="Mulai" value="${esc(S.dndf||"22:00")}" onchange="setTime('dndf',this.value)"><span>sampai</span><input type="time" aria-label="Selesai" value="${esc(S.dndt||"06:00")}" onchange="setTime('dndt',this.value)"></div>`:"")
   +hrow("gear","Nada dering, volume &amp; perangkat audio","Pengaturan suara lanjutan","uxClose();setOpen(true)")
   +`<div class="mu" style="font-size:12px;margin:10px 6px">Saat Orbit tertutup, notifikasi dari server mengikuti pengaturan notifikasi Android. Balas langsung dari notifikasi tersedia di aplikasi Orbit (APK).</div>`);
}
const storKB=()=>{try{let n=0;for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);n+=(k.length+(localStorage.getItem(k)||"").length)*2}return Math.round(n/1024)}catch{return 0}};
function dataHub(){
  HUBCUR="dataHub";
  uxOpen(subHead("Penyimpanan &amp; data","hubOpen()")
   +`<div class="lk"><h4>Unduh otomatis foto &amp; video</h4>${seg("autodl",[["all","Selalu"],["wifi","Hanya Wi‑Fi"],["off","Jangan"]],S.autodl||"all","setTgS")}
   <h4>Kualitas foto yang dikirim</h4>${seg("imgq",[["hemat","Hemat data"],["std","Standar"],["hd","HD"]],S.imgq||"std","setTgS")}</div>
   <div class="mu" style="margin:12px 6px 6px">Data aplikasi di perangkat: ${storKB()} KB</div>
   <div class="row" style="margin:6px"><button class="g" onclick="clearMediaCache()">Bersihkan cache media</button></div>
   <div class="mu" style="font-size:12px;margin:10px 6px">Media yang belum dimuat tampil sebagai tombol; ketuk untuk memuatnya. Mode "Hanya Wi‑Fi" bergantung pada dukungan perangkat.</div>`);
}
function clearMediaCache(){U={};STU={};ALLOWMEDIA.clear();toast("Cache media dibersihkan.");if(peer)fillMsgs();dataHub()}
function aboutHub(){
  HUBCUR="aboutHub";let nv="";try{nv=window.OrbitNative&&OrbitNative.version?" · aplikasi Android v"+OrbitNative.version():" · versi web"}catch{}
  uxOpen(subHead("Bantuan","hubOpen()")
   +`<div class="hrow"><span class="hi">${ic("info",22)}</span><div class="tx"><b>Orbit</b><span>Chat, panggilan, dan status${esc(nv)}</span></div></div>`
   +hrow("chev","Muat ulang aplikasi","Ambil tampilan terbaru","location.reload()")
   +hrow("trash","Hapus cache aplikasi &amp; muat ulang","Tidak menghapus akun atau pesan","reloadClean()")
   +`<div class="mu" style="font-size:12px;margin:10px 6px">Tips: geser pesan ke kanan untuk membalas, tekan lama obrolan untuk memilih, tekan lama pesan untuk reaksi.</div>`);
}
async function reloadClean(){
  try{const ks=await caches.keys();await Promise.all(ks.map(k=>caches.delete(k)))}catch{}
  try{const rs=await navigator.serviceWorker.getRegistrations();await Promise.all(rs.map(r=>r.unregister()))}catch{}
  location.reload();
}

/* judul "Orbit" bergaya merek di layar utama */
(function(){
  const _d=draw;
  draw=function(s){_d(s);const t=document.getElementById("ttl");if(t)t.classList.toggle("brand",view==="chat")};
})();
