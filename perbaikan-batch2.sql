-- =====================================================
-- ORBIT BATCH 2: reaksi emoji, ubah pesan, sematkan pesan, pesan sementara,
-- sinkron pengaturan antar perangkat, Status (24 jam), dan stiker.
-- Jalankan sekali di: Supabase > SQL Editor > New query > Run
-- Aman dijalankan berulang kali.
-- =====================================================

-- 1. PESAN: kolom baru + izinkan jenis 'sticker'
alter table public.messages
  add column if not exists edited_at timestamptz,
  add column if not exists pinned_at timestamptz;

alter table public.messages drop constraint if exists messages_kind_chk;
alter table public.messages
  add constraint messages_kind_chk check (kind in ('text','location','contact','sticker'));

-- 2. REAKSI EMOJI (satu reaksi per orang per pesan)
create table if not exists public.message_reactions (
  message_id uuid not null references public.messages(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  emoji text not null check (char_length(emoji) <= 8),
  created_at timestamptz not null default now(),
  primary key (message_id, user_id)
);
alter table public.message_reactions enable row level security;
drop policy if exists reactions_select on public.message_reactions;
create policy reactions_select on public.message_reactions for select to authenticated
using (exists (select 1 from public.messages m
               where m.id = message_id and auth.uid() in (m.sender, m.recipient)));
grant select on public.message_reactions to authenticated;

create or replace function public.react_message(p_id uuid, p_emoji text) returns void
language plpgsql security definer set search_path = public as $$
declare m public.messages;
begin
  if auth.uid() is null then raise exception 'Belum masuk.'; end if;
  select * into m from public.messages where id = p_id;
  if not found or auth.uid() not in (m.sender, m.recipient) or m.deleted_at is not null then
    raise exception 'Pesan tidak ditemukan.';
  end if;
  if p_emoji is null or btrim(p_emoji) = '' then
    delete from public.message_reactions where message_id = p_id and user_id = auth.uid();
  else
    insert into public.message_reactions (message_id, user_id, emoji)
    values (p_id, auth.uid(), left(p_emoji, 8))
    on conflict (message_id, user_id) do update set emoji = excluded.emoji, created_at = now();
  end if;
end $$;

-- 3. UBAH PESAN (hanya pengirim, hanya teks, maksimal 15 menit)
create or replace function public.edit_message(p_id uuid, p_body text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Belum masuk.'; end if;
  if p_body is null or btrim(p_body) = '' then raise exception 'Pesan tidak boleh kosong.'; end if;
  update public.messages
     set body = left(btrim(p_body), 2000), edited_at = now()
   where id = p_id and sender = auth.uid() and deleted_at is null
     and file_path is null and kind = 'text'
     and created_at > now() - interval '15 minutes';
  if not found then
    raise exception 'Pesan tidak bisa diubah (hanya teks, maksimal 15 menit).';
  end if;
end $$;

-- 4. SEMATKAN PESAN (satu pesan tersemat per obrolan, terlihat oleh kedua pihak)
create or replace function public.pin_message(p_id uuid, p_on boolean) returns void
language plpgsql security definer set search_path = public as $$
declare m public.messages;
begin
  if auth.uid() is null then raise exception 'Belum masuk.'; end if;
  select * into m from public.messages where id = p_id;
  if not found or auth.uid() not in (m.sender, m.recipient) or m.deleted_at is not null then
    raise exception 'Pesan tidak ditemukan.';
  end if;
  if p_on then
    update public.messages set pinned_at = null
     where pinned_at is not null
       and ((sender = m.sender and recipient = m.recipient) or (sender = m.recipient and recipient = m.sender));
    update public.messages set pinned_at = now() where id = p_id;
  else
    update public.messages set pinned_at = null where id = p_id;
  end if;
end $$;

-- 5. PESAN SEMENTARA (pesan lama disembunyikan di aplikasi dan dihapus berkala di server)
create table if not exists public.chat_ttl (
  user_a uuid not null references public.profiles(id) on delete cascade,
  user_b uuid not null references public.profiles(id) on delete cascade,
  ttl_seconds int not null check (ttl_seconds >= 0),
  set_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now(),
  primary key (user_a, user_b),
  check (user_a < user_b)
);
alter table public.chat_ttl enable row level security;
drop policy if exists chat_ttl_select on public.chat_ttl;
create policy chat_ttl_select on public.chat_ttl for select to authenticated
using (auth.uid() in (user_a, user_b));
grant select on public.chat_ttl to authenticated;

create or replace function public.set_chat_ttl(p_peer uuid, p_ttl int) returns void
language plpgsql security definer set search_path = public as $$
declare a uuid; b uuid;
begin
  if auth.uid() is null then raise exception 'Belum masuk.'; end if;
  if not public.are_friends(auth.uid(), p_peer) then raise exception 'Hanya untuk teman.'; end if;
  if auth.uid() < p_peer then a := auth.uid(); b := p_peer; else a := p_peer; b := auth.uid(); end if;
  insert into public.chat_ttl (user_a, user_b, ttl_seconds, set_by, updated_at)
  values (a, b, greatest(p_ttl, 0), auth.uid(), now())
  on conflict (user_a, user_b) do update
    set ttl_seconds = excluded.ttl_seconds, set_by = excluded.set_by, updated_at = now();
end $$;

-- Penghapus berkala di server (pesan teks; file di Storage tidak ikut terhapus)
create or replace function public.purge_expired_messages() returns void
language sql security definer set search_path = public as $$
  delete from public.messages m
  using public.chat_ttl t
  where t.ttl_seconds > 0
    and ((m.sender = t.user_a and m.recipient = t.user_b) or (m.sender = t.user_b and m.recipient = t.user_a))
    and m.created_at < now() - make_interval(secs => t.ttl_seconds);
$$;
revoke all on function public.purge_expired_messages() from public, anon, authenticated;
-- OPSIONAL: jadwalkan tiap 15 menit (aktifkan dulu Database > Extensions > pg_cron):
-- select cron.schedule('orbit-purge', '*/15 * * * *', 'select public.purge_expired_messages()');

-- 6. SINKRON PENGATURAN (favorit, arsip, bisukan, nama kontak, bintang, tema)
create table if not exists public.user_prefs (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.user_prefs enable row level security;
drop policy if exists user_prefs_all on public.user_prefs;
create policy user_prefs_all on public.user_prefs for all to authenticated
using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update on public.user_prefs to authenticated;

-- 7. STATUS (hilang otomatis setelah 24 jam)
create table if not exists public.stories (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('image','video','text')),
  file_path text,
  file_type text,
  body text,
  bg text,
  dur int not null default 7 check (dur between 3 and 90),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '24 hours'
);
create index if not exists stories_owner_idx on public.stories (owner, created_at desc);
alter table public.stories enable row level security;
drop policy if exists stories_select on public.stories;
drop policy if exists stories_insert on public.stories;
drop policy if exists stories_delete on public.stories;
create policy stories_select on public.stories for select to authenticated
using (owner = auth.uid()
       or (expires_at > now() and public.are_friends(auth.uid(), owner) and not public.is_blocked(auth.uid(), owner)));
create policy stories_insert on public.stories for insert to authenticated with check (owner = auth.uid());
create policy stories_delete on public.stories for delete to authenticated using (owner = auth.uid());
grant select, insert, delete on public.stories to authenticated;

create table if not exists public.story_views (
  story_id uuid not null references public.stories(id) on delete cascade,
  viewer uuid not null references public.profiles(id) on delete cascade,
  viewed_at timestamptz not null default now(),
  primary key (story_id, viewer)
);
alter table public.story_views enable row level security;
drop policy if exists story_views_select on public.story_views;
drop policy if exists story_views_insert on public.story_views;
create policy story_views_select on public.story_views for select to authenticated
using (viewer = auth.uid()
       or exists (select 1 from public.stories s where s.id = story_id and s.owner = auth.uid()));
create policy story_views_insert on public.story_views for insert to authenticated
with check (viewer = auth.uid() and exists (select 1 from public.stories s where s.id = story_id));
grant select, insert on public.story_views to authenticated;

-- Bucket media status (privat, maks. 25 MB per file)
insert into storage.buckets (id, name, public, file_size_limit)
values ('stories', 'stories', false, 26214400)
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit;

drop policy if exists stories_obj_insert on storage.objects;
drop policy if exists stories_obj_select on storage.objects;
drop policy if exists stories_obj_delete on storage.objects;
create policy stories_obj_insert on storage.objects for insert to authenticated
with check (bucket_id = 'stories' and (storage.foldername(name))[1] = auth.uid()::text);
create policy stories_obj_select on storage.objects for select to authenticated
using (bucket_id = 'stories' and (
  (storage.foldername(name))[1] = auth.uid()::text
  or public.are_friends(auth.uid(), ((storage.foldername(name))[1])::uuid)));
create policy stories_obj_delete on storage.objects for delete to authenticated
using (bucket_id = 'stories' and (storage.foldername(name))[1] = auth.uid()::text);

-- 8. REALTIME untuk reaksi dan status
do $$
begin
  begin alter publication supabase_realtime add table public.message_reactions; exception when others then null; end;
  begin alter publication supabase_realtime add table public.stories; exception when others then null; end;
end $$;

-- 9. Izin menjalankan fungsi
revoke all on function public.react_message(uuid, text) from public, anon;
revoke all on function public.edit_message(uuid, text) from public, anon;
revoke all on function public.pin_message(uuid, boolean) from public, anon;
revoke all on function public.set_chat_ttl(uuid, int) from public, anon;
grant execute on function public.react_message(uuid, text) to authenticated;
grant execute on function public.edit_message(uuid, text) to authenticated;
grant execute on function public.pin_message(uuid, boolean) to authenticated;
grant execute on function public.set_chat_ttl(uuid, int) to authenticated;

-- Selesai. Muat ulang aplikasi.
