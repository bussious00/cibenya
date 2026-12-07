import {CATALOG_PRODUCTS} from '../data/catalog';
import {
  ensureSupabaseInitialized,
  getSupabaseConfig,
  isSupabaseConfigured,
} from '../lib/supabase';
import type {
  CartItem,
  DbProductRow,
  DbVariantRow,
  DeviceInfo,
  Product,
  ProductTier,
} from '../types/store';

interface PostgrestErrorBody {
  code?: string;
  message?: string;
  details?: string;
  hint?: string;
}

class StorefrontDbError extends Error {
  status: number;
  code: string;

  constructor(message: string, status = 0, code = '') {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function buildAnonHeaders(anonKey: string, extra?: Record<string, string>) {
  const headers: Record<string, string> = {
    apikey: anonKey,
    ...extra,
  };
  if (!anonKey.startsWith('sb_')) {
    headers.Authorization = `Bearer ${anonKey}`;
  }
  return headers;
}

async function anonRestFetch<T>(
  path: string,
  options?: {method?: 'GET' | 'POST'; body?: unknown},
): Promise<T> {
  const {url, anonKey} = getSupabaseConfig();
  if (!url || !anonKey) {
    throw new StorefrontDbError('konfigurasi supabase belum lengkap');
  }

  let response: Response;
  try {
    response = await fetch(`${url}/rest/v1/${path}`, {
      method: options?.method ?? 'GET',
      cache: 'no-store',
      headers: buildAnonHeaders(anonKey, {
        ...(options?.body ? {'Content-Type': 'application/json'} : {}),
      }),
      body: options?.body ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new StorefrontDbError(
      'gagal terhubung ke server supabase, periksa koneksi atau url proyek',
      0,
      'NETWORK_ERROR',
    );
  }

  const text = await response.text();
  let parsed: unknown = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = null;
    }
  }

  if (!response.ok) {
    const errBody = (parsed ?? {}) as PostgrestErrorBody;
    const code = String(errBody.code || '');
    const rawMsg = String(errBody.message || text || response.statusText || '');
    console.error('[cibenya storefront db error]', response.status, code, rawMsg);

    if (
      code === '42P01' ||
      code === 'PGRST205' ||
      /does not exist|could not find the table/i.test(rawMsg)
    ) {
      throw new StorefrontDbError(
        'tabel katalog belum dibuat di supabase — jalankan file supabase/schema.sql di sql editor',
        response.status,
        code,
      );
    }

    if (
      response.status === 401 ||
      response.status === 403 ||
      /invalid api key|jwt|apikey|permission denied/i.test(rawMsg)
    ) {
      throw new StorefrontDbError(
        'kunci atau url supabase di environment variables tidak cocok dengan proyek',
        response.status,
        code,
      );
    }

    throw new StorefrontDbError(
      'gagal memuat katalog dari database',
      response.status,
      code,
    );
  }

  return parsed as T;
}

function mapRowsToCatalogProducts(
  productRows: DbProductRow[],
  variantRows: DbVariantRow[],
): Product[] {
  const variantsByProduct = new Map<string, DbVariantRow[]>();

  for (const variant of variantRows) {
    const list = variantsByProduct.get(variant.product_id) ?? [];
    list.push(variant);
    variantsByProduct.set(variant.product_id, list);
  }

  const mapped: Product[] = [];

  for (const row of productRows) {
    const pVariants = variantsByProduct.get(row.id) ?? [];
    if (pVariants.length === 0) continue;

    const tierMap = new Map<string, ProductTier>();
    for (const v of pVariants) {
      const tierKey = v.nama_paket.trim().toLowerCase();
      let tier = tierMap.get(tierKey);
      if (!tier) {
        tier = {
          id: `${row.id}__${tierKey}`,
          name: tierKey,
          variants: [],
        };
        tierMap.set(tierKey, tier);
      }
      tier.variants.push({
        id: v.id,
        duration: v.durasi,
        price: v.harga_jual,
        active: v.aktif,
        sortOrder: v.urutan ?? 0,
      });
    }

    mapped.push({
      id: row.id,
      name: row.nama,
      category: row.kategori,
      active: row.aktif,
      badgeTint: row.badge_tint || '#DCEAF2',
      monogram: row.monogram || row.nama.slice(0, 2).toLowerCase(),
      sortOrder: row.urutan ?? 0,
      tiers: Array.from(tierMap.values()),
    });
  }

  return mapped;
}

export async function fetchActiveCatalog(): Promise<{
  products: Product[];
  source: 'supabase' | 'fallback';
}> {
  await ensureSupabaseInitialized();

  if (!isSupabaseConfigured) {
    return {products: CATALOG_PRODUCTS, source: 'fallback'};
  }

  let productRows: DbProductRow[];
  let variantRows: DbVariantRow[];

  try {
    [productRows, variantRows] = await Promise.all([
      anonRestFetch<DbProductRow[]>(
        'products?select=id,nama,kategori,aktif,badge_tint,monogram,urutan&aktif=eq.true&order=urutan.asc,created_at.asc',
      ),
      anonRestFetch<DbVariantRow[]>(
        'variants?select=id,product_id,nama_paket,durasi,harga_jual,aktif,urutan&aktif=eq.true&order=urutan.asc,created_at.asc',
      ),
    ]);
  } catch (err) {
    // Fallback jika ada kolom opsional (urutan/badge_tint/monogram) yang belum ditambahkan
    if (err instanceof StorefrontDbError && err.code === '42703') {
      [productRows, variantRows] = await Promise.all([
        anonRestFetch<DbProductRow[]>(
          'products?select=id,nama,kategori,aktif&aktif=eq.true',
        ),
        anonRestFetch<DbVariantRow[]>(
          'variants?select=id,product_id,nama_paket,durasi,harga_jual,aktif&aktif=eq.true',
        ),
      ]);
    } else {
      throw err;
    }
  }

  const mapped = mapRowsToCatalogProducts(
    productRows ?? [],
    variantRows ?? [],
  );

  return {products: mapped, source: 'supabase'};
}

export async function submitCheckoutOrder(
  items: CartItem[],
  deviceInfo: DeviceInfo,
): Promise<{orderId: string | null; createdAt: string}> {
  const nowIso = new Date().toISOString();

  await ensureSupabaseInitialized();

  if (!isSupabaseConfigured) {
    return {orderId: null, createdAt: nowIso};
  }

  const payloadItems = items.map((item) => ({
    variant_id: item.variantId,
    nama_produk: item.productName,
    nama_paket: item.tierName,
    durasi: item.duration,
    qty: item.qty,
    harga_jual: item.price,
  }));

  try {
    const result = await anonRestFetch<{
      order_id?: string;
      dibuat_pada?: string;
    } | null>('rpc/create_checkout_order', {
      method: 'POST',
      body: {
        p_tipe_perangkat: deviceInfo.deviceType.trim().toLowerCase(),
        p_merk_perangkat: deviceInfo.deviceBrand.trim().toLowerCase(),
        p_domisili: deviceInfo.city.trim().toLowerCase(),
        p_catatan: '',
        p_items: payloadItems,
      },
    });

    return {
      orderId: result?.order_id ?? null,
      createdAt: result?.dibuat_pada ?? nowIso,
    };
  } catch {
    throw new Error('gagal menyimpan pesanan ke database');
  }
}
