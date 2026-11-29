package id.orbit.obrolan;

import android.app.RemoteInput;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;

/** Menerima balasan yang diketik langsung di notifikasi pesan, lalu mengirimkannya lewat sesi Orbit yang sudah login. */
public class ReplyReceiver extends BroadcastReceiver {
    static final String KEY = "reply_text";

    @Override
    public void onReceive(final Context ctx, Intent i) {
        Bundle r = RemoteInput.getResultsFromIntent(i);
        CharSequence t = r == null ? null : r.getCharSequence(KEY);
        final String peer = i.getStringExtra("peer");
        final int nid = i.getIntExtra("nid", 0);
        if (t == null || t.toString().trim().isEmpty() || peer == null) return;
        final String text = t.toString().trim();
        final PendingResult pr = goAsync();
        new Handler(Looper.getMainLooper()).post(new Runnable() {
            @Override
            public void run() {
                HeadlessSend.run(ctx.getApplicationContext(), peer, text, nid, pr);
            }
        });
    }
}
