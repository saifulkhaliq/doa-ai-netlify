/* eslint-disable @typescript-eslint/no-require-imports -- Exercise server TypeScript without another runner. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, esModuleInterop: true },
}).outputText, filename);
const resolve = Module._resolveFilename;
Module._resolveFilename = function(request, parent, ...rest) {
  return resolve.call(this, request.startsWith('@/') ? path.join(process.cwd(), request.slice(2)) : request, parent, ...rest);
};
const { aiClientIp, enforceAiRateLimit } = require('../lib/ai-rate-limit.ts');
const { POST } = require('../app/api/doa/route.ts');
const { NextRequest } = require('next/server');
const savedEnv = { ...process.env }, realFetch = global.fetch, realNow = Date.now;
const request = (ip, extra = {}) => new NextRequest('https://doa.ai.id/api/doa', {
  method:'POST', headers: { ...(ip ? {'x-nf-client-connection-ip':ip} : {}), ...extra },
  body:JSON.stringify({situasi:'memohon ilmu',locale:'en',mode:'langsung'}),
});
(async () => {
  process.env.SITE_ID='test-netlify-site'; process.env.NODE_ENV='production';
  process.env.SUPABASE_URL='https://quota.invalid'; process.env.SUPABASE_SERVICE_ROLE_KEY='test-secret';
  assert.equal(aiClientIp(request('192.0.2.1',{'x-forwarded-for':'198.51.100.2'})),'192.0.2.1');
  assert.equal(aiClientIp(request('2001:0db8:0000:0000:0000:0000:0000:0001')),'2001:db8::1');
  assert.equal(aiClientIp(request('::ffff:192.0.2.1')),'192.0.2.1');
  for(const ip of [undefined,'unknown','192.0.2.1, 198.51.100.2','192.0.2.1:80']) {
    assert.throws(()=>aiClientIp(request(ip,{'x-forwarded-for':'192.0.2.1','x-real-ip':'192.0.2.1'})));
  }
  const keys=[];
  global.fetch=async(url,options)=>{
    assert.equal(url,'https://quota.invalid/rest/v1/rpc/consume_ai_rate_limit');
    assert.equal(options.cache,'no-store');
    const body=JSON.parse(options.body);
    assert.deepEqual(Object.keys(body),['p_key']);
    assert.match(body.p_key,/^[0-9a-f]{64}$/); keys.push(body.p_key);
    return Response.json([{allowed:true,retry_after:0,remaining:9}]);
  };
  assert.equal(await enforceAiRateLimit(request('192.0.2.1'),'id'),null);
  assert.equal(await enforceAiRateLimit(request('::ffff:192.0.2.1'),'en'),null);
  assert.equal(await enforceAiRateLimit(request('192.0.2.2'),'id'),null);
  assert.equal(keys[0],keys[1]); assert.notEqual(keys[0],keys[2]);
  // Exercise the real route: denial must stop even direct recovery before any
  // corpus/settings/provider fetch, and must retain cache/retry semantics.
  let calls=0;
  global.fetch=async(url)=>{
    calls++; assert.equal(url,'https://quota.invalid/rest/v1/rpc/consume_ai_rate_limit');
    return Response.json([{allowed:false,retry_after:37,remaining:0}]);
  };
  const denied=await POST(request('192.0.2.1'));
  assert.equal(denied.status,429); assert.equal(calls,1);
  assert.equal(denied.headers.get('retry-after'),'37');
  assert.match(denied.headers.get('cache-control'),/no-store/);
  assert.match((await denied.json()).error,/10 requests per minute/);
  const realError=console.error; console.error=()=>{};
  try {
    for(const broken of [() => {throw new Error('private database detail');}, () => Response.json([]), () => Response.json([{allowed:true}]), () => Response.json([{allowed:false,retry_after:0,remaining:0}]), () => new Response('bad gateway',{status:502})]) {
      global.fetch=async()=>broken();
      const response=await POST(request('192.0.2.1'));
      assert.equal(response.status,503); assert.equal((await response.json()).code,'RATE_LIMIT_UNAVAILABLE');
    }
    global.fetch=async()=>{throw new Error('Must not fetch without a trusted IP');};
    assert.equal((await POST(request(undefined,{'x-forwarded-for':'192.0.2.1'}))).status,503);
    delete process.env.SITE_ID;
    assert.equal((await POST(request('192.0.2.1'))).status,503,'Unsupported production host must fail closed');
    // Local development uses one loopback bucket and ignores spoofed headers.
    process.env.NODE_ENV='development';
    let now=10_000; Date.now=()=>now;
    for(let i=0;i<10;i++) assert.equal(await enforceAiRateLimit(request(`192.0.2.${i}`),'id'),null);
    assert.equal((await enforceAiRateLimit(request('198.51.100.1'),'id')).status,429);
    now+=60_000;
    assert.equal(await enforceAiRateLimit(request('198.51.100.1'),'id'),null);
  } finally { console.error=realError; }
  console.log('PASS: trusted IPs, hashing, shared locale quota, early route denial, Retry-After, fail-closed errors, local expiry');
})().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>{
  global.fetch=realFetch; Date.now=realNow;
  for(const key of Object.keys(process.env)) if(!(key in savedEnv)) delete process.env[key];
  Object.assign(process.env,savedEnv);
});
