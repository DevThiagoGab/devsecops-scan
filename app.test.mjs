import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createApp, publicOrder } from './app.mjs';

const app = createApp();
let base;
before(async () => {
  app.listen(0, '127.0.0.1');
  await once(app, 'listening');
  base = 'http://127.0.0.1:' + app.address().port;
});
after(() => app.close());

test('Publica apenas os campos previstos mesmo quando o cadastro muda', () => {
  const record = { status: 'entregue', items: 1, internalNote: 'B', extra: 42 };
  assert.deepEqual(publicOrder(record), { status: 'entregue', items: 1 });
});

test('Entrega o resumo do pedido em JSON', async () => {
  const response = await fetch(base + '/pedidos/1001');
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /^application\/json/);
  assert.deepEqual(await response.json(), { status: 'em transporte', items: 2 });
});

test('Retorna 404 para pedido desconhecido', async () => {
  const response = await fetch(base + '/pedidos/9999');
  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { error: 'Pedido ou rota inexistente' });
});

test('Aceita somente leitura', async () => {
  const response = await fetch(base + '/pedidos/1002', { method: 'POST' });
  assert.equal(response.status, 405);
  assert.equal(response.headers.get('allow'), 'GET');
});

test('Define a politica de cache e tipo em respostas de sucesso e erro', async () => {
  for (const path of ['/pedidos/1002', '/outra']) {
    const { headers } = await fetch(base + path);
    assert.equal(headers.get('cache-control'), 'no-store');
    assert.equal(headers.get('x-content-type-options'), 'nosniff');
    assert.equal(headers.get('cross-origin-resource-policy'), 'same-origin');
  }
});

