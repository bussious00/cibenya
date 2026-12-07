import type {IncomingMessage, ServerResponse} from 'http';

function cleanEnvValue(raw: string | undefined): string {
  if (!raw) return '';
  return raw
    .trim()
    .replace(/^['"]+|['"]+$/g, '')
    .trim();
}

function findEnvBySuffix(suffixes: string[]): string {
  for (const key of suffixes) {
    const val = cleanEnvValue(process.env[key]);
    if (val) return val;
  }
  for (const [envKey, envVal] of Object.entries(process.env)) {
    const upper = envKey.toUpperCase();
    if (
      upper.includes('SERVICE_ROLE') ||
      upper.includes('SECRET') ||
      upper.includes('PASSWORD') ||
      upper.includes('POSTGRES')
    ) {
      continue;
    }
    if (suffixes.some((s) => upper.endsWith(s))) {
      const val = cleanEnvValue(envVal);
      if (val) return val;
    }
  }
  return '';
}

function deriveSupabaseUrlFallback(anonKey: string): string {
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
  for (const [k, v] of Object.entries(process.env)) {
    if (!v) continue;
    const upper = k.toUpperCase();
    if (upper.endsWith('POSTGRES_USER') || upper.endsWith('POSTGRES_URL')) {
      const m = v.match(/postgres\.([a-z0-9]{15,30})/i);
      if (m?.[1]) {
        return `https://${m[1]}.supabase.co`;
      }
    }
  }
  return '';
}

export default function handler(_req: IncomingMessage, res: ServerResponse) {
  const anonKey = findEnvBySuffix([
    'VITE_SUPABASE_ANON_KEY',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    'SUPABASE_ANON_KEY',
    'VITE_SUPABASE_PUBLISHABLE_KEY',
    'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
    'SUPABASE_PUBLISHABLE_KEY',
  ]);

  const url = (
    findEnvBySuffix([
      'VITE_SUPABASE_URL',
      'NEXT_PUBLIC_SUPABASE_URL',
      'SUPABASE_URL',
    ]) || deriveSupabaseUrlFallback(anonKey)
  ).replace(/\/+$/, '');

  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify({url, anonKey}));
}
