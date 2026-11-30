-- Orbit v9: musik pada status + balasan/komentar status.
-- Jalankan sekali di Supabase > SQL Editor. Aman dijalankan ulang.

-- 1. Musik pada status
alter table public.stories add column if not exists music_path  text;
alter table public.stories add column if not exists music_name  text;
alter table public.stories add column if not exists music_start int not null default 0;

-- 2. Balasan / komentar pada status (terlihat oleh pemilik status dan penulisnya)
create table if not exists public.story_comments (
  id         uuid primary key default gen_random_uuid(),
  story_id   uuid not null references public.stories(id) on delete cascade,
  author     uuid not null references public.profiles(id) on delete cascade,
  body       text not null check (char_length(body) between 1 and 500),
  created_at timestamptz not null default now()
);
create index if not exists story_comments_story_idx on public.story_comments (story_id, created_at);
alter table public.story_comments enable row level security;
drop policy if exists story_comments_select on public.story_comments;
drop policy if exists story_comments_insert on public.story_comments;
drop policy if exists story_comments_delete on public.story_comments;
create policy story_comments_select on public.story_comments for select to authenticated
using (author = auth.uid()
       or exists (select 1 from public.stories s where s.id = story_id and s.owner = auth.uid()));
-- insert hanya bila status itu memang terlihat oleh penulis (teman, belum kedaluwarsa)
create policy story_comments_insert on public.story_comments for insert to authenticated
with check (author = auth.uid() and exists (select 1 from public.stories s where s.id = story_id));
create policy story_comments_delete on public.story_comments for delete to authenticated
using (author = auth.uid()
       or exists (select 1 from public.stories s where s.id = story_id and s.owner = auth.uid()));
grant select, insert, delete on public.story_comments to authenticated;

-- 3. Bucket "stories" sudah privat dengan batas 25 MB (perbaikan-batch2.sql); file musik (maks. 10 MB
--    di aplikasi) memakai bucket dan kebijakan yang sama, jadi tidak ada yang perlu diubah.
-- Selesai. Muat ulang aplikasi.
