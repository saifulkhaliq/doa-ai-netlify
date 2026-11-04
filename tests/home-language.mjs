import assert from 'node:assert/strict';
import fs from 'node:fs';
const source = fs.readFileSync(new URL('../netlify/edge-functions/home-language.js', import.meta.url));
const { default: handler, config } = await import('data:text/javascript;base64,' + source.toString('base64'));
const call = (country, cookie, path = '/', headers = {}, method = 'GET') => handler(
  new Request('https://doa.ai.id' + path, { headers, method }),
  { geo: { country: { code: country } }, cookies: { get: () => cookie } },
);
for (const country of ['ID', 'MY', 'BN', 'id']) assert.equal(call(country), undefined);
for (const country of ['US', 'SG', 'GB', undefined, '']) {
  const response = call(country);
  assert.equal(response.status, 307);
  assert.equal(response.headers.get('location'), 'https://doa.ai.id/en');
  assert.equal(response.headers.get('cache-control'), 'private, no-store');
}
assert.equal(call('US', 'id'), undefined);
assert.equal(call('ID', 'en').status, 307);
assert.equal(call('US', 'invalid').status, 307);
assert.equal(call('US', undefined, '/?ref=share').headers.get('location'), 'https://doa.ai.id/en?ref=share');
for (const path of ['/en', '/dzikir', '/api/doa']) assert.equal(call('US', undefined, path), undefined);
for (const headers of [{ rsc: '1' }, { 'next-router-prefetch': '1' }, { purpose: 'prefetch' }]) assert.equal(call('US', undefined, '/', headers), undefined);
assert.equal(call('US', undefined, '/', {}, 'POST'), undefined);
assert.equal(config.path, '/');
console.log('PASS: country defaults, manual preference, query preservation, explicit routes and RSC bypass');
