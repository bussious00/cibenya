import {Plus, RefreshCw} from 'lucide-react';
import type {Product} from '../types/store';
import {countTotalVariants, formatShortPrice, getLowestPrice} from '../utils/format';
import {AppBadgeIcon} from './AppBadgeIcon';

interface CatalogViewProps {
  products: Product[];
  isLoading: boolean;
  errorMessage: string | null;
  onRetry: () => void;
  onSelectProduct: (product: Product) => void;
}

export function CatalogView({
  products,
  isLoading,
  errorMessage,
  onRetry,
  onSelectProduct,
}: CatalogViewProps) {
  return (
    <section className="space-y-5">
      {/* Front page display title strictly without any extra tagline */}
      <div className="pt-1 pb-1 text-center">
        <h1 className="text-[26px] sm:text-[32px] font-semibold tracking-tight text-[#432F2E] leading-tight">
          c!benya by <span className="italic font-medium">benya</span>
        </h1>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          {Array.from({length: 6}).map((_, idx) => (
            <div
              key={idx}
              className="rounded-2xl p-4 bg-[#DCEAF2]/60 border border-[#432F2E]/8 min-h-[154px] animate-pulse"
            />
          ))}
        </div>
      ) : errorMessage ? (
        <div className="bg-[#FFF9E3] rounded-2xl p-5 border border-[#432F2E]/12 text-center space-y-3">
          <p className="text-xs text-[#755C5A]">{errorMessage}</p>
          <button
            type="button"
            onClick={onRetry}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-[#432F2E] text-[#FEEFB6] text-xs font-medium inline-flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>coba lagi</span>
          </button>
        </div>
      ) : products.length === 0 ? (
        <div className="bg-[#FFF9E3] rounded-2xl p-6 border border-[#432F2E]/10 text-center">
          <p className="text-xs text-[#755C5A]">
            belum ada produk aktif di katalog saat ini.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          {products.map((product) => {
            const minPrice = getLowestPrice(product);
            const totalVariants = countTotalVariants(product);

            return (
              <button
                key={product.id}
                type="button"
                onClick={() => onSelectProduct(product)}
                className="group text-left bg-[#FFFAE6] hover:bg-[#DCEAF2]/75 active:scale-[0.98] transition-all duration-150 rounded-2xl p-3.5 sm:p-4 border border-[#432F2E]/12 shadow-xs flex flex-col justify-between min-h-[154px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#432F2E]"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <AppBadgeIcon product={product} />
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-[#DCEAF2] text-[#432F2E] border border-[#432F2E]/10 group-hover:bg-[#432F2E] group-hover:text-[#FEEFB6] transition-colors duration-150 shrink-0">
                      <Plus className="w-4 h-4" strokeWidth={2.2} />
                    </span>
                  </div>

                  <div>
                    <h2 className="text-[15px] sm:text-base font-semibold text-[#432F2E] leading-snug">
                      {product.name}
                    </h2>
                    <p className="text-[11px] sm:text-xs text-[#755C5A] mt-0.5 leading-snug">
                      {product.tiers.length} paket · {totalVariants} durasi
                    </p>
                  </div>
                </div>

                <div className="pt-3 mt-2 border-t border-[#432F2E]/10 flex items-center justify-between gap-1">
                  <span className="text-[11px] text-[#755C5A]">mulai</span>
                  <span className="text-sm sm:text-[15px] font-semibold text-[#432F2E] tabular-nums">
                    {formatShortPrice(minPrice)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
