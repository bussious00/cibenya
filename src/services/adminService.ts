import {supabase} from '../lib/supabase';
import type {
  BiayaKategori,
  BiayaOperasionalRecord,
  DbProductRow,
  DbVariantRow,
  ModalAwalRecord,
  OrderItemRecord,
  OrderProgressStatus,
  OrderRecord,
  PaymentStatus,
} from '../types/store';

export interface AdminGateStatus {
  allowed: boolean;
  needs_pin_setup: boolean;
  is_first_claim?: boolean;
  email?: string;
  reason?: string;
}

export interface AdminProductWithVariants extends DbProductRow {
  variants: DbVariantRow[];
}

function getClient() {
  if (!supabase) {
    throw new Error('supabase belum terkonfigurasi');
  }
  return supabase;
}

export async function getAdminGateStatus(): Promise<AdminGateStatus> {
  const client = getClient();
  const {data, error} = await client.rpc('get_admin_gate_status');
  if (error) {
    throw new Error(error.message || 'gagal memeriksa status admin');
  }
  return data as AdminGateStatus;
}

export async function setupAdminPin(pin: string): Promise<boolean> {
  const client = getClient();
  const {data, error} = await client.rpc('setup_admin_pin', {new_pin: pin});
  if (error) {
    throw new Error(error.message || 'gagal menyimpan pin');
  }
  return Boolean(data);
}

export async function verifyAdminPin(pin: string): Promise<boolean> {
  const client = getClient();
  const {data, error} = await client.rpc('verify_admin_pin', {input_pin: pin});
  if (error) {
    throw new Error(error.message || 'gagal verifikasi pin');
  }
  return Boolean(data);
}

// ============================================================================
// Katalog Admin CRUD
// ============================================================================

export async function fetchAdminCatalog(): Promise<AdminProductWithVariants[]> {
  const client = getClient();
  const [{data: products, error: pErr}, {data: variants, error: vErr}] =
    await Promise.all([
      client
        .from('products')
        .select('id, nama, kategori, aktif, badge_tint, monogram, urutan')
        .order('urutan', {ascending: true})
        .order('created_at', {ascending: true}),
      client
        .from('variants')
        .select(
          'id, product_id, nama_paket, durasi, harga_jual, harga_modal, aktif, urutan',
        )
        .order('urutan', {ascending: true})
        .order('created_at', {ascending: true}),
    ]);

  if (pErr || vErr) {
    throw new Error('gagal memuat katalog admin');
  }

  const map = new Map<string, DbVariantRow[]>();
  for (const v of (variants ?? []) as DbVariantRow[]) {
    const arr = map.get(v.product_id) ?? [];
    arr.push(v);
    map.set(v.product_id, arr);
  }

  return ((products ?? []) as DbProductRow[]).map((p) => ({
    ...p,
    variants: map.get(p.id) ?? [],
  }));
}

export async function createProduct(input: {
  nama: string;
  kategori: string;
  badge_tint: string;
  monogram: string;
  aktif: boolean;
  urutan: number;
}): Promise<void> {
  const client = getClient();
  const {error} = await client.from('products').insert({
    nama: input.nama.trim().toLowerCase(),
    kategori: input.kategori.trim().toLowerCase() || 'streaming',
    badge_tint: input.badge_tint || '#DCEAF2',
    monogram: input.monogram.trim().toLowerCase() || input.nama.slice(0, 2).toLowerCase(),
    aktif: input.aktif,
    urutan: input.urutan,
  });
  if (error) throw new Error(error.message);
}

export async function updateProduct(
  id: string,
  patch: Partial<Omit<DbProductRow, 'id'>>,
): Promise<void> {
  const client = getClient();
  const cleanPatch: Record<string, unknown> = {...patch};
  if (typeof patch.nama === 'string') {
    cleanPatch.nama = patch.nama.trim().toLowerCase();
  }
  if (typeof patch.kategori === 'string') {
    cleanPatch.kategori = patch.kategori.trim().toLowerCase();
  }
  if (typeof patch.monogram === 'string') {
    cleanPatch.monogram = patch.monogram.trim().toLowerCase();
  }
  const {error} = await client.from('products').update(cleanPatch).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deleteProduct(id: string): Promise<void> {
  const client = getClient();
  const {error} = await client.from('products').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function createVariant(input: {
  product_id: string;
  nama_paket: string;
  durasi: string;
  harga_jual: number;
  harga_modal: number;
  aktif: boolean;
  urutan: number;
}): Promise<void> {
  const client = getClient();
  const {error} = await client.from('variants').insert({
    product_id: input.product_id,
    nama_paket: input.nama_paket.trim().toLowerCase(),
    durasi: input.durasi.trim().toLowerCase(),
    harga_jual: Math.max(0, Math.round(input.harga_jual)),
    harga_modal: Math.max(0, Math.round(input.harga_modal)),
    aktif: input.aktif,
    urutan: input.urutan,
  });
  if (error) throw new Error(error.message);
}

export async function updateVariant(
  id: string,
  patch: Partial<Omit<DbVariantRow, 'id' | 'product_id'>>,
): Promise<void> {
  const client = getClient();
  const cleanPatch: Record<string, unknown> = {...patch};
  if (typeof patch.nama_paket === 'string') {
    cleanPatch.nama_paket = patch.nama_paket.trim().toLowerCase();
  }
  if (typeof patch.durasi === 'string') {
    cleanPatch.durasi = patch.durasi.trim().toLowerCase();
  }
  if (typeof patch.harga_jual === 'number') {
    cleanPatch.harga_jual = Math.max(0, Math.round(patch.harga_jual));
  }
  if (typeof patch.harga_modal === 'number') {
    cleanPatch.harga_modal = Math.max(0, Math.round(patch.harga_modal));
  }
  const {error} = await client.from('variants').update(cleanPatch).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deleteVariant(id: string): Promise<void> {
  const client = getClient();
  const {error} = await client.from('variants').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// ============================================================================
// Riwayat Pesanan Admin CRUD
// ============================================================================

export async function fetchAdminOrders(): Promise<OrderRecord[]> {
  const client = getClient();
  const {data, error} = await client
    .from('orders')
    .select(
      'id, dibuat_pada, status_pesanan, status_pembayaran, tipe_perangkat, merk_perangkat, domisili, catatan, order_items (id, order_id, nama_produk, nama_paket, durasi, qty, harga_jual, harga_modal)',
    )
    .order('dibuat_pada', {ascending: false});

  if (error) {
    throw new Error('gagal memuat daftar pesanan');
  }

  return (data ?? []) as OrderRecord[];
}

export async function updateOrderWithItems(input: {
  orderId: string;
  status_pesanan: OrderProgressStatus;
  status_pembayaran: PaymentStatus;
  tipe_perangkat: string;
  merk_perangkat: string;
  domisili: string;
  catatan: string;
  items: Omit<OrderItemRecord, 'order_id'>[];
}): Promise<void> {
  const client = getClient();

  const {error: orderErr} = await client
    .from('orders')
    .update({
      status_pesanan: input.status_pesanan,
      status_pembayaran: input.status_pembayaran,
      tipe_perangkat: input.tipe_perangkat.trim().toLowerCase(),
      merk_perangkat: input.merk_perangkat.trim().toLowerCase(),
      domisili: input.domisili.trim().toLowerCase(),
      catatan: input.catatan.trim().toLowerCase(),
    })
    .eq('id', input.orderId);

  if (orderErr) throw new Error(orderErr.message);

  // Sinkronkan item pesanan: hapus lama lalu simpan daftar item terbaru
  const {error: delErr} = await client
    .from('order_items')
    .delete()
    .eq('order_id', input.orderId);

  if (delErr) throw new Error(delErr.message);

  if (input.items.length > 0) {
    const rows = input.items.map((item) => ({
      order_id: input.orderId,
      nama_produk: item.nama_produk.trim().toLowerCase() || 'produk',
      nama_paket: item.nama_paket.trim().toLowerCase() || 'paket',
      durasi: item.durasi.trim().toLowerCase(),
      qty: Math.max(1, Math.round(item.qty)),
      harga_jual: Math.max(0, Math.round(item.harga_jual)),
      harga_modal: Math.max(0, Math.round(item.harga_modal)),
    }));

    const {error: insErr} = await client.from('order_items').insert(rows);
    if (insErr) throw new Error(insErr.message);
  }
}

export async function quickUpdateOrderStatus(
  orderId: string,
  patch: {
    status_pesanan?: OrderProgressStatus;
    status_pembayaran?: PaymentStatus;
  },
): Promise<void> {
  const client = getClient();
  const {error} = await client.from('orders').update(patch).eq('id', orderId);
  if (error) throw new Error(error.message);
}

// ============================================================================
// Rekap Keuangan: Modal Awal & Biaya Operasional CRUD
// ============================================================================

export async function fetchModalAwal(): Promise<ModalAwalRecord[]> {
  const client = getClient();
  const {data, error} = await client
    .from('modal_awal')
    .select('id, tanggal, jumlah, catatan')
    .order('tanggal', {ascending: false})
    .order('created_at', {ascending: false});

  if (error) throw new Error('gagal memuat modal awal');
  return (data ?? []) as ModalAwalRecord[];
}

export async function createModalAwal(input: {
  tanggal: string;
  jumlah: number;
  catatan: string;
}): Promise<void> {
  const client = getClient();
  const {error} = await client.from('modal_awal').insert({
    tanggal: input.tanggal,
    jumlah: Math.max(0, Math.round(input.jumlah)),
    catatan: input.catatan.trim().toLowerCase(),
  });
  if (error) throw new Error(error.message);
}

export async function updateModalAwal(
  id: string,
  input: {tanggal: string; jumlah: number; catatan: string},
): Promise<void> {
  const client = getClient();
  const {error} = await client
    .from('modal_awal')
    .update({
      tanggal: input.tanggal,
      jumlah: Math.max(0, Math.round(input.jumlah)),
      catatan: input.catatan.trim().toLowerCase(),
    })
    .eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deleteModalAwal(id: string): Promise<void> {
  const client = getClient();
  const {error} = await client.from('modal_awal').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function fetchBiayaOperasional(): Promise<BiayaOperasionalRecord[]> {
  const client = getClient();
  const {data, error} = await client
    .from('biaya_operasional')
    .select('id, tanggal, kategori, jumlah, catatan')
    .order('tanggal', {ascending: false})
    .order('created_at', {ascending: false});

  if (error) throw new Error('gagal memuat biaya operasional');
  return (data ?? []) as BiayaOperasionalRecord[];
}

export async function createBiayaOperasional(input: {
  tanggal: string;
  kategori: BiayaKategori;
  jumlah: number;
  catatan: string;
}): Promise<void> {
  const client = getClient();
  const {error} = await client.from('biaya_operasional').insert({
    tanggal: input.tanggal,
    kategori: input.kategori,
    jumlah: Math.max(0, Math.round(input.jumlah)),
    catatan: input.catatan.trim().toLowerCase(),
  });
  if (error) throw new Error(error.message);
}

export async function updateBiayaOperasional(
  id: string,
  input: {
    tanggal: string;
    kategori: BiayaKategori;
    jumlah: number;
    catatan: string;
  },
): Promise<void> {
  const client = getClient();
  const {error} = await client
    .from('biaya_operasional')
    .update({
      tanggal: input.tanggal,
      kategori: input.kategori,
      jumlah: Math.max(0, Math.round(input.jumlah)),
      catatan: input.catatan.trim().toLowerCase(),
    })
    .eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deleteBiayaOperasional(id: string): Promise<void> {
  const client = getClient();
  const {error} = await client.from('biaya_operasional').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

