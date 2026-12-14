import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { SUPPORTED_AGRO_TYPES, fetchAgroByType } from './api/agro.js';
import { getMarketCachePolicy, MARKET_FREQUENCIES } from './src/shared/utils/marketFormat.js';

function devApiMiddleware(env) {
  return {
    name: 'dev-api-middleware',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url) return next();

        if (req.url.startsWith('/api/agro') && req.method === 'GET') {
          try {
            const reqUrl = new URL(req.url, 'http://localhost:5173');
            const type = (reqUrl.searchParams.get('type') || 'weather').trim().toLowerCase();
            if (!SUPPORTED_AGRO_TYPES.has(type)) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              return res.end(JSON.stringify({ error: 'Unsupported agro data type' }));
            }
            const frequency = (reqUrl.searchParams.get('frequency') || 'daily').trim().toLowerCase();
            if (type === 'market' && !MARKET_FREQUENCIES.includes(frequency)) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              return res.end(JSON.stringify({ error: 'Unsupported market frequency' }));
            }
            const forceRefresh = type === 'market' && reqUrl.searchParams.get('refresh') === '1';
            const payload = await fetchAgroByType(type, env, { frequency });
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            if (type === 'market') {
              const cachePolicy = getMarketCachePolicy(frequency, forceRefresh);
              res.setHeader('Cache-Control', cachePolicy.browser);
              if (cachePolicy.cdn) {
                res.setHeader('CDN-Cache-Control', cachePolicy.cdn);
                res.setHeader('Vercel-CDN-Cache-Control', cachePolicy.cdn);
              }
            } else {
              res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=1800');
            }
            return res.end(JSON.stringify(payload));
          } catch (err) {
            res.statusCode = err?.code === 'ENV_MISSING' ? 500 : 502;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            return res.end(JSON.stringify({ error: err.message || 'Failed to fetch Sisaket weather data' }));
          }
        }

        if (req.url.startsWith('/api/dashboard') && req.method === 'GET') {
          const gasUrl = env.GAS_API_URL || '';
          const spreadsheetId = env.SPREADSHEET_ID || '';

          if (!gasUrl) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            return res.end(JSON.stringify({ error: 'GAS_API_URL is not configured in .env' }));
          }

          try {
            const reqUrl = new URL(req.url, 'http://localhost:5173');
            const targetUrl = new URL(gasUrl);
            targetUrl.searchParams.set('action', 'api');

            const month = reqUrl.searchParams.get('month');
            const force = reqUrl.searchParams.get('force');
            if (month) targetUrl.searchParams.set('month', month);
            if (force) targetUrl.searchParams.set('force', force);
            if (spreadsheetId) targetUrl.searchParams.set('spreadsheetId', spreadsheetId);

            const upstream = await fetch(targetUrl.toString(), {
              headers: { 'Accept': 'application/json' },
              redirect: 'follow'
            });

            const contentType = upstream.headers.get('content-type') || '';
            const text = await upstream.text();

            if (contentType.includes('text/html') || text.trim().startsWith('<!doctype') || text.trim().startsWith('<html')) {
              console.warn('[Dev API] Google Apps Script returned HTML instead of JSON. Ensure "Who has access" is set to "Anyone" and deploy a new version.');
              res.statusCode = 502;
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              return res.end(JSON.stringify({
                error: 'Google Apps Script returned HTML. Check deploy settings (Who has access: Anyone).'
              }));
            }

            let safeText = text;
            try {
              const parsed = JSON.parse(text);
              if (parsed && Array.isArray(parsed.districts)) {
                parsed.districts.forEach(d => {
                  if (!d) return;
                  delete d.reporterName;
                  delete d.reporterPhone;
                  delete d.channel;
                  delete d.note;
                });
                safeText = JSON.stringify(parsed);
              }
            } catch {}

            res.statusCode = upstream.status;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            return res.end(safeText);
          } catch (err) {
            res.statusCode = 502;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            return res.end(JSON.stringify({ error: err.message }));
          }
        }

        if (req.url.startsWith('/api/update') && req.method === 'POST') {
          const gasUrl = env.GAS_API_URL || '';
          const spreadsheetId = env.SPREADSHEET_ID || '';

          if (!gasUrl) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            return res.end(JSON.stringify({ error: 'GAS_API_URL is not configured in .env' }));
          }

          let body = '';
          req.on('data', chunk => { body += chunk; });
          req.on('end', async () => {
            try {
              let parsed = {};
              try { parsed = JSON.parse(body); } catch {}
              if (spreadsheetId && !parsed.spreadsheetId) parsed.spreadsheetId = spreadsheetId;

              const upstream = await fetch(gasUrl, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'Accept': 'application/json'
                },
                body: JSON.stringify(parsed),
                redirect: 'follow'
              });

              const resultText = await upstream.text();
              res.statusCode = upstream.status;
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              return res.end(resultText);
            } catch (err) {
              res.statusCode = 502;
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              return res.end(JSON.stringify({ error: err.message }));
            }
          });
          return;
        }

        next();
      });
    }
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    base: '/',
    define: {
      'import.meta.env.DEFAULT_FORM_URL': JSON.stringify(env.DEFAULT_FORM_URL || ''),
      'import.meta.env.ADMIN_CONTACT_NAME': JSON.stringify(env.ADMIN_CONTACT_NAME || ''),
      'import.meta.env.ADMIN_CONTACT_PHONE': JSON.stringify(env.ADMIN_CONTACT_PHONE || '')
    },
    plugins: [react(), tailwindcss(), devApiMiddleware(env)],
    server: {
      host: true,
      port: 5173,
      strictPort: true,
      open: false,
      proxy: {
        '/api/dashboard': {
          target: env.GAS_API_URL || 'https://script.google.com',
          changeOrigin: true
        },
        '/api/update': {
          target: env.GAS_API_URL || 'https://script.google.com',
          changeOrigin: true
        }
      }
    },
    esbuild: {
      drop: mode === 'production' ? ['console', 'debugger'] : []
    },
    build: {
      sourcemap: false,
      chunkSizeWarningLimit: 1000,
      rollupOptions: {
        output: {
          manualChunks: {
            'vendor-react': ['react', 'react-dom', 'lucide-react'],
            'vendor-echarts': ['echarts/core', 'echarts/charts', 'echarts/components', 'echarts/renderers']
          }
        }
      }
    }
  };
});
