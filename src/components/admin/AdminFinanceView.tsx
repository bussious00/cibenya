import {
  AlertTriangle,
  Edit3,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {useMemo, useState, type FormEvent} from 'react';
import {
  createBiayaOperasional,
  createModalAwal,
  deleteBiayaOperasional,
  deleteModalAwal,
  updateBiayaOperasional,
  updateModalAwal,
  type AdminProductWithVariants,
} from '../../services/adminService';
import type {
  BiayaKategori,
  BiayaOperasionalRecord,
  ModalAwalRecord,
  OrderRecord,
} from '../../types/store';
import {
  calculateFinanceRecap,
  toLocalDateKey,
  type FinancePeriod,
} from '../../utils/finance';
import {formatRupiah, formatShortPrice} from '../../utils/format';

interface AdminFinanceViewProps {
  orders: OrderRecord[];
  products: AdminProductWithVariants[];
  modalAwal: ModalAwalRecord[];
  biayaOperasional: BiayaOperasionalRecord[];
  onRefresh: () => Promise<void>;
  onGoToCatalog: () => void;
}

const PERIOD_OPTIONS: FinancePeriod[] = [
  'hari ini',
  '7 hari',
  'bulan ini',
  'semua',
];

const BIAYA_KATEGORI_OPTIONS: BiayaKategori[] = [
  'iklan',
  'pembaruan akun',
  'kuota',
  'lainnya',
];

export function AdminFinanceView({
  orders,
  products,
  modalAwal,
  biayaOperasional,
  onRefresh,
  onGoToCatalog,
}: AdminFinanceViewProps) {
  const [period, setPeriod] = useState<FinancePeriod>('bulan ini');
  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const todayKey = toLocalDateKey(new Date());

  const [modalForm, setModalForm] = useState<{
    mode: 'create' | 'edit';
    id?: string;
    tanggal: string;
    jumlah: string;
    catatan: string;
  } | null>(null);

  const [biayaForm, setBiayaForm] = useState<{
    mode: 'create' | 'edit';
    id?: string;
    tanggal: string;
    kategori: BiayaKategori;
    jumlah: string;
    catatan: string;
  } | null>(null);

  const recap = useMemo(
    () =>
      calculateFinanceRecap({
        orders,
        modalAwal,
        biayaOperasional,
        products,
        period,
      }),
    [orders, modalAwal, biayaOperasional, products, period],
  );

  const {summary, dailySeries, paidOrderRows, filteredModalAwal, filteredBiaya, zeroCostWarnings} =
    recap;

  const maxChartValue = useMemo(() => {
    let maxVal = 1;
    for (const point of dailySeries) {
      maxVal = Math.max(maxVal, point.omzet, Math.abs(point.labaBersih));
    }
    return maxVal;
  }, [dailySeries]);

  const activeChartPoint =
    dailySeries.find((p) => p.dateKey === selectedDateKey) ??
    dailySeries[dailySeries.length - 1] ??
    null;

  const handleSaveModalAwal = async (e: FormEvent) => {
    e.preventDefault();
    if (!modalForm || saving) return;
    setSaving(true);
    setError(null);
    try {
      const payload = {
        tanggal: modalForm.tanggal,
        jumlah: Number(modalForm.jumlah) || 0,
        catatan: modalForm.catatan,
      };
      if (modalForm.mode === 'create') {
        await createModalAwal(payload);
      } else if (modalForm.id) {
        await updateModalAwal(modalForm.id, payload);
      }
      setModalForm(null);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'gagal simpan modal awal');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteModalAwal = async (id: string) => {
    setSaving(true);
    setError(null);
    try {
      await deleteModalAwal(id);
      setConfirmDeleteId(null);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'gagal hapus modal awal');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveBiaya = async (e: FormEvent) => {
    e.preventDefault();
    if (!biayaForm || saving) return;
    setSaving(true);
    setError(null);
    try {
      const payload = {
        tanggal: biayaForm.tanggal,
        kategori: biayaForm.kategori,
        jumlah: Number(biayaForm.jumlah) || 0,
        catatan: biayaForm.catatan,
      };
      if (biayaForm.mode === 'create') {
        await createBiayaOperasional(payload);
      } else if (biayaForm.id) {
        await updateBiayaOperasional(biayaForm.id, payload);
      }
      setBiayaForm(null);
      await onRefresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'gagal simpan biaya operasional',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteBiaya = async (id: string) => {
    setSaving(true);
    setError(null);
    try {
      await deleteBiayaOperasional(id);
      setConfirmDeleteId(null);
      await onRefresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'gagal hapus biaya operasional',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="space-y-4">
      {/* Header + Filter Periode */}
      <div className="space-y-2.5">
        <div>
          <h1 className="text-base font-semibold text-[#432F2E]">
            rekap keuangan
          </h1>
          <p className="text-[11px] text-[#755C5A]">
            hanya menghitung pesanan berstatus lunas · sistem tanpa stok
          </p>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {PERIOD_OPTIONS.map((opt) => {
            const active = period === opt;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  setPeriod(opt);
                  setSelectedDateKey(null);
                }}
                className={`min-h-[34px] px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 border transition-colors ${
                  active
                    ? 'bg-[#432F2E] text-[#FEEFB6] border-[#432F2E]'
                    : 'bg-[#FFF9E3] text-[#432F2E] border-[#432F2E]/12 hover:bg-[#DCEAF2]'
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <p className="text-xs text-[#9c322b] bg-[#F5D6D3] px-3.5 py-2.5 rounded-xl">
          {error}
        </p>
      )}

      {/* Peringatan Harga Modal Masih 0 */}
      {zeroCostWarnings.length > 0 && (
        <div className="bg-[#F7E1BE]/75 rounded-2xl p-3.5 border border-[#432F2E]/15 flex items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <AlertTriangle className="w-4 h-4 text-[#432F2E] shrink-0 mt-0.5" />
            <div className="min-w-0 space-y-0.5">
              <p className="text-xs font-semibold text-[#432F2E]">
                {zeroCostWarnings.length} varian harga modalnya masih rp0
              </p>
              <p className="text-[11px] text-[#755C5A] truncate">
                {zeroCostWarnings
                  .slice(0, 3)
                  .map((w) => `${w.productName} (${w.duration})`)
                  .join(', ')}
                {zeroCostWarnings.length > 3 ? ', ...' : ''}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onGoToCatalog}
            className="min-h-[34px] px-3 py-1.5 rounded-xl bg-[#432F2E] text-[#FEEFB6] text-[11px] font-medium shrink-0 whitespace-nowrap"
          >
            isi modal
          </button>
        </div>
      )}

      {/* 6 Kartu Metrik */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {/* 1. Saldo Kas Riil */}
        <div className="bg-[#432F2E] text-[#FEEFB6] rounded-2xl p-3.5 border border-[#432F2E] space-y-1">
          <p className="text-[11px] text-[#FEEFB6]/80">saldo kas riil</p>
          <p className="text-base font-semibold tabular-nums">
            {formatRupiah(summary.saldoKasRiil)}
          </p>
          <p className="text-[10px] text-[#C3DAE8]">akumulasi kas bersih</p>
        </div>

        {/* 2. Total Omzet */}
        <div className="bg-[#FFF9E3] rounded-2xl p-3.5 border border-[#432F2E]/12 space-y-1">
          <p className="text-[11px] text-[#755C5A]">total omzet</p>
          <p className="text-base font-semibold text-[#432F2E] tabular-nums">
            {formatRupiah(summary.omzet)}
          </p>
          <p className="text-[10px] text-[#755C5A]">pesanan lunas</p>
        </div>

        {/* 3. Total HPP */}
        <div className="bg-[#FFF9E3] rounded-2xl p-3.5 border border-[#432F2E]/12 space-y-1">
          <p className="text-[11px] text-[#755C5A]">total hpp</p>
          <p className="text-base font-semibold text-[#432F2E] tabular-nums">
            {formatRupiah(summary.hpp)}
          </p>
          <p className="text-[10px] text-[#755C5A]">modal supplier</p>
        </div>

        {/* 4. Laba Kotor */}
        <div className="bg-[#DCEAF2] rounded-2xl p-3.5 border border-[#432F2E]/10 space-y-1">
          <p className="text-[11px] text-[#755C5A]">laba kotor</p>
          <p className="text-base font-semibold text-[#432F2E] tabular-nums">
            {formatRupiah(summary.labaKotor)}
          </p>
          <p className="text-[10px] text-[#755C5A]">omzet - hpp</p>
        </div>

        {/* 5. Laba Bersih */}
        <div className="bg-[#C3DAE8] rounded-2xl p-3.5 border border-[#432F2E]/12 space-y-1">
          <p className="text-[11px] text-[#432F2E]/80">laba bersih</p>
          <p className="text-base font-semibold text-[#432F2E] tabular-nums">
            {formatRupiah(summary.labaBersih)}
          </p>
          <p className="text-[10px] text-[#432F2E]/75">
            potong biaya {formatShortPrice(summary.totalBiayaOperasional)}
          </p>
        </div>

        {/* 6. Pending Belum Cair (Kartu Terpisah, Warna Berbeda) */}
        <div className="bg-[#F5D6D3] rounded-2xl p-3.5 border border-[#432F2E]/15 space-y-1">
          <p className="text-[11px] text-[#432F2E]/80">pending belum cair</p>
          <p className="text-base font-semibold text-[#432F2E] tabular-nums">
            {formatRupiah(summary.pendingBelumCair)}
          </p>
          <p className="text-[10px] text-[#755C5A]">tidak masuk kas</p>
        </div>
      </div>

      {/* Grafik Batang Sederhana: Omzet & Laba Bersih per Hari */}
      <div className="bg-[#FFF9E3] rounded-2xl p-4 border border-[#432F2E]/12 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[#432F2E]">
              omzet & laba bersih harian
            </h2>
            {activeChartPoint && (
              <p className="text-[11px] text-[#755C5A] tabular-nums">
                {activeChartPoint.label}: omzet{' '}
                {formatRupiah(activeChartPoint.omzet)} · laba bersih{' '}
                {formatRupiah(activeChartPoint.labaBersih)}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2.5 text-[10px] text-[#432F2E] shrink-0">
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#C3DAE8] border border-[#432F2E]/20" />
              omzet
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#432F2E]" />
              laba bersih
            </span>
          </div>
        </div>

        {dailySeries.length === 0 ? (
          <p className="text-xs text-[#755C5A] py-6 text-center">
            belum ada transaksi lunas atau biaya di periode ini.
          </p>
        ) : (
          <div className="overflow-x-auto no-scrollbar pt-2">
            <div className="flex items-end gap-3 min-w-full h-36 px-1">
              {dailySeries.map((point) => {
                const omzetH = Math.max(
                  4,
                  Math.round((point.omzet / maxChartValue) * 100),
                );
                const netH = Math.max(
                  4,
                  Math.round((Math.max(0, point.labaBersih) / maxChartValue) * 100),
                );
                const isSelected = activeChartPoint?.dateKey === point.dateKey;

                return (
                  <button
                    key={point.dateKey}
                    type="button"
                    onClick={() => setSelectedDateKey(point.dateKey)}
                    className={`flex-1 min-w-[44px] flex flex-col items-center gap-1.5 py-1 rounded-xl transition-colors ${
                      isSelected ? 'bg-[#FEEFB6]/80' : 'hover:bg-[#FEEFB6]/45'
                    }`}
                  >
                    <div className="w-full h-24 flex items-end justify-center gap-1 px-1">
                      <div
                        className="w-3 rounded-t-md bg-[#C3DAE8] border border-[#432F2E]/15 transition-all"
                        style={{height: `${omzetH}%`}}
                        title={`omzet ${formatRupiah(point.omzet)}`}
                      />
                      <div
                        className={`w-3 rounded-t-md transition-all ${
                          point.labaBersih < 0 ? 'bg-[#D9827C]' : 'bg-[#432F2E]'
                        }`}
                        style={{height: `${netH}%`}}
                        title={`laba bersih ${formatRupiah(point.labaBersih)}`}
                      />
                    </div>
                    <span className="text-[10px] text-[#755C5A] tabular-nums whitespace-nowrap">
                      {point.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Modal Awal & Biaya Operasional */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Modal Awal */}
        <div className="bg-[#DCEAF2]/80 rounded-2xl p-4 border border-[#432F2E]/10 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[#432F2E]">modal awal</h2>
              <p className="text-[11px] text-[#755C5A]">
                suntikan kas ({formatRupiah(summary.totalModalAwal)})
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setModalForm({
                  mode: 'create',
                  tanggal: todayKey,
                  jumlah: '',
                  catatan: '',
                })
              }
              className="min-h-[34px] px-3 py-1.5 rounded-xl bg-[#432F2E] text-[#FEEFB6] text-[11px] font-medium inline-flex items-center gap-1 shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>tambah</span>
            </button>
          </div>

          {filteredModalAwal.length === 0 ? (
            <p className="text-xs text-[#755C5A] py-2">
              belum ada catatan modal awal pada periode ini.
            </p>
          ) : (
            <div className="space-y-2">
              {filteredModalAwal.map((item) => (
                <div
                  key={item.id}
                  className="bg-[#FFF9E3] rounded-xl px-3 py-2.5 border border-[#432F2E]/10 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#432F2E] tabular-nums">
                      {formatRupiah(item.jumlah)}
                    </p>
                    <p className="text-[11px] text-[#755C5A] truncate">
                      {item.tanggal}
                      {item.catatan ? ` · ${item.catatan}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      aria-label="edit modal awal"
                      onClick={() =>
                        setModalForm({
                          mode: 'edit',
                          id: item.id,
                          tanggal: item.tanggal,
                          jumlah: String(item.jumlah),
                          catatan: item.catatan,
                        })
                      }
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-[#432F2E] hover:bg-[#DCEAF2]"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>

                    {confirmDeleteId === item.id ? (
                      <button
                        type="button"
                        onClick={() => handleDeleteModalAwal(item.id)}
                        className="px-2 py-1 rounded-lg bg-[#432F2E] text-[#FEEFB6] text-[10px]"
                      >
                        yakin
                      </button>
                    ) : (
                      <button
                        type="button"
                        aria-label="hapus modal awal"
                        onClick={() => setConfirmDeleteId(item.id)}
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-[#755C5A] hover:text-[#432F2E] hover:bg-[#F5D6D3]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Biaya Operasional */}
        <div className="bg-[#FFF9E3] rounded-2xl p-4 border border-[#432F2E]/12 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[#432F2E]">
                biaya operasional
              </h2>
              <p className="text-[11px] text-[#755C5A]">
                total periode ({formatRupiah(summary.totalBiayaOperasional)})
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setBiayaForm({
                  mode: 'create',
                  tanggal: todayKey,
                  kategori: 'iklan',
                  jumlah: '',
                  catatan: '',
                })
              }
              className="min-h-[34px] px-3 py-1.5 rounded-xl bg-[#432F2E] text-[#FEEFB6] text-[11px] font-medium inline-flex items-center gap-1 shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>tambah</span>
            </button>
          </div>

          {filteredBiaya.length === 0 ? (
            <p className="text-xs text-[#755C5A] py-2">
              belum ada biaya operasional pada periode ini.
            </p>
          ) : (
            <div className="space-y-2">
              {filteredBiaya.map((item) => (
                <div
                  key={item.id}
                  className="bg-[#FFFDF5] rounded-xl px-3 py-2.5 border border-[#432F2E]/10 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#432F2E] tabular-nums">
                      {item.kategori} · {formatRupiah(item.jumlah)}
                    </p>
                    <p className="text-[11px] text-[#755C5A] truncate">
                      {item.tanggal}
                      {item.catatan ? ` · ${item.catatan}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      aria-label="edit biaya"
                      onClick={() =>
                        setBiayaForm({
                          mode: 'edit',
                          id: item.id,
                          tanggal: item.tanggal,
                          kategori: item.kategori,
                          jumlah: String(item.jumlah),
                          catatan: item.catatan,
                        })
                      }
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-[#432F2E] hover:bg-[#DCEAF2]"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>

                    {confirmDeleteId === item.id ? (
                      <button
                        type="button"
                        onClick={() => handleDeleteBiaya(item.id)}
                        className="px-2 py-1 rounded-lg bg-[#432F2E] text-[#FEEFB6] text-[10px]"
                      >
                        yakin
                      </button>
                    ) : (
                      <button
                        type="button"
                        aria-label="hapus biaya"
                        onClick={() => setConfirmDeleteId(item.id)}
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-[#755C5A] hover:text-[#432F2E] hover:bg-[#F5D6D3]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Tabel Ringkas Riwayat Pemasukan Pesanan Lunas */}
      <div className="bg-[#FFF9E3] rounded-2xl p-4 border border-[#432F2E]/12 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-[#432F2E]">
            riwayat pemasukan lunas
          </h2>
          <span className="text-[11px] text-[#755C5A] tabular-nums">
            {paidOrderRows.length} transaksi
          </span>
        </div>

        {paidOrderRows.length === 0 ? (
          <p className="text-xs text-[#755C5A] py-3 text-center">
            belum ada pesanan lunas pada periode ini.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#432F2E]/12 text-[11px] text-[#755C5A]">
                  <th className="py-2 pr-3 font-medium">tanggal</th>
                  <th className="py-2 pr-3 font-medium">item</th>
                  <th className="py-2 pr-3 font-medium text-right">harga jual</th>
                  <th className="py-2 pr-3 font-medium text-right">modal</th>
                  <th className="py-2 font-medium text-right">laba</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#432F2E]/8">
                {paidOrderRows.map((row) => (
                  <tr key={row.id}>
                    <td className="py-2.5 pr-3 text-[#755C5A] whitespace-nowrap tabular-nums">
                      {row.dateLabel}
                    </td>
                    <td className="py-2.5 pr-3 text-[#432F2E] max-w-[180px] truncate">
                      {row.itemSummary}
                    </td>
                    <td className="py-2.5 pr-3 text-right text-[#432F2E] whitespace-nowrap tabular-nums">
                      {formatRupiah(row.hargaJual)}
                    </td>
                    <td className="py-2.5 pr-3 text-right text-[#755C5A] whitespace-nowrap tabular-nums">
                      {formatRupiah(row.hargaModal)}
                    </td>
                    <td className="py-2.5 text-right font-semibold text-[#432F2E] whitespace-nowrap tabular-nums">
                      {formatRupiah(row.laba)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Form: Modal Awal */}
      {modalForm && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#432F2E]/35 backdrop-blur-[2px] p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveModalAwal}
            className="w-full sm:max-w-sm bg-[#FFF9E3] rounded-t-3xl sm:rounded-3xl p-5 border border-[#432F2E]/12 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#432F2E]">
                {modalForm.mode === 'create' ? 'tambah modal awal' : 'edit modal awal'}
              </h2>
              <button
                type="button"
                onClick={() => setModalForm(null)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#432F2E] hover:bg-[#FEEFB6]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium mb-1">tanggal</label>
                <input
                  type="date"
                  required
                  value={modalForm.tanggal}
                  onChange={(e) =>
                    setModalForm({...modalForm, tanggal: e.target.value})
                  }
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#FFFDF5] border border-[#432F2E]/15 text-xs tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  jumlah (rp)
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={modalForm.jumlah}
                  onChange={(e) =>
                    setModalForm({...modalForm, jumlah: e.target.value})
                  }
                  placeholder="100000"
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#FFFDF5] border border-[#432F2E]/15 text-xs tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">catatan</label>
                <input
                  type="text"
                  value={modalForm.catatan}
                  onChange={(e) =>
                    setModalForm({...modalForm, catatan: e.target.value})
                  }
                  placeholder="contoh: suntikan modal awal benya"
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#FFFDF5] border border-[#432F2E]/15 text-xs"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full min-h-[44px] rounded-xl bg-[#432F2E] text-[#FEEFB6] text-xs font-medium"
            >
              {saving ? 'menyimpan...' : 'simpan modal awal'}
            </button>
          </form>
        </div>
      )}

      {/* Modal Form: Biaya Operasional */}
      {biayaForm && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#432F2E]/35 backdrop-blur-[2px] p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveBiaya}
            className="w-full sm:max-w-sm bg-[#FFF9E3] rounded-t-3xl sm:rounded-3xl p-5 border border-[#432F2E]/12 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#432F2E]">
                {biayaForm.mode === 'create'
                  ? 'tambah biaya operasional'
                  : 'edit biaya operasional'}
              </h2>
              <button
                type="button"
                onClick={() => setBiayaForm(null)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#432F2E] hover:bg-[#FEEFB6]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-medium mb-1">tanggal</label>
                  <input
                    type="date"
                    required
                    value={biayaForm.tanggal}
                    onChange={(e) =>
                      setBiayaForm({...biayaForm, tanggal: e.target.value})
                    }
                    className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#FFFDF5] border border-[#432F2E]/15 text-xs tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">
                    kategori
                  </label>
                  <select
                    value={biayaForm.kategori}
                    onChange={(e) =>
                      setBiayaForm({
                        ...biayaForm,
                        kategori: e.target.value as BiayaKategori,
                      })
                    }
                    className="w-full min-h-[40px] px-2.5 py-2 rounded-xl bg-[#FFFDF5] border border-[#432F2E]/15 text-xs"
                  >
                    {BIAYA_KATEGORI_OPTIONS.map((kat) => (
                      <option key={kat} value={kat}>
                        {kat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  jumlah (rp)
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={biayaForm.jumlah}
                  onChange={(e) =>
                    setBiayaForm({...biayaForm, jumlah: e.target.value})
                  }
                  placeholder="25000"
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#FFFDF5] border border-[#432F2E]/15 text-xs tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">catatan</label>
                <input
                  type="text"
                  value={biayaForm.catatan}
                  onChange={(e) =>
                    setBiayaForm({...biayaForm, catatan: e.target.value})
                  }
                  placeholder="contoh: paket data admin"
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#FFFDF5] border border-[#432F2E]/15 text-xs"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full min-h-[44px] rounded-xl bg-[#432F2E] text-[#FEEFB6] text-xs font-medium"
            >
              {saving ? 'menyimpan...' : 'simpan biaya'}
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
