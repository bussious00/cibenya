import {AnimatePresence, motion} from 'motion/react';
import {
  Bell,
  ClipboardList,
  KeyRound,
  LayoutGrid,
  Loader2,
  LogOut,
  Store,
  Wallet,
  X,
} from 'lucide-react';
import {useCallback, useEffect, useState, type FormEvent} from 'react';
import {STORE_INFO} from '../../data/catalog';
import {ensureSupabaseInitialized, supabase} from '../../lib/supabase';
import {
  fetchAdminCatalog,
  fetchAdminOrders,
  fetchBiayaOperasional,
  fetchModalAwal,
  getAdminGateStatus,
  setupAdminPin,
  type AdminGateStatus,
  type AdminProductWithVariants,
} from '../../services/adminService';
import type {
  BiayaOperasionalRecord,
  ModalAwalRecord,
  OrderRecord,
} from '../../types/store';
import {AdminAuthGate} from './AdminAuthGate';
import {AdminCatalogManager} from './AdminCatalogManager';
import {AdminFinanceView} from './AdminFinanceView';
import {AdminOrdersManager} from './AdminOrdersManager';

interface AdminDashboardProps {
  onBackToStore: () => void;
}

type AdminTab = 'pesanan' | 'katalog' | 'keuangan';

export function AdminDashboard({onBackToStore}: AdminDashboardProps) {
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [gateStatus, setGateStatus] = useState<AdminGateStatus | null>(null);
  const [pinVerified, setPinVerified] = useState(false);
  const [isCheckingGate, setIsCheckingGate] = useState(true);

  const [activeTab, setActiveTab] = useState<AdminTab>('pesanan');
  const [products, setProducts] = useState<AdminProductWithVariants[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [modalAwal, setModalAwal] = useState<ModalAwalRecord[]>([]);
  const [biayaOperasional, setBiayaOperasional] = useState<BiayaOperasionalRecord[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  // Realtime new order notifications
  const [newOrdersAlertCount, setNewOrdersAlertCount] = useState(0);
  const [realtimeToast, setRealtimeToast] = useState<string | null>(null);

  // Change PIN modal
  const [showChangePin, setShowChangePin] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [pinMessage, setPinMessage] = useState<string | null>(null);

  const refreshGate = useCallback(async () => {
    setIsCheckingGate(true);
    const ready = await ensureSupabaseInitialized();
    if (!ready || !supabase) {
      setIsCheckingGate(false);
      return;
    }
    try {
      const {
        data: {session},
      } = await supabase.auth.getSession();

      if (!session?.user) {
        setSessionEmail(null);
        setGateStatus(null);
        setPinVerified(false);
        return;
      }

      setSessionEmail(session.user.email ?? 'admin');
      const status = await getAdminGateStatus();
      setGateStatus(status);
    } catch {
      setGateStatus(null);
    } finally {
      setIsCheckingGate(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;

    ensureSupabaseInitialized().then((ready) => {
      if (!active) return;
      refreshGate();

      if (!ready || !supabase) return;
      const {
        data: {subscription},
      } = supabase.auth.onAuthStateChange((_event, session) => {
        if (!session) {
          setSessionEmail(null);
          setGateStatus(null);
          setPinVerified(false);
        } else {
          refreshGate();
        }
      });
      unsubscribe = () => subscription.unsubscribe();
    });

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [refreshGate]);

  const loadDashboardData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [catalogData, ordersData, modalData, biayaData] = await Promise.all([
        fetchAdminCatalog(),
        fetchAdminOrders(),
        fetchModalAwal(),
        fetchBiayaOperasional(),
      ]);
      setProducts(catalogData);
      setOrders(ordersData);
      setModalAwal(modalData);
      setBiayaOperasional(biayaData);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (!pinVerified) return;
    loadDashboardData();
  }, [pinVerified, loadDashboardData]);

  // Supabase Realtime listener for new orders
  useEffect(() => {
    if (!pinVerified || !supabase) return;

    const channel = supabase
      .channel('cibenya-admin-orders')
      .on(
        'postgres_changes',
        {event: 'INSERT', schema: 'public', table: 'orders'},
        () => {
          setNewOrdersAlertCount((c) => c + 1);
          setRealtimeToast('pesanan baru masuk!');
          fetchAdminOrders()
            .then((fresh) => setOrders(fresh))
            .catch(() => {});
        },
      )
      .on(
        'postgres_changes',
        {event: 'UPDATE', schema: 'public', table: 'orders'},
        () => {
          fetchAdminOrders()
            .then((fresh) => setOrders(fresh))
            .catch(() => {});
        },
      )
      .subscribe();

    return () => {
      supabase?.removeChannel(channel);
    };
  }, [pinVerified]);

  useEffect(() => {
    if (!realtimeToast) return;
    const timer = window.setTimeout(() => setRealtimeToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [realtimeToast]);

  const handleLogout = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setPinVerified(false);
    setGateStatus(null);
    setSessionEmail(null);
    setNewOrdersAlertCount(0);
  };

  const handleSaveNewPin = async (e: FormEvent) => {
    e.preventDefault();
    if (!/^[0-9]{6}$/.test(newPin)) {
      setPinMessage('pin harus 6 digit angka');
      return;
    }
    try {
      await setupAdminPin(newPin);
      setNewPin('');
      setShowChangePin(false);
      setPinMessage(null);
      setRealtimeToast('pin admin berhasil diperbarui');
    } catch (err) {
      setPinMessage(err instanceof Error ? err.message : 'gagal ubah pin');
    }
  };

  if (!sessionEmail || !gateStatus?.allowed || !pinVerified) {
    return (
      <AdminAuthGate
        sessionEmail={sessionEmail}
        gateStatus={gateStatus}
        pinVerified={pinVerified}
        isCheckingGate={isCheckingGate}
        onRefreshGate={refreshGate}
        onPinVerified={() => setPinVerified(true)}
        onBackToStore={onBackToStore}
      />
    );
  }

  const pendingOrderCount = orders.filter(
    (o) => o.status_pesanan === 'baru',
  ).length;

  return (
    <div className="min-h-dvh bg-[#FEEFB6] text-[#432F2E] flex flex-col">
      {/* Admin Top Bar with logo in top-left */}
      <header className="sticky top-0 z-30 h-[52px] bg-[#FEEFB6]/90 backdrop-blur-md border-b border-[#432F2E]/10">
        <div className="max-w-3xl mx-auto h-full px-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setActiveTab('pesanan')}
              className="flex items-center shrink-0 rounded-xl overflow-hidden border border-[#432F2E]/12 bg-white h-9 px-1.5"
            >
              <img
                src={STORE_INFO.logoPath}
                alt="logo c!benya"
                referrerPolicy="no-referrer"
                className="h-7 w-auto object-contain"
              />
            </button>
            <span className="text-xs font-semibold text-[#432F2E] truncate">
              admin benya
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setActiveTab('pesanan');
                setNewOrdersAlertCount(0);
              }}
              aria-label="notifikasi pesanan baru"
              className="relative min-h-[36px] min-w-[36px] px-2 rounded-xl bg-[#FFF9E3] border border-[#432F2E]/12 text-[#432F2E] inline-flex items-center justify-center gap-1"
            >
              <Bell className="w-3.5 h-3.5" />
              {(newOrdersAlertCount > 0 || pendingOrderCount > 0) && (
                <span className="text-[11px] font-semibold tabular-nums">
                  {newOrdersAlertCount > 0 ? newOrdersAlertCount : pendingOrderCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowChangePin(true)}
              aria-label="ubah pin"
              className="min-h-[36px] min-w-[36px] px-2 rounded-xl bg-[#FFF9E3] border border-[#432F2E]/12 text-[#432F2E] inline-flex items-center justify-center"
            >
              <KeyRound className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="min-h-[36px] px-2.5 py-1.5 rounded-xl bg-[#432F2E] text-[#FEEFB6] text-xs font-medium inline-flex items-center gap-1 hover:bg-[#352423] transition-colors whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>keluar</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-3xl mx-auto px-4 pt-4 pb-24 md:pb-12 space-y-4">
        {/* Desktop Tab Bar */}
        <div className="hidden md:flex items-center justify-between gap-3 bg-[#FFF9E3] p-1.5 rounded-2xl border border-[#432F2E]/10">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setActiveTab('pesanan');
                setNewOrdersAlertCount(0);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-medium transition-colors ${
                activeTab === 'pesanan'
                  ? 'bg-[#432F2E] text-[#FEEFB6]'
                  : 'text-[#432F2E] hover:bg-[#DCEAF2]/60'
              }`}
            >
              pesanan ({orders.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('katalog')}
              className={`px-4 py-2 rounded-xl text-xs font-medium transition-colors ${
                activeTab === 'katalog'
                  ? 'bg-[#432F2E] text-[#FEEFB6]'
                  : 'text-[#432F2E] hover:bg-[#DCEAF2]/60'
              }`}
            >
              katalog ({products.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('keuangan')}
              className={`px-4 py-2 rounded-xl text-xs font-medium transition-colors ${
                activeTab === 'keuangan'
                  ? 'bg-[#432F2E] text-[#FEEFB6]'
                  : 'text-[#432F2E] hover:bg-[#DCEAF2]/60'
              }`}
            >
              rekap keuangan
            </button>
          </div>

          <button
            type="button"
            onClick={onBackToStore}
            className="px-3 py-1.5 rounded-xl text-xs font-medium text-[#755C5A] hover:text-[#432F2E] inline-flex items-center gap-1.5"
          >
            <Store className="w-3.5 h-3.5" />
            <span>lihat toko</span>
          </button>
        </div>

        {loadingData && orders.length === 0 && products.length === 0 ? (
          <div className="py-12 flex items-center justify-center gap-2 text-xs text-[#755C5A]">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>memuat data dashboard...</span>
          </div>
        ) : activeTab === 'pesanan' ? (
          <AdminOrdersManager orders={orders} onRefresh={loadDashboardData} />
        ) : activeTab === 'katalog' ? (
          <AdminCatalogManager products={products} onRefresh={loadDashboardData} />
        ) : (
          <AdminFinanceView
            orders={orders}
            products={products}
            modalAwal={modalAwal}
            biayaOperasional={biayaOperasional}
            onRefresh={loadDashboardData}
            onGoToCatalog={() => setActiveTab('katalog')}
          />
        )}
      </main>

      {/* Realtime New Order Toast */}
      <AnimatePresence>
        {realtimeToast && (
          <motion.div
            initial={{opacity: 0, y: 12}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0, y: 8}}
            className="fixed bottom-[72px] md:bottom-6 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-sm"
          >
            <div className="bg-[#432F2E] text-[#FEEFB6] px-4 py-2.5 rounded-2xl shadow-lg flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <Bell className="w-4 h-4 text-[#C3DAE8] shrink-0" />
                <span className="text-xs font-medium truncate">
                  {realtimeToast}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setRealtimeToast(null);
                  setActiveTab('pesanan');
                  setNewOrdersAlertCount(0);
                }}
                className="text-xs font-semibold text-[#C3DAE8] hover:underline shrink-0"
              >
                lihat
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Bottom Nav for Admin */}
      <nav
        aria-label="navigasi admin"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-[60px] bg-[#FFF9E3]/95 backdrop-blur-md border-t border-[#432F2E]/12 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="max-w-3xl mx-auto h-full grid grid-cols-4 items-center px-1">
          <button
            type="button"
            onClick={() => {
              setActiveTab('pesanan');
              setNewOrdersAlertCount(0);
            }}
            className={`relative h-full flex flex-col items-center justify-center gap-0.5 ${
              activeTab === 'pesanan' ? 'text-[#432F2E]' : 'text-[#755C5A]'
            }`}
          >
            <div className="relative">
              <span
                className={`px-2.5 py-0.5 rounded-xl inline-flex ${
                  activeTab === 'pesanan' ? 'bg-[#C3DAE8]' : ''
                }`}
              >
                <ClipboardList className="w-[18px] h-[18px]" />
              </span>
              {(newOrdersAlertCount > 0 || pendingOrderCount > 0) && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#432F2E] text-[#FEEFB6] text-[10px] font-semibold flex items-center justify-center tabular-nums">
                  {newOrdersAlertCount > 0 ? newOrdersAlertCount : pendingOrderCount}
                </span>
              )}
            </div>
            <span className="text-[10px] font-medium">pesanan</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('katalog')}
            className={`h-full flex flex-col items-center justify-center gap-0.5 ${
              activeTab === 'katalog' ? 'text-[#432F2E]' : 'text-[#755C5A]'
            }`}
          >
            <span
              className={`px-2.5 py-0.5 rounded-xl inline-flex ${
                activeTab === 'katalog' ? 'bg-[#C3DAE8]' : ''
              }`}
            >
              <LayoutGrid className="w-[18px] h-[18px]" />
            </span>
            <span className="text-[10px] font-medium">katalog</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('keuangan')}
            className={`h-full flex flex-col items-center justify-center gap-0.5 ${
              activeTab === 'keuangan' ? 'text-[#432F2E]' : 'text-[#755C5A]'
            }`}
          >
            <span
              className={`px-2.5 py-0.5 rounded-xl inline-flex ${
                activeTab === 'keuangan' ? 'bg-[#C3DAE8]' : ''
              }`}
            >
              <Wallet className="w-[18px] h-[18px]" />
            </span>
            <span className="text-[10px] font-medium">keuangan</span>
          </button>

          <button
            type="button"
            onClick={onBackToStore}
            className="h-full flex flex-col items-center justify-center gap-0.5 text-[#755C5A]"
          >
            <span className="px-2.5 py-0.5 rounded-xl inline-flex">
              <Store className="w-[18px] h-[18px]" />
            </span>
            <span className="text-[10px] font-medium">toko</span>
          </button>
        </div>
      </nav>

      {/* Change PIN Modal */}
      {showChangePin && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#432F2E]/35 backdrop-blur-[2px] p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveNewPin}
            className="w-full sm:max-w-sm bg-[#FFF9E3] rounded-t-3xl sm:rounded-3xl p-5 border border-[#432F2E]/12 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#432F2E]">
                ubah pin admin 6 digit
              </h2>
              <button
                type="button"
                onClick={() => {
                  setShowChangePin(false);
                  setPinMessage(null);
                }}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#432F2E] hover:bg-[#FEEFB6]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              required
              value={newPin}
              onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="••••••"
              className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#FFFDF5] border border-[#432F2E]/15 text-center tracking-[0.4em] text-base font-semibold text-[#432F2E]"
            />

            {pinMessage && (
              <p className="text-xs text-[#9c322b]">{pinMessage}</p>
            )}

            <button
              type="submit"
              className="w-full min-h-[44px] rounded-xl bg-[#432F2E] text-[#FEEFB6] text-xs font-medium"
            >
              simpan pin baru
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
