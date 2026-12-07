import {STORE_INFO} from '../data/catalog';
import type {CartItem, DeviceInfo, Product} from '../types/store';

export function formatShortPrice(price: number): string {
  if (price >= 1000 && price % 1000 === 0) {
    return `${price / 1000}k`;
  }
  return `rp${price.toLocaleString('id-ID')}`;
}

export function formatRupiah(price: number): string {
  return `rp${price.toLocaleString('id-ID')}`;
}

export function formatOrderTimestamp(iso: string): string {
  try {
    const date = new Date(iso);
    const day = date.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
    });
    const time = date.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    return `${day} · ${time}`.toLowerCase();
  } catch {
    return iso;
  }
}

export function getLowestPrice(product: Product): number {
  let min = Infinity;
  for (const tier of product.tiers) {
    for (const variant of tier.variants) {
      if (variant.price < min) {
        min = variant.price;
      }
    }
  }
  return min === Infinity ? 0 : min;
}

export function countTotalVariants(product: Product): number {
  return product.tiers.reduce((acc, tier) => acc + tier.variants.length, 0);
}

export function buildWhatsappCheckoutUrl(
  items: CartItem[],
  total: number,
  deviceInfo: DeviceInfo,
  orderTimeIso?: string,
): string {
  const lines: string[] = [
    'halo kak benya, aku mau order aplikasi di c!benya ya:',
    '',
    '*daftar pesanan:*',
  ];

  items.forEach((item, index) => {
    const subtotal = item.price * item.qty;
    lines.push(
      `${index + 1}. ${item.productName} (${item.tierName} - ${item.duration}) x${item.qty} = ${formatRupiah(subtotal)}`,
    );
  });

  lines.push('');
  lines.push(`*total bayar:* ${formatRupiah(total)}`);

  if (orderTimeIso) {
    lines.push(`*waktu order:* ${formatOrderTimestamp(orderTimeIso)}`);
  }

  const hasDeviceInfo =
    deviceInfo.deviceType.trim() !== '' ||
    deviceInfo.deviceBrand.trim() !== '' ||
    deviceInfo.city.trim() !== '';

  if (hasDeviceInfo) {
    lines.push('');
    lines.push('*data perangkat:*');
    if (deviceInfo.deviceType.trim()) {
      lines.push(`- tipe perangkat: ${deviceInfo.deviceType.trim().toLowerCase()}`);
    }
    if (deviceInfo.deviceBrand.trim()) {
      lines.push(`- merk perangkat: ${deviceInfo.deviceBrand.trim().toLowerCase()}`);
    }
    if (deviceInfo.city.trim()) {
      lines.push(`- domisili: ${deviceInfo.city.trim().toLowerCase()}`);
    }
  }

  lines.push('');
  lines.push('mohon info stok dan metode pembayarannya ya kak, makasih!');

  const text = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${STORE_INFO.whatsappNumber}?text=${text}`;
}
