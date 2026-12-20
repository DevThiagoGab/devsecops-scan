import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';

const orders = new Map([
  ['1001', { status: 'em transporte', items: 2, internalNote: 'Lote B' }],
  ['1002', { status: 'entregue', items: 1, internalNote: 'Lote C' }]
]);

export function publicOrder({ status, items }) {
  return { status, items };
}

export function createApp() {
  return createServer((req, res) => {
    function send(code, body) {
      res.writeHead(code, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
        'Cross-Origin-Resource-Policy': 'same-origin'
      });
      res.end(JSON.stringify(body));
    }
    if (req.method !== 'GET') {
      res.setHeader('Allow', 'GET');
      return send(405, { error: 'Use GET' });
    }
    const id = /^\/pedidos\/(\d{4})$/.exec(req.url.split('?')[0])?.[1];
    const order = orders.get(id);
    if (!order) return send(404, { error: 'Pedido ou rota inexistente' });
    send(200, publicOrder(order));
  });
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  createApp().listen(3000, '127.0.0.1', () =>
    console.log('http://127.0.0.1:3000/pedidos/1001'));
}
