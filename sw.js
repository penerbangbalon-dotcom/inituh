/* Service worker Orbit: menampilkan notifikasi (juga saat aplikasi tertutup lewat Web Push) dan menangani klik. */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

/* Tombol pada notifikasi pesan: Balas (ketik langsung), Senyapkan, Hapus.
   Service worker tidak punya sesi login, jadi pekerjaannya diteruskan ke jendela Orbit
   (atau Orbit dibuka dengan parameter ?orbitact=...). */
self.addEventListener("notificationclick", e => {
  const n = e.notification, d = n.data || {}, act = e.action || "";
  n.close();
  e.waitUntil((async () => {
    const list = await self.clients.matchAll({type: "window", includeUncontrolled: true});
    const msg = {t: "notifact", act: act || "open", peer: d.peer || "", mid: d.mid || "", text: e.reply || ""};
    if (list.length) {
      const c = list.find(x => x.visibilityState === "visible") || list[0];
      c.postMessage(msg);
      if (!act || act === "open") { if ("focus" in c) await c.focus(); }
      return;
    }
    if (!act || act === "open") return self.clients.openWindow("./");
    const q = new URLSearchParams({orbitact: act, peer: msg.peer, mid: msg.mid, text: msg.text});
    return self.clients.openWindow("./?" + q.toString());
  })());
});

self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { try { d = {body: e.data.text()}; } catch {} }
  e.waitUntil((async () => {
    /* Bila aplikasi sedang terbuka dan terlihat, aplikasi sendiri yang menampilkan notifikasinya.
       Notifikasi uji selalu ditampilkan. */
    if (d.tag !== "test") {
      const list = await self.clients.matchAll({type: "window", includeUncontrolled: true});
      if (list.some(c => c.visibilityState === "visible" && c.focused)) return;
    }
    /* Obrolan yang disenyapkan: push wajib menampilkan notifikasi, jadi tampilkan tanpa suara dan getar */
    let muted = false;
    if (/^msg-/.test(d.tag || "")) {
      try {
        const r = await (await caches.open("orbit-mute")).match("/__mute");
        const until = r ? (await r.json())[d.tag.slice(4)] : undefined;
        muted = until === 0 || until > Date.now();
      } catch {}
    }
    await self.registration.showNotification(d.title || "Orbit", {
      body: d.body || "Pesan baru",
      tag: d.tag || "orbit",
      renotify: !muted,
      requireInteraction: !!d.call,
      ...(muted ? {} : {vibrate: d.call ? [400, 200, 400, 200, 400] : [120]}),
      icon: "icon-192.png",
      badge: "icon-192.png",
      data: {peer: /^msg-/.test(d.tag || "") ? d.tag.slice(4) : "", mid: d.mid || ""},
      silent: muted,
      actions: (!d.call && /^msg-/.test(d.tag || "")) ? [
        {action: "reply", type: "text", title: "Balas", placeholder: "Ketik balasan…"},
        {action: "mute", title: "Senyapkan"},
        {action: "del", title: "Hapus"}
      ] : []
    });
  })());
});

/* Bila langganan push dicabut/berganti oleh browser, daftarkan ulang saat aplikasi dibuka berikutnya */
self.addEventListener("pushsubscriptionchange", e => {
  e.waitUntil(self.clients.matchAll({includeUncontrolled: true}).then(l => l.forEach(c => c.postMessage({t: "resub"}))));
});
