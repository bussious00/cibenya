import {ExternalLink, Send} from 'lucide-react';
import {useState} from 'react';
import {STORE_INFO} from '../data/catalog';

export function TestimoniView() {
  const [iframeLoaded, setIframeLoaded] = useState(false);

  return (
    <section className="space-y-4">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-[#432F2E]">
          testimoni customer
        </h1>
        <p className="text-xs text-[#755C5A] leading-relaxed">
          semua bukti transaksi dan review jujur dikumpulin di channel telegram khusus testimoni c!benya.
        </p>
      </div>

      {/* Prominent direct channel card */}
      <div className="bg-[#DCEAF2] rounded-2xl p-4 border border-[#432F2E]/10 flex items-center justify-between gap-3">
        <div className="min-w-0 space-y-0.5">
          <p className="text-sm font-semibold text-[#432F2E] truncate">
            channel telegram {STORE_INFO.telegramHandle}
          </p>
          <p className="text-[11px] text-[#755C5A]">
            kalau preview di bawah lambat dimuat, buka langsung aja ya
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

      {/* Embedded Telegram Channel Preview */}
      <div className="bg-[#FFF9E3] rounded-2xl border border-[#432F2E]/12 overflow-hidden shadow-xs">
        <div className="px-4 py-2.5 bg-[#FFFDF5] border-b border-[#432F2E]/10 flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-[#755C5A]">
            t.me/cibenya
          </span>
          <a
            href={STORE_INFO.telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] font-medium text-[#432F2E] inline-flex items-center gap-1 hover:underline"
          >
            <span>lihat di app</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        <div className="relative w-full h-[460px] bg-[#FFFDF5]">
          {!iframeLoaded && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center space-y-3">
              <p className="text-xs text-[#755C5A]">
                memuat channel testimoni telegram...
              </p>
              <a
                href={STORE_INFO.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#C3DAE8] text-[#432F2E] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#b4cfe0] transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>buka {STORE_INFO.telegramHandle} langsung</span>
              </a>
            </div>
          )}
          <iframe
            src={STORE_INFO.telegramEmbedUrl}
            title="testimoni telegram cibenya"
            className="w-full h-full border-0 relative z-10"
            loading="lazy"
            onLoad={() => setIframeLoaded(true)}
          />
        </div>
      </div>
    </section>
  );
}
