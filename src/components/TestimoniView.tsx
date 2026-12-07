import {Send, Star} from 'lucide-react';
import {useMemo, useState} from 'react';
import {STORE_INFO} from '../data/catalog';
import {
  CUSTOMER_TESTIMONIALS,
  type CustomerTestimonial,
} from '../data/testimonials';

type FilterKey = 'semua' | CustomerTestimonial['appKey'];

const FILTER_OPTIONS: {id: FilterKey; label: string}[] = [
  {id: 'semua', label: 'semua'},
  {id: 'netflix', label: 'netflix'},
  {id: 'loklok', label: 'loklok'},
  {id: 'iqiyi', label: 'iqiyi'},
  {id: 'viu', label: 'viu'},
  {id: 'we tv', label: 'we tv'},
  {id: 'bstation', label: 'bstation'},
  {id: 'capcut pro', label: 'capcut pro'},
];

export function TestimoniView() {
  const [activeFilter, setActiveFilter] = useState<FilterKey>('semua');

  const filteredTestimonials = useMemo(() => {
    if (activeFilter === 'semua') return CUSTOMER_TESTIMONIALS;
    return CUSTOMER_TESTIMONIALS.filter((item) => item.appKey === activeFilter);
  }, [activeFilter]);

  const averageRating = useMemo(() => {
    const total = CUSTOMER_TESTIMONIALS.reduce(
      (sum, item) => sum + item.rating,
      0,
    );
    return (total / CUSTOMER_TESTIMONIALS.length).toFixed(1);
  }, []);

  return (
    <section className="space-y-4">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-[#432F2E]">
          testimoni customer
        </h1>
        <p className="text-xs text-[#755C5A] leading-relaxed">
          review pembeli aplikasi premium di c!benya. arsip bukti transaksi lengkap juga bisa dilihat di channel telegram resmi.
        </p>
      </div>

      {/* Prominent direct channel card */}
      <div className="bg-[#DCEAF2] rounded-2xl p-4 border border-[#432F2E]/10 flex items-center justify-between gap-3">
        <div className="min-w-0 space-y-0.5">
          <p className="text-sm font-semibold text-[#432F2E] truncate">
            channel telegram {STORE_INFO.telegramHandle}
          </p>
          <p className="text-[11px] text-[#755C5A] leading-snug">
            bukti proof app premium & arsip testi di telegram
          </p>
        </div>

        <a
          href={STORE_INFO.telegramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#432F2E] text-[#FEEFB6] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#352423] active:scale-[0.98] transition-all shrink-0 whitespace-nowrap"
        >
          <Send className="w-3.5 h-3.5" />
          <span>buka channel</span>
        </a>
      </div>

      {/* Rating & Count Summary */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#755C5A]">
        <div className="flex items-center gap-1.5 text-[#432F2E] font-semibold">
          <Star className="w-3.5 h-3.5 fill-[#E5A93B] text-[#E5A93B]" />
          <span className="tabular-nums">{averageRating} / 5</span>
          <span className="text-[#755C5A] font-normal">·</span>
          <span className="font-normal text-[#755C5A] tabular-nums">
            {CUSTOMER_TESTIMONIALS.length} testimoni
          </span>
        </div>
        <span className="text-[11px] text-[#755C5A]">
          pembeli terverifikasi via wa & telegram
        </span>
      </div>

      {/* App Filter Controls */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {FILTER_OPTIONS.map((opt) => {
          const active = activeFilter === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setActiveFilter(opt.id)}
              className={`min-h-[36px] px-3 py-1.5 rounded-xl text-[11px] font-medium whitespace-nowrap shrink-0 border transition-colors ${
                active
                  ? 'bg-[#432F2E] text-[#FEEFB6] border-[#432F2E]'
                  : 'bg-[#FFFAE6] text-[#432F2E] border-[#432F2E]/12 hover:bg-[#DCEAF2]/70'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Testimonials Grid (min 10 cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {filteredTestimonials.map((item) => (
          <article
            key={item.id}
            className="bg-[#FFFAE6] rounded-2xl p-4 border border-[#432F2E]/12 shadow-xs flex flex-col justify-between gap-3"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-[#432F2E] truncate">
                  {item.buyerName}
                </h2>
                <div
                  className="flex items-center gap-0.5 shrink-0"
                  aria-label={`rating ${item.rating} dari 5`}
                >
                  {Array.from({length: 5}).map((_, idx) => (
                    <Star
                      key={idx}
                      className={`w-3.5 h-3.5 ${
                        idx < item.rating
                          ? 'fill-[#E5A93B] text-[#E5A93B]'
                          : 'text-[#432F2E]/20'
                      }`}
                    />
                  ))}
                  <span className="ml-1 text-[11px] font-semibold text-[#432F2E] tabular-nums">
                    {item.rating}/5
                  </span>
                </div>
              </div>

              <p className="text-xs text-[#432F2E]/90 leading-relaxed">
                “{item.comment}”
              </p>
            </div>

            <div className="pt-2.5 border-t border-[#432F2E]/10 text-[11px] text-[#755C5A]">
              <span>pembelian: </span>
              <span className="font-medium text-[#432F2E]">
                {item.productBought}
              </span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
