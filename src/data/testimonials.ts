export interface CustomerTestimonial {
  id: string;
  buyerName: string;
  appKey:
    | 'netflix'
    | 'loklok'
    | 'iqiyi'
    | 'viu'
    | 'we tv'
    | 'bstation'
    | 'capcut pro';
  productBought: string;
  rating: number;
  comment: string;
}

export const CUSTOMER_TESTIMONIALS: CustomerTestimonial[] = [
  {
    id: 'testi-1',
    buyerName: 'nadia',
    appKey: 'netflix',
    productBought: 'netflix 1 profile 1 user · 1 bulan',
    rating: 5,
    comment:
      'respon kak benya cepet banget, baru konfirmasi transfer langsung dikirimin akunnya. lancar dipake nonton di tv sama hp.',
  },
  {
    id: 'testi-2',
    buyerName: 'raka p.',
    appKey: 'capcut pro',
    productBought: 'capcut pro private · 7 hari',
    rating: 5,
    comment:
      'amanah banget, fitur pro kebuka semua buat kejar deadline edit konten. next pasti langganan bulanan di sini lagi.',
  },
  {
    id: 'testi-3',
    buyerName: 'salsa',
    appKey: 'viu',
    productBought: 'viu private anlim · 3 bulan',
    rating: 5,
    comment:
      'udah repeat order ketiga kalinya di c!benya, ga pernah ribet dan selalu dibantu kalau ada kendala login.',
  },
  {
    id: 'testi-4',
    buyerName: 'dimas',
    appKey: 'loklok',
    productBought: 'loklok standard sharing · 1 bulan',
    rating: 5,
    comment:
      'harganya ramah di kantong tapi kualitas aman, ga kegeser login karena pendataan perangkatnya rapi.',
  },
  {
    id: 'testi-5',
    buyerName: 'tania r.',
    appKey: 'iqiyi',
    productBought: 'iqiyi sharing premium · 1 bulan',
    rating: 5,
    comment:
      'prosesnya sat set ga nyampe 5 menit udah bisa streaming dracin kualitas hd tanpa iklan.',
  },
  {
    id: 'testi-6',
    buyerName: 'fajar',
    appKey: 'we tv',
    productBought: 'we tv sharing 5-6 user · 1 bulan',
    rating: 5,
    comment:
      'adminnya ramah, dijelasin detail aturan loginnya dari awal jadi pemakaian aman terus sampe masa aktif habis.',
  },
  {
    id: 'testi-7',
    buyerName: 'alya',
    appKey: 'bstation',
    productBought: 'bstation sharing · 3 bulan',
    rating: 5,
    comment:
      'langganan 3 bulan lancar jaya buat maraton anime, subtitle lengkap dan akun langsung aktif pas dicoba.',
  },
  {
    id: 'testi-8',
    buyerName: 'kevin',
    appKey: 'netflix',
    productBought: 'netflix sempriv · 1 bulan',
    rating: 5,
    comment:
      'beli sempriv buat sekeluarga di rumah aman poll, ga kena limit screen dan garansinya jelas.',
  },
  {
    id: 'testi-9',
    buyerName: 'mutia',
    appKey: 'capcut pro',
    productBought: 'capcut pro sharing 2u · 1 bulan',
    rating: 4,
    comment:
      'sempat nunggu beberapa menit pas jam rame tapi langsung diproses, efek pro dan export 4k jalan normal semua.',
  },
  {
    id: 'testi-10',
    buyerName: 'rafi',
    appKey: 'iqiyi',
    productBought: 'iqiyi sharing standard · 1 bulan',
    rating: 5,
    comment:
      'udah cek bukti di telegram dulu sebelum beli, ternyata beneran trusted dan fast respon di whatsapp.',
  },
  {
    id: 'testi-11',
    buyerName: 'caca',
    appKey: 'viu',
    productBought: 'viu private biasa · 1 bulan',
    rating: 5,
    comment:
      'murah meriah tapi ga murahan, buat nonton drakor di tab tiap malem lancar tanpa buffering.',
  },
  {
    id: 'testi-12',
    buyerName: 'bima',
    appKey: 'netflix',
    productBought: 'netflix 1 profile 2 user · 14 hari',
    rating: 5,
    comment:
      'order lewat web langsung nyambung ke wa formatnya rapi, jadi tinggal bayar dan akun langsung dikirim.',
  },
];
