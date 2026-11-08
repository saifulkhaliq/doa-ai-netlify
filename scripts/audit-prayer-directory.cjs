/* eslint-disable @typescript-eslint/no-require-imports -- Audit the actual public corpus with the application TypeScript loader. */
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
require('@next/env').loadEnvConfig(process.cwd());
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, esModuleInterop: true },
}).outputText, filename);
const resolve = Module._resolveFilename;
Module._resolveFilename = function(request, parent, ...args) {
  return resolve.call(this, request.startsWith('@/') ? path.join(process.cwd(), request.slice(2)) : request, parent, ...args);
};
const { getCorpusTayang } = require('../lib/korpus-store.ts');
const { directoryReviewFingerprint, reviewedPrayerCategories } = require('../lib/prayer-directory-review.ts');
const { categoryTrail } = require('../lib/prayer-directory.ts');
const review = require('../data/prayer-directory-review-2026-11-08.json');
(async () => {
  const entries = (await getCorpusTayang()).filter(entry => !entry.duplicate_of);
  const decisions = new Map(review.entries.map(entry => [entry.id, entry]));
  const rows = entries.map(entry => {
    const decision = decisions.get(entry.id) ?? decisions.get(entry.previous_id);
    const categories = reviewedPrayerCategories(entry);
    return { id: entry.id, title: entry.judul, categories,
      reviewed: decision?.fingerprint === directoryReviewFingerprint(entry),
      valid: categories.length > 0 && categories.every(id => categoryTrail(id).length === 3),
    };
  });
  const issues = rows.filter(row => !row.reviewed || !row.valid || row.categories.includes('other'));
  console.log(JSON.stringify({ published: rows.length, reviewed: rows.filter(row => row.reviewed).length,
    other: rows.filter(row => row.categories.includes('other')).length, issues,
    ...(process.argv.includes('--json') ? { entries: rows } : {}),
  }, null, 2));
  if (issues.length) process.exitCode = 1;
})().catch(error => { console.error(error.message); process.exitCode = 1; });
