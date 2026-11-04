import assert from 'node:assert/strict';
import homeLanguage from '../netlify/edge-functions/home-language.js';

const context = (country, preference) => ({
  geo: country ? { country: { code: country } } : undefined,
  cookies: { get: () => preference },
});
const request = new Request('https://doa.ai.id/?from=test');

for (const country of ['ID', 'MY', 'BN']) assert.equal(homeLanguage(request, context(country)), undefined);
for (const country of ['US', 'GB', 'JP', undefined]) {
  const response = homeLanguage(request, context(country));
  assert.equal(response.status, 302);
  assert.equal(response.headers.get('Location'), 'https://doa.ai.id/en?from=test');
  assert.equal(response.headers.get('Cache-Control'), 'private, no-store');
}
assert.equal(homeLanguage(request, context('US', 'id')), undefined);
assert.equal(homeLanguage(request, context('ID', 'en')).status, 302);
assert.equal(homeLanguage(request, context('ID', 'invalid')), undefined);
for (const path of ['/en', '/tentang', '/api/doa', '/doa/example']) {
  assert.equal(homeLanguage(new Request('https://doa.ai.id' + path), context('US')), undefined);
}
assert.equal(homeLanguage(new Request('https://doa.ai.id/', { method: 'POST' }), context('US')), undefined);
console.log('PASS country defaults, explicit preferences, query preservation and route scope');
