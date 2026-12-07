import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';

function cleanBuildEnv(raw: string | undefined): string {
  if (!raw) return '';
  return raw
    .trim()
    .replace(/^['"]+|['"]+$/g, '')
    .trim();
}

function pickPublicSupabaseEnv(
  envMap: Record<string, string | undefined>,
  keys: string[],
): string {
  for (const key of keys) {
    const val = cleanBuildEnv(envMap[key]);
    if (val) return val;
  }
  for (const [envKey, envVal] of Object.entries(envMap)) {
    const upper = envKey.toUpperCase();
    if (
      upper.includes('SERVICE_ROLE') ||
      upper.includes('SECRET') ||
      upper.includes('PASSWORD') ||
      upper.includes('POSTGRES')
    ) {
      continue;
    }
    if (keys.some((k) => upper.endsWith(k))) {
      const val = cleanBuildEnv(envVal);
      if (val) return val;
    }
  }
  return '';
}

function deriveSupabaseUrlFallback(
  envMap: Record<string, string | undefined>,
  anonKey: string,
): string {
  // 1. Derive from legacy JWT anon key payload { ref: "<project_ref>" } if present
  if (anonKey.split('.').length === 3) {
    try {
      const payload = JSON.parse(
        Buffer.from(anonKey.split('.')[1], 'base64url').toString('utf8'),
      ) as {ref?: string};
      if (payload?.ref && /^[a-z0-9]{15,30}$/i.test(payload.ref)) {
        return `https://${payload.ref}.supabase.co`;
      }
    } catch {
      // ignore non-JWT keys
    }
  }
  // 2. Derive only project ref from POSTGRES_USER / POSTGRES_URL (e.g. postgres.<ref>)
  for (const [k, v] of Object.entries(envMap)) {
    if (!v) continue;
    if (k.toUpperCase().endsWith('POSTGRES_USER') || k.toUpperCase().endsWith('POSTGRES_URL')) {
      const m = v.match(/postgres\.([a-z0-9]{15,30})/i);
      if (m?.[1]) {
        return `https://${m[1]}.supabase.co`;
      }
    }
  }
  return '';
}

export default defineConfig(({mode}) => {
  const fileEnv = loadEnv(mode, process.cwd(), '');
  const mergedEnv: Record<string, string | undefined> = {
    ...fileEnv,
    ...process.env,
  };

  const publicSupabaseAnonKey = pickPublicSupabaseEnv(mergedEnv, [
    'VITE_SUPABASE_ANON_KEY',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    'SUPABASE_ANON_KEY',
    'VITE_SUPABASE_PUBLISHABLE_KEY',
    'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
    'SUPABASE_PUBLISHABLE_KEY',
  ]);

  const publicSupabaseUrl = (
    pickPublicSupabaseEnv(mergedEnv, [
      'VITE_SUPABASE_URL',
      'NEXT_PUBLIC_SUPABASE_URL',
      'SUPABASE_URL',
    ]) || deriveSupabaseUrlFallback(mergedEnv, publicSupabaseAnonKey)
  ).replace(/\/+$/, '');

  return {
    define: {
      __CIBENYA_SUPABASE_URL__: JSON.stringify(publicSupabaseUrl),
      __CIBENYA_SUPABASE_ANON_KEY__: JSON.stringify(publicSupabaseAnonKey),
    },
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
