import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';

let sseClients = [];

const hasCert = fs.existsSync(path.resolve('./key.pem')) && fs.existsSync(path.resolve('./cert.pem'));

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'paytm-realtime-sync',
      configureServer(server) {
        // SSE Endpoint for Laptop Soundbox to listen to events
        server.middlewares.use('/api/events', (req, res) => {
          res.writeHead(200, {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive',
            'Access-Control-Allow-Origin': '*'
          });

          // Send initial ping
          res.write(`data: ${JSON.stringify({ type: 'CONNECTED', message: 'Paytm VoiceOS Sync Online' })}\n\n`);

          sseClients.push(res);

          req.on('close', () => {
            sseClients = sseClients.filter(c => c !== res);
          });
        });

        // Broadcast Payment Event from Phone to Laptop Soundbox
        server.middlewares.use('/api/pay', (req, res) => {
          if (req.method === 'POST') {
            let body = '';
            req.on('data', chunk => {
              body += chunk.toString();
            });
            req.on('end', () => {
              try {
                const data = JSON.parse(body || '{}');
                const paymentEvent = {
                  type: 'PAYMENT_RECEIVED',
                  amount: data.amount || 210,
                  source: data.source || 'VoiceCart Grocery Run',
                  timestamp: Date.now()
                };

                // Broadcast to all connected Soundboxes
                sseClients.forEach(client => {
                  client.write(`data: ${JSON.stringify(paymentEvent)}\n\n`);
                });

                res.writeHead(200, {
                  'Content-Type': 'application/json',
                  'Access-Control-Allow-Origin': '*'
                });
                res.end(JSON.stringify({ success: true, broadcastedTo: sseClients.length }));
              } catch (e) {
                res.writeHead(400);
                res.end(JSON.stringify({ error: e.message }));
              }
            });
          } else {
            res.writeHead(405);
            res.end();
          }
        });
      }
    }
  ],
  server: {
    host: '0.0.0.0',
    port: 5173,
    https: hasCert ? {
      key: fs.readFileSync(path.resolve('./key.pem')),
      cert: fs.readFileSync(path.resolve('./cert.pem'))
    } : undefined
  }
});
