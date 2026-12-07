import {Clock, Edit3, Plus, Smartphone, Trash2, X} from 'lucide-react';
import {useState, type FormEvent} from 'react';
import {
  quickUpdateOrderStatus,
  updateOrderWithItems,
} from '../../services/adminService';
import type {
  OrderItemRecord,
  OrderProgressStatus,
  OrderRecord,
  PaymentStatus,
} from '../../types/store';
import {formatOrderTimestamp, formatRupiah} from '../../utils/format';

interface AdminOrdersManagerProps {
  orders: OrderRecord[];
  onRefresh: () => Promise<void>;
}

const PROGRESS_OPTIONS: OrderProgressStatus[] = [
  'baru',
  'diproses',
  'selesai',
  'dibatalkan',
];

const PAYMENT_OPTIONS: PaymentStatus[] = ['pending', 'lunas', 'dibatalkan'];

export function AdminOrdersManager({
  orders,
  onRefresh,
}: AdminOrdersManagerProps) {
  const [filterStatus, setFilterStatus] = useState<'semua' | OrderProgressStatus>(
    'semua',
  );
  const [editingOrder, setEditingOrder] = useState<{
    orderId: string;
    status_pesanan: OrderProgressStatus;
    status_pembayaran: PaymentStatus;
    tipe_perangkat: string;
    merk_perangkat: string;
    domisili: string;
    catatan: string;
    items: Omit<OrderItemRecord, 'order_id'>[];
  } | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filteredOrders =
    filterStatus === 'semua'
      ? orders
      : orders.filter((o) => o.status_pesanan === filterStatus);

  const handleQuickStatus = async (
    orderId: string,
    patch: {
      status_pesanan?: OrderProgressStatus;
      status_pembayaran?: PaymentStatus;
    },
  ) => {
    setError(null);
    try {
      await quickUpdateOrderStatus(orderId, patch);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'gagal ubah status');
    }
  };

  const openEditor = (order: OrderRecord) => {
    setEditingOrder({
      orderId: order.id,
      status_pesanan: order.status_pesanan,
      status_pembayaran: order.status_pembayaran,
      tipe_perangkat: order.tipe_perangkat || '',
      merk_perangkat: order.merk_perangkat || '',
      domisili: order.domisili || '',
      catatan: order.catatan || '',
      items: order.order_items.map((item) => ({
        id: item.id,
        nama_produk: item.nama_produk,
        nama_paket: item.nama_paket,
        durasi: item.durasi || '',
        qty: item.qty,
        harga_jual: item.harga_jual,
        harga_modal: item.harga_modal,
      })),
    });
  };

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingOrder || saving) return;
    setSaving(true);
    setError(null);
    try {
      await updateOrderWithItems(editingOrder);
      setEditingOrder(null);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'gagal simpan pesanan');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="space-y-4">
      <div className="space-y-2.5">
        <div>
          <h1 className="text-base font-semibold text-[#432F2E]">
            riwayat pesanan
          </h1>
          <p className="text-[11px] text-[#755C5A]">
            pesanan terbaru muncul otomatis di paling atas
          </p>
        </div>

        {/* Filter Status Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {(['semua', ...PROGRESS_OPTIONS] as const).map((status) => {
            const active = filterStatus === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setFilterStatus(status)}
                className={`min-h-[34px] px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 border transition-colors ${
                  active
                    ? 'bg-[#432F2E] text-[#FEEFB6] border-[#432F2E]'
                    : 'bg-[#FFF9E3] text-[#432F2E] border-[#432F2E]/12 hover:bg-[#DCEAF2]'
                }`}
              >
                {status}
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

      {filteredOrders.length === 0 ? (
        <div className="bg-[#FFF9E3] rounded-2xl p-6 border border-[#432F2E]/10 text-center">
          <p className="text-xs text-[#755C5A]">
            belum ada pesanan di kategori ini.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredOrders.map((order) => {
            const totalJual = order.order_items.reduce(
              (sum, it) => sum + it.harga_jual * it.qty,
              0,
            );
            const totalModal = order.order_items.reduce(
              (sum, it) => sum + it.harga_modal * it.qty,
              0,
            );
            const hasDevice =
              order.tipe_perangkat || order.merk_perangkat || order.domisili;

            return (
              <div
                key={order.id}
                className="bg-[#FFF9E3] rounded-2xl p-4 border border-[#432F2E]/12 shadow-xs space-y-3"
              >
                {/* Header: Jam order + Edit */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-[#432F2E]">
                    <Clock className="w-3.5 h-3.5 text-[#755C5A]" />
                    <span className="tabular-nums">
                      {formatOrderTimestamp(order.dibuat_pada)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => openEditor(order)}
                    className="min-h-[32px] px-2.5 py-1 rounded-lg bg-[#DCEAF2] text-[#432F2E] text-[11px] font-medium inline-flex items-center gap-1 hover:bg-[#C3DAE8]"
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>edit pesanan</span>
                  </button>
                </div>

                {/* Items */}
                <div className="space-y-1.5 pt-2 border-t border-[#432F2E]/8">
                  {order.order_items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-[#432F2E]">
                          {item.nama_produk} · {item.nama_paket}
                          {item.durasi ? ` (${item.durasi})` : ''} x{item.qty}
                        </p>
                        <p className="text-[11px] text-[#755C5A] tabular-nums">
                          modal: {formatRupiah(item.harga_modal * item.qty)}
                        </p>
                      </div>
                      <span className="font-semibold text-[#432F2E] tabular-nums shrink-0">
                        {formatRupiah(item.harga_jual * item.qty)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Totals */}
                <div className="pt-2 border-t border-[#432F2E]/8 flex items-center justify-between text-xs tabular-nums">
                  <span className="text-[#755C5A]">
                    total modal:{' '}
                    <strong className="font-semibold text-[#432F2E]">
                      {formatRupiah(totalModal)}
                    </strong>
                  </span>
                  <span className="text-[#755C5A]">
                    total jual:{' '}
                    <strong className="font-semibold text-[#432F2E]">
                      {formatRupiah(totalJual)}
                    </strong>
                  </span>
                </div>

                {/* Device Info */}
                {(hasDevice || order.catatan) && (
                  <div className="bg-[#DCEAF2]/65 rounded-xl px-3 py-2 text-[11px] text-[#432F2E] space-y-0.5">
                    {hasDevice && (
                      <div className="flex items-center gap-1.5">
                        <Smartphone className="w-3 h-3 text-[#755C5A] shrink-0" />
                        <span>
                          {[
                            order.tipe_perangkat,
                            order.merk_perangkat,
                            order.domisili,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </span>
                      </div>
                    )}
                    {order.catatan && (
                      <p className="text-[#755C5A]">catatan: {order.catatan}</p>
                    )}
                  </div>
                )}

                {/* Quick Status Controls */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div>
                    <label className="block text-[10px] text-[#755C5A] mb-1">
                      status pesanan
                    </label>
                    <select
                      value={order.status_pesanan}
                      onChange={(e) =>
                        handleQuickStatus(order.id, {
                          status_pesanan: e.target.value as OrderProgressStatus,
                        })
                      }
                      className="w-full min-h-[36px] px-2.5 py-1 rounded-xl bg-[#FFFDF5] border border-[#432F2E]/15 text-xs font-medium text-[#432F2E]"
                    >
                      {PROGRESS_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] text-[#755C5A] mb-1">
                      status pembayaran
                    </label>
                    <select
                      value={order.status_pembayaran}
                      onChange={(e) =>
                        handleQuickStatus(order.id, {
                          status_pembayaran: e.target.value as PaymentStatus,
                        })
                      }
                      className="w-full min-h-[36px] px-2.5 py-1 rounded-xl bg-[#FFFDF5] border border-[#432F2E]/15 text-xs font-medium text-[#432F2E]"
                    >
                      {PAYMENT_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Edit Order Bottom Sheet / Modal */}
      {editingOrder && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#432F2E]/35 backdrop-blur-[2px] p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveEdit}
            className="w-full sm:max-w-lg bg-[#FFF9E3] rounded-t-3xl sm:rounded-3xl border border-[#432F2E]/12 shadow-xl max-h-[88dvh] flex flex-col overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-[#432F2E]/10 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#432F2E]">
                edit detail pesanan
              </h2>
              <button
                type="button"
                onClick={() => setEditingOrder(null)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#432F2E] hover:bg-[#FEEFB6]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 py-4 overflow-y-auto space-y-4">
              {/* Status */}
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-medium mb-1">
                    status pesanan
                  </label>
                  <select
                    value={editingOrder.status_pesanan}
                    onChange={(e) =>
                      setEditingOrder({
                        ...editingOrder,
                        status_pesanan: e.target.value as OrderProgressStatus,
                      })
                    }
                    className="w-full min-h-[38px] px-2.5 py-1.5 rounded-xl bg-[#FFFDF5] border border-[#432F2E]/15 text-xs"
                  >
                    {PROGRESS_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium mb-1">
                    status pembayaran
                  </label>
                  <select
                    value={editingOrder.status_pembayaran}
                    onChange={(e) =>
                      setEditingOrder({
                        ...editingOrder,
                        status_pembayaran: e.target.value as PaymentStatus,
                      })
                    }
                    className="w-full min-h-[38px] px-2.5 py-1.5 rounded-xl bg-[#FFFDF5] border border-[#432F2E]/15 text-xs"
                  >
                    {PAYMENT_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Items list */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#432F2E]">
                    daftar item
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingOrder({
                        ...editingOrder,
                        items: [
                          ...editingOrder.items,
                          {
                            id: `new-${Date.now()}`,
                            nama_produk: '',
                            nama_paket: '',
                            durasi: '',
                            qty: 1,
                            harga_jual: 0,
                            harga_modal: 0,
                          },
                        ],
                      })
                    }
                    className="px-2.5 py-1 rounded-lg bg-[#C3DAE8] text-[#432F2E] text-[11px] font-medium inline-flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    <span>tambah item</span>
                  </button>
                </div>

                {editingOrder.items.map((item, idx) => (
                  <div
                    key={item.id}
                    className="bg-[#FFFDF5] rounded-2xl p-3 border border-[#432F2E]/12 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-[#755C5A]">
                        item {idx + 1}
                      </span>
                      {editingOrder.items.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setEditingOrder({
                              ...editingOrder,
                              items: editingOrder.items.filter((_, i) => i !== idx),
                            })
                          }
                          className="text-[#755C5A] hover:text-[#432F2E]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        required
                        placeholder="nama produk"
                        value={item.nama_produk}
                        onChange={(e) => {
                          const next = [...editingOrder.items];
                          next[idx] = {...item, nama_produk: e.target.value};
                          setEditingOrder({...editingOrder, items: next});
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-[#FFF9E3] border border-[#432F2E]/12 text-xs"
                      />
                      <input
                        type="text"
                        required
                        placeholder="nama paket"
                        value={item.nama_paket}
                        onChange={(e) => {
                          const next = [...editingOrder.items];
                          next[idx] = {...item, nama_paket: e.target.value};
                          setEditingOrder({...editingOrder, items: next});
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-[#FFF9E3] border border-[#432F2E]/12 text-xs"
                      />
                    </div>

                    <div className="grid grid-cols-4 gap-2">
                      <input
                        type="text"
                        placeholder="durasi"
                        value={item.durasi}
                        onChange={(e) => {
                          const next = [...editingOrder.items];
                          next[idx] = {...item, durasi: e.target.value};
                          setEditingOrder({...editingOrder, items: next});
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-[#FFF9E3] border border-[#432F2E]/12 text-xs"
                      />
                      <input
                        type="number"
                        min={1}
                        required
                        placeholder="qty"
                        value={item.qty}
                        onChange={(e) => {
                          const next = [...editingOrder.items];
                          next[idx] = {...item, qty: Number(e.target.value) || 1};
                          setEditingOrder({...editingOrder, items: next});
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-[#FFF9E3] border border-[#432F2E]/12 text-xs tabular-nums"
                      />
                      <input
                        type="number"
                        min={0}
                        required
                        placeholder="jual"
                        value={item.harga_jual}
                        onChange={(e) => {
                          const next = [...editingOrder.items];
                          next[idx] = {
                            ...item,
                            harga_jual: Number(e.target.value) || 0,
                          };
                          setEditingOrder({...editingOrder, items: next});
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-[#FFF9E3] border border-[#432F2E]/12 text-xs tabular-nums"
                      />
                      <input
                        type="number"
                        min={0}
                        required
                        placeholder="modal"
                        value={item.harga_modal}
                        onChange={(e) => {
                          const next = [...editingOrder.items];
                          next[idx] = {
                            ...item,
                            harga_modal: Number(e.target.value) || 0,
                          };
                          setEditingOrder({...editingOrder, items: next});
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-[#FFF9E3] border border-[#432F2E]/12 text-xs tabular-nums"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Device & Notes */}
              <div className="space-y-2">
                <span className="text-xs font-semibold text-[#432F2E]">
                  info perangkat & catatan
                </span>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="tipe perangkat"
                    value={editingOrder.tipe_perangkat}
                    onChange={(e) =>
                      setEditingOrder({
                        ...editingOrder,
                        tipe_perangkat: e.target.value,
                      })
                    }
                    className="px-2.5 py-2 rounded-xl bg-[#FFFDF5] border border-[#432F2E]/12 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="merk"
                    value={editingOrder.merk_perangkat}
                    onChange={(e) =>
                      setEditingOrder({
                        ...editingOrder,
                        merk_perangkat: e.target.value,
                      })
                    }
                    className="px-2.5 py-2 rounded-xl bg-[#FFFDF5] border border-[#432F2E]/12 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="domisili"
                    value={editingOrder.domisili}
                    onChange={(e) =>
                      setEditingOrder({...editingOrder, domisili: e.target.value})
                    }
                    className="px-2.5 py-2 rounded-xl bg-[#FFFDF5] border border-[#432F2E]/12 text-xs"
                  />
                </div>
                <input
                  type="text"
                  placeholder="catatan admin (opsional)"
                  value={editingOrder.catatan}
                  onChange={(e) =>
                    setEditingOrder({...editingOrder, catatan: e.target.value})
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#FFFDF5] border border-[#432F2E]/12 text-xs"
                />
              </div>
            </div>

            <div className="px-5 py-3.5 bg-[#FFFDF5] border-t border-[#432F2E]/10">
              <button
                type="submit"
                disabled={saving}
                className="w-full min-h-[44px] rounded-xl bg-[#432F2E] text-[#FEEFB6] text-xs font-medium"
              >
                {saving ? 'menyimpan...' : 'simpan perubahan'}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
