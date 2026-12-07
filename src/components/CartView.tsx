import {
  CheckCircle2,
  ExternalLink,
  Loader2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import {useState} from 'react';
import {submitCheckoutOrder} from '../services/storeService';
import type {CartItem, DeviceInfo} from '../types/store';
import {
  buildWhatsappCheckoutUrl,
  formatOrderTimestamp,
  formatRupiah,
  formatShortPrice,
} from '../utils/format';

interface CartViewProps {
  items: CartItem[];
  totalPrice: number;
  deviceInfo: DeviceInfo;
  onChangeDeviceInfo: (info: DeviceInfo) => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
  onGoToCatalog: () => void;
}

const DEVICE_TYPE_SUGGESTIONS = ['android hp', 'ios', 'tv', 'tab', 'laptop', 'web'];

export function CartView({
  items,
  totalPrice,
  deviceInfo,
  onChangeDeviceInfo,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onGoToCatalog,
}: CartViewProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [completedCheckout, setCompletedCheckout] = useState<{
    whatsappUrl: string;
    createdAt: string;
  } | null>(null);

  if (completedCheckout) {
    return (
      <section className="py-8 flex flex-col items-center text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-[#C3DAE8] border border-[#432F2E]/10 flex items-center justify-center text-[#432F2E]">
          <CheckCircle2 className="w-7 h-7" />
        </div>

        <div className="space-y-1 max-w-xs">
          <h1 className="text-lg font-semibold text-[#432F2E]">
            pesanan sudah dicatat!
          </h1>
          <p className="text-xs text-[#755C5A] leading-relaxed">
            waktu order {formatOrderTimestamp(completedCheckout.createdAt)}. lanjut kirim chat ke whatsapp benya ya.
          </p>
        </div>

        <div className="w-full max-w-xs space-y-2.5 pt-1">
          <a
            href={completedCheckout.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[46px] py-2.5 px-4 rounded-xl bg-[#432F2E] text-[#FEEFB6] text-xs sm:text-sm font-medium flex items-center justify-center gap-2 hover:bg-[#352423] active:scale-[0.98] transition-all shadow-xs"
          >
            <MessageCircle className="w-4 h-4" />
            <span>buka whatsapp benya</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            type="button"
            onClick={() => {
              setCompletedCheckout(null);
              onGoToCatalog();
            }}
            className="w-full min-h-[42px] py-2 px-4 rounded-xl bg-[#FFF9E3] border border-[#432F2E]/12 text-[#432F2E] text-xs font-medium hover:bg-[#DCEAF2] transition-colors"
          >
            kembali ke katalog
          </button>
        </div>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="py-10 flex flex-col items-center text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-[#DCEAF2] border border-[#432F2E]/10 flex items-center justify-center text-[#432F2E]">
          <ShoppingBag className="w-6 h-6" />
        </div>
        <div className="space-y-1 max-w-xs">
          <h1 className="text-lg font-semibold text-[#432F2E]">
            keranjang masih kosong
          </h1>
          <p className="text-xs text-[#755C5A] leading-relaxed">
            yuk pilih aplikasi favoritmu di katalog dulu, nanti otomatis masuk sini ya.
          </p>
        </div>
        <button
          type="button"
          onClick={onGoToCatalog}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#432F2E] text-[#FEEFB6] text-xs font-medium hover:bg-[#352423] active:scale-[0.98] transition-all"
        >
          lihat katalog
        </button>
      </section>
    );
  }

  const handleCheckout = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setCheckoutError(null);

    try {
      const {createdAt} = await submitCheckoutOrder(items, deviceInfo);
      const waUrl = buildWhatsappCheckoutUrl(
        items,
        totalPrice,
        deviceInfo,
        createdAt,
      );

      setCompletedCheckout({whatsappUrl: waUrl, createdAt});
      onClearCart();

      // Trigger anchor navigation without window.open
      const tempLink = document.createElement('a');
      tempLink.href = waUrl;
      tempLink.target = '_blank';
      tempLink.rel = 'noopener noreferrer';
      document.body.appendChild(tempLink);
      tempLink.click();
      document.body.removeChild(tempLink);
    } catch (err) {
      setCheckoutError(
        err instanceof Error
          ? err.message
          : 'gagal menyimpan pesanan, coba lagi ya',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-lg font-semibold text-[#432F2E]">keranjang belanja</h1>
        <button
          type="button"
          onClick={onClearCart}
          className="min-h-[36px] px-2.5 py-1 rounded-lg text-[11px] font-medium text-[#755C5A] hover:text-[#432F2E] hover:bg-[#FFF9E3] transition-colors"
        >
          kosongkan
        </button>
      </div>

      {/* Cart Items List */}
      <div className="space-y-2.5">
        {items.map((item) => (
          <div
            key={item.key}
            className="bg-[#FFF9E3] rounded-2xl p-3.5 border border-[#432F2E]/10 shadow-xs space-y-2.5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-[#432F2E] leading-snug">
                  {item.productName}
                </h2>
                <p className="text-xs text-[#755C5A] mt-0.5">
                  {item.tierName} · {item.duration} · {formatShortPrice(item.price)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onRemoveItem(item.key)}
                aria-label={`hapus ${item.productName}`}
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl text-[#755C5A] hover:text-[#432F2E] hover:bg-[#FEEFB6] transition-colors shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#432F2E]/8">
              <div className="flex items-center gap-1 bg-[#DCEAF2]/75 rounded-xl p-0.5 border border-[#432F2E]/10">
                <button
                  type="button"
                  onClick={() => onUpdateQty(item.key, -1)}
                  aria-label="kurangi jumlah"
                  className="w-8 h-8 flex items-center justify-center rounded-lg text-[#432F2E] hover:bg-[#FFF9E3] active:scale-95 transition-all"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-7 text-center text-xs font-semibold text-[#432F2E] tabular-nums">
                  {item.qty}
                </span>
                <button
                  type="button"
                  onClick={() => onUpdateQty(item.key, 1)}
                  aria-label="tambah jumlah"
                  className="w-8 h-8 flex items-center justify-center rounded-lg text-[#432F2E] hover:bg-[#FFF9E3] active:scale-95 transition-all"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <span className="text-sm font-semibold text-[#432F2E] tabular-nums">
                {formatRupiah(item.price * item.qty)}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Optional Device Info Section */}
      <div className="bg-[#DCEAF2]/80 rounded-2xl p-4 border border-[#432F2E]/10 space-y-3.5">
        <div className="space-y-0.5">
          <p className="text-xs font-semibold text-[#432F2E]">
            isi ini kalau kamu beli aplikasi premium
          </p>
          <p className="text-[11px] text-[#755C5A]">
            opsional — boleh dikosongkan kalau tidak perlu
          </p>
        </div>

        {/* Tipe perangkat */}
        <div className="space-y-1.5">
          <label
            htmlFor="device-type"
            className="block text-xs font-medium text-[#432F2E]"
          >
            tipe perangkat
          </label>
          <div className="flex flex-wrap gap-1.5">
            {DEVICE_TYPE_SUGGESTIONS.map((typeOption) => {
              const active = deviceInfo.deviceType.trim().toLowerCase() === typeOption;
              return (
                <button
                  key={typeOption}
                  type="button"
                  onClick={() =>
                    onChangeDeviceInfo({
                      ...deviceInfo,
                      deviceType: active ? '' : typeOption,
                    })
                  }
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors border ${
                    active
                      ? 'bg-[#432F2E] text-[#FEEFB6] border-[#432F2E]'
                      : 'bg-[#FFF9E3]/80 text-[#432F2E] border-[#432F2E]/10 hover:bg-[#FFF9E3]'
                  }`}
                >
                  {typeOption}
                </button>
              );
            })}
          </div>
          <input
            id="device-type"
            type="text"
            value={deviceInfo.deviceType}
            onChange={(e) =>
              onChangeDeviceInfo({...deviceInfo, deviceType: e.target.value})
            }
            placeholder="contoh: android hp, tv, tab, laptop, web, ios"
            className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FFFDF5] border border-[#432F2E]/15 text-xs text-[#432F2E] placeholder:text-[#755C5A]/65 focus:outline-none focus:border-[#432F2E]"
          />
        </div>

        {/* Merk perangkat */}
        <div className="space-y-1.5">
          <label
            htmlFor="device-brand"
            className="block text-xs font-medium text-[#432F2E]"
          >
            merk perangkat
          </label>
          <input
            id="device-brand"
            type="text"
            value={deviceInfo.deviceBrand}
            onChange={(e) =>
              onChangeDeviceInfo({...deviceInfo, deviceBrand: e.target.value})
            }
            placeholder="contoh: samsung, vivo, iphone"
            className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FFFDF5] border border-[#432F2E]/15 text-xs text-[#432F2E] placeholder:text-[#755C5A]/65 focus:outline-none focus:border-[#432F2E]"
          />
        </div>

        {/* Domisili */}
        <div className="space-y-1.5">
          <label
            htmlFor="device-city"
            className="block text-xs font-medium text-[#432F2E]"
          >
            domisili
          </label>
          <input
            id="device-city"
            type="text"
            value={deviceInfo.city}
            onChange={(e) =>
              onChangeDeviceInfo({...deviceInfo, city: e.target.value})
            }
            placeholder="contoh: kota saja, bandung, jakarta"
            className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FFFDF5] border border-[#432F2E]/15 text-xs text-[#432F2E] placeholder:text-[#755C5A]/65 focus:outline-none focus:border-[#432F2E]"
          />
        </div>

        <p className="text-[11px] text-[#755C5A] leading-relaxed pt-0.5">
          data ini hanya untuk pendataan, mencocokkan riwayat login aplikasi yang dibeli dengan data yang dikonfirmasi, agar tidak ada login lebih dari 1 perangkat
        </p>
      </div>

      {/* Total & Checkout CTA */}
      <div className="bg-[#FFF9E3] rounded-2xl p-4 border border-[#432F2E]/12 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-[#755C5A]">total pesanan</span>
          <span className="text-base font-semibold text-[#432F2E] tabular-nums">
            {formatRupiah(totalPrice)}
          </span>
        </div>

        {checkoutError && (
          <p className="text-xs text-[#9c322b] bg-[#F5D6D3]/60 px-3 py-2 rounded-xl">
            {checkoutError}
          </p>
        )}

        <button
          type="button"
          onClick={handleCheckout}
          disabled={isSubmitting}
          className="w-full min-h-[46px] py-2.5 px-4 rounded-xl bg-[#432F2E] text-[#FEEFB6] text-xs sm:text-sm font-medium flex items-center justify-center gap-2 hover:bg-[#352423] active:scale-[0.98] disabled:opacity-60 transition-all duration-150 shadow-xs"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>menyimpan pesanan...</span>
            </>
          ) : (
            <>
              <MessageCircle className="w-4 h-4" />
              <span>checkout ke whatsapp benya</span>
            </>
          )}
        </button>
      </div>
    </section>
  );
}
