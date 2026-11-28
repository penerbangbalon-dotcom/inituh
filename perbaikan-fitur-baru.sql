-- =====================================================
-- FITUR BARU ORBIT: balas & hapus pesan, lokasi & kontak, status,
-- "terakhir dilihat", dan riwayat panggilan.
-- Jalankan sekali di: Supabase > SQL Editor > New query > Run
-- Aman dijalankan berulang kali.
-- =====================================================

-- 1. PESAN: balasan, jenis pesan (teks/lokasi/kontak), data tambahan, penanda dihapus
alter table public.messages
  add column if not exists reply_to uuid references public.messages(id) on delete set null,
  add column if not exists kind text not null default 'text',
  add column if not exists meta jsonb,
  add column if not exists deleted_at timestamptz;

alter table public.messages drop constraint if exists messages_kind_chk;
alter table public.messages
  add constraint messages_kind_chk check (kind in ('text','location','contact'));

-- 2. PROFIL: status singkat, terakhir dilihat, opsi sembunyikan
alter table public.profiles
  add column if not exists status_text text,
  add column if not exists last_seen_at timestamptz,
  add column if not exists hide_seen boolean not null default false;

alter table public.profiles drop constraint if exists profiles_status_len;
alter table public.profiles
  add constraint profiles_status_len check (status_text is null or char_length(status_text) <= 60);

-- Ubah status
create or replace function public.set_status(p_text text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Belum masuk.'; end if;
  update public.profiles
     set status_text = nullif(left(btrim(coalesce(p_text, '')), 60), '')
   where id = auth.uid();
end $$;

-- Denyut "terakhir dilihat" (dipanggil aplikasi tiap ~45 detik saat terbuka)
create or replace function public.touch_seen(p_hide boolean default false) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return; end if;
  update public.profiles
     set last_seen_at = now(), hide_seen = coalesce(p_hide, false)
   where id = auth.uid();
end $$;

-- 3. HAPUS PESAN UNTUK SEMUA ORANG (hanya pengirim). Isi pesan dikosongkan di server.
create or replace function public.delete_message(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Belum masuk.'; end if;
  update public.messages
     set body = 'Pesan ini telah dihapus',
         file_path = null, file_name = null, file_type = null,
         meta = null, kind = 'text', reply_to = null,
         deleted_at = now()
   where id = p_id and sender = auth.uid() and deleted_at is null;
end $$;

-- 4. RIWAYAT PANGGILAN (setiap orang hanya melihat catatannya sendiri)
create table if not exists public.call_history (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references public.profiles(id) on delete cascade,
  peer uuid references public.profiles(id) on delete set null,
  peer_name text,
  is_group boolean not null default false,
  direction text not null check (direction in ('in','out')),
  video boolean not null default false,
  status text not null check (status in ('answered','missed','declined','noanswer','failed')),
  duration int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists call_history_owner_idx on public.call_history (owner, created_at desc);

alter table public.call_history enable row level security;
drop policy if exists call_history_select on public.call_history;
drop policy if exists call_history_insert on public.call_history;
drop policy if exists call_history_delete on public.call_history;
create policy call_history_select on public.call_history for select to authenticated using (owner = auth.uid());
create policy call_history_insert on public.call_history for insert to authenticated with check (owner = auth.uid());
create policy call_history_delete on public.call_history for delete to authenticated using (owner = auth.uid());
grant select, insert, delete on public.call_history to authenticated;

-- 5. Izin menjalankan fungsi
revoke all on function public.set_status(text) from public, anon;
revoke all on function public.touch_seen(boolean) from public, anon;
revoke all on function public.delete_message(uuid) from public, anon;
grant execute on function public.set_status(text) to authenticated;
grant execute on function public.touch_seen(boolean) to authenticated;
grant execute on function public.delete_message(uuid) to authenticated;

-- Selesai. Muat ulang aplikasi.
