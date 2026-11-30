package id.orbit.obrolan;

import android.annotation.SuppressLint;
import android.app.NotificationManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.os.Handler;
import android.os.Looper;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONObject;

import java.util.HashMap;
import java.util.Map;

/**
 * Mengirim balasan dari notifikasi memakai WebView tak terlihat yang memuat Orbit
 * (sesi login yang sama), lalu memanggil quickReply() di aplikasi web.
 */
final class HeadlessSend {
    private final Context c;
    private final String peer, text, mode, mid;
    private final int nid;
    private final BroadcastReceiver.PendingResult pr;
    private final Handler h = new Handler(Looper.getMainLooper());
    private WebView w;
    private boolean fin;
    private boolean ran;

    private HeadlessSend(Context c, String mode, String peer, String text, String mid, int nid, BroadcastReceiver.PendingResult pr) {
        this.c = c;
        this.mode = mode;
        this.peer = peer;
        this.text = text;
        this.mid = mid;
        this.nid = nid;
        this.pr = pr;
    }

    /** Balasan teks dari notifikasi */
    static void run(Context c, String peer, String text, int nid, BroadcastReceiver.PendingResult pr) {
        new HeadlessSend(c, "reply", peer, text, "", nid, pr).start();
    }

    /** Tombol notifikasi: "read" (tandai dibaca) atau "del" (hapus untuk saya) */
    static void act(Context c, String act, String peer, String mid, int nid, BroadcastReceiver.PendingResult pr) {
        new HeadlessSend(c, act, peer, "", mid, nid, pr).start();
    }

    private String script() {
        if ("read".equals(mode)) {
            return "(function(){var n=0,done=false;var iv=setInterval(function(){n++;try{"
                    + "if(!done&&typeof sb!=='undefined'&&typeof me!=='undefined'&&me){done=true;clearInterval(iv);"
                    + "sb.from('messages').update({read_at:new Date().toISOString()}).eq('sender'," + JSONObject.quote(peer)
                    + ").eq('recipient',me.id).is('read_at',null)"
                    + ".then(function(r){OrbitBg.done(!r.error)},function(){OrbitBg.done(false)})}"
                    + "}catch(e){}if(n>50&&!done){clearInterval(iv);OrbitBg.done(false)}},500)})()";
        }
        if ("del".equals(mode)) {
            return "(function(){try{var id=" + JSONObject.quote(mid) + ";if(id){var a=JSON.parse(localStorage.getItem('orbit-hid')||'[]');"
                    + "if(a.indexOf(id)<0)a.push(id);localStorage.setItem('orbit-hid',JSON.stringify(a))}"
                    + "OrbitBg.done(true)}catch(e){OrbitBg.done(false)}})()";
        }
        return "(function(){var n=0,done=false;var iv=setInterval(function(){n++;try{"
                + "if(!done&&typeof quickReply==='function'&&typeof me!=='undefined'&&me){done=true;clearInterval(iv);"
                + "quickReply(" + JSONObject.quote(peer) + "," + JSONObject.quote(text) + ")"
                + ".then(function(ok){OrbitBg.done(!!ok)},function(){OrbitBg.done(false)})}"
                + "}catch(e){}if(n>50&&!done){clearInterval(iv);OrbitBg.done(false)}},500)})()";
    }

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    private void start() {
        try {
            w = new WebView(c);
            WebSettings s = w.getSettings();
            s.setJavaScriptEnabled(true);
            s.setDomStorageEnabled(true);
            s.setMediaPlaybackRequiresUserGesture(true);
            w.addJavascriptInterface(this, "OrbitBg");
            final String js = script();
            w.setWebViewClient(new WebViewClient() {
                @Override
                public void onPageFinished(WebView v, String url) {
                    if (ran) return;
                    ran = true;
                    v.evaluateJavascript(js, null);
                }
            });
            w.loadUrl(MainActivity.URL + "?orbitbg=1");
            h.postDelayed(new Runnable() {
                @Override
                public void run() {
                    end(false);
                }
            }, 30000);
        } catch (Exception e) {
            end(false);
        }
    }

    @JavascriptInterface
    public void done(final boolean ok) {
        h.post(new Runnable() {
            @Override
            public void run() {
                end(ok);
            }
        });
    }

    private void end(boolean ok) {
        if (fin) return;
        fin = true;
        try {
            NotificationManager m = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            if (ok) {
                m.cancel(nid);
            } else if (!"reply".equals(mode)) {
                /* Tandai dibaca / hapus gagal: biarkan notifikasi apa adanya */
            } else {
                Map<String, String> d = new HashMap<String, String>();
                d.put("title", "Balasan gagal terkirim");
                d.put("body", "Ketuk untuk membuka Orbit dan kirim ulang: " + text);
                d.put("tag", "msg-" + peer);
                Notifier.msg(c, d);
            }
        } catch (Exception ignored) { }
        try {
            if (w != null) {
                w.stopLoading();
                w.destroy();
            }
        } catch (Exception ignored) { }
        try {
            pr.finish();
        } catch (Exception ignored) { }
    }
}
