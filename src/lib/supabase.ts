import {createClient, type SupabaseClient} from '@supabase/supabase-js';

function cleanEnvValue(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw
    .trim()
    .replace(/^['"]+|['"]+$/g, '')
    .trim();
}

function isValidSupabaseConfig(url: string, anonKey: string): boolean {
  return Boolean(
    url &&
      anonKey &&
      /^https?:\/\//i.test(url) &&
      !url.includes('your-project-id'),
  );
}

const initialUrl = cleanEnvValue(import.meta.env.VITE_SUPABASE_URL);
const initialAnonKey = cleanEnvValue(import.meta.env.VITE_SUPABASE_ANON_KEY);

export let isSupabaseConfigured = isValidSupabaseConfig(
  initialUrl,
  initialAnonKey,
);

export let supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(initialUrl, initialAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    })
  : null;

let initPromise: Promise<boolean> | null = null;

export async function ensureSupabaseInitialized(): Promise<boolean> {
  if (isSupabaseConfigured && supabase) {
    return true;
  }

  if (initPromise) {
    return initPromise;
  }

  initPromise = (async () => {
    try {
      const response = await fetch('/api/supabase-config', {cache: 'no-store'});
      if (!response.ok) return false;
      const data = (await response.json()) as {
        url?: string;
        anonKey?: string;
      };
      const url = cleanEnvValue(data.url);
      const anonKey = cleanEnvValue(data.anonKey);

      if (!isValidSupabaseConfig(url, anonKey)) {
        return false;
      }

      supabase = createClient(url, anonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: false,
        },
      });
      isSupabaseConfigured = true;
      return true;
    } catch {
      return false;
    }
  })();

  return initPromise;
}
