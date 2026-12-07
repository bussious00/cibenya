import {ArrowRight} from 'lucide-react';

interface TutorialViewProps {
  onGoToCatalog: () => void;
}

const STEPS = [
  {
    number: '01',
    title: 'pilih aplikasi di katalog',
    desc: 'tap kartu aplikasi yang kamu mau, lalu pilih jenis paket dan durasinya.',
  },
  {
    number: '02',
    title: 'cek keranjang belanja',
    desc: 'atur jumlah pesanan. kalau beli aplikasi premium, boleh isi info perangkat dan domisili buat pendataan.',
  },
  {
    number: '03',
    title: 'klik checkout ke whatsapp',
    desc: 'pesan berisi rincian order bakal otomatis kebentuk, tinggal kirim ke whatsapp benya.',
  },
  {
    number: '04',
    title: 'konfirmasi stok & bayar',
    desc: 'benya cek stok dulu lalu kasih pilihan metode pembayaran yang tersedia langsung di chat.',
  },
  {
    number: '05',
    title: 'akun dikirim & siap dipakai',
    desc: 'setelah pembayaran beres, detail akun atau invite langsung dikirim. tinggal login sesuai aturan paketnya ya.',
  },
];

export function TutorialView({onGoToCatalog}: TutorialViewProps) {
  return (
    <section className="space-y-5">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-[#432F2E]">
          cara pesan di c!benya
        </h1>
        <p className="text-xs text-[#755C5A] leading-relaxed">
          simpel banget kok, cuma beberapa langkah santai sampai akun siap dipakai.
        </p>
      </div>

      <div className="space-y-2.5">
        {STEPS.map((step) => (
          <div
            key={step.number}
            className="bg-[#FFF9E3] rounded-2xl p-4 border border-[#432F2E]/10 flex items-start gap-3.5"
          >
            <span className="w-8 h-8 rounded-xl bg-[#C3DAE8] text-[#432F2E] text-xs font-semibold flex items-center justify-center shrink-0 tabular-nums">
              {step.number}
            </span>
            <div className="space-y-0.5 min-w-0">
              <h2 className="text-sm font-semibold text-[#432F2E] leading-snug">
                {step.title}
              </h2>
              <p className="text-xs text-[#755C5A] leading-relaxed">
                {step.desc}
              </p>
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={onGoToCatalog}
        className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-[#432F2E] text-[#FEEFB6] text-xs sm:text-sm font-medium flex items-center justify-center gap-2 hover:bg-[#352423] active:scale-[0.98] transition-all"
      >
        <span>mulai pilih di katalog</span>
        <ArrowRight className="w-4 h-4" />
      </button>
    </section>
  );
}
