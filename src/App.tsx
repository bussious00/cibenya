import {AnimatePresence, motion} from 'motion/react';
import {Check, User} from 'lucide-react';
import {useCallback, useEffect, useState} from 'react';
import {BottomNav} from './components/BottomNav';
import {CartView} from './components/CartView';
import {CatalogView} from './components/CatalogView';
import {Header} from './components/Header';
import {KontakView} from './components/KontakView';
import {ProductBottomSheet} from './components/ProductBottomSheet';
import {TestimoniView} from './components/TestimoniView';
import {TutorialView} from './components/TutorialView';
import {AdminDashboard} from './components/admin/AdminDashboard';
import {useCart} from './hooks/useCart';
import {ensureSupabaseInitialized} from './lib/supabase';
import {fetchActiveCatalog} from './services/storeService';
import type {PriceVariant, Product, ProductTier, TabId} from './types/store';

function isAdminPath(): boolean {
  return window.location.pathname.startsWith('/admin');
}

export default function App() {
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() => isAdminPath());
  const [activeTab, setActiveTab] = useState<TabId>('katalog');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [toastText, setToastText] = useState<string | null>(null);

  const [products, setProducts] = useState<Product[]>([]);
  const [catalogLoading, setCatalogLoading] = useState<boolean>(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  const {
    items,
    deviceInfo,
    setDeviceInfo,
    addItem,
    updateQty,
    removeItem,
    clearCart,
    totalItems,
    totalPrice,
  } = useCart();

  const loadCatalog = useCallback(async () => {
    setCatalogLoading(true);
    setCatalogError(null);
    try {
      await ensureSupabaseInitialized();
      const result = await fetchActiveCatalog();
      setProducts(result.products);
    } catch (err) {
      setCatalogError(
        err instanceof Error ? err.message : 'gagal memuat katalog',
      );
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setIsAdminRoute(isAdminPath());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (!isAdminRoute) {
      loadCatalog();
    }
  }, [isAdminRoute, loadCatalog]);

  useEffect(() => {
    window.scrollTo({top: 0, behavior: 'smooth'});
  }, [activeTab, isAdminRoute]);

  useEffect(() => {
    if (!toastText) return;
    const timer = window.setTimeout(() => setToastText(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastText]);

  const navigateTo = (path: '/' | '/admin') => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setIsAdminRoute(path === '/admin');
  };

  if (isAdminRoute) {
    return <AdminDashboard onBackToStore={() => navigateTo('/')} />;
  }

  const handleAddToCart = (
    product: Product,
    tier: ProductTier,
    variant: PriceVariant,
    qty: number,
  ) => {
    addItem(product, tier, variant, qty);
    setToastText(`${product.name} (${variant.duration}) masuk keranjang`);
  };

  return (
    <div className="min-h-dvh bg-[#FEEFB6] text-[#432F2E] flex flex-col">
      <Header
        activeTab={activeTab}
        cartCount={totalItems}
        onSelectTab={setActiveTab}
      />

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 pt-4 pb-24 md:pb-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{opacity: 0, y: 6}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0, y: -4}}
            transition={{duration: 0.16, ease: [0.16, 1, 0.3, 1]}}
          >
            {activeTab === 'katalog' && (
              <CatalogView
                products={products}
                isLoading={catalogLoading}
                errorMessage={catalogError}
                onRetry={loadCatalog}
                onSelectProduct={setSelectedProduct}
              />
            )}

            {activeTab === 'keranjang' && (
              <CartView
                items={items}
                totalPrice={totalPrice}
                deviceInfo={deviceInfo}
                onChangeDeviceInfo={setDeviceInfo}
                onUpdateQty={updateQty}
                onRemoveItem={removeItem}
                onClearCart={clearCart}
                onGoToCatalog={() => setActiveTab('katalog')}
              />
            )}

            {activeTab === 'testimoni' && <TestimoniView />}

            {activeTab === 'tutorial' && (
              <TutorialView onGoToCatalog={() => setActiveTab('katalog')} />
            )}

            {activeTab === 'kontak' && <KontakView />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Subtle Toast Confirmation */}
      <AnimatePresence>
        {toastText && (
          <motion.div
            initial={{opacity: 0, y: 12}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0, y: 8}}
            transition={{duration: 0.18}}
            className="fixed bottom-[72px] md:bottom-6 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-sm"
          >
            <div className="bg-[#432F2E] text-[#FEEFB6] px-3.5 py-2.5 rounded-2xl shadow-lg flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-5 h-5 rounded-full bg-[#C3DAE8] text-[#432F2E] flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3" strokeWidth={2.5} />
                </span>
                <span className="text-xs truncate">{toastText}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setToastText(null);
                  setActiveTab('keranjang');
                }}
                className="text-xs font-semibold text-[#C3DAE8] hover:underline whitespace-nowrap shrink-0"
              >
                lihat
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <BottomNav
        activeTab={activeTab}
        cartCount={totalItems}
        onSelectTab={setActiveTab}
      />

      {/* Subtle bottom-left admin switch (low visibility so customers ignore it) */}
      <button
        type="button"
        onClick={() => navigateTo('/admin')}
        aria-label="akses admin"
        className="fixed bottom-[66px] md:bottom-3 left-2.5 z-30 w-8 h-8 flex items-center justify-center rounded-full text-[#432F2E] opacity-15 hover:opacity-55 focus-visible:opacity-80 transition-opacity duration-150"
      >
        <User className="w-3.5 h-3.5" strokeWidth={1.8} />
      </button>

      <ProductBottomSheet
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />
    </div>
  );
}
