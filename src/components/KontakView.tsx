import {ExternalLink, MessageCircle, Send} from 'lucide-react';
import {STORE_INFO} from '../data/catalog';

export function KontakView() {
  const directWaUrl = `https://wa.me/${STORE_INFO.whatsappNumber}?text=${encodeURIComponent(
    'halo kak benya, aku mau tanya soal aplikasi di c!benya ya',
  )}`;

  return (
    <section className="space-y-5">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-[#432F2E]">
          kontak & informasi
        </h1>
        <p className="text-xs text-[#755C5A] leading-relaxed">
          butuh tanya stok, kendala login, atau mau pesan manual? langsung chat benya lewat kanal resmi di bawah ya.
        </p>
      </div>

      <div className="space-y-3">
        {/* WhatsApp Card */}
        <a
          href={directWaUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="block bg-[#FFF9E3] hover:bg-[#FFFDF5] rounded-2xl p-4 border border-[#432F2E]/12 transition-colors group"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-2xl bg-[#C3DAE8] text-[#432F2E] flex items-center justify-center shrink-0">
                <MessageCircle className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#432F2E]">
                  whatsapp admin (benya)
                </p>
                <p className="text-xs text-[#755C5A] tabular-nums mt-0.5">
                  {STORE_INFO.whatsappDisplay}
                </p>
              </div>
            </div>
            <span className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#432F2E] text-[#FEEFB6] text-xs font-medium inline-flex items-center gap-1.5 shrink-0">
              <span>chat</span>
              <ExternalLink className="w-3 h-3" />
            </span>
          </div>
        </a>

        {/* Telegram Card */}
        <a
          href={STORE_INFO.telegramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="block bg-[#DCEAF2] hover:bg-[#C3DAE8] rounded-2xl p-4 border border-[#432F2E]/12 transition-colors group"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-2xl bg-[#FFF9E3] text-[#432F2E] flex items-center justify-center shrink-0">
                <Send className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#432F2E]">
                  telegram testimoni & info
                </p>
                <p className="text-xs text-[#755C5A] mt-0.5">
                  {STORE_INFO.telegramHandle} · t.me/cibenya
                </p>
              </div>
            </div>
            <span className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#432F2E] text-[#FEEFB6] text-xs font-medium inline-flex items-center gap-1.5 shrink-0">
              <span>buka</span>
              <ExternalLink className="w-3 h-3" />
            </span>
          </div>
        </a>
      </div>

      {/* Store Info Card */}
      <div className="bg-[#FFF9E3] rounded-2xl p-4 border border-[#432F2E]/10 space-y-2.5">
        <h2 className="text-sm font-semibold text-[#432F2E]">info toko</h2>
        <div className="space-y-1.5 text-xs text-[#755C5A] leading-relaxed">
          <p>· admin utama hanya dipegang langsung oleh benya</p>
          <p>· pastikan transaksi selalu melalui nomor whatsapp di atas</p>
          <p>· semua aplikasi bergaransi sesuai durasi paket yang dipilih</p>
        </div>
      </div>
    </section>
  );
}
