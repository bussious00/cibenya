import {
  ChevronDown,
  ChevronUp,
  Edit3,
  Plus,
  Power,
  Trash2,
  X,
} from 'lucide-react';
import {useState, type FormEvent} from 'react';
import {
  createProduct,
  createVariant,
  deleteProduct,
  deleteVariant,
  updateProduct,
  updateVariant,
  type AdminProductWithVariants,
} from '../../services/adminService';
import type {DbVariantRow} from '../../types/store';
import {formatRupiah} from '../../utils/format';

interface AdminCatalogManagerProps {
  products: AdminProductWithVariants[];
  onRefresh: () => Promise<void>;
}

const TINT_OPTIONS = [
  '#F5D6D3',
  '#D8EBE5',
  '#D8EBD8',
  '#F7E1BE',
  '#DCE4F5',
  '#F2DCE8',
  '#E5DFF2',
];

export function AdminCatalogManager({
  products,
  onRefresh,
}: AdminCatalogManagerProps) {
  const [expandedId, setExpandedId] = useState<string | null>(
    products[0]?.id ?? null,
  );
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Product modal state
  const [productModal, setProductModal] = useState<{
    mode: 'create' | 'edit';
    id?: string;
    nama: string;
    kategori: string;
    badge_tint: string;
    monogram: string;
    aktif: boolean;
  } | null>(null);

  // Variant modal state
  const [variantModal, setVariantModal] = useState<{
    mode: 'create' | 'edit';
    id?: string;
    product_id: string;
    productName: string;
    nama_paket: string;
    durasi: string;
    harga_jual: string;
    harga_modal: string;
    aktif: boolean;
  } | null>(null);

  const handleToggleProduct = async (p: AdminProductWithVariants) => {
    setBusyId(p.id);
    setError(null);
    try {
      await updateProduct(p.id, {aktif: !p.aktif});
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'gagal ubah status produk');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    setBusyId(id);
    setError(null);
    try {
      await deleteProduct(id);
      setConfirmDeleteId(null);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'gagal hapus produk');
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleVariant = async (v: DbVariantRow) => {
    setBusyId(v.id);
    setError(null);
    try {
      await updateVariant(v.id, {aktif: !v.aktif});
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'gagal ubah status varian');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteVariant = async (id: string) => {
    setBusyId(id);
    setError(null);
    try {
      await deleteVariant(id);
      setConfirmDeleteId(null);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'gagal hapus varian');
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (!productModal) return;
    setBusyId('product-modal');
    setError(null);
    try {
      if (productModal.mode === 'create') {
        await createProduct({
          nama: productModal.nama,
          kategori: productModal.kategori,
          badge_tint: productModal.badge_tint,
          monogram: productModal.monogram,
          aktif: productModal.aktif,
          urutan: products.length + 1,
        });
      } else if (productModal.id) {
        await updateProduct(productModal.id, {
          nama: productModal.nama,
          kategori: productModal.kategori,
          badge_tint: productModal.badge_tint,
          monogram: productModal.monogram,
          aktif: productModal.aktif,
        });
      }
      setProductModal(null);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'gagal simpan produk');
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveVariant = async (e: FormEvent) => {
    e.preventDefault();
    if (!variantModal) return;
    setBusyId('variant-modal');
    setError(null);
    try {
      const hargaJual = Number(variantModal.harga_jual) || 0;
      const hargaModal = Number(variantModal.harga_modal) || 0;
      const parent = products.find((p) => p.id === variantModal.product_id);

      if (variantModal.mode === 'create') {
        await createVariant({
          product_id: variantModal.product_id,
          nama_paket: variantModal.nama_paket,
          durasi: variantModal.durasi,
          harga_jual: hargaJual,
          harga_modal: hargaModal,
          aktif: variantModal.aktif,
          urutan: (parent?.variants.length ?? 0) + 1,
        });
      } else if (variantModal.id) {
        await updateVariant(variantModal.id, {
          nama_paket: variantModal.nama_paket,
          durasi: variantModal.durasi,
          harga_jual: hargaJual,
          harga_modal: hargaModal,
          aktif: variantModal.aktif,
        });
      }
      setVariantModal(null);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'gagal simpan varian');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-base font-semibold text-[#432F2E]">kelola katalog</h1>
          <p className="text-[11px] text-[#755C5A]">
            atur produk, varian, harga jual, harga modal & status aktif
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            setProductModal({
              mode: 'create',
              nama: '',
              kategori: 'streaming',
              badge_tint: '#DCEAF2',
              monogram: '',
              aktif: true,
            })
          }
          className="min-h-[38px] px-3.5 py-2 rounded-xl bg-[#432F2E] text-[#FEEFB6] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#352423] active:scale-[0.98] transition-all shrink-0 whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>produk</span>
        </button>
      </div>

      {error && (
        <p className="text-xs text-[#9c322b] bg-[#F5D6D3] px-3.5 py-2.5 rounded-xl">
          {error}
        </p>
      )}

      <div className="space-y-3">
        {products.map((product) => {
          const isExpanded = expandedId === product.id;
          const activeVariantCount = product.variants.filter((v) => v.aktif).length;

          return (
            <div
              key={product.id}
              className={`rounded-2xl border border-[#432F2E]/12 overflow-hidden transition-colors ${
                product.aktif ? 'bg-[#FFF9E3]' : 'bg-[#FFF9E3]/55 opacity-80'
              }`}
            >
              {/* Product Row */}
              <div className="p-3.5 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setExpandedId(isExpanded ? null : product.id)}
                  className="flex items-center gap-2.5 min-w-0 text-left flex-1"
                >
                  <span
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-semibold text-[#432F2E] border border-[#432F2E]/10 shrink-0"
                    style={{backgroundColor: product.badge_tint || '#DCEAF2'}}
                  >
                    {product.monogram || product.nama.slice(0, 2)}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-semibold text-[#432F2E] truncate">
                        {product.nama}
                      </span>
                      <span className="text-[11px] text-[#755C5A]">
                        · {product.kategori}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#755C5A] tabular-nums">
                      {activeVariantCount}/{product.variants.length} varian aktif
                    </p>
                  </div>
                </button>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={busyId === product.id}
                    onClick={() => handleToggleProduct(product)}
                    className={`min-h-[32px] px-2.5 py-1 rounded-lg text-[11px] font-medium inline-flex items-center gap-1 border transition-colors ${
                      product.aktif
                        ? 'bg-[#C3DAE8] text-[#432F2E] border-[#432F2E]/15'
                        : 'bg-[#FEEFB6] text-[#755C5A] border-[#432F2E]/15'
                    }`}
                  >
                    <Power className="w-3 h-3" />
                    <span>{product.aktif ? 'aktif' : 'nonaktif'}</span>
                  </button>

                  <button
                    type="button"
                    aria-label={`edit ${product.nama}`}
                    onClick={() =>
                      setProductModal({
                        mode: 'edit',
                        id: product.id,
                        nama: product.nama,
                        kategori: product.kategori,
                        badge_tint: product.badge_tint || '#DCEAF2',
                        monogram: product.monogram || '',
                        aktif: product.aktif,
                      })
                    }
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#432F2E] hover:bg-[#DCEAF2]"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>

                  {confirmDeleteId === product.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(product.id)}
                        className="px-2 py-1 rounded-lg bg-[#432F2E] text-[#FEEFB6] text-[10px] font-medium"
                      >
                        hapus
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-1 rounded-lg bg-[#DCEAF2] text-[#432F2E] text-[10px]"
                      >
                        batal
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      aria-label={`hapus ${product.nama}`}
                      onClick={() => setConfirmDeleteId(product.id)}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-[#755C5A] hover:text-[#432F2E] hover:bg-[#F5D6D3]/60"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}

                  <button
                    type="button"
                    aria-label="buka varian"
                    onClick={() => setExpandedId(isExpanded ? null : product.id)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#432F2E] hover:bg-[#FEEFB6]"
                  >
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Expanded Variants */}
              {isExpanded && (
                <div className="px-3.5 pb-3.5 pt-2 border-t border-[#432F2E]/10 bg-[#FFFDF5]/70 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium text-[#755C5A]">
                      daftar varian
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setVariantModal({
                          mode: 'create',
                          product_id: product.id,
                          productName: product.nama,
                          nama_paket: '',
                          durasi: '',
                          harga_jual: '',
                          harga_modal: '0',
                          aktif: true,
                        })
                      }
                      className="px-2.5 py-1 rounded-lg bg-[#C3DAE8] text-[#432F2E] text-[11px] font-medium inline-flex items-center gap-1 hover:bg-[#b5d0e1]"
                    >
                      <Plus className="w-3 h-3" />
                      <span>tambah varian</span>
                    </button>
                  </div>

                  {product.variants.length === 0 ? (
                    <p className="text-xs text-[#755C5A] py-2">
                      belum ada varian untuk produk ini.
                    </p>
                  ) : (
                    <div className="space-y-1.5">
                      {product.variants.map((variant) => (
                        <div
                          key={variant.id}
                          className={`rounded-xl px-3 py-2 border border-[#432F2E]/10 flex items-center justify-between gap-2 ${
                            variant.aktif ? 'bg-[#FFF9E3]' : 'bg-[#FEEFB6]/45 opacity-75'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-[#432F2E] truncate">
                              {variant.nama_paket} · {variant.durasi}
                            </p>
                            <p className="text-[11px] text-[#755C5A] tabular-nums">
                              jual {formatRupiah(variant.harga_jual)} · modal{' '}
                              {formatRupiah(variant.harga_modal ?? 0)}
                            </p>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              disabled={busyId === variant.id}
                              onClick={() => handleToggleVariant(variant)}
                              className={`px-2 py-1 rounded-lg text-[10px] font-medium border ${
                                variant.aktif
                                  ? 'bg-[#C3DAE8] text-[#432F2E] border-[#432F2E]/12'
                                  : 'bg-[#FFFDF5] text-[#755C5A] border-[#432F2E]/12'
                              }`}
                            >
                              {variant.aktif ? 'aktif' : 'off'}
                            </button>

                            <button
                              type="button"
                              aria-label="edit varian"
                              onClick={() =>
                                setVariantModal({
                                  mode: 'edit',
                                  id: variant.id,
                                  product_id: product.id,
                                  productName: product.nama,
                                  nama_paket: variant.nama_paket,
                                  durasi: variant.durasi,
                                  harga_jual: String(variant.harga_jual),
                                  harga_modal: String(variant.harga_modal ?? 0),
                                  aktif: variant.aktif,
                                })
                              }
                              className="w-7 h-7 rounded-lg flex items-center justify-center text-[#432F2E] hover:bg-[#DCEAF2]"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>

                            {confirmDeleteId === variant.id ? (
                              <button
                                type="button"
                                onClick={() => handleDeleteVariant(variant.id)}
                                className="px-2 py-1 rounded-lg bg-[#432F2E] text-[#FEEFB6] text-[10px]"
                              >
                                yakin
                              </button>
                            ) : (
                              <button
                                type="button"
                                aria-label="hapus varian"
                                onClick={() => setConfirmDeleteId(variant.id)}
                                className="w-7 h-7 rounded-lg flex items-center justify-center text-[#755C5A] hover:text-[#432F2E] hover:bg-[#F5D6D3]/60"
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
              )}
            </div>
          );
        })}
      </div>

      {/* Product Modal */}
      {productModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#432F2E]/35 backdrop-blur-[2px] p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveProduct}
            className="w-full sm:max-w-md bg-[#FFF9E3] rounded-t-3xl sm:rounded-3xl p-5 border border-[#432F2E]/12 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#432F2E]">
                {productModal.mode === 'create' ? 'tambah produk baru' : 'edit produk'}
              </h2>
              <button
                type="button"
                onClick={() => setProductModal(null)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#432F2E] hover:bg-[#FEEFB6]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium mb-1">nama produk</label>
                <input
                  type="text"
                  required
                  value={productModal.nama}
                  onChange={(e) =>
                    setProductModal({...productModal, nama: e.target.value})
                  }
                  placeholder="contoh: spotify"
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#FFFDF5] border border-[#432F2E]/15 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-medium mb-1">kategori</label>
                  <input
                    type="text"
                    required
                    value={productModal.kategori}
                    onChange={(e) =>
                      setProductModal({...productModal, kategori: e.target.value})
                    }
                    placeholder="streaming / editing"
                    className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#FFFDF5] border border-[#432F2E]/15 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">
                    inisial ikon
                  </label>
                  <input
                    type="text"
                    maxLength={2}
                    value={productModal.monogram}
                    onChange={(e) =>
                      setProductModal({...productModal, monogram: e.target.value})
                    }
                    placeholder="sp"
                    className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#FFFDF5] border border-[#432F2E]/15 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1.5">warna badge</label>
                <div className="flex items-center gap-2">
                  {TINT_OPTIONS.map((tint) => (
                    <button
                      key={tint}
                      type="button"
                      onClick={() =>
                        setProductModal({...productModal, badge_tint: tint})
                      }
                      className={`w-7 h-7 rounded-full border ${
                        productModal.badge_tint === tint
                          ? 'border-[#432F2E] ring-2 ring-[#432F2E]/25'
                          : 'border-[#432F2E]/15'
                      }`}
                      style={{backgroundColor: tint}}
                    />
                  ))}
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={busyId === 'product-modal'}
              className="w-full min-h-[44px] rounded-xl bg-[#432F2E] text-[#FEEFB6] text-xs font-medium"
            >
              {busyId === 'product-modal' ? 'menyimpan...' : 'simpan produk'}
            </button>
          </form>
        </div>
      )}

      {/* Variant Modal */}
      {variantModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#432F2E]/35 backdrop-blur-[2px] p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveVariant}
            className="w-full sm:max-w-md bg-[#FFF9E3] rounded-t-3xl sm:rounded-3xl p-5 border border-[#432F2E]/12 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-[#432F2E]">
                  {variantModal.mode === 'create' ? 'tambah varian' : 'edit varian'}
                </h2>
                <p className="text-[11px] text-[#755C5A]">
                  {variantModal.productName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setVariantModal(null)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#432F2E] hover:bg-[#FEEFB6]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium mb-1">nama paket</label>
                <input
                  type="text"
                  required
                  value={variantModal.nama_paket}
                  onChange={(e) =>
                    setVariantModal({...variantModal, nama_paket: e.target.value})
                  }
                  placeholder="contoh: 1 profile 1 user"
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#FFFDF5] border border-[#432F2E]/15 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">durasi</label>
                <input
                  type="text"
                  required
                  value={variantModal.durasi}
                  onChange={(e) =>
                    setVariantModal({...variantModal, durasi: e.target.value})
                  }
                  placeholder="contoh: 1 bulan"
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#FFFDF5] border border-[#432F2E]/15 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-medium mb-1">
                    harga jual (rp)
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={variantModal.harga_jual}
                    onChange={(e) =>
                      setVariantModal({...variantModal, harga_jual: e.target.value})
                    }
                    placeholder="45000"
                    className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#FFFDF5] border border-[#432F2E]/15 text-xs tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">
                    harga modal (rp)
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={variantModal.harga_modal}
                    onChange={(e) =>
                      setVariantModal({...variantModal, harga_modal: e.target.value})
                    }
                    placeholder="0"
                    className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#FFFDF5] border border-[#432F2E]/15 text-xs tabular-nums"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={busyId === 'variant-modal'}
              className="w-full min-h-[44px] rounded-xl bg-[#432F2E] text-[#FEEFB6] text-xs font-medium"
            >
              {busyId === 'variant-modal' ? 'menyimpan...' : 'simpan varian'}
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
