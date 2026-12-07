export type TabId = 'katalog' | 'keranjang' | 'testimoni' | 'tutorial' | 'kontak';

export interface PriceVariant {
  id: string;
  duration: string;
  price: number;
  costPrice?: number;
  active?: boolean;
  sortOrder?: number;
}

export interface ProductTier {
  id: string;
  name: string;
  variants: PriceVariant[];
}

export interface Product {
  id: string;
  name: string;
  category: 'streaming' | 'editing' | string;
  active?: boolean;
  badgeTint: string;
  monogram: string;
  sortOrder?: number;
  tiers: ProductTier[];
}

export interface CartItem {
  key: string;
  productId: string;
  productName: string;
  tierId: string;
  tierName: string;
  variantId: string;
  duration: string;
  price: number;
  qty: number;
}

export interface DeviceInfo {
  deviceType: string;
  deviceBrand: string;
  city: string;
}

export type OrderProgressStatus = 'baru' | 'diproses' | 'selesai' | 'dibatalkan';
export type PaymentStatus = 'pending' | 'lunas' | 'dibatalkan';

export interface OrderItemRecord {
  id: string;
  order_id: string;
  nama_produk: string;
  nama_paket: string;
  durasi: string;
  qty: number;
  harga_jual: number;
  harga_modal: number;
}

export interface OrderRecord {
  id: string;
  dibuat_pada: string;
  status_pesanan: OrderProgressStatus;
  status_pembayaran: PaymentStatus;
  tipe_perangkat: string;
  merk_perangkat: string;
  domisili: string;
  catatan: string;
  order_items: OrderItemRecord[];
}

export interface DbProductRow {
  id: string;
  nama: string;
  kategori: string;
  aktif: boolean;
  badge_tint: string;
  monogram: string;
  urutan: number;
}

export interface DbVariantRow {
  id: string;
  product_id: string;
  nama_paket: string;
  durasi: string;
  harga_jual: number;
  harga_modal?: number;
  aktif: boolean;
  urutan: number;
}

export interface ModalAwalRecord {
  id: string;
  tanggal: string;
  jumlah: number;
  catatan: string;
}

export type BiayaKategori = 'iklan' | 'pembaruan akun' | 'kuota' | 'lainnya';

export interface BiayaOperasionalRecord {
  id: string;
  tanggal: string;
  kategori: BiayaKategori;
  jumlah: number;
  catatan: string;
}

