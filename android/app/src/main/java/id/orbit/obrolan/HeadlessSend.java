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
    private final String peer, text;
    private final int nid;
    private final BroadcastReceiver.PendingResult pr;
    private final Handler h = new Handler(Looper.getMainLooper());
    private WebView w;
    private boolean fin;

    private HeadlessSend(Context c, String peer, String text, int nid, BroadcastReceiver.PendingResult pr) {
        this.c = c;
        this.peer = peer;
        this.text = text;
        this.nid = nid;
        this.pr = pr;
    }

    static void run(Context c, String peer, String text, int nid, BroadcastReceiver.PendingResult pr) {
        new HeadlessSend(c, peer, text, nid, pr).start();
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
            final String js = "(function(){var n=0,done=false;var iv=setInterval(function(){n++;try{"
                    + "if(!done&&typeof quickReply==='function'&&typeof me!=='undefined'&&me){done=true;clearInterval(iv);"
                    + "quickReply(" + JSONObject.quote(peer) + "," + JSONObject.quote(text) + ")"
                    + ".then(function(ok){OrbitBg.done(!!ok)},function(){OrbitBg.done(false)})}"
                    + "}catch(e){}if(n>50&&!done){clearInterval(iv);OrbitBg.done(false)}},500)})()";
            w.setWebViewClient(new WebViewClient() {
                @Override
                public void onPageFinished(WebView v, String url) {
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
