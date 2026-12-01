package id.orbit.obrolan;

import android.content.Context;
import android.content.SharedPreferences;

import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Daftar obrolan yang dibisukan, agar notifikasi tetap diam walau aplikasi tertutup.
 * "muted"   : {idTeman: batasWaktuMilidetik, 0 = selamanya}, disalin dari aplikasi web.
 * "pending" : id yang dibisukan lewat tombol notifikasi dan belum diambil aplikasi web.
 */
final class Mutes {
    private Mutes() { }

    private static SharedPreferences p(Context c) {
        return c.getSharedPreferences("orbit", Context.MODE_PRIVATE);
    }

    static synchronized boolean isMuted(Context c, String peer) {
        try {
            JSONObject o = new JSONObject(p(c).getString("muted", "{}"));
            if (!o.has(peer)) return false;
            long until = o.optLong(peer, 0);
            return until == 0 || until > System.currentTimeMillis();
        } catch (Exception e) {
            return false;
        }
    }

    static synchronized void mute(Context c, String peer) {
        try {
            JSONObject o = new JSONObject(p(c).getString("muted", "{}"));
            o.put(peer, 0);
            JSONArray a = new JSONArray(p(c).getString("pending", "[]"));
            a.put(peer);
            p(c).edit().putString("muted", o.toString()).putString("pending", a.toString()).apply();
        } catch (Exception ignored) { }
    }

    /** Dipanggil aplikasi web: ambil pembisuan dari notifikasi, lalu kosongkan antreannya. */
    static synchronized String take(Context c) {
        String a = p(c).getString("pending", "[]");
        p(c).edit().remove("pending").apply();
        return a;
    }

    /** Salin daftar dari aplikasi web. Pembisuan yang belum diambil tetap dipertahankan. */
    static synchronized void set(Context c, String json) {
        try {
            JSONObject o = new JSONObject(json);
            JSONArray a = new JSONArray(p(c).getString("pending", "[]"));
            for (int i = 0; i < a.length(); i++) o.put(a.getString(i), 0);
            p(c).edit().putString("muted", o.toString()).apply();
        } catch (Exception ignored) { }
    }
}
