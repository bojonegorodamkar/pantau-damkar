-- Pantau Damkar: struktur database Supabase.
-- Jalankan SEKALI di Supabase > SQL Editor > New query > Run.

-- 1) Data yang tayang di dashboard publik (sudah disamarkan, bukan Excel mentah)
create table if not exists public.datasets (
  key        text primary key check (key in ('pemadaman','penyelamatan','inspeksi','pemberdayaan')),
  version    int  not null default 1,
  data       jsonb not null,
  note       text,
  updated_at timestamptz not null default now()
);

-- 2) Riwayat semua versi yang pernah diterbitkan (hanya admin yang bisa lihat)
create table if not exists public.dataset_history (
  id         bigserial primary key,
  key        text  not null,
  version    int   not null,
  data       jsonb not null,
  note       text,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid(),
  unique (key, version)
);

-- 3) Daftar admin
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

alter table public.datasets        enable row level security;
alter table public.dataset_history enable row level security;
alter table public.admins          enable row level security;

create or replace function public.is_admin() returns boolean
language sql security definer set search_path = public stable as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- Siapa saja boleh MEMBACA data dashboard. Tidak ada kebijakan tulis: menulis hanya lewat fungsi di bawah.
drop policy if exists "dashboard dibaca publik" on public.datasets;
create policy "dashboard dibaca publik" on public.datasets for select using (true);

drop policy if exists "admin baca riwayat" on public.dataset_history;
create policy "admin baca riwayat" on public.dataset_history for select using (public.is_admin());

drop policy if exists "admin baca admins" on public.admins;
create policy "admin baca admins" on public.admins for select using (public.is_admin());

-- Terbitkan data baru (hanya admin)
create or replace function public.publish_dataset(p_key text, p_data jsonb, p_note text default null)
returns int language plpgsql security definer set search_path = public as $$
declare v int;
begin
  if not public.is_admin() then raise exception 'Bukan admin'; end if;
  select coalesce(max(version), 0) + 1 into v from public.dataset_history where key = p_key;
  insert into public.dataset_history(key, version, data, note) values (p_key, v, p_data, p_note);
  insert into public.datasets(key, version, data, note, updated_at) values (p_key, v, p_data, p_note, now())
  on conflict (key) do update
    set version = excluded.version, data = excluded.data, note = excluded.note, updated_at = now();
  return v;
end $$;

-- Kembalikan ke versi lama (dicatat sebagai versi baru supaya riwayat tidak hilang)
create or replace function public.rollback_dataset(p_key text, p_version int)
returns int language plpgsql security definer set search_path = public as $$
declare d jsonb;
begin
  if not public.is_admin() then raise exception 'Bukan admin'; end if;
  select data into d from public.dataset_history where key = p_key and version = p_version;
  if d is null then raise exception 'Versi % tidak ada', p_version; end if;
  return public.publish_dataset(p_key, d, 'Dikembalikan ke versi ' || p_version);
end $$;

revoke execute on function public.publish_dataset(text, jsonb, text) from public, anon;
revoke execute on function public.rollback_dataset(text, int)        from public, anon;
grant  execute on function public.publish_dataset(text, jsonb, text) to authenticated;
grant  execute on function public.rollback_dataset(text, int)        to authenticated;

-- Izin akses lewat API (diperlukan karena proyek tidak memberi izin otomatis ke tabel baru).
-- Pengunjung hanya bisa MEMBACA datasets; sisanya hanya untuk admin yang sudah login (dan tetap dibatasi RLS).
grant usage  on schema public to anon, authenticated;
grant select on public.datasets        to anon, authenticated;
grant select on public.dataset_history to authenticated;
grant select on public.admins          to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- 4) SETELAH membuat akun admin di Authentication > Users, jalankan baris ini
--    (ganti emailnya dengan email akun admin):
-- insert into public.admins (user_id) select id from auth.users where email = 'EMAIL-ADMIN@contoh.com';

-- ============================================================
-- 5) Inputan satuan dari form admin (14 Des 2026).
-- Disimpan terpisah dari data Excel supaya unggah Excel tidak menghapusnya.
-- status 'aktif' = ikut tayang di dashboard; 'sudah_excel' = sudah disalin ke Excel pusat (tidak dihitung lagi).
create table if not exists public.entries (
  id         bigserial primary key,
  key        text not null check (key in ('pemadaman','penyelamatan','inspeksi','pemberdayaan')),
  tanggal    date not null,
  payload    jsonb not null,
  status     text not null default 'aktif' check (status in ('aktif','sudah_excel')),
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid(),
  updated_at timestamptz not null default now()
);
alter table public.entries enable row level security;

drop policy if exists "publik baca inputan aktif" on public.entries;
create policy "publik baca inputan aktif" on public.entries for select to anon using (status = 'aktif');
drop policy if exists "admin baca inputan" on public.entries;
create policy "admin baca inputan" on public.entries for select to authenticated using (public.is_admin() or status = 'aktif');
drop policy if exists "admin tambah inputan" on public.entries;
create policy "admin tambah inputan" on public.entries for insert to authenticated with check (public.is_admin());
drop policy if exists "admin ubah inputan" on public.entries;
create policy "admin ubah inputan" on public.entries for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin hapus inputan" on public.entries;
create policy "admin hapus inputan" on public.entries for delete to authenticated using (public.is_admin());

-- Publik hanya boleh membaca kolom yang dibutuhkan dashboard (bukan siapa yang menginput / kapan).
grant select (key, tanggal, payload, status) on public.entries to anon;
grant select, insert, update, delete on public.entries to authenticated;
grant usage, select on sequence public.entries_id_seq to authenticated;
-- Kolom khusus Excel (jam, jarak, alamat, nama gedung, catatan). Publik TIDAK diberi izin membaca kolom ini.
alter table public.entries add column if not exists extra jsonb not null default '{}'::jsonb;
