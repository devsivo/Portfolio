import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

function contactApiDevPlugin(): Plugin {
  return {
    name: 'contact-api-dev',
    configureServer(server) {
      server.middlewares.use('/api/contact', async (req, res, next) => {
        if (req.method === 'POST') {
          let body = '';
          req.on('data', (chunk) => {
            body += chunk;
          });
          req.on('end', async () => {
            try {
              const { name, email, subject, message } = JSON.parse(body || '{}');
              if (!name || !email || !message) {
                res.statusCode = 400;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ success: false, message: 'Missing required fields' }));
                return;
              }

              const accessKey =
                process.env.VITE_WEB3FORMS_ACCESS_KEY || '603b1bde-ad42-4b56-91c0-3f8d5f1d2b00';
              const subjectLine = subject?.trim() || `Portfolio Contact from ${String(name).trim()}`;

              // 1. Try Web3Forms
              try {
                const response = await fetch('https://api.web3forms.com/submit', {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'User-Agent': 'Vercel-Serverless/1.0',
                  },
                  signal: AbortSignal.timeout(5000),
                  body: JSON.stringify({
                    access_key: accessKey,
                    name,
                    email,
                    replyto: email,
                    subject: subjectLine,
                    message,
                    from_name: `${name} (via Sivodayan Portfolio)`,
                  }),
                });
                const data = await response.json().catch(() => null);
                if (response.ok && data && data.success) {
                  res.statusCode = 200;
                  res.setHeader('Content-Type', 'application/json');
                  res.end(JSON.stringify(data));
                  return;
                }
              } catch (e) {
                console.warn('[dev-contact-api] Web3Forms failed, trying FormSubmit:', e);
              }

              // 2. Try FormSubmit fallback
              try {
                const fsRes = await fetch('https://formsubmit.co/ajax/sivodayan18@gmail.com', {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    Referer: 'https://sivodayan.devs.surf/',
                    Origin: 'https://sivodayan.devs.surf',
                  },
                  signal: AbortSignal.timeout(6000),
                  body: JSON.stringify({
                    name,
                    email,
                    _subject: subjectLine,
                    message,
                    _template: 'table',
                    _captcha: 'false',
                  }),
                });
                const fsData = await fsRes.json().catch(() => null);
                if (fsData && (fsData.success === 'true' || fsData.success === true)) {
                  res.statusCode = 200;
                  res.setHeader('Content-Type', 'application/json');
                  res.end(
                    JSON.stringify({
                      success: true,
                      message: 'Message delivered via FormSubmit fallback!',
                    })
                  );
                  return;
                }
              } catch (e) {
                console.warn('[dev-contact-api] FormSubmit failed:', e);
              }

              res.statusCode = 502;
              res.setHeader('Content-Type', 'application/json');
              res.end(
                JSON.stringify({ success: false, message: 'All email gateways failed in dev mode.' })
              );
            } catch (err: any) {
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ success: false, message: err?.message || 'Internal Error' }));
            }
          });
        } else {
          next();
        }
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), contactApiDevPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom'],
          'vendor-three': ['three'],
          'vendor-framer': ['framer-motion'],
          'vendor-gsap': ['gsap'],
          'vendor-lenis': ['lenis'],
        },
      },
    },
    chunkSizeWarningLimit: 800,
  },
  server: {
    port: 5173,
    open: false,
  },
});
