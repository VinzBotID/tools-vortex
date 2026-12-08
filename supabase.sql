-- Jalankan di Supabase: SQL Editor > New query > Run

create table if not exists public.tools (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  description text not null default '',
  url         text not null,
  c1          text,
  c2          text,
  sort_order  integer not null default 0,
  hidden      boolean not null default false,
  created_at  timestamptz not null default now()
);

-- Kunci tabel: tidak ada akses langsung dari browser.
-- Hanya server (service key) yang bisa baca/tulis.
alter table public.tools enable row level security;

-- Tools pertama
insert into public.tools (title, description, url, c1, c2, sort_order)
values (
  'Tools Img & MP3 to Url',
  'Tools Gambar Atau Suara Yang Diubah Menjadi Url/Link',
  'https://uploadervortex.vercel.app/',
  '#6d7dff', '#35c9a8', 0
);
