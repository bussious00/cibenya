import type {AdminProductWithVariants} from '../services/adminService';
import type {
  BiayaOperasionalRecord,
  ModalAwalRecord,
  OrderRecord,
} from '../types/store';

export type FinancePeriod = 'hari ini' | '7 hari' | 'bulan ini' | 'semua';

export interface FinanceSummary {
  saldoKasRiil: number;
  omzet: number;
  hpp: number;
  labaKotor: number;
  totalBiayaOperasional: number;
  labaBersih: number;
  pendingBelumCair: number;
  totalModalAwal: number;
}

export interface DailyFinancePoint {
  dateKey: string;
  label: string;
  omzet: number;
  labaBersih: number;
}

export interface PaidOrderRow {
  id: string;
  dateKey: string;
  dateLabel: string;
  itemSummary: string;
  hargaJual: number;
  hargaModal: number;
  laba: number;
}

export interface ZeroCostVariantWarning {
  variantId: string;
  productName: string;
  packageName: string;
  duration: string;
}

export interface FinanceRecapResult {
  summary: FinanceSummary;
  dailySeries: DailyFinancePoint[];
  paidOrderRows: PaidOrderRow[];
  filteredModalAwal: ModalAwalRecord[];
  filteredBiaya: BiayaOperasionalRecord[];
  zeroCostWarnings: ZeroCostVariantWarning[];
}

export function toLocalDateKey(input: string | Date): string {
  if (typeof input === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(input.trim())) {
    return input.trim();
  }
  const date = typeof input === 'string' ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatShortDateLabel(dateKey: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return dateKey;
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date
    .toLocaleDateString('id-ID', {day: '2-digit', month: 'short'})
    .toLowerCase();
}

export function isDateInPeriod(
  dateKey: string,
  period: FinancePeriod,
  now: Date = new Date(),
): boolean {
  if (!dateKey) return false;
  if (period === 'semua') return true;

  const todayKey = toLocalDateKey(now);
  if (period === 'hari ini') {
    return dateKey === todayKey;
  }

  if (period === 'bulan ini') {
    return dateKey.slice(0, 7) === todayKey.slice(0, 7);
  }

  // 7 hari terakhir (termasuk hari ini)
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6);
  const startKey = toLocalDateKey(start);
  return dateKey >= startKey && dateKey <= todayKey;
}

export function sumOrderSelling(order: OrderRecord): number {
  return order.order_items.reduce(
    (sum, item) => sum + item.harga_jual * item.qty,
    0,
  );
}

export function sumOrderCost(order: OrderRecord): number {
  return order.order_items.reduce(
    (sum, item) => sum + item.harga_modal * item.qty,
    0,
  );
}

export function collectZeroCostWarnings(
  products: AdminProductWithVariants[],
): ZeroCostVariantWarning[] {
  const warnings: ZeroCostVariantWarning[] = [];
  for (const product of products) {
    for (const variant of product.variants) {
      if ((variant.harga_modal ?? 0) <= 0) {
        warnings.push({
          variantId: variant.id,
          productName: product.nama,
          packageName: variant.nama_paket,
          duration: variant.durasi,
        });
      }
    }
  }
  return warnings;
}

export function calculateFinanceRecap(params: {
  orders: OrderRecord[];
  modalAwal: ModalAwalRecord[];
  biayaOperasional: BiayaOperasionalRecord[];
  products: AdminProductWithVariants[];
  period: FinancePeriod;
  now?: Date;
}): FinanceRecapResult {
  const {orders, modalAwal, biayaOperasional, products, period} = params;
  const now = params.now ?? new Date();

  // 1. Saldo kas riil bersifat kumulatif dari seluruh transaksi lunas, modal awal, & biaya operasional
  let allOmzetLunas = 0;
  let allHppLunas = 0;
  let pendingBelumCair = 0;

  for (const order of orders) {
    if (order.status_pembayaran === 'lunas') {
      allOmzetLunas += sumOrderSelling(order);
      allHppLunas += sumOrderCost(order);
    } else if (order.status_pembayaran === 'pending') {
      pendingBelumCair += sumOrderSelling(order);
    }
  }

  const allModalAwal = modalAwal.reduce((sum, m) => sum + m.jumlah, 0);
  const allBiaya = biayaOperasional.reduce((sum, b) => sum + b.jumlah, 0);
  const saldoKasRiil = allModalAwal + allOmzetLunas - allHppLunas - allBiaya;

  // 2. Filter data sesuai periode terpilih
  const filteredPaidOrders = orders.filter(
    (order) =>
      order.status_pembayaran === 'lunas' &&
      isDateInPeriod(toLocalDateKey(order.dibuat_pada), period, now),
  );

  const filteredBiaya = biayaOperasional.filter((item) =>
    isDateInPeriod(toLocalDateKey(item.tanggal), period, now),
  );

  const filteredModalAwal = modalAwal.filter((item) =>
    isDateInPeriod(toLocalDateKey(item.tanggal), period, now),
  );

  // 3. Kalkulasi metrik periode (hanya status_pembayaran === 'lunas')
  let omzet = 0;
  let hpp = 0;
  const dailyMap = new Map<string, {omzet: number; labaKotor: number; biaya: number}>();

  const paidOrderRows: PaidOrderRow[] = filteredPaidOrders.map((order) => {
    const dateKey = toLocalDateKey(order.dibuat_pada);
    const hargaJual = sumOrderSelling(order);
    const hargaModal = sumOrderCost(order);
    const laba = hargaJual - hargaModal;

    omzet += hargaJual;
    hpp += hargaModal;

    const bucket = dailyMap.get(dateKey) ?? {omzet: 0, labaKotor: 0, biaya: 0};
    bucket.omzet += hargaJual;
    bucket.labaKotor += laba;
    dailyMap.set(dateKey, bucket);

    const itemSummary = order.order_items
      .map(
        (it) =>
          `${it.nama_produk}${it.durasi ? ` (${it.durasi})` : ''} x${it.qty}`,
      )
      .join(', ');

    return {
      id: order.id,
      dateKey,
      dateLabel: formatShortDateLabel(dateKey),
      itemSummary: itemSummary || '-',
      hargaJual,
      hargaModal,
      laba,
    };
  });

  let totalBiayaOperasional = 0;
  for (const biaya of filteredBiaya) {
    totalBiayaOperasional += biaya.jumlah;
    const dateKey = toLocalDateKey(biaya.tanggal);
    const bucket = dailyMap.get(dateKey) ?? {omzet: 0, labaKotor: 0, biaya: 0};
    bucket.biaya += biaya.jumlah;
    dailyMap.set(dateKey, bucket);
  }

  const labaKotor = omzet - hpp;
  const labaBersih = labaKotor - totalBiayaOperasional;
  const totalModalAwal = filteredModalAwal.reduce((sum, m) => sum + m.jumlah, 0);

  // 4. Susun grafik harian terurut kronologis
  const sortedDateKeys = Array.from(dailyMap.keys()).sort((a, b) =>
    a.localeCompare(b),
  );
  const dailySeries: DailyFinancePoint[] = sortedDateKeys.map((dateKey) => {
    const entry = dailyMap.get(dateKey)!;
    return {
      dateKey,
      label: formatShortDateLabel(dateKey),
      omzet: entry.omzet,
      labaBersih: entry.labaKotor - entry.biaya,
    };
  });

  return {
    summary: {
      saldoKasRiil,
      omzet,
      hpp,
      labaKotor,
      totalBiayaOperasional,
      labaBersih,
      pendingBelumCair,
      totalModalAwal,
    },
    dailySeries,
    paidOrderRows,
    filteredModalAwal,
    filteredBiaya,
    zeroCostWarnings: collectZeroCostWarnings(products),
  };
}
