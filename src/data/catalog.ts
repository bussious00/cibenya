import type {Product} from '../types/store';

export const STORE_INFO = {
  brandDisplay: 'c!benya',
  ownerName: 'benya',
  whatsappNumber: '6285872330972',
  whatsappDisplay: '+62 858-7233-0972',
  telegramHandle: '@cibenya',
  telegramUrl: 'https://t.me/cibenya',
  telegramEmbedUrl: 'https://t.me/s/cibenya',
  logoPath: '/assets/aistudio/logo_cibenya_34f3a23c.jpg',
};

/**
 * Data katalog terpisah agar mudah dimigrasi ke database pada tahap berikutnya.
 * Semua harga dalam satuan rupiah (IDR).
 */
export const CATALOG_PRODUCTS: Product[] = [
  {
    id: 'netflix',
    name: 'netflix',
    category: 'streaming',
    badgeTint: '#F5D6D3',
    monogram: 'n',
    tiers: [
      {
        id: 'netflix-1p1u',
        name: '1 profile 1 user',
        variants: [
          {id: 'nf-1p1u-1d', duration: '1 hari', price: 6000},
          {id: 'nf-1p1u-3d', duration: '3 hari', price: 12000},
          {id: 'nf-1p1u-7d', duration: '7 hari', price: 18000},
          {id: 'nf-1p1u-14d', duration: '14 hari', price: 30000},
          {id: 'nf-1p1u-1m', duration: '1 bulan', price: 45000},
        ],
      },
      {
        id: 'netflix-1p2u',
        name: '1 profile 2 user',
        variants: [
          {id: 'nf-1p2u-1d', duration: '1 hari', price: 5000},
          {id: 'nf-1p2u-3d', duration: '3 hari', price: 8000},
          {id: 'nf-1p2u-7d', duration: '7 hari', price: 15000},
          {id: 'nf-1p2u-14d', duration: '14 hari', price: 25000},
          {id: 'nf-1p2u-1m', duration: '1 bulan', price: 30000},
        ],
      },
      {
        id: 'netflix-sempriv',
        name: 'sempriv',
        variants: [{id: 'nf-sempriv-1m', duration: '1 bulan', price: 55000}],
      },
    ],
  },
  {
    id: 'loklok',
    name: 'loklok',
    category: 'streaming',
    badgeTint: '#D8EBE5',
    monogram: 'lk',
    tiers: [
      {
        id: 'loklok-sharing',
        name: 'standard sharing',
        variants: [
          {id: 'lk-sh-1d', duration: '1 hari', price: 8000},
          {id: 'lk-sh-3d', duration: '3 hari', price: 12000},
          {id: 'lk-sh-7d', duration: '7 hari', price: 17000},
          {id: 'lk-sh-14d', duration: '14 hari', price: 26000},
          {id: 'lk-sh-1m', duration: '1 bulan', price: 30000},
        ],
      },
      {
        id: 'loklok-private',
        name: 'standard private',
        variants: [{id: 'lk-pr-1m', duration: '1 bulan', price: 80000}],
      },
    ],
  },
  {
    id: 'iqiyi',
    name: 'iqiyi',
    category: 'streaming',
    badgeTint: '#D8EBD8',
    monogram: 'iq',
    tiers: [
      {
        id: 'iqiyi-standard',
        name: 'sharing standard (5 user)',
        variants: [
          {id: 'iq-st-1d', duration: '1 hari', price: 4000},
          {id: 'iq-st-3d', duration: '3 hari', price: 8000},
          {id: 'iq-st-5d', duration: '5 hari', price: 10000},
          {id: 'iq-st-1m', duration: '1 bulan', price: 15000},
          {id: 'iq-st-3m', duration: '3 bulan', price: 30000},
        ],
      },
      {
        id: 'iqiyi-premium',
        name: 'sharing premium',
        variants: [
          {id: 'iq-pr-1d', duration: '1 hari', price: 5000},
          {id: 'iq-pr-3d', duration: '3 hari', price: 10000},
          {id: 'iq-pr-5d', duration: '5 hari', price: 12000},
          {id: 'iq-pr-7d', duration: '7 hari', price: 15000},
          {id: 'iq-pr-1m', duration: '1 bulan', price: 25000},
          {id: 'iq-pr-3m', duration: '3 bulan', price: 40000},
        ],
      },
    ],
  },
  {
    id: 'viu',
    name: 'viu',
    category: 'streaming',
    badgeTint: '#F7E1BE',
    monogram: 'v',
    tiers: [
      {
        id: 'viu-anlim',
        name: 'private anlim',
        variants: [
          {id: 'viu-an-1d', duration: '1 hari', price: 3000},
          {id: 'viu-an-3d', duration: '3 hari', price: 6000},
          {id: 'viu-an-7d', duration: '7 hari', price: 10000},
          {id: 'viu-an-1m', duration: '1 bulan', price: 15000},
          {id: 'viu-an-2m', duration: '2 bulan', price: 20000},
          {id: 'viu-an-3m', duration: '3 bulan', price: 25000},
        ],
      },
      {
        id: 'viu-biasa',
        name: 'private biasa',
        variants: [
          {id: 'viu-bs-1d', duration: '1 hari', price: 2000},
          {id: 'viu-bs-3d', duration: '3 hari', price: 4000},
          {id: 'viu-bs-7d', duration: '7 hari', price: 8000},
          {id: 'viu-bs-1m', duration: '1 bulan', price: 10000},
          {id: 'viu-bs-2m', duration: '2 bulan', price: 15000},
          {id: 'viu-bs-3m', duration: '3 bulan', price: 20000},
        ],
      },
    ],
  },
  {
    id: 'wetv',
    name: 'we tv',
    category: 'streaming',
    badgeTint: '#DCE4F5',
    monogram: 'wt',
    tiers: [
      {
        id: 'wetv-6u',
        name: 'sharing 6 user',
        variants: [
          {id: 'wt-6u-1d', duration: '1 hari', price: 5000},
          {id: 'wt-6u-3d', duration: '3 hari', price: 7000},
          {id: 'wt-6u-7d', duration: '7 hari', price: 10000},
        ],
      },
      {
        id: 'wetv-8u',
        name: 'sharing 8 user',
        variants: [{id: 'wt-8u-1m', duration: '1 bulan', price: 14000}],
      },
      {
        id: 'wetv-5-6u',
        name: 'sharing 5-6 user',
        variants: [
          {id: 'wt-56u-1m', duration: '1 bulan', price: 15000},
          {id: 'wt-56u-3m', duration: '3 bulan', price: 30000},
        ],
      },
      {
        id: 'wetv-private',
        name: 'private',
        variants: [{id: 'wt-pr-1m', duration: '1 bulan', price: 40000}],
      },
    ],
  },
  {
    id: 'bstation',
    name: 'bstation',
    category: 'streaming',
    badgeTint: '#F2DCE8',
    monogram: 'bs',
    tiers: [
      {
        id: 'bstation-sharing',
        name: 'sharing',
        variants: [
          {id: 'bs-sh-1d', duration: '1 hari', price: 5000},
          {id: 'bs-sh-3d', duration: '3 hari', price: 8000},
          {id: 'bs-sh-7d', duration: '7 hari', price: 11000},
          {id: 'bs-sh-1m', duration: '1 bulan', price: 15000},
          {id: 'bs-sh-3m', duration: '3 bulan', price: 25000},
        ],
      },
      {
        id: 'bstation-private',
        name: 'private',
        variants: [{id: 'bs-pr-1m', duration: '1 bulan', price: 40000}],
      },
    ],
  },
  {
    id: 'capcut-pro',
    name: 'capcut pro',
    category: 'editing',
    badgeTint: '#E5DFF2',
    monogram: 'cc',
    tiers: [
      {
        id: 'capcut-sharing-2u',
        name: 'sharing 2u',
        variants: [
          {id: 'cc-sh-1d', duration: '1 hari', price: 9000},
          {id: 'cc-sh-3d', duration: '3 hari', price: 15000},
          {id: 'cc-sh-7d', duration: '7 hari', price: 20000},
          {id: 'cc-sh-1m', duration: '1 bulan', price: 45000},
        ],
      },
      {
        id: 'capcut-private',
        name: 'private',
        variants: [
          {id: 'cc-pr-1d', duration: '1 hari', price: 10000},
          {id: 'cc-pr-3d', duration: '3 hari', price: 18000},
          {id: 'cc-pr-7d', duration: '7 hari', price: 25000},
        ],
      },
    ],
  },
];
