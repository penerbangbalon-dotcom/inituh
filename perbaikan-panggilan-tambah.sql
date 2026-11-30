-- Izinkan sinyal 'add' (tambah peserta saat panggilan berjalan).
-- Jalankan sekali di Supabase > SQL Editor. Aman dijalankan berulang kali.
alter table public.call_signals drop constraint if exists call_signals_kind_check;
alter table public.call_signals add constraint call_signals_kind_check
  check (kind in ('invite','hello','offer','answer','ice','ring','decline','cancel','leave','busy','end','add'));
