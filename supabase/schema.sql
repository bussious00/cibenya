-- ============================================================================
-- c!benya by benya — Supabase Schema, RLS, RPC, Realtime & Seed Data
-- Jalankan script ini di Supabase SQL Editor (Dashboard -> SQL Editor -> New Query)
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. Tabel Pengaturan Admin (Single Admin + PIN Hash)
create table if not exists public.admin_settings (
  id integer primary key default 1 check (id = 1),
  admin_user_id uuid unique references auth.users(id) on delete set null,
  admin_email text,
  pin_hash text,
  updated_at timestamptz not null default now()
);

-- 2. Tabel Katalog: products
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  nama text not null,
  kategori text not null default 'streaming',
  aktif boolean not null default true,
  badge_tint text not null default '#DCEAF2',
  monogram text not null default 'ap',
  urutan integer not null default 0,
  created_at timestamptz not null default now()
);

-- 3. Tabel Varian: variants
create table if not exists public.variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  nama_paket text not null,
  durasi text not null,
  harga_jual integer not null check (harga_jual >= 0),
  harga_modal integer not null default 0 check (harga_modal >= 0),
  aktif boolean not null default true,
  urutan integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_variants_product_id on public.variants(product_id);

-- 4. Tabel Pesanan: orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  dibuat_pada timestamptz not null default now(),
  status_pesanan text not null default 'baru'
    check (status_pesanan in ('baru', 'diproses', 'selesai', 'dibatalkan')),
  status_pembayaran text not null default 'pending'
    check (status_pembayaran in ('pending', 'lunas', 'dibatalkan')),
  tipe_perangkat text not null default '',
  merk_perangkat text not null default '',
  domisili text not null default '',
  catatan text not null default ''
);

create index if not exists idx_orders_dibuat_pada on public.orders(dibuat_pada desc);

-- 5. Tabel Item Pesanan: order_items
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  nama_produk text not null,
  nama_paket text not null,
  durasi text not null default '',
  qty integer not null check (qty > 0),
  harga_jual integer not null check (harga_jual >= 0),
  harga_modal integer not null default 0 check (harga_modal >= 0)
);

create index if not exists idx_order_items_order_id on public.order_items(order_id);

-- 6. Tabel Modal Awal: modal_awal (suntikan dana kas)
create table if not exists public.modal_awal (
  id uuid primary key default gen_random_uuid(),
  tanggal date not null default current_date,
  jumlah integer not null check (jumlah >= 0),
  catatan text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_modal_awal_tanggal on public.modal_awal(tanggal desc);

-- 7. Tabel Biaya Operasional: biaya_operasional
create table if not exists public.biaya_operasional (
  id uuid primary key default gen_random_uuid(),
  tanggal date not null default current_date,
  kategori text not null default 'lainnya'
    check (kategori in ('iklan', 'pembaruan akun', 'kuota', 'lainnya')),
  jumlah integer not null check (jumlah >= 0),
  catatan text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_biaya_operasional_tanggal on public.biaya_operasional(tanggal desc);

-- ============================================================================
-- Helper Function: Verifikasi Single Admin
-- ============================================================================
create or replace function public.is_cibenya_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.uid() is not null
    and exists (
      select 1
      from public.admin_settings
      where id = 1 and admin_user_id = auth.uid()
    );
$$;

-- ============================================================================
-- Row Level Security (RLS)
-- ============================================================================
alter table public.admin_settings enable row level security;
alter table public.products enable row level security;
alter table public.variants enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.modal_awal enable row level security;
alter table public.biaya_operasional enable row level security;

-- Drop existing policies so script can be re-run cleanly
drop policy if exists "admin_settings_admin_all" on public.admin_settings;
drop policy if exists "products_public_read_active" on public.products;
drop policy if exists "products_admin_write" on public.products;
drop policy if exists "variants_public_read_active" on public.variants;
drop policy if exists "variants_admin_write" on public.variants;
drop policy if exists "orders_admin_all" on public.orders;
drop policy if exists "order_items_admin_all" on public.order_items;
drop policy if exists "modal_awal_admin_all" on public.modal_awal;
drop policy if exists "biaya_operasional_admin_all" on public.biaya_operasional;

-- admin_settings: hanya admin tunggal
create policy "admin_settings_admin_all"
  on public.admin_settings
  for all
  to authenticated
  using (public.is_cibenya_admin())
  with check (public.is_cibenya_admin());

-- products: publik hanya baca yang aktif; admin baca & kelola semua
create policy "products_public_read_active"
  on public.products
  for select
  to anon, authenticated
  using (aktif = true or public.is_cibenya_admin());

create policy "products_admin_write"
  on public.products
  for all
  to authenticated
  using (public.is_cibenya_admin())
  with check (public.is_cibenya_admin());

-- variants: publik hanya baca varian aktif dari produk aktif; admin baca & kelola semua
create policy "variants_public_read_active"
  on public.variants
  for select
  to anon, authenticated
  using (
    (
      aktif = true
      and exists (
        select 1 from public.products p
        where p.id = product_id and p.aktif = true
      )
    )
    or public.is_cibenya_admin()
  );

create policy "variants_admin_write"
  on public.variants
  for all
  to authenticated
  using (public.is_cibenya_admin())
  with check (public.is_cibenya_admin());

-- orders & order_items: hanya admin yang bisa membaca, mengubah, dan menghapus
-- (checkout customer dilakukan lewat fungsi RPC create_checkout_order)
create policy "orders_admin_all"
  on public.orders
  for all
  to authenticated
  using (public.is_cibenya_admin())
  with check (public.is_cibenya_admin());

create policy "order_items_admin_all"
  on public.order_items
  for all
  to authenticated
  using (public.is_cibenya_admin())
  with check (public.is_cibenya_admin());

create policy "modal_awal_admin_all"
  on public.modal_awal
  for all
  to authenticated
  using (public.is_cibenya_admin())
  with check (public.is_cibenya_admin());

create policy "biaya_operasional_admin_all"
  on public.biaya_operasional
  for all
  to authenticated
  using (public.is_cibenya_admin())
  with check (public.is_cibenya_admin());

-- ============================================================================
-- RPC: Cek Status Single Admin & PIN Setup
-- ============================================================================
create or replace function public.get_admin_gate_status()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_email text := coalesce(auth.jwt() ->> 'email', '');
  v_row public.admin_settings%rowtype;
begin
  if v_uid is null then
    return jsonb_build_object('allowed', false, 'needs_pin_setup', false, 'reason', 'unauthenticated');
  end if;

  select * into v_row from public.admin_settings where id = 1;

  if not found or v_row.admin_user_id is null then
    return jsonb_build_object(
      'allowed', true,
      'needs_pin_setup', true,
      'is_first_claim', true,
      'email', v_email
    );
  end if;

  if v_row.admin_user_id <> v_uid then
    return jsonb_build_object(
      'allowed', false,
      'needs_pin_setup', false,
      'reason', 'hanya untuk satu admin terdaftar'
    );
  end if;

  return jsonb_build_object(
    'allowed', true,
    'needs_pin_setup', (v_row.pin_hash is null),
    'is_first_claim', false,
    'email', coalesce(v_row.admin_email, v_email)
  );
end;
$$;

-- RPC: Simpan / Ubah PIN 6 Digit (Di-hash dengan bcrypt di database)
create or replace function public.setup_admin_pin(new_pin text)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_uid uuid := auth.uid();
  v_email text := coalesce(auth.jwt() ->> 'email', '');
  v_existing_uid uuid;
begin
  if v_uid is null then
    raise exception 'belum login';
  end if;

  if new_pin !~ '^[0-9]{6}$' then
    raise exception 'pin harus 6 digit angka';
  end if;

  select admin_user_id into v_existing_uid from public.admin_settings where id = 1;

  if v_existing_uid is not null and v_existing_uid <> v_uid then
    raise exception 'akses ditolak: akun bukan admin terdaftar';
  end if;

  insert into public.admin_settings (id, admin_user_id, admin_email, pin_hash, updated_at)
  values (1, v_uid, v_email, extensions.crypt(new_pin, extensions.gen_salt('bf')), now())
  on conflict (id) do update
    set admin_user_id = v_uid,
        admin_email = v_email,
        pin_hash = extensions.crypt(new_pin, extensions.gen_salt('bf')),
        updated_at = now();

  return true;
end;
$$;

-- RPC: Verifikasi PIN 6 Digit
create or replace function public.verify_admin_pin(input_pin text)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_uid uuid := auth.uid();
  v_row public.admin_settings%rowtype;
begin
  if v_uid is null or input_pin !~ '^[0-9]{6}$' then
    return false;
  end if;

  select * into v_row from public.admin_settings where id = 1;

  if not found or v_row.admin_user_id <> v_uid or v_row.pin_hash is null then
    return false;
  end if;

  return v_row.pin_hash = extensions.crypt(input_pin, v_row.pin_hash);
end;
$$;

-- ============================================================================
-- RPC: Checkout Customer (Menyimpan order + menyalin harga_modal varian)
-- ============================================================================
create or replace function public.create_checkout_order(
  p_tipe_perangkat text default '',
  p_merk_perangkat text default '',
  p_domisili text default '',
  p_catatan text default '',
  p_items jsonb default '[]'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id uuid;
  v_created_at timestamptz;
  v_item jsonb;
  v_variant_id uuid;
  v_qty integer;
  v_product_name text;
  v_tier_name text;
  v_duration text;
  v_harga_jual integer;
  v_harga_modal integer;
  v_inserted_count integer := 0;
begin
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'keranjang kosong';
  end if;

  insert into public.orders (
    dibuat_pada,
    status_pesanan,
    status_pembayaran,
    tipe_perangkat,
    merk_perangkat,
    domisili,
    catatan
  )
  values (
    now(),
    'baru',
    'pending',
    lower(trim(coalesce(p_tipe_perangkat, ''))),
    lower(trim(coalesce(p_merk_perangkat, ''))),
    lower(trim(coalesce(p_domisili, ''))),
    lower(trim(coalesce(p_catatan, '')))
  )
  returning id, dibuat_pada into v_order_id, v_created_at;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := greatest(1, coalesce((v_item ->> 'qty')::integer, 1));

    begin
      v_variant_id := (v_item ->> 'variant_id')::uuid;
    exception when others then
      v_variant_id := null;
    end;

    if v_variant_id is not null then
      select p.nama, v.nama_paket, v.durasi, v.harga_jual, v.harga_modal
      into v_product_name, v_tier_name, v_duration, v_harga_jual, v_harga_modal
      from public.variants v
      join public.products p on p.id = v.product_id
      where v.id = v_variant_id and v.aktif = true and p.aktif = true;
    end if;

    if v_product_name is null then
      -- Fallback jika item tidak ditemukan di UUID (mis. sebelum migrasi)
      v_product_name := lower(trim(coalesce(v_item ->> 'nama_produk', 'produk')));
      v_tier_name := lower(trim(coalesce(v_item ->> 'nama_paket', 'paket')));
      v_duration := lower(trim(coalesce(v_item ->> 'durasi', '')));
      v_harga_jual := greatest(0, coalesce((v_item ->> 'harga_jual')::integer, 0));
      v_harga_modal := 0;
    end if;

    insert into public.order_items (
      order_id,
      nama_produk,
      nama_paket,
      durasi,
      qty,
      harga_jual,
      harga_modal
    )
    values (
      v_order_id,
      v_product_name,
      v_tier_name,
      v_duration,
      v_qty,
      v_harga_jual,
      v_harga_modal
    );

    v_inserted_count := v_inserted_count + 1;
    v_product_name := null;
  end loop;

  if v_inserted_count = 0 then
    raise exception 'tidak ada item valid di pesanan';
  end if;

  return jsonb_build_object(
    'order_id', v_order_id,
    'dibuat_pada', v_created_at
  );
end;
$$;

grant execute on function public.get_admin_gate_status() to authenticated;
grant execute on function public.setup_admin_pin(text) to authenticated;
grant execute on function public.verify_admin_pin(text) to authenticated;
grant execute on function public.create_checkout_order(text, text, text, text, jsonb) to anon, authenticated;

-- ============================================================================
-- Realtime untuk Notifikasi Pesanan Baru
-- ============================================================================
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'orders'
  ) then
    alter publication supabase_realtime add table public.orders;
  end if;
end $$;

-- ============================================================================
-- Seed Katalog Tahap 1 (Hanya dijalankan jika tabel products masih kosong)
-- ============================================================================
do $$
declare
  v_netflix uuid;
  v_loklok uuid;
  v_iqiyi uuid;
  v_viu uuid;
  v_wetv uuid;
  v_bstation uuid;
  v_capcut uuid;
begin
  if exists (select 1 from public.products) then
    return;
  end if;

  insert into public.products (nama, kategori, aktif, badge_tint, monogram, urutan)
  values ('netflix', 'streaming', true, '#F5D6D3', 'n', 1) returning id into v_netflix;

  insert into public.products (nama, kategori, aktif, badge_tint, monogram, urutan)
  values ('loklok', 'streaming', true, '#D8EBE5', 'lk', 2) returning id into v_loklok;

  insert into public.products (nama, kategori, aktif, badge_tint, monogram, urutan)
  values ('iqiyi', 'streaming', true, '#D8EBD8', 'iq', 3) returning id into v_iqiyi;

  insert into public.products (nama, kategori, aktif, badge_tint, monogram, urutan)
  values ('viu', 'streaming', true, '#F7E1BE', 'v', 4) returning id into v_viu;

  insert into public.products (nama, kategori, aktif, badge_tint, monogram, urutan)
  values ('we tv', 'streaming', true, '#DCE4F5', 'wt', 5) returning id into v_wetv;

  insert into public.products (nama, kategori, aktif, badge_tint, monogram, urutan)
  values ('bstation', 'streaming', true, '#F2DCE8', 'bs', 6) returning id into v_bstation;

  insert into public.products (nama, kategori, aktif, badge_tint, monogram, urutan)
  values ('capcut pro', 'editing', true, '#E5DFF2', 'cc', 7) returning id into v_capcut;

  -- Netflix variants
  insert into public.variants (product_id, nama_paket, durasi, harga_jual, harga_modal, aktif, urutan) values
    (v_netflix, '1 profile 1 user', '1 hari', 6000, 0, true, 1),
    (v_netflix, '1 profile 1 user', '3 hari', 12000, 0, true, 2),
    (v_netflix, '1 profile 1 user', '7 hari', 18000, 0, true, 3),
    (v_netflix, '1 profile 1 user', '14 hari', 30000, 0, true, 4),
    (v_netflix, '1 profile 1 user', '1 bulan', 45000, 0, true, 5),
    (v_netflix, '1 profile 2 user', '1 hari', 5000, 0, true, 6),
    (v_netflix, '1 profile 2 user', '3 hari', 8000, 0, true, 7),
    (v_netflix, '1 profile 2 user', '7 hari', 15000, 0, true, 8),
    (v_netflix, '1 profile 2 user', '14 hari', 25000, 0, true, 9),
    (v_netflix, '1 profile 2 user', '1 bulan', 30000, 0, true, 10),
    (v_netflix, 'sempriv', '1 bulan', 55000, 0, true, 11);

  -- Loklok variants
  insert into public.variants (product_id, nama_paket, durasi, harga_jual, harga_modal, aktif, urutan) values
    (v_loklok, 'standard sharing', '1 hari', 8000, 0, true, 1),
    (v_loklok, 'standard sharing', '3 hari', 12000, 0, true, 2),
    (v_loklok, 'standard sharing', '7 hari', 17000, 0, true, 3),
    (v_loklok, 'standard sharing', '14 hari', 26000, 0, true, 4),
    (v_loklok, 'standard sharing', '1 bulan', 30000, 0, true, 5),
    (v_loklok, 'standard private', '1 bulan', 80000, 0, true, 6);

  -- iQIYI variants
  insert into public.variants (product_id, nama_paket, durasi, harga_jual, harga_modal, aktif, urutan) values
    (v_iqiyi, 'sharing standard (5 user)', '1 hari', 4000, 0, true, 1),
    (v_iqiyi, 'sharing standard (5 user)', '3 hari', 8000, 0, true, 2),
    (v_iqiyi, 'sharing standard (5 user)', '5 hari', 10000, 0, true, 3),
    (v_iqiyi, 'sharing standard (5 user)', '1 bulan', 15000, 0, true, 4),
    (v_iqiyi, 'sharing standard (5 user)', '3 bulan', 30000, 0, true, 5),
    (v_iqiyi, 'sharing premium', '1 hari', 5000, 0, true, 6),
    (v_iqiyi, 'sharing premium', '3 hari', 10000, 0, true, 7),
    (v_iqiyi, 'sharing premium', '5 hari', 12000, 0, true, 8),
    (v_iqiyi, 'sharing premium', '7 hari', 15000, 0, true, 9),
    (v_iqiyi, 'sharing premium', '1 bulan', 25000, 0, true, 10),
    (v_iqiyi, 'sharing premium', '3 bulan', 40000, 0, true, 11);

  -- Viu variants
  insert into public.variants (product_id, nama_paket, durasi, harga_jual, harga_modal, aktif, urutan) values
    (v_viu, 'private anlim', '1 hari', 3000, 0, true, 1),
    (v_viu, 'private anlim', '3 hari', 6000, 0, true, 2),
    (v_viu, 'private anlim', '7 hari', 10000, 0, true, 3),
    (v_viu, 'private anlim', '1 bulan', 15000, 0, true, 4),
    (v_viu, 'private anlim', '2 bulan', 20000, 0, true, 5),
    (v_viu, 'private anlim', '3 bulan', 25000, 0, true, 6),
    (v_viu, 'private biasa', '1 hari', 2000, 0, true, 7),
    (v_viu, 'private biasa', '3 hari', 4000, 0, true, 8),
    (v_viu, 'private biasa', '7 hari', 8000, 0, true, 9),
    (v_viu, 'private biasa', '1 bulan', 10000, 0, true, 10),
    (v_viu, 'private biasa', '2 bulan', 15000, 0, true, 11),
    (v_viu, 'private biasa', '3 bulan', 20000, 0, true, 12);

  -- WeTV variants
  insert into public.variants (product_id, nama_paket, durasi, harga_jual, harga_modal, aktif, urutan) values
    (v_wetv, 'sharing 6 user', '1 hari', 5000, 0, true, 1),
    (v_wetv, 'sharing 6 user', '3 hari', 7000, 0, true, 2),
    (v_wetv, 'sharing 6 user', '7 hari', 10000, 0, true, 3),
    (v_wetv, 'sharing 8 user', '1 bulan', 14000, 0, true, 4),
    (v_wetv, 'sharing 5-6 user', '1 bulan', 15000, 0, true, 5),
    (v_wetv, 'sharing 5-6 user', '3 bulan', 30000, 0, true, 6),
    (v_wetv, 'private', '1 bulan', 40000, 0, true, 7);

  -- Bstation variants
  insert into public.variants (product_id, nama_paket, durasi, harga_jual, harga_modal, aktif, urutan) values
    (v_bstation, 'sharing', '1 hari', 5000, 0, true, 1),
    (v_bstation, 'sharing', '3 hari', 8000, 0, true, 2),
    (v_bstation, 'sharing', '7 hari', 11000, 0, true, 3),
    (v_bstation, 'sharing', '1 bulan', 15000, 0, true, 4),
    (v_bstation, 'sharing', '3 bulan', 25000, 0, true, 5),
    (v_bstation, 'private', '1 bulan', 40000, 0, true, 6);

  -- CapCut Pro variants
  insert into public.variants (product_id, nama_paket, durasi, harga_jual, harga_modal, aktif, urutan) values
    (v_capcut, 'sharing 2u', '1 hari', 9000, 0, true, 1),
    (v_capcut, 'sharing 2u', '3 hari', 15000, 0, true, 2),
    (v_capcut, 'sharing 2u', '7 hari', 20000, 0, true, 3),
    (v_capcut, 'sharing 2u', '1 bulan', 45000, 0, true, 4),
    (v_capcut, 'private', '1 hari', 10000, 0, true, 5),
    (v_capcut, 'private', '3 hari', 18000, 0, true, 6),
    (v_capcut, 'private', '7 hari', 25000, 0, true, 7);
end $$;
