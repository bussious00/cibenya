import {CATALOG_PRODUCTS} from '../data/catalog';
import {isSupabaseConfigured, supabase} from '../lib/supabase';
import type {
  CartItem,
  DbProductRow,
  DbVariantRow,
  DeviceInfo,
  Product,
  ProductTier,
} from '../types/store';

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
        sortOrder: v.urutan,
      });
    }

    mapped.push({
      id: row.id,
      name: row.nama,
      category: row.kategori,
      active: row.aktif,
      badgeTint: row.badge_tint || '#DCEAF2',
      monogram: row.monogram || row.nama.slice(0, 2).toLowerCase(),
      sortOrder: row.urutan,
      tiers: Array.from(tierMap.values()),
    });
  }

  return mapped;
}

export async function fetchActiveCatalog(): Promise<{
  products: Product[];
  source: 'supabase' | 'fallback';
}> {
  if (!isSupabaseConfigured || !supabase) {
    return {products: CATALOG_PRODUCTS, source: 'fallback'};
  }

  const [{data: productRows, error: pErr}, {data: variantRows, error: vErr}] =
    await Promise.all([
      supabase
        .from('products')
        .select('id, nama, kategori, aktif, badge_tint, monogram, urutan')
        .eq('aktif', true)
        .order('urutan', {ascending: true})
        .order('created_at', {ascending: true}),
      supabase
        .from('variants')
        .select('id, product_id, nama_paket, durasi, harga_jual, aktif, urutan')
        .eq('aktif', true)
        .order('urutan', {ascending: true})
        .order('created_at', {ascending: true}),
    ]);

  if (pErr || vErr || !productRows || !variantRows) {
    throw new Error('gagal memuat katalog dari database');
  }

  const mapped = mapRowsToCatalogProducts(
    productRows as DbProductRow[],
    variantRows as DbVariantRow[],
  );

  return {products: mapped, source: 'supabase'};
}

export async function submitCheckoutOrder(
  items: CartItem[],
  deviceInfo: DeviceInfo,
): Promise<{orderId: string | null; createdAt: string}> {
  const nowIso = new Date().toISOString();

  if (!isSupabaseConfigured || !supabase) {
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

  const {data, error} = await supabase.rpc('create_checkout_order', {
    p_tipe_perangkat: deviceInfo.deviceType.trim().toLowerCase(),
    p_merk_perangkat: deviceInfo.deviceBrand.trim().toLowerCase(),
    p_domisili: deviceInfo.city.trim().toLowerCase(),
    p_catatan: '',
    p_items: payloadItems,
  });

  if (error) {
    throw new Error('gagal menyimpan pesanan ke database');
  }

  const result = data as {order_id?: string; dibuat_pada?: string} | null;
  return {
    orderId: result?.order_id ?? null,
    createdAt: result?.dibuat_pada ?? nowIso,
  };
}
