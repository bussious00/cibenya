import {useEffect, useState} from 'react';
import type {CartItem, DeviceInfo, PriceVariant, Product, ProductTier} from '../types/store';

const CART_STORAGE_KEY = 'cibenya_cart_v1';
const DEVICE_STORAGE_KEY = 'cibenya_device_v1';

const DEFAULT_DEVICE_INFO: DeviceInfo = {
  deviceType: '',
  deviceBrand: '',
  city: '',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function useCart() {
  const [items, setItems] = useState<CartItem[]>(() =>
    readStorage<CartItem[]>(CART_STORAGE_KEY, []),
  );
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfo>(() =>
    readStorage<DeviceInfo>(DEVICE_STORAGE_KEY, DEFAULT_DEVICE_INFO),
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  useEffect(() => {
    try {
      window.localStorage.setItem(DEVICE_STORAGE_KEY, JSON.stringify(deviceInfo));
    } catch {
      // Ignore storage quota errors
    }
  }, [deviceInfo]);

  const addItem = (
    product: Product,
    tier: ProductTier,
    variant: PriceVariant,
    qty: number,
  ) => {
    const key = `${product.id}__${tier.id}__${variant.id}`;
    setItems((prev) => {
      const existing = prev.find((entry) => entry.key === key);
      if (existing) {
        return prev.map((entry) =>
          entry.key === key ? {...entry, qty: entry.qty + qty} : entry,
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          productName: product.name,
          tierId: tier.id,
          tierName: tier.name,
          variantId: variant.id,
          duration: variant.duration,
          price: variant.price,
          qty,
        },
      ];
    });
  };

  const updateQty = (key: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((entry) =>
          entry.key === key ? {...entry, qty: entry.qty + delta} : entry,
        )
        .filter((entry) => entry.qty > 0),
    );
  };

  const removeItem = (key: string) => {
    setItems((prev) => prev.filter((entry) => entry.key !== key));
  };

  const clearCart = () => {
    setItems([]);
  };

  const totalItems = items.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = items.reduce((sum, item) => sum + item.price * item.qty, 0);

  return {
    items,
    deviceInfo,
    setDeviceInfo,
    addItem,
    updateQty,
    removeItem,
    clearCart,
    totalItems,
    totalPrice,
  };
}
