/* Orbit v18: layar video penuh + bilah panggilan tidak menutupi tulisan (dimuat setelah ui3.js) */
(function(){
  const cl=()=>document.getElementById("cl");
  /* video lawan bicara tampil -> layar penuh */
  function syncFull(){
    const o=cl();if(!o)return;
    const one=document.querySelector("#grid.g1"),on=!!(one&&one.querySelector(".tile.v"));
    o.classList.toggle("vfull",on);
  }
  if(typeof renderTiles==="function"){
    const _rt=renderTiles;
    renderTiles=function(){const r=_rt.apply(this,arguments);syncFull();return r};
  }
  if(typeof showCall==="function"){
    const _sc=showCall;
    showCall=function(){const r=_sc.apply(this,arguments);syncFull();return r};
  }
  /* geser isi aplikasi ke bawah selama bilah panggilan mengambang tampil */
  const sync=()=>document.body.classList.toggle("incall",!!document.getElementById("cpill"));
  new MutationObserver(sync).observe(document.body,{childList:true});
  sync();
})();
