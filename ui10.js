/* Orbit v19: lupa kata sandi lewat email (dimuat setelah app.js dan ui9.js).
   Alur: "Lupa kata sandi?" -> email berisi link -> link membuka Orbit -> form kata sandi baru. */

/* tangkap hash sebelum Supabase menghapusnya */
const _LH=location.hash||"";
const _LERR=/error_code=otp_expired|error=access_denied/.test(_LH);

/* tombol "Lupa kata sandi?" hanya tampil di mode Masuk */
(function(){
  const af=document.getElementById("af");
  const sync=()=>{if(af)af.hidden=!!signup};
  const _mode=mode;
  mode=function(){_mode.apply(this,arguments);sync()};
  sync();
})();

function lpClose(){document.getElementById("lp")?.remove()}
function lpShell(inner){
  lpClose();
  const d=document.createElement("div");
  d.id="lp";d.className="ov hi";d.style.zIndex="120";
  d.innerHTML='<div class="sheet">'+inner+'</div>';
  document.body.appendChild(d);
  return d;
}

/* ----- 1. minta link reset ----- */
let _lpCool=0;
function lupaOpen(){
  const em=(document.getElementById("em")?.value||"").trim();
  const d=lpShell(`
    <div class="row" style="margin-bottom:8px"><b class="sp" style="font-size:18px">Lupa kata sandi</b><button class="i" onclick="lpClose()" aria-label="Tutup">✕</button></div>
    <div class="mu" style="margin-bottom:10px">Masukkan email akunmu. Kami kirim link untuk membuat kata sandi baru.</div>
    <input id="lp-em" type="email" placeholder="Email" autocomplete="email" value="${(em||"").replace(/"/g,"&quot;")}">
    <button id="lp-go" style="width:100%;margin-top:10px" onclick="lupaKirim()">Kirim link reset</button>
    <div id="lp-msg" class="mu" style="margin-top:10px" hidden></div>`);
  d.addEventListener("click",e=>{if(e.target===d)lpClose()});
  d.querySelector("#lp-em").addEventListener("keydown",e=>{if(e.key==="Enter")lupaKirim()});
  setTimeout(()=>d.querySelector("#lp-em")?.focus(),50);
}
async function lupaKirim(){
  const em=(document.getElementById("lp-em")?.value||"").trim(),btn=document.getElementById("lp-go"),msg=document.getElementById("lp-msg");
  if(!em||!/^\S+@\S+\.\S+$/.test(em))return toast("Isi email yang benar.");
  if(Date.now()<_lpCool)return;
  btn.disabled=true;btn.textContent="Mengirim…";
  const {error}=await sb.auth.resetPasswordForEmail(em,{redirectTo:location.origin+location.pathname});
  if(error){
    btn.disabled=false;btn.textContent="Kirim link reset";
    return toast(/rate|seconds|limit/i.test(error.message)?"Terlalu sering meminta. Tunggu beberapa menit lalu coba lagi.":error.message);
  }
  msg.hidden=false;
  msg.textContent="Jika email itu terdaftar, link reset sudah dikirim. Cek kotak masuk dan folder spam, lalu buka link-nya.";
  _lpCool=Date.now()+60000;
  let n=60;btn.textContent="Kirim ulang ("+n+")";
  const t=setInterval(()=>{n--;if(!document.getElementById("lp-go")){clearInterval(t);return}
    if(n<=0){clearInterval(t);btn.disabled=false;btn.textContent="Kirim ulang"}else btn.textContent="Kirim ulang ("+n+")"},1000);
}

/* ----- 2. buat kata sandi baru (setelah membuka link dari email) ----- */
function lupaBaru(){
  const d=lpShell(`
    <div class="row" style="margin-bottom:8px"><b class="sp" style="font-size:18px">Kata sandi baru</b></div>
    <div class="mu" style="margin-bottom:10px">Buat kata sandi baru untuk akunmu (min. 6 karakter).</div>
    <input id="lp-p1" type="password" placeholder="Kata sandi baru" autocomplete="new-password">
    <input id="lp-p2" type="password" placeholder="Ulangi kata sandi baru" autocomplete="new-password" style="margin-top:8px">
    <button id="lp-sv" style="width:100%;margin-top:10px" onclick="lupaSimpan()">Simpan kata sandi</button>
    <button class="g" style="width:100%;margin-top:6px" onclick="lpClose()">Nanti saja</button>`);
  d.querySelector("#lp-p2").addEventListener("keydown",e=>{if(e.key==="Enter")lupaSimpan()});
  setTimeout(()=>d.querySelector("#lp-p1")?.focus(),50);
}
async function lupaSimpan(){
  const a=document.getElementById("lp-p1").value,b=document.getElementById("lp-p2").value,btn=document.getElementById("lp-sv");
  if(a.length<6)return toast("Kata sandi minimal 6 karakter.");
  if(a!==b)return toast("Kedua kata sandi tidak sama.");
  btn.disabled=true;btn.textContent="Menyimpan…";
  const {error}=await sb.auth.updateUser({password:a});
  if(error){btn.disabled=false;btn.textContent="Simpan kata sandi";return toast(error.message)}
  try{history.replaceState(null,"",location.pathname+location.search)}catch{}
  lpClose();toast("Kata sandi berhasil diganti.");
}

let _lpShown=false;
sb.auth.onAuthStateChange((e)=>{
  if(e==="PASSWORD_RECOVERY"&&!_lpShown){_lpShown=true;setTimeout(lupaBaru,300)}
});
/* cadangan: link dibuka tetapi event terlewat */
if(/type=recovery/.test(_LH))setTimeout(()=>{if(!_lpShown&&document.getElementById("lp")==null){_lpShown=true;lupaBaru()}},1500);
if(_LERR)setTimeout(()=>{toast("Link reset sudah kedaluwarsa atau tidak valid. Minta link baru.");try{history.replaceState(null,"",location.pathname+location.search)}catch{}},800);
