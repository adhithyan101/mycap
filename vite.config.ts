import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import { handleGenerateRequest } from './api/_lib/handler.js';
import { MAX_REQUEST_BYTES } from './api/_lib/validation.js';

function readNodeRequestBody(req: IncomingMessage): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;

    req.on('data', (chunk: Buffer) => {
      totalBytes += chunk.length;
      if (totalBytes > MAX_REQUEST_BYTES + 1024) {
        req.destroy();
        reject(new Error('PAYLOAD_TOO_LARGE'));
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function localApiPlugin(mode: string): Plugin {
  return {
    name: 'mycap-local-api',
    configureServer(server) {
      server.middlewares.use('/api/generate', async (req, res: ServerResponse) => {
        try {
          // Load server-only env vars fresh per request in dev so .env.local edits apply immediately
          const serverEnv = loadEnv(mode, process.cwd(), '');
          const method = req.method ?? 'GET';
          const headers = new Headers();

          for (const [key, value] of Object.entries(req.headers)) {
            if (typeof value === 'string') {
              headers.set(key, value);
            } else if (Array.isArray(value)) {
              headers.set(key, value.join(', '));
            }
          }

          if (!headers.has('x-forwarded-for') && req.socket.remoteAddress) {
            headers.set('x-forwarded-for', req.socket.remoteAddress);
          }

          let body: Uint8Array | undefined;
          if (method !== 'GET' && method !== 'HEAD') {
            const rawBuffer = await readNodeRequestBody(req);
            body = new Uint8Array(rawBuffer);
          }

          const origin = `http://${req.headers.host ?? 'localhost:5173'}`;
          const webRequest = new Request(`${origin}/api/generate`, {
            method,
            headers,
            body: body ? Buffer.from(body) : undefined,
          });

          const webResponse = await handleGenerateRequest(webRequest, {
            ...process.env,
            ...serverEnv,
          });

          res.statusCode = webResponse.status;
          webResponse.headers.forEach((value, key) => {
            res.setHeader(key, value);
          });

          const responseText = await webResponse.text();
          res.end(responseText);
        } catch (error) {
          if (error instanceof Error && error.message === 'PAYLOAD_TOO_LARGE') {
            res.statusCode = 413;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(
              JSON.stringify({
                error:
                  'Request payload exceeds the 4 MB size limit. Please upload a smaller image.',
              }),
            );
            return;
          }

          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(
            JSON.stringify({
              error: 'Local API middleware encountered an error.',
            }),
          );
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  return {
    plugins: [react(), tailwindcss(), localApiPlugin(mode)],
  };
});
