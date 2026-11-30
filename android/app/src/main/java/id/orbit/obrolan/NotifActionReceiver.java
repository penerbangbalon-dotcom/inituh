package id.orbit.obrolan;

import android.app.NotificationManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Handler;
import android.os.Looper;

/** Menangani tombol "Hapus" dan "Tandai sudah dibaca" pada notifikasi pesan. */
public class NotifActionReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(final Context ctx, Intent i) {
        final String act = i.getStringExtra("act");
        final String peer = i.getStringExtra("peer");
        final String mid = i.getStringExtra("mid");
        final int nid = i.getIntExtra("nid", 0);
        if (act == null || peer == null) return;
        final NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        /* Notifikasi langsung hilang supaya terasa cepat; pekerjaan sebenarnya berjalan di latar */
        if ("del".equals(act)) nm.cancel(nid);
        final PendingResult pr = goAsync();
        new Handler(Looper.getMainLooper()).post(new Runnable() {
            @Override
            public void run() {
                HeadlessSend.act(ctx.getApplicationContext(), act, peer, mid == null ? "" : mid, nid, pr);
            }
        });
    }
}
