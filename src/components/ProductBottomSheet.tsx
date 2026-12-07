import {AnimatePresence, motion} from 'motion/react';
import {Minus, Plus, ShoppingBag, X} from 'lucide-react';
import {useEffect, useState} from 'react';
import type {PriceVariant, Product, ProductTier} from '../types/store';
import {formatRupiah, formatShortPrice} from '../utils/format';
import {AppBadgeIcon} from './AppBadgeIcon';

interface ProductBottomSheetProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (
    product: Product,
    tier: ProductTier,
    variant: PriceVariant,
    qty: number,
  ) => void;
}

export function ProductBottomSheet({
  product,
  onClose,
  onAddToCart,
}: ProductBottomSheetProps) {
  const [selectedTierId, setSelectedTierId] = useState<string>('');
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [qty, setQty] = useState<number>(1);

  useEffect(() => {
    if (product && product.tiers.length > 0) {
      const firstTier = product.tiers[0];
      setSelectedTierId(firstTier.id);
      setSelectedVariantId(firstTier.variants[0]?.id ?? '');
      setQty(1);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  const activeTier =
    product?.tiers.find((t) => t.id === selectedTierId) ?? product?.tiers[0];
  const activeVariant =
    activeTier?.variants.find((v) => v.id === selectedVariantId) ??
    activeTier?.variants[0];

  const handleSelectTier = (tier: ProductTier) => {
    setSelectedTierId(tier.id);
    setSelectedVariantId(tier.variants[0]?.id ?? '');
  };

  const handleAdd = () => {
    if (!product || !activeTier || !activeVariant) return;
    onAddToCart(product, activeTier, activeVariant, qty);
    onClose();
  };

  return (
    <AnimatePresence>
      {product && activeTier && activeVariant && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-label={`pilih paket ${product.name}`}
        >
          {/* Backdrop */}
          <motion.div
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            transition={{duration: 0.18}}
            onClick={onClose}
            className="fixed inset-0 bg-[#432F2E]/35 backdrop-blur-[2px]"
          />

          {/* Bottom Sheet / Desktop Modal */}
          <motion.div
            initial={{y: '100%', opacity: 0.8}}
            animate={{y: 0, opacity: 1}}
            exit={{y: '100%', opacity: 0.8}}
            transition={{type: 'spring', damping: 28, stiffness: 320}}
            className="relative z-10 w-full sm:max-w-md bg-[#FFF9E3] rounded-t-3xl sm:rounded-3xl border-t sm:border border-[#432F2E]/12 shadow-xl max-h-[86dvh] flex flex-col overflow-hidden"
          >
            {/* Mobile Drag Handle */}
            <div className="sm:hidden pt-2.5 pb-1 flex justify-center">
              <div className="w-10 h-1 rounded-full bg-[#432F2E]/20" />
            </div>

            {/* Header */}
            <div className="px-5 pt-2 sm:pt-5 pb-3.5 flex items-center justify-between gap-3 border-b border-[#432F2E]/10">
              <div className="flex items-center gap-3 min-w-0">
                <AppBadgeIcon product={product} size="lg" />
                <div className="min-w-0">
                  <h2 className="text-lg font-semibold text-[#432F2E] truncate">
                    {product.name}
                  </h2>
                  <p className="text-xs text-[#755C5A]">
                    pilih jenis paket & durasi ya
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="tutup"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#432F2E] hover:bg-[#FEEFB6] transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="px-5 py-4 space-y-5 overflow-y-auto">
              {/* Step 1: Tier / Paket */}
              <div className="space-y-2">
                <p className="text-xs font-medium text-[#755C5A]">
                  1. pilih paket
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.tiers.map((tier) => {
                    const isSelected = tier.id === activeTier.id;
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        onClick={() => handleSelectTier(tier)}
                        className={`min-h-[38px] px-3.5 py-2 rounded-xl text-xs font-medium transition-all duration-150 border whitespace-nowrap ${
                          isSelected
                            ? 'bg-[#432F2E] text-[#FEEFB6] border-[#432F2E] shadow-xs'
                            : 'bg-[#DCEAF2]/80 text-[#432F2E] border-[#432F2E]/10 hover:bg-[#C3DAE8]'
                        }`}
                      >
                        {tier.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Duration / Harga */}
              <div className="space-y-2">
                <p className="text-xs font-medium text-[#755C5A]">
                  2. pilih durasi
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {activeTier.variants.map((variant) => {
                    const isSelected = variant.id === activeVariant.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariantId(variant.id)}
                        className={`min-h-[44px] px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-2 transition-all duration-150 border ${
                          isSelected
                            ? 'bg-[#C3DAE8] text-[#432F2E] border-[#432F2E] ring-1 ring-[#432F2E]/30'
                            : 'bg-[#FFFDF5] text-[#432F2E] border-[#432F2E]/12 hover:bg-[#DCEAF2]/60'
                        }`}
                      >
                        <span className="text-xs font-medium whitespace-nowrap">
                          {variant.duration}
                        </span>
                        <span className="text-xs font-semibold tabular-nums whitespace-nowrap">
                          {formatShortPrice(variant.price)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Sticky Bottom Footer inside Sheet */}
            <div className="px-5 py-3.5 bg-[#FFFDF5] border-t border-[#432F2E]/10 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 bg-[#FEEFB6]/70 rounded-xl p-1 border border-[#432F2E]/10">
                  <button
                    type="button"
                    onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                    aria-label="kurangi jumlah"
                    className="w-8 h-8 flex items-center justify-center rounded-lg text-[#432F2E] hover:bg-[#FFF9E3] active:scale-95 transition-all"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-7 text-center text-xs font-semibold text-[#432F2E] tabular-nums">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty((prev) => prev + 1)}
                    aria-label="tambah jumlah"
                    className="w-8 h-8 flex items-center justify-center rounded-lg text-[#432F2E] hover:bg-[#FFF9E3] active:scale-95 transition-all"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="text-right">
                  <p className="text-[11px] text-[#755C5A]">subtotal</p>
                  <p className="text-sm font-semibold text-[#432F2E] tabular-nums">
                    {formatRupiah(activeVariant.price * qty)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-[#432F2E] text-[#FEEFB6] text-xs sm:text-sm font-medium flex items-center justify-center gap-2 hover:bg-[#352423] active:scale-[0.98] transition-all duration-150 shadow-xs"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>tambah ke keranjang</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
