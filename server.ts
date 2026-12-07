import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function cleanEnvValue(raw: string | undefined): string {
  if (!raw) return '';
  return raw
    .trim()
    .replace(/^['"]+|['"]+$/g, '')
    .trim();
}

function findPublicSupabaseEnv(suffixes: string[]): string {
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

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  app.get('/api/supabase-config', (_req, res) => {
    const url = findPublicSupabaseEnv([
      'VITE_SUPABASE_URL',
      'NEXT_PUBLIC_SUPABASE_URL',
      'SUPABASE_URL',
    ]).replace(/\/+$/, '');
    const anonKey = findPublicSupabaseEnv([
      'VITE_SUPABASE_ANON_KEY',
      'NEXT_PUBLIC_SUPABASE_ANON_KEY',
      'SUPABASE_ANON_KEY',
      'VITE_SUPABASE_PUBLISHABLE_KEY',
      'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
      'SUPABASE_PUBLISHABLE_KEY',
    ]);

    res.setHeader('Cache-Control', 'no-store');
    res.json({url, anonKey});
  });

  if (!isProd) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`cibenya server listening on port ${PORT}`);
  });
}

startServer();
