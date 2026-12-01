package id.orbit.obrolan;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.RemoteInput;
import android.graphics.drawable.Icon;
import android.os.Build;
import android.content.Context;
import android.content.Intent;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.net.Uri;

import java.util.Map;

final class Notifier {
    static final int CALL_ID = 4001;
    private static final String CH_CALL = "calls";
    private static final String CH_MSG = "messages";

    private Notifier() { }

    private static String s(Map<String, String> d, String k, String def) {
        String v = d.get(k);
        return v == null || v.isEmpty() ? def : v;
    }

    private static NotificationManager nm(Context c) {
        NotificationManager m = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        Uri ring = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE);
        AudioAttributes aa = new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_NOTIFICATION_RINGTONE)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build();
        NotificationChannel call = new NotificationChannel(CH_CALL, "Panggilan masuk", NotificationManager.IMPORTANCE_HIGH);
        call.setSound(ring, aa);
        call.enableVibration(true);
        call.setVibrationPattern(new long[]{0, 600, 400, 600, 400, 600});
        call.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        m.createNotificationChannel(call);
        NotificationChannel msg = new NotificationChannel(CH_MSG, "Pesan", NotificationManager.IMPORTANCE_HIGH);
        msg.enableVibration(true);
        msg.setLockscreenVisibility(Notification.VISIBILITY_PRIVATE);
        m.createNotificationChannel(msg);
        return m;
    }

    private static PendingIntent open(Context c, boolean call, int req) {
        Intent i = new Intent(c, MainActivity.class)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP)
                .putExtra("call", call);
        return PendingIntent.getActivity(c, req, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    /** Panggilan masuk: berdering terus (FLAG_INSISTENT) dan membuka layar penuh di atas layar kunci. */
    static void call(Context c, Map<String, String> d) {
        NotificationManager m = nm(c);
        PendingIntent pi = open(c, true, 1);
        Notification n = new Notification.Builder(c, CH_CALL)
                .setSmallIcon(R.drawable.ic_stat)
                .setContentTitle(s(d, "title", "Panggilan masuk"))
                .setContentText(s(d, "body", "Orbit"))
                .setCategory(Notification.CATEGORY_CALL)
                .setOngoing(true)
                .setAutoCancel(true)
                .setContentIntent(pi)
                .setFullScreenIntent(pi, true)
                .setTimeoutAfter(40000)
                .setVisibility(Notification.VISIBILITY_PUBLIC)
                .build();
        n.flags |= Notification.FLAG_INSISTENT;
        m.notify(CALL_ID, n);
    }

    private static Notification.Action act(Context c, String act, String label, String peer, String mid, int nid, int icon) {
        Intent i = new Intent(c, NotifActionReceiver.class)
                .setAction("id.orbit.obrolan." + act + "." + nid)
                .putExtra("act", act)
                .putExtra("peer", peer)
                .putExtra("mid", mid)
                .putExtra("nid", nid);
        PendingIntent pi = PendingIntent.getBroadcast(c, (nid * 31) + act.hashCode(), i,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        return new Notification.Action.Builder(Icon.createWithResource(c, icon), label, pi).build();
    }

    static void msg(Context c, Map<String, String> d) {
        NotificationManager m = nm(c);
        String tag = s(d, "tag", "msg");
        /* Obrolan yang dibisukan tidak memunculkan notifikasi */
        if (tag.startsWith("msg-") && Mutes.isMuted(c, tag.substring(4))) return;
        String body = s(d, "body", "Pesan baru");
        int nid = tag.hashCode();
        Notification.Builder b = new Notification.Builder(c, CH_MSG)
                .setSmallIcon(R.drawable.ic_stat)
                .setContentTitle(s(d, "title", "Orbit"))
                .setContentText(body)
                .setStyle(new Notification.BigTextStyle().bigText(body))
                .setCategory(Notification.CATEGORY_MESSAGE)
                .setShowWhen(true)
                .setAutoCancel(true)
                .setContentIntent(open(c, false, nid));
        /* Tombol Balas, Senyapkan, dan Hapus (hanya untuk pesan dari teman) */
        if (tag.startsWith("msg-") && tag.length() > 4) {
            String peer = tag.substring(4);
            String mid = s(d, "mid", "");
            /* 1) Balas: ketik langsung di notifikasi */
            Intent ri = new Intent(c, ReplyReceiver.class)
                    .putExtra("peer", peer)
                    .putExtra("nid", nid);
            int fl = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
            PendingIntent rp = PendingIntent.getBroadcast(c, nid, ri, fl);
            RemoteInput in = new RemoteInput.Builder(ReplyReceiver.KEY).setLabel("Balas").build();
            b.addAction(new Notification.Action.Builder(
                    Icon.createWithResource(c, R.drawable.ic_stat), "Balas", rp)
                    .addRemoteInput(in).setAllowGeneratedReplies(true).build());
            /* 2) Senyapkan: notifikasi dari obrolan ini dimatikan di perangkat ini */
            b.addAction(act(c, "mute", "Senyapkan", peer, mid, nid, R.drawable.ic_stat));
            /* 3) Hapus: pesan disembunyikan dari perangkat ini dan notifikasi dibuang */
            b.addAction(act(c, "del", "Hapus", peer, mid, nid, R.drawable.ic_stat));
        }
        m.notify(nid, b.build());
    }
}
