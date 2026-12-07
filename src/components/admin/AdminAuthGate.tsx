import {KeyRound, Loader2, Lock, LogOut, ShieldCheck} from 'lucide-react';
import {useState, type FormEvent} from 'react';
import {STORE_INFO} from '../../data/catalog';
import {
  getSupabaseDiagnostics,
  isSupabaseConfigured,
  supabase,
} from '../../lib/supabase';
import {
  getAdminGateStatus,
  setupAdminPin,
  verifyAdminPin,
  type AdminGateStatus,
} from '../../services/adminService';

interface AdminAuthGateProps {
  sessionEmail: string | null;
  gateStatus: AdminGateStatus | null;
  pinVerified: boolean;
  isCheckingGate: boolean;
  onRefreshGate: () => Promise<void>;
  onPinVerified: () => void;
  onBackToStore: () => void;
}

export function AdminAuthGate({
  sessionEmail,
  gateStatus,
  pinVerified,
  isCheckingGate,
  onRefreshGate,
  onPinVerified,
  onBackToStore,
}: AdminAuthGateProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (isCheckingGate) {
    return (
      <div className="min-h-dvh bg-[#FEEFB6] text-[#432F2E] flex items-center justify-center p-4">
        <div className="flex items-center gap-2 text-xs font-medium text-[#755C5A]">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>memeriksa akses admin...</span>
        </div>
      </div>
    );
  }

  if (!isSupabaseConfigured || !supabase) {
    const diag = getSupabaseDiagnostics();
    return (
      <div className="min-h-dvh bg-[#FEEFB6] text-[#432F2E] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-[#FFF9E3] rounded-3xl p-6 border border-[#432F2E]/12 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <img
              src={STORE_INFO.logoPath}
              alt="logo c!benya"
              referrerPolicy="no-referrer"
              className="h-8 w-auto object-contain rounded-lg bg-white px-1.5 py-0.5 border border-[#432F2E]/10"
            />
            <button
              type="button"
              onClick={onBackToStore}
              className="text-xs font-medium text-[#755C5A] hover:text-[#432F2E]"
            >
              ke toko
            </button>
          </div>

          <div className="space-y-1.5">
            <h1 className="text-base font-semibold text-[#432F2E]">
              setup supabase diperlukan
            </h1>
            <p className="text-xs text-[#755C5A] leading-relaxed">
              tambahkan variabel environment proyek supabase kamu dan jalankan skrip tabel terlebih dahulu sebelum memakai dashboard admin.
            </p>
          </div>

          <div className="bg-[#DCEAF2]/80 rounded-2xl p-3.5 text-[11px] text-[#432F2E] space-y-1.5 border border-[#432F2E]/10">
            <p className="font-semibold">langkah setup:</p>
            <p>1. jalankan file skema sql di supabase sql editor</p>
            <p>2. buat 1 akun admin (email & password) di supabase authentication</p>
            <p>3. isi vite_supabase_url dan vite_supabase_anon_key di secrets</p>
            <p className="pt-1 border-t border-[#432F2E]/10 text-[#755C5A]">
              status: url {diag.hasUrl ? 'ok' : 'kosong'} · key{' '}
              {diag.hasKey ? 'ok' : 'kosong'} · {diag.apiStatus}
            </p>
          </div>

          <button
            type="button"
            onClick={onBackToStore}
            className="w-full min-h-[44px] rounded-xl bg-[#432F2E] text-[#FEEFB6] text-xs font-medium"
          >
            kembali ke toko
          </button>
        </div>
      </div>
    );
  }

  const handleSignIn = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase || loading) return;
    setLoading(true);
    setError(null);

    try {
      const {error: authErr} = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (authErr) {
        setError('email atau password salah, coba cek lagi ya');
        setLoading(false);
        return;
      }
      await onRefreshGate();
    } catch {
      setError('gagal login ke supabase auth');
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setPin('');
    setConfirmPin('');
    setError(null);
  };

  const handleSetupPin = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError(null);

    if (!/^[0-9]{6}$/.test(pin)) {
      setError('pin harus 6 digit angka');
      return;
    }
    if (pin !== confirmPin) {
      setError('konfirmasi pin tidak sama');
      return;
    }

    setLoading(true);
    try {
      const ok = await setupAdminPin(pin);
      if (ok) {
        await getAdminGateStatus();
        onPinVerified();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'gagal menyimpan pin');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyPin = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError(null);

    if (!/^[0-9]{6}$/.test(pin)) {
      setError('masukkan 6 digit angka pin');
      return;
    }

    setLoading(true);
    try {
      const valid = await verifyAdminPin(pin);
      if (valid) {
        onPinVerified();
      } else {
        setError('pin salah, coba lagi ya');
        setPin('');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'gagal verifikasi pin');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh bg-[#FEEFB6] text-[#432F2E] flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-[#FFF9E3] rounded-3xl p-6 border border-[#432F2E]/12 shadow-sm space-y-5">
        <div className="flex items-center justify-between">
          <img
            src={STORE_INFO.logoPath}
            alt="logo c!benya"
            referrerPolicy="no-referrer"
            className="h-8 w-auto object-contain rounded-lg bg-white px-1.5 py-0.5 border border-[#432F2E]/10"
          />
          <button
            type="button"
            onClick={onBackToStore}
            className="text-xs font-medium text-[#755C5A] hover:text-[#432F2E]"
          >
            lihat toko
          </button>
        </div>

        {/* State 1: Belum Login Supabase Auth */}
        {!sessionEmail && (
          <form onSubmit={handleSignIn} className="space-y-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#432F2E]">
                <Lock className="w-3.5 h-3.5" />
                <span>login admin benya</span>
              </div>
              <p className="text-[11px] text-[#755C5A]">
                khusus satu akun admin terdaftar di supabase auth
              </p>
            </div>

            <div className="space-y-2.5">
              <div>
                <label htmlFor="admin-email" className="block text-xs font-medium mb-1">
                  email admin
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="benya@email.com"
                  style={{textTransform: 'none'}}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FFFDF5] border border-[#432F2E]/15 text-xs text-[#432F2E] focus:outline-none focus:border-[#432F2E]"
                />
              </div>

              <div>
                <label htmlFor="admin-pass" className="block text-xs font-medium mb-1">
                  password
                </label>
                <input
                  id="admin-pass"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  style={{textTransform: 'none'}}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FFFDF5] border border-[#432F2E]/15 text-xs text-[#432F2E] focus:outline-none focus:border-[#432F2E]"
                />
              </div>
            </div>

            {error && (
              <p className="text-xs text-[#9c322b] bg-[#F5D6D3]/60 px-3 py-2 rounded-xl">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[44px] rounded-xl bg-[#432F2E] text-[#FEEFB6] text-xs font-medium flex items-center justify-center gap-2 hover:bg-[#352423] disabled:opacity-60 transition-all"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              <span>{loading ? 'memproses...' : 'masuk admin'}</span>
            </button>
          </form>
        )}

        {/* State 2: Akun bukan admin tunggal */}
        {sessionEmail && gateStatus && !gateStatus.allowed && (
          <div className="space-y-4">
            <div className="space-y-1">
              <h1 className="text-sm font-semibold text-[#432F2E]">
                akses ditolak
              </h1>
              <p className="text-xs text-[#755C5A] leading-relaxed">
                {gateStatus.reason || 'halaman ini hanya untuk satu admin terdaftar.'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full min-h-[42px] rounded-xl bg-[#432F2E] text-[#FEEFB6] text-xs font-medium inline-flex items-center justify-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>keluar akun</span>
            </button>
          </div>
        )}

        {/* State 3A: Setup PIN 6 Digit Pertama Kali */}
        {sessionEmail && gateStatus?.allowed && gateStatus.needs_pin_setup && !pinVerified && (
          <form onSubmit={handleSetupPin} className="space-y-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#432F2E]">
                <ShieldCheck className="w-4 h-4" />
                <span>setup pin admin (6 digit)</span>
              </div>
              <p className="text-[11px] text-[#755C5A] leading-relaxed">
                buat pin 6 digit untuk keamanan tambahan. pin disimpan terenkripsi di tabel pengaturan supabase.
              </p>
            </div>

            <div className="space-y-2.5">
              <div>
                <label htmlFor="setup-pin" className="block text-xs font-medium mb-1">
                  pin 6 digit baru
                </label>
                <input
                  id="setup-pin"
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="••••••"
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#FFFDF5] border border-[#432F2E]/15 text-center tracking-[0.4em] text-sm font-semibold text-[#432F2E] focus:outline-none focus:border-[#432F2E]"
                />
              </div>

              <div>
                <label htmlFor="confirm-pin" className="block text-xs font-medium mb-1">
                  ulangi pin 6 digit
                </label>
                <input
                  id="confirm-pin"
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={confirmPin}
                  onChange={(e) =>
                    setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 6))
                  }
                  placeholder="••••••"
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#FFFDF5] border border-[#432F2E]/15 text-center tracking-[0.4em] text-sm font-semibold text-[#432F2E] focus:outline-none focus:border-[#432F2E]"
                />
              </div>
            </div>

            {error && (
              <p className="text-xs text-[#9c322b] bg-[#F5D6D3]/60 px-3 py-2 rounded-xl">
                {error}
              </p>
            )}

            <div className="space-y-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[44px] rounded-xl bg-[#432F2E] text-[#FEEFB6] text-xs font-medium flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                <span>simpan pin & masuk</span>
              </button>

              <button
                type="button"
                onClick={handleSignOut}
                className="w-full min-h-[38px] text-xs text-[#755C5A] hover:text-[#432F2E]"
              >
                keluar akun
              </button>
            </div>
          </form>
        )}

        {/* State 3B: Verifikasi PIN 6 Digit */}
        {sessionEmail && gateStatus?.allowed && !gateStatus.needs_pin_setup && !pinVerified && (
          <form onSubmit={handleVerifyPin} className="space-y-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#432F2E]">
                <KeyRound className="w-4 h-4" />
                <span>verifikasi pin 6 digit</span>
              </div>
              <p className="text-[11px] text-[#755C5A]">
                login sebagai {sessionEmail.toLowerCase()}
              </p>
            </div>

            <div>
              <label htmlFor="verify-pin" className="block text-xs font-medium mb-1">
                masukkan pin admin
              </label>
              <input
                id="verify-pin"
                type="password"
                inputMode="numeric"
                maxLength={6}
                autoFocus
                required
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="••••••"
                className="w-full min-h-[46px] px-3 py-2 rounded-xl bg-[#FFFDF5] border border-[#432F2E]/15 text-center tracking-[0.45em] text-base font-semibold text-[#432F2E] focus:outline-none focus:border-[#432F2E]"
              />
            </div>

            {error && (
              <p className="text-xs text-[#9c322b] bg-[#F5D6D3]/60 px-3 py-2 rounded-xl">
                {error}
              </p>
            )}

            <div className="space-y-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[44px] rounded-xl bg-[#432F2E] text-[#FEEFB6] text-xs font-medium flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                <span>buka dashboard</span>
              </button>

              <button
                type="button"
                onClick={handleSignOut}
                className="w-full min-h-[38px] text-xs text-[#755C5A] hover:text-[#432F2E]"
              >
                ganti akun / keluar
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
