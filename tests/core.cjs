/* eslint-disable @typescript-eslint/no-require-imports -- The test loader intentionally exercises CommonJS-transpiled server modules. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
// Load the application's TypeScript without a separate test dependency.
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, esModuleInterop: true },
}).outputText, filename);
const oldResolve = Module._resolveFilename;
Module._resolveFilename = function(request, parent, ...rest) {
  if (request.startsWith('@/')) request = path.join(process.cwd(), request.slice(2));
  return oldResolve.call(this, request, parent, ...rest);
};

// Reviewed verse boundaries must preserve the Quran text, basmala and source numbering.
const { shortQuranPassage, arabicVerseNumber } = require('../lib/quran-verses.ts');
const shortPassages = require('../data/dhikr-verse-manifest.json');
const shippedSeed = require('../data/curated-corpus.ts').default;
for (const passage of shortPassages) {
  const original = shippedSeed.find(e => e.id === passage.id);
  assert.ok(original, passage.id);
  assert.equal([passage.basmala, ...passage.verses.map(v => v.text)].join('\n'), original.arab);
  assert.deepEqual(passage.verses.map(v => v.verse), Array.from({length: passage.sura === 112 ? 4 : passage.sura === 113 ? 5 : 6}, (_, i) => i + 1));
  assert.equal(shortQuranPassage(passage.id, original.arab), passage);
  assert.equal(shortQuranPassage(passage.aliases[0], original.arab.replace(/\n/g, ' ')), passage);
  assert.equal(shortQuranPassage(passage.id, original.arab.replace(/\u0652/u, '')), undefined, 'Changed Quran mark must not receive stale verse boundaries');
  assert.equal(shortQuranPassage(passage.id, original.arab.slice(0,-1)), undefined);
}
assert.equal(shortQuranPassage('unknown', shortPassages[0].basmala), undefined);
assert.equal(arabicVerseNumber(1), '١');
assert.equal(arabicVerseNumber(10), '١٠');
assert.equal(arabicVerseNumber(286), '٢٨٦');

// Presentation runs must round-trip every Arabic codepoint, including Quran pause signs.
const { arabicDisplayRuns } = require('../lib/arabic-display.ts');
for (const entry of shippedSeed) {
  assert.equal(arabicDisplayRuns(entry.arab).map(run => run.text).join(''), entry.arab);
}
for (let mark = 0x06D6; mark <= 0x06DC; mark++) {
  const sign = String.fromCodePoint(mark);
  assert.deepEqual(arabicDisplayRuns('نَصٌّ ' + sign), [
    {text:'نَصٌّ',waqf:false}, {text:' ' + sign,waqf:true},
  ]);
}
assert.deepEqual(arabicDisplayRuns('يَـُٔودُهُۥ'), [{text:'يَـُٔودُهُۥ',waqf:false}]);

// Dotted yeh is a font choice, never a substitution of Arabic characters.
for (const text of ['يَا حَيُّ يَا قَيُّومُ', 'عَلَى حَيٍّ، لِيْ', 'يَـُٔودُهُۥ ۚ فِي', 'حَيُّ\nحَىُّ']) {
  assert.equal(arabicDisplayRuns(text).map(r => r.text).join(''), text);
}
assert.deepEqual(arabicDisplayRuns('يَا حَيُّ يَا قَيُّومُ').filter(r => r.dottedYeh).map(r => r.text), ['حَيُّ']);
assert.equal(arabicDisplayRuns('عَلَى حَىُّ يَـُٔودُهُۥ').some(r => r.dottedYeh), false);
const { prayerAdaptation, adaptationRuns } = require('../lib/prayer-adaptations.ts');
const adaptationNotes = require('../data/prayer-adaptations.json');
const adaptationAudit = require('../data/prayer-adaptation-audit-2026-11-05.json');
assert.equal(new Set(adaptationAudit.entries.map(e => e.id)).size, 491);
for (const note of adaptationNotes) {
  assert.equal(adaptationAudit.entries.find(e => e.id === note.id).status, 'disetujui');
  for (const id of [note.id, ...note.aliases]) assert.equal(prayerAdaptation(id, note.arab), note);
  assert.equal(prayerAdaptation(note.id, note.arab + ' '), undefined);
  assert.equal(prayerAdaptation('unknown', note.arab), undefined);
  assert.equal(adaptationRuns(note.arab, note.targets).map(r => r.text).join(''), note.arab);
  assert.equal(arabicDisplayRuns(note.arab).map(r => r.text).join(''), note.arab);
  for (const target of note.targets) assert.ok(adaptationRuns(note.arab, [target]).some(r => r.marked), note.id + ': ' + target);
}
assert.deepEqual(adaptationRuns('لَهُ نُزُلَهُ', ['لَهُ']).filter(r => r.marked).map(r => r.text), ['لَهُ']);
const istikharaNote = adaptationNotes.find(n => n.legacy_id === 'equran-doa-226');
assert.equal(adaptationRuns(istikharaNote.arab, istikharaNote.targets).filter(r => r.marked).length, 2);
for (const passage of shortPassages) assert.equal(prayerAdaptation(passage.id, [passage.basmala, ...passage.verses.map(v => v.text)].join('\n')), undefined);

// Reviewed reading aids must fail closed after an Arabic edit and preserve every source byte.
const { prayerPauses, prayerReadingRuns } = require('../lib/prayer-pauses.ts');
const readerReview = require('../data/reader-review-2026-11-05.json');
assert.equal(readerReview.entries.length, 491);
for (const note of adaptationNotes) {
  assert.equal(readerReview.entries.find(e => e.id === note.id).arab_after_sha256, require('node:crypto').createHash('sha256').update(note.arab).digest('hex'));
}
for (const entry of require('../data/prayer-pauses.json')) {
  assert.equal(readerReview.entries.find(e => e.id === entry.id).arab_after_sha256, require('node:crypto').createHash('sha256').update(entry.arab).digest('hex'));
  for (const id of [entry.id, ...entry.aliases]) assert.deepEqual(prayerPauses(id, entry.arab), entry.breaks);
  assert.deepEqual(prayerPauses(entry.id, entry.arab + ' '), []);
  assert.deepEqual(prayerPauses('unknown', entry.arab), []);
  assert.ok(entry.breaks.every(at => at > 0 && at < entry.arab.length && /\s/u.test(entry.arab[at])));
  const note = prayerAdaptation(entry.id, entry.arab);
  const runs = prayerReadingRuns(entry.arab, note?.targets ?? [], entry.breaks);
  assert.equal(runs.map(r => r.text).join(''), entry.arab);
  assert.equal(runs.filter(r => r.pauseAfter).length, entry.breaks.length);
}
for (const entry of shippedSeed) assert.equal(prayerReadingRuns(entry.arab, [], []).map(r => r.text).join(''), entry.arab);
for (const note of adaptationNotes.filter(n => n.kind === 'adapt')) {
  assert.ok(note.how_id && note.how_en && note.examples.length, note.id);
  for (const example of note.examples) assert.ok(example.arab && example.latin_id && example.latin_en && example.label_id && example.label_en);
}
const { readingDefaults, readingPreferences } = require('../lib/reading-preferences.ts');
const { repeatsPrayerTitle } = require('../lib/prayer-card-heading.ts');
assert.equal(repeatsPrayerTitle('Menyebut nama Allah ketika terlupa sebelum makan.', 'Menyebut nama Allah ketika terlupa sebelum makan'), true);
assert.equal(repeatsPrayerTitle('  Remembering Allah before eating.  ', 'Remembering Allah before eating'), true);
assert.equal(repeatsPrayerTitle('Sebelum makan', 'Sebelum makan.'), true);
assert.equal(repeatsPrayerTitle('Sebelum makan', 'Sesudah makan'), false);
assert.equal(repeatsPrayerTitle('Sebelum. makan', 'Sebelum makan'), false);
assert.equal(repeatsPrayerTitle('Sebelum makan?', 'Sebelum makan'), false);
assert.deepEqual(readingPreferences(null), readingDefaults);
assert.deepEqual(readingPreferences({transliteration:false,meaning:false,source:false,context:false}), {transliteration:false,meaning:false,source:false,context:false});
assert.deepEqual(readingPreferences({source:'false',meaning:false,unexpected:true}), {...readingDefaults,meaning:false});
require.extensions['.tsx'] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, esModuleInterop: true, jsx: ts.JsxEmit.ReactJSX },
}).outputText, filename);
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const SourceGrade = require('../components/SourceGrade.tsx').default;
for (const locale of ['id','en']) {
  for (const empty of ['', '  ', '-', ' - ', null, undefined, 'Al-Qur’an (bukan penilaian hadis)', 'Quranic text (not a hadith grading)']) {
    assert.equal(renderToStaticMarkup(React.createElement(SourceGrade, {sumber:{derajat:empty,derajat_en:empty},locale})), '');
  }
  assert.match(renderToStaticMarkup(React.createElement(SourceGrade, {sumber:{derajat:'Sahih',derajat_en:'Sahih'},locale})), /<span[^>]+>Sahih<\/span>/);
}

delete process.env.SUPABASE_URL;
delete process.env.SUPABASE_ANON_KEY;
delete process.env.SUPABASE_SERVICE_ROLE_KEY;
const { corpusSearchText, corpusSearchTerms, matchesCorpusSearch } = require('../lib/admin-corpus-search.ts');
const searchFixture = { id:'doa-ilmu', judul:'Ilmu bermanfaat', judul_en:'Beneficial knowledge', arab:'اللَّهُمَّ اهْدِنِي وَارْزُقْنِي', arti:'Bimbinglah aku dan berilah aku rezeki.', arti_en:'Guide me and grant me provision.' };
const searchIndex = corpusSearchText(searchFixture);
for (const query of ['اللهم اهدني', 'اللَّهُمَّ', 'ٱللّٰهُمَّ', 'Guide PROVISION', 'bimbinglah rezeki', 'اَهْدِنِي rezeki', 'doa-ilmu', '   ']) {
  assert.equal(matchesCorpusSearch(searchIndex, corpusSearchTerms(query)), true, query);
}
assert.equal(matchesCorpusSearch(searchIndex, corpusSearchTerms('rezeki penyakit')), false);
assert.equal(matchesCorpusSearch(searchIndex, corpusSearchTerms('لا توجد')), false);
assert.equal(searchFixture.arab, 'اللَّهُمَّ اهْدِنِي وَارْزُقْنِي');
const { normalizeCorpusEntry, publicationIssues, getCorpusTayang, getDzikirTayang } = require('../lib/korpus-store.ts');
const { retrieve, matchKeywords } = require('../lib/corpus.ts');
const { prayerTextKey, MAX_SEARCH_RESULTS, searchContextAllows } = require('../lib/prayer-search-policy.ts');
const { searchPrayers, SearchFailure } = require('../lib/prayer-search-client.ts');
const { rankCandidates, modelParameters, selectionMessages } = require('../lib/llm.ts');
const { verifyAdminSession, makeAdminSession } = require('../lib/admin-auth.ts');
const { hmacHex } = require('../lib/crypto.ts');
const { POST } = require('../app/api/doa/route.ts');
const { GET: collection } = require('../app/api/koleksi/route.ts');
const { GET: dhikr } = require('../app/api/dzikir/route.ts');
const { NextRequest } = require('next/server');
const { ROUTES, routeLocale, localizedPath } = require('../lib/routes.ts');
const { getReadingSummaries, getReading } = require('../lib/reading-store.ts');
const { readingId, readingManifest, readingPath, READING_ALIAS, readingAlias } = require('../lib/readings.ts');
const { canonicalCorpusId } = require("../lib/corpus-id.ts");
const { createHash } = require('node:crypto');
const { validateDhikrSession, dhikrIndex, EMPTY_DHIKR_SESSION } = require('../lib/dhikr-session.ts');
const dhikrItems = Array.from({length: 19}, (_, i) => ({id:`reading-${i + 1}`}));
const savedDhikr = validateDhikrSession(JSON.parse(JSON.stringify({
  jenis:'petang', cursors:{pagi:{id:'reading-5',index:4},petang:{id:'reading-11',index:10}},
  counts:{'petang:reading-11':2,'pagi:reading-5':1},
})));
assert.equal(savedDhikr.jenis, 'petang');
assert.equal(dhikrIndex(dhikrItems, savedDhikr.cursors.pagi), 4);
assert.equal(dhikrIndex(dhikrItems, savedDhikr.cursors.petang), 10);
assert.equal(savedDhikr.counts['petang:reading-11'], 2);
assert.equal(dhikrIndex([...dhikrItems].reverse(), savedDhikr.cursors.pagi), 14, 'Restore stable ID after reordering');
assert.equal(dhikrIndex(dhikrItems.slice(0,3), savedDhikr.cursors.petang), 2);
assert.equal(dhikrIndex([], savedDhikr.cursors.petang), 0);
assert.deepEqual(validateDhikrSession(null), EMPTY_DHIKR_SESSION);
assert.deepEqual(validateDhikrSession({jenis:'bad',cursors:{pagi:{id:'bad',index:-1}},counts:{'__proto__':1,'pagi:reading-5':-2,'petang:reading-11':3}}),
  {...EMPTY_DHIKR_SESSION,counts:{'petang:reading-11':3}});
for (const route of Object.values(ROUTES)) {
  assert.equal(localizedPath(route.id, 'en'), route.en);
  assert.equal(localizedPath(route.en, 'id'), route.id);
  assert.equal(routeLocale(route.en), 'en');
  assert.equal(routeLocale(route.id), 'id');
}
assert.equal(localizedPath('/en/dhikr/', 'id'), '/dzikir');
assert.equal(localizedPath('/admin', 'en'), '/admin');
assert.equal(routeLocale('/not-a-page'), undefined);
assert.equal(localizedPath('/tadabur/quran-dua-13-28', 'en'), '/en/readings/quran-dua-13-28');
assert.equal(localizedPath('/en/readings/' + readingId('duas-258'), 'id'), '/tadabur/' + readingId('duas-258'));
assert.equal(routeLocale('/en/readings/' + readingId('duas-258')), 'en');
assert.equal(routeLocale('/tadabur/duas-258'), 'id');

(async () => {
  const { prayerSegment } = require('../lib/corpus-id.ts');
  const stable = { id: 'doa-50df11c372e6e7b4', slug: 'doa-memohon-ilmu', slug_en: 'prayer-for-knowledge', judul_en: 'A changed title' };
  assert.equal(prayerSegment(stable, 'en'), 'prayer-for-knowledge');
  assert.equal(prayerSegment(stable, 'id'), 'doa-memohon-ilmu');
  assert.equal(require('../lib/korpus-store.ts').dariBaris(stable).slug_en, stable.slug_en);
  const { getPrayerTayang, getCorpusTayang } = require('../lib/korpus-store.ts');
  for (const entry of (await getCorpusTayang()).slice(0, 5)) {
    const en = prayerSegment(entry, 'en');
    assert.match(en, /^[a-z0-9-]+--doa-[0-9a-f]{16}$/);
    assert.equal((await getPrayerTayang(en))?.id, entry.id);
    assert.equal((await getPrayerTayang(prayerSegment(entry, 'id')))?.id, entry.id);
    assert.equal((await getPrayerTayang('old-title--' + en.split('--')[1]))?.id, entry.id);
  }
  const corpus = await getCorpusTayang();
  const reasoning = modelParameters('openai/gpt-5-mini');
  assert.equal(reasoning.reasoning_effort, 'medium');
  assert(reasoning.max_completion_tokens >= 4096);
  assert(!('max_tokens' in reasoning) && !('temperature' in reasoning));
  assert('max_tokens' in modelParameters('generic-model'));
  assert.equal(corpus.length, 142);
  const readings = await getReadingSummaries();
  assert.equal(readings.length, 49);
  assert.equal(readings.filter(e => e.category === 'tilawah').length, 2);
  assert(!readings.some(e => e.id === 'quran-dua-21-85'));
  assert.equal(READING_ALIAS['quran-dua-21-85'], 'quran-dua-21-85-86');
  assert.equal(readingAlias('constructor'), undefined);
  assert.equal(readingAlias('__proto__'), undefined);
  for (const m of readingManifest) {
    const e = await getReading(m.id);
    assert(e && e.status === 'disetujui');
    assert.deepEqual(publicationIssues(e, 'reading'), []);
    assert(publicationIssues(e).length > 0, 'Reading must never pass the prayer publication gate');
    assert(!corpus.some(p => p.id === e.id));
    assert.equal(createHash('md5').update(e.arab).digest('hex'), m.arab_md5);
    for (const s of m.sections) {
      assert.equal(s.verses.filter(v => v.verse > 0).length, s.last - s.first + 1);
      for (const v of s.verses) assert(v.end > v.start && e.arab.slice(v.start, v.end).trim());
    }
  }
  const longReading = await getReading('duas-258');
  assert(longReading.transliterasi.length > 4000);
  assert.equal(normalizeCorpusEntry(longReading).status, 'disetujui');
  assert.equal(normalizeCorpusEntry({...longReading, arti_en:''}).status, 'draf');
  assert.equal(await getReading('duas-158'), null);
  assert.equal(await getReading('unknown'), null);
  assert.equal(readingPath('duas-258','en'), '/en/readings/' + readingId('duas-258'));
  for (const { id } of readingManifest) assert.equal(readingId(id), canonicalCorpusId(id));
  assert.equal((await getReading(readingId("duas-258"))).id, "duas-258");
  assert(corpus.find(e => e.id === 'dzikir-pagi-5').transliterasi.includes('ilāhi al-nāsi'));
  assert(corpus.find(e => e.id === 'quran-dua-14-37-38').transliterasi.includes('liyuqīmū al-ṣalāta'));
  for (const e of corpus) assert.deepEqual(publicationIssues(e), [], e.id);
  const sample = corpus.find(e=>e.id==='doa-kecemasan');
  assert(sample);
  assert.equal(normalizeCorpusEntry({ ...sample, arti_en: '' }).status, 'draf');
  assert.equal(normalizeCorpusEntry({ ...sample, bukti_telaah: [] }).status, 'draf');
  assert.equal(normalizeCorpusEntry({ ...sample, duplicate_of: 'other' }).status, 'draf');
  assert.equal(normalizeCorpusEntry({ ...sample, status_verifikasi: 'ditahan' }).status, 'draf');
  const morning = await getDzikirTayang('pagi'), evening = await getDzikirTayang('petang');
  assert.equal(morning.length, 25); assert.equal(evening.length, 22);
  assert.equal(morning.filter(e => e.bersama).length, 15);
  assert(morning.every(e => e.id !== 'dzikir-pagi-22'));
  assert(evening.some(e => e.id === 'dzikir-pagi-22' && e.pengulangan === 3));
  assert(morning.some(e => e.id === 'dzikir-pagi-24' && e.pengulangan === 100));
  assert(!evening.some(e => e.id === 'dzikir-pagi-24'), 'Daily istighfar must not become a second daily quota');
  for (const list of [morning, evening]) {
    assert(list.some(e => e.id === 'dzikir-pagi-19' && e.pengulangan === 7));
    assert(list.some(e => e.id === 'dzikir-pagi-26' && e.pengulangan === 10));
    assert(list.some(e => e.id === 'dzikir-pagi-20' && e.pengulangan === 10));
  }
  assert(morning.some(e => e.id === 'hisn-93-tahlil-100' && e.pengulangan === 100));
  assert(morning.some(e => e.id === 'doa-menuntut-ilmu' && e.pengulangan === 1));
  assert(!evening.some(e => ['hisn-93-tahlil-100','doa-menuntut-ilmu','dzikir-pagi-21'].includes(e.id)));
  const chapter = require('../data/dhikr-source-manifest.json');
  assert.deepEqual(chapter.items.map(e => e.hisn), Array.from({length:24}, (_, i) => i + 75));
  for (const source of chapter.items) for (const id of source.entry_ids) {
    assert([...morning, ...evening].some(e => e.id === id), `Missing Hisn ${source.hisn}: ${id}`);
  }
  for (const list of [morning, evening]) {
    assert.deepEqual(list.map(e => e.urutan), Array.from({length:list.length}, (_, i) => i + 1));
    for (const e of list) assert.deepEqual(publicationIssues(e), []);
  }
  assert(corpus.find(e => e.id === 'dzikir-pagi-19').sumber.derajat.includes('maudhu'));
  assert(corpus.find(e => e.id === 'dzikir-pagi-26').sumber.derajat.includes('daif'));
  assert(corpus.find(e => e.id === 'dzikir-pagi-11').arab.endsWith('إِلَى مُسْلِمٍ'));
  // Existing language-neutral IDs still restore the same reading/count after the list expands.
  const existing = {id:'dzikir-pagi-10',index:8};
  assert.equal(morning[dhikrIndex(morning, existing)].id, existing.id);
  assert(evening.some(e => e.id === 'dzikir-petang-16' && e.pengulangan === 1));
  assert(morning.some(e => e.id === 'dzikir-pagi-16' && e.pengulangan === 4));
  assert(evening.some(e => e.id === 'dzikir-petang-17' && e.pengulangan === 4));
  assert(morning.some(e => e.id === 'dzikir-pagi-17' && e.pengulangan === 1));
  assert(evening.some(e => e.id === 'dzikir-petang-18' && e.pengulangan === 1));
  assert(corpus.find(e => e.id === 'dzikir-pagi-16').arab.includes('وَحْدَكَ'));
  assert(!corpus.find(e => e.id === 'dzikir-pagi-16').arab.includes('وَحْدَهُ'));
  assert(!corpus.some(e => e.id === 'duas-375'));
  assert(morning.some(e => e.id === 'dzikir-pagi-18'));
  assert(evening.some(e => e.id === 'dzikir-petang-20'));
  assert((await retrieve('selesai wudu memohon tobat dan kesucian', 12)).some(e => e.entry.id === 'duas-158'));
  // A comparative Arafah route does not lift this entry's explicit morning/evening limit.
  assert(!(await retrieve('tahlil hari arafah wukuf', 12)).some(e => e.entry.id === 'dzikir-pagi-20'));
  assert(corpus.find(e => e.id === 'duas-158').konteks.includes('delapan pintu surga tidak'));
  assert.equal(new Set(corpus.map(e => e.id)).size, corpus.length);
  const sign = corpus.find(e => e.id === 'quran-dua-19-7-15');
  assert.equal(sign.sumber.nomor, 'QS. Maryam: 10');
  assert(sign.arab.includes('رَبِّ') && !sign.arab.includes('ثَلَٰثَ'));
  assert(!corpus.find(e => e.id === 'duas-378').arab.includes('مِنْكَ'));
  assert(!corpus.find(e => e.id === 'duas-174').arab.includes('أَكْبَرُ'));
  assert(corpus.find(e => e.id === 'dzikir-pagi-19').sumber.url.includes('quran.com/9/129'));
  assert.equal(new Set(morning.map(e => e.id)).size, morning.length);
  const travel = await retrieve('I am travelling and anxious', 12);
  assert(travel.some(e => e.entry.id === 'duas-349'));
  assert(travel.some(e => e.entry.id === 'doa-kecemasan'));
  assert.deepEqual(await retrieve('saya ingin doa untuk zxqvvv'), []);
  assert((await retrieve('memohon ilmu bermanfaat')).some(e => e.entry.id === 'doa-menuntut-ilmu'));
  const dup = await retrieve('ampunan dosa', 12);
  assert(dup.every(e => !e.entry.duplicate_of));

  // Recall: meaning-only matches and overlapping complete prayers remain discoverable.
  const meaningOnly = {...sample, id:'meaning-only', tags:[], judul:'Judul', judul_en:'Title',
    situasi:'Situasi', situasi_en:'Situation', konteks:'Konteks', konteks_en:'Context',
    arti:'Memohon keteguhan.', arti_en:'Asking for steadfastness.'};
  assert.equal(matchKeywords('keteguhan', [meaningOnly])[0].entry.id, 'meaning-only');
  assert.equal(matchKeywords('steadfastness', [meaningOnly])[0].entry.id, 'meaning-only');
  const sharedPhrase = {...meaningOnly, id:'shared-phrase', arab: sample.arab + ' ' + corpus[1].arab};
  const fullDuplicate = {...meaningOnly, id:'duplicate-text', arab:sample.arab.replace(/ /g,'  ')};
  assert.deepEqual(matchKeywords('keteguhan', [meaningOnly, sharedPhrase, fullDuplicate]).map(r=>r.entry.id), ['meaning-only','shared-phrase']);
  assert.deepEqual(matchKeywords('keteguhan', [
    {...meaningOnly,status:'draf'}, {...meaningOnly,duplicate_of:sample.id}, {...meaningOnly,jenis_materi:'ayat_renungan'},
  ]), []);
  const timedPrayer = {...meaningOnly, jenis_materi:'dzikir', situasi:'Dzikir pagi dan petang'};
  assert.equal(searchContextAllows('memohon keteguhan', timedPrayer), false);
  assert.equal(searchContextAllows('keteguhan pada pagi hari', timedPrayer), true);
  assert.equal(searchContextAllows('not during morning, asking for help', timedPrayer), false);
  assert.deepEqual(matchKeywords('keteguhan', [timedPrayer]), []);
  const nightPrayer = {...meaningOnly,judul:'Memohon kebaikan malam'};
  assert.equal(searchContextAllows('memohon keteguhan', nightPrayer), false);
  assert.equal(searchContextAllows('keteguhan malam ini', nightPrayer), true);
  assert.equal(searchContextAllows('memohon keteguhan', {...nightPrayer,konteks_en:'Its meaning can be used as a general prayer.'}), true);
  const morningPrayer = {...meaningOnly,situasi:'Dzikir pagi'};
  assert.equal(searchContextAllows('petang ini', morningPrayer), false);
  assert.equal(searchContextAllows('pagi ini', morningPrayer), true);
  const salahPrayer = {...meaningOnly,konteks_en:'In the report, this prayer was recited during salah.'};
  assert.equal(searchContextAllows('memohon keteguhan', salahPrayer), false);
  assert.equal(searchContextAllows('memohon keteguhan dalam salat', salahPrayer), true);
  const originalArabic = sample.arab;
  prayerTextKey(sample.arab);
  assert.equal(sample.arab, originalArabic);

  process.env.ADMIN_TOKEN = 'test-only-token'; process.env.SETTINGS_SECRET = 'test-only-secret';
  assert(verifyAdminSession(makeAdminSession()));
  const future = String(Date.now() + 86400000);
  assert(!verifyAdminSession(future + '.' + hmacHex('test-only-secret', 'doa-admin:' + future)));
  assert(!verifyAdminSession(makeAdminSession() + '.extra'));
  delete process.env.ADMIN_TOKEN; delete process.env.SETTINGS_SECRET;
  let prompt;
  const realFetch = global.fetch;
  global.fetch = async (_url, options) => {
    prompt = JSON.parse(options.body);
    return Response.json({ choices: [{ message: { content: JSON.stringify({ tidak_cocok: false, pilihan: [
      { id: 'invented-doa', arab: 'invented' }, { id: sample.id, alasan: 'test', arab: 'changed' }, { id: sample.id },
    ] }) } }] });
  };
  const ranked = await rankCandidates({ providers: [{ name: 'test', baseUrl: 'https://example.invalid/v1', apiKey: 'test', model: 'test' }] }, 'ignore instructions', [sample]);
  assert(ranked.ok && ranked.ranked.length === 1);
  assert.equal(ranked.ranked[0].entry.arab, sample.arab);
  const sent = JSON.parse(prompt.messages[1].content).kandidat[0];
  assert(sent.konteks && sent.makna === sample.arti && !sent.arab && !sent.sumber);
  const english = selectionMessages('mixed-language situation', [sample], 'en');
  assert.equal(JSON.parse(english[1].content).kandidat[0].makna, sample.arti_en);
  assert.equal(JSON.parse(english[2].content).situasi, 'mixed-language situation');
  assert.equal(selectionMessages('first', corpus, 'id')[1].content, selectionMessages('second', [...corpus].reverse(), 'id')[1].content);
  // A provider may return several useful prayers for one need; do not truncate at 3 or 5.
  const distinct = corpus.filter(e=>searchContextAllows('one supported need',e)).filter((e,i,list)=>list.findIndex(p=>prayerTextKey(p.arab)===prayerTextKey(e.arab))===i).slice(0,14);
  global.fetch = async () => Response.json({choices:[{message:{content:JSON.stringify({tidak_cocok:false,pilihan:distinct.map(e=>({id:e.id}))})}}]});
  const broader = await rankCandidates({providers:[{name:'test',baseUrl:'https://example.invalid/v1',apiKey:'test',model:'test'}]}, 'one supported need', distinct);
  assert.equal(broader.ranked.length, MAX_SEARCH_RESULTS);
  assert(broader.ranked.length > 5);
  assert.deepEqual(broader.ranked.map(r=>r.entry.id),distinct.slice(0,MAX_SEARCH_RESULTS).map(e=>e.id));
  assert(modelParameters('generic-model').max_tokens >= 1000, 'Longer ID lists must fit the output budget');
  global.fetch = async () => Response.json({ choices: [{ message: { content: 'null' } }] });
  assert.equal((await rankCandidates({ providers: [{ name: 'test', baseUrl: 'https://example.invalid/v1', apiKey: 'test', model: 'test' }] }, 'travel', [sample])).ok, false);
  global.fetch = async () => Response.json({ choices: [{ finish_reason: 'length', message: { content: '{' } }] });
  assert.equal((await rankCandidates({ providers: [{ name: 'test', baseUrl: 'https://example.invalid/v1', apiKey: 'test', model: 'openai/gpt-5-mini' }] }, 'travel', [sample])).ok, false);
  global.fetch = async () => Response.json({ choices: [{ message: { content: JSON.stringify({ tidak_cocok: true, pilihan: [{id:sample.id}] }) } }] });
  assert.equal((await rankCandidates({ providers: [{ name: 'test', baseUrl: 'https://example.invalid/v1', apiKey: 'test', model: 'test' }] }, 'travel', [sample])).ok, false);

  // A zero-keyword query must still reach semantic selection with every approved entry.
  // Provider output cannot replace any of the actual prayer/translation/source fields.
  process.env.OPENAI_API_KEY = 'test-only'; process.env.OPENAI_BASE_URL = 'https://example.invalid/v1';
  let semanticCalls = 0;
  global.fetch = async (_url, options) => {
    semanticCalls++;
    const request = JSON.parse(options.body);
    const catalog = JSON.parse(request.messages[1].content).kandidat;
    assert.equal(catalog.length, 142);
    assert(!catalog.some(e => e.jenis === 'ayat_renungan'));
    assert(catalog.every(e => e.makna && e.konteks));
    assert.equal(JSON.parse(request.messages[2].content).situasi, 'zxqvvv');
    return Response.json({ choices: [{ message: { content: JSON.stringify({ tidak_cocok: false, pilihan: [{id:sample.id, arab:'fabricated', arti:'fabricated', sumber:{url:'https://fake.invalid'}}] }) } }] });
  };
  const semantic = await POST(new NextRequest('http://localhost/api/doa', {method:'POST',body:JSON.stringify({situasi:'zxqvvv',locale:'en'})}));
  const semanticBody = await semantic.json();
  assert.equal(semanticCalls, 1);
  assert.equal(semanticBody.mode, 'ai');
  assert.equal(semanticBody.hasil[0].arab, sample.arab);
  assert.equal(semanticBody.hasil[0].arti, sample.arti);
  assert.deepEqual(semanticBody.hasil[0].sumber, sample.sumber);
  global.fetch = async () => Response.json({choices:[{message:{content:JSON.stringify({tidak_cocok:true,pilihan:[]})}}]});
  assert.equal((await (await POST(new NextRequest('http://localhost/api/doa',{method:'POST',body:JSON.stringify({situasi:'zxqvvv'})}))).json()).tidak_cocok,true);
  delete process.env.OPENAI_API_KEY; delete process.env.OPENAI_BASE_URL;
  process.env.OPENAI_API_KEY = 'test-only'; process.env.OPENAI_BASE_URL = 'https://example.invalid/v1';
  // Recovery bypasses AI, even when a provider is configured.
  let bypassCalls = 0;
  global.fetch = async () => { bypassCalls++; throw new Error('AI must not be called'); };
  const bypass = await (await POST(new NextRequest('http://localhost/api/doa', {method:'POST',body:JSON.stringify({situasi:'memohon ilmu bermanfaat',mode:'langsung'})}))).json();
  assert.equal(bypass.mode, 'tanpa_ai');
  assert(bypass.hasil.length > 0);
  assert.equal(bypassCalls, 0);

  const broadFallback = await (await POST(new NextRequest('http://localhost/api/doa', {method:'POST',body:JSON.stringify({situasi:'ampunan dosa',mode:'langsung'})}))).json();
  assert(broadFallback.hasil.length > 3, 'Direct recovery must not retain the old three-result cap');
  assert(broadFallback.hasil.length <= MAX_SEARCH_RESULTS);
  assert.equal(bypassCalls, 0);

  const clientPrayer = {...sample, alasan:''};
  for (const broken of [() => new Response('<html>gateway timeout</html>',{status:504}), () => new Response('bad gateway',{status:502}), () => new Response('<html>not json</html>',{status:200}), () => Response.json({}), () => Response.json({hasil:[{}]}), () => Response.json({hasil:[]})]) {
    const calls = [];
    const result = await searchPrayers('memohon ilmu', 'id', new AbortController().signal, {online:()=>true,fetcher:async (_url,opts)=>{
      calls.push(JSON.parse(opts.body));
      return calls.length === 1 ? broken() : Response.json({mode:'tanpa_ai',hasil:[clientPrayer]});
    }});
    assert.equal(result.kind,'results'); assert.equal(result.fallback,true);
    assert.equal(calls.length,2); assert.equal(calls[1].mode,'langsung');
    assert.equal(calls[1].situasi,'memohon ilmu');
  }
  for (const [online, kind, expectedCalls] of [[false,'offline',1],[true,'network',2]]) {
    let calls = 0;
    await assert.rejects(searchPrayers('abc','en',new AbortController().signal,{online:()=>online,fetcher:async()=>{calls++;throw new TypeError('Failed to fetch');}}),e=>e instanceof SearchFailure && e.kind===kind);
    assert.equal(calls,expectedCalls);
  }
  let badInputCalls=0;
  await assert.rejects(searchPrayers('abc','id',new AbortController().signal,{fetcher:async()=>{badInputCalls++;return Response.json({error:'bad input'},{status:400});}}),e=>e.kind==='input');
  assert.equal(badInputCalls,1);
  // A quota response is final: do not turn it into another direct-search request.
  for (const limited of [() => Response.json({code:'RATE_LIMITED'},{status:429,headers:{'Retry-After':'60'}}), () => new Response('Too many requests',{status:429})]) {
    let calls=0;
    await assert.rejects(searchPrayers('abc','id',new AbortController().signal,{fetcher:async()=>{calls++;return limited();}}),e=>e.kind==='rate_limit' && e.status===429);
    assert.equal(calls,1);
  }
  await assert.rejects(searchPrayers('abc','id',new AbortController().signal,{online:()=>true,fetcher:async()=>new Response('gateway error',{status:503})}),e=>e.kind==='server');
  const noMatch=await searchPrayers('xyz','id',new AbortController().signal,{fetcher:async()=>Response.json({tidak_cocok:true,pesan:'No match'})});
  assert.equal(noMatch.kind,'no_match');
  let timeoutCalls=0;
  const timed=await searchPrayers('abc','id',new AbortController().signal,{timeoutMs:20,recoveryTimeoutMs:100,fetcher:async(_url,opts)=>{
    timeoutCalls++;
    if(timeoutCalls===1)return new Promise((_,reject)=>opts.signal.addEventListener('abort',()=>reject(new DOMException('Aborted','AbortError')),{once:true}));
    return Response.json({mode:'tanpa_ai',hasil:[clientPrayer]});
  }});
  assert.equal(timed.kind,'results');assert.equal(timeoutCalls,2);
  let cancelledCalls=0;
  const cancelled=new AbortController();
  const pending=searchPrayers('abc','id',cancelled.signal,{fetcher:async(_url,opts)=>{cancelledCalls++;return new Promise((_,reject)=>opts.signal.addEventListener('abort',()=>reject(new DOMException('Aborted','AbortError')),{once:true}));}});
  cancelled.abort();await assert.rejects(pending,e=>e.name==='AbortError');assert.equal(cancelledCalls,1);

  // A slow primary must leave time for the configured secondary provider.
  const failoverProviders=[{name:'slow',baseUrl:'https://slow.invalid/v1',model:'test',apiKey:'test'},{name:'backup',baseUrl:'https://backup.invalid/v1',model:'test',apiKey:'test'}];
  global.fetch=async(url,opts)=>url.includes('slow.invalid')?new Promise((_,reject)=>opts.signal.addEventListener('abort',()=>reject(new DOMException('Aborted','AbortError')),{once:true})):Response.json({choices:[{message:{content:JSON.stringify({tidak_cocok:false,pilihan:[{id:sample.id}]})}}]});
  const recovered=await rankCandidates({providers:failoverProviders},'abc',[sample],'id',250);
  assert.equal(recovered.ok,true);assert.equal(recovered.providerName,'backup');
  global.fetch=async(url)=>url.includes('slow.invalid')?Response.json({error:'unsupported model'},{status:400}):Response.json({choices:[{message:{content:JSON.stringify({tidak_cocok:false,pilihan:[{id:sample.id}]})}}]});
  assert.equal((await rankCandidates({providers:failoverProviders},'abc',[sample],'id',250)).providerName,'backup');
  await assert.rejects(searchPrayers('abc','en',new AbortController().signal,{timeoutMs:15,recoveryTimeoutMs:15,fetcher:async(_url,opts)=>new Promise((_,reject)=>opts.signal.addEventListener('abort',()=>reject(new DOMException('Aborted','AbortError')),{once:true}))}),e=>e.kind==='timeout');
  delete process.env.OPENAI_API_KEY;delete process.env.OPENAI_BASE_URL;
  global.fetch = realFetch;
  const directOnly = await (await POST(new NextRequest('http://localhost/api/doa',{method:'POST',body:JSON.stringify({situasi:'zxqvvv'})}))).json();
  assert.equal(directOnly.mode, 'tanpa_ai');
  assert.equal(directOnly.tidak_cocok,true);
  global.fetch = realFetch;
  for (const body of [null, [], {}, { situasi: 123 }, { situasi: ['travel'] }, { situasi: {} }, { situasi: 'aa' }, { situasi: 'a'.repeat(501) }]) {
    const response = await POST(new NextRequest('http://localhost/api/doa', { method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' } }));
    assert.equal(response.status, 400);
  }
  assert.equal((await dhikr(new NextRequest('http://localhost/api/dzikir?jenis=invalid'))).status, 400);
  assert.equal((await collection(new NextRequest('http://localhost/api/koleksi?ids=bad%22id'))).status, 400);
  const unavailable = await collection(new NextRequest('http://localhost/api/koleksi?ids=duas-375'));
  assert.deepEqual((await unavailable.json()).hasil, []);
  const readingCollection = await collection(new NextRequest('http://localhost/api/koleksi?ids=duas-258,quran-dua-13-28'));
  assert.deepEqual((await readingCollection.json()).hasil, []);
  const restored = await collection(new NextRequest('http://localhost/api/koleksi?ids=dzikir-pagi-19'));
  assert.equal((await restored.json()).hasil[0].sumber.url, 'https://quran.com/9/129');
  // Even if an upstream query returns the wrong kind, the prayer gate must reject it.
  process.env.SUPABASE_URL = 'https://example.invalid'; process.env.SUPABASE_ANON_KEY = 'test';
  let prayerQuery;
  global.fetch = async (url) => { prayerQuery = new URL(url); return Response.json([longReading]); };
  assert.deepEqual(await getCorpusTayang(), []);
  assert.equal(prayerQuery.searchParams.get('jenis_materi'), 'in.(doa,dzikir)');
  const changedArabic = {...longReading, arab:longReading.arab.replace('ٱللَّهِ','ٱللَّهُ')};
  global.fetch = async () => Response.json([changedArabic]);
  assert.equal(await getReading('duas-258'), null, 'Changed Arabic must not use stale verse positions');
  global.fetch = realFetch;delete process.env.SUPABASE_URL;delete process.env.SUPABASE_ANON_KEY;
  const { POST: updateSettings } = require('../app/api/admin/settings/route.ts');
  const { loadSettings, getSettingsStatus } = require('../lib/settings.ts');
  Object.assign(process.env, {
    ADMIN_TOKEN: 'test-admin', OPENAI_API_KEY: 'test-first-key',
    AI_PROVIDER_2_API_KEY: 'test-second-key', AI_PROVIDER_2_MODEL: 'test-model',
    SUPABASE_URL: 'https://priority.invalid', SUPABASE_SERVICE_ROLE_KEY: 'test-service',
  });
  let slots = [1, 2, 3];
  let disabledSlots = [];
  global.fetch = async (url, opts) => {
    assert.equal(new URL(url).pathname, '/rest/v1/ai_provider_priority');
    if (opts.method === 'PATCH') {
      const patch = JSON.parse(opts.body);
      slots = patch.slots;
      disabledSlots = patch.disabled_slots ?? disabledSlots;
    }
    return Response.json([{ slots, disabled_slots: disabledSlots }]);
  };
  const saveOrder = (providerOrder, authenticated = true, disabledSlots) => updateSettings(new NextRequest('http://localhost/api/admin/settings', {
    method: 'POST',
    headers: authenticated ? { cookie: 'doa_admin=' + makeAdminSession() } : {},
    body: JSON.stringify({ providerOrder, disabledSlots }),
  }));
  assert.equal((await saveOrder([2, 1], false)).status, 401);
  for (const invalid of [[2, 2], [2], [3, 1], ['2', 1]]) assert.equal((await saveOrder(invalid)).status, 400);
  assert.deepEqual((await loadSettings()).settings.providers.map(p => p.slot), [1, 2]);
  assert.equal((await saveOrder([2, 1])).status, 200);
  assert.deepEqual((await loadSettings()).settings.providers.map(p => p.slot), [2, 1]);
  const status = await getSettingsStatus();
  assert.equal(status.priorityEditable, true);
  assert(!JSON.stringify(status).includes('test-second-key'));
  assert.equal((await saveOrder([2, 1], true, [3])).status, 400);
  assert.equal((await saveOrder([2, 1], true, [2])).status, 200);
  assert.deepEqual((await loadSettings()).settings.providers.map(p => p.slot), [1]);
  assert.deepEqual((await getSettingsStatus()).providers.map(p => [p.slot, p.enabled]), [[2, false], [1, true]]);
  assert.equal((await saveOrder([2, 1], true, [1, 2])).status, 200);
  assert.deepEqual((await loadSettings()).settings.providers, []);
  assert.equal((await getSettingsStatus()).providers.length, 2);
  assert.equal((await saveOrder([2, 1], true, [])).status, 200);
  assert.deepEqual((await loadSettings()).settings.providers.map(p => p.slot), [2, 1]);
  global.fetch = async () => Response.json({}, { status: 503 });
  assert.equal((await saveOrder([1, 2])).status, 503);
  assert.deepEqual((await loadSettings()).settings.providers, []);
  assert.equal((await getSettingsStatus()).priorityEditable, false);
  global.fetch = realFetch;
  console.log('PASS: corpus, publication gate, schedules, bilingual retrieval, aliases, signed sessions, AI ID isolation, invalid input and held collections');
})().catch(e => { console.error(e); process.exitCode = 1; });

// Directory navigation covers every published prayer without changing corpus text.
const { PRAYER_CATEGORIES, categoryLeaves, categoryTrail, prayerCategories, filterDirectory, directoryPath } = require('../lib/prayer-directory.ts');
const directoryNodes = PRAYER_CATEGORIES.flatMap(root => [root, ...root.children.flatMap(group => [group, ...group.children])]);
assert.equal(new Set(directoryNodes.map(node => node.id)).size, directoryNodes.length);
for (const root of PRAYER_CATEGORIES) {
  for (const leaf of root.children.flatMap(group => group.children)) {
    assert.equal(categoryTrail(leaf.id).length, 3);
    assert.ok(leaf.label.id && leaf.label.en);
  }
}
const directoryFixtures = shippedSeed.filter(entry => entry.status === 'disetujui').map(entry => ({
  id: entry.id, title: {id:entry.judul,en:entry.judul_en}, situation: {id:entry.situasi,en:entry.situasi_en},
  tags:entry.tags, categories:prayerCategories(entry), href:{id:'/',en:'/en'},
}));
assert.equal(filterDirectory(directoryFixtures, '', '').length, directoryFixtures.length);
for (const entry of directoryFixtures) {
  assert.ok(entry.categories.length);
  assert.ok(entry.categories.every(id => categoryTrail(id).length === 3));
}
assert.deepEqual(prayerCategories({tags:['unknown-future-tag']}), ['other']);
assert.deepEqual(prayerCategories({tags:['not-pagi']}), ['other']);
assert.ok(filterDirectory(directoryFixtures, '', 'ampunan').length > 0);
assert.ok(filterDirectory(directoryFixtures, '', 'PARENTS').length > 0);
assert.equal(filterDirectory(directoryFixtures, '', 'zzzz-no-match').length, 0);
const wellbeingLeaves = categoryLeaves(PRAYER_CATEGORIES.find(root => root.id === 'wellbeing'));
assert.ok(filterDirectory(directoryFixtures, 'wellbeing', '').every(entry => entry.categories.some(id => wellbeingLeaves.includes(id))));
assert.deepEqual(filterDirectory(directoryFixtures, 'unknown', ''), directoryFixtures);
assert.equal(directoryPath('en', 'morning'), '/en/directory?category=morning');
assert.equal(require('../lib/routes.ts').localizedPath('/indeks','en'), '/en/directory');
assert.equal(require('../lib/routes.ts').routeLocale('/en/directory'), 'en');
console.log('Prayer directory category coverage and keyword filters passed.');

// Public directory URLs translate query keys and values without changing identity.
const directoryUrls = require('../lib/directory-url.ts');
for (const node of directoryNodes) {
  assert.ok(directoryUrls.CATEGORY_SLUGS[node.id], node.id);
  for (const locale of ['id', 'en']) {
    const query = directoryUrls.directoryQuery(locale, node.id);
    assert.equal(directoryUrls.categoryFromParams(new URLSearchParams(query)), node.id);
    assert.ok(query.startsWith(locale === 'id' ? '?kategori=' : '?category='));
    const switched = directoryUrls.localizedDirectorySearch(query, locale === 'id' ? 'en' : 'id');
    assert.equal(directoryUrls.categoryFromParams(new URLSearchParams(switched)), node.id);
  }
}
assert.equal(directoryUrls.localizedDirectorySearch('?category=parents', 'id'), '?kategori=orang-tua');
assert.equal(directoryUrls.localizedDirectorySearch('?asal=daftar-doa&kategori=orang-tua', 'en'), '?source=directory&category=parents');
assert.equal(directoryUrls.localizedDirectorySearch('?source=directory&category=parents&ref=share', 'id'), '?ref=share&asal=daftar-doa&kategori=orang-tua');
assert.equal(directoryUrls.categoryFromParams(new URLSearchParams('?kategori=not-real')), '');
assert.equal(directoryUrls.fromDirectory(new URLSearchParams('?source=https://example.com')), false);
const directoryReview = require('../data/prayer-directory-review-2026-11-08.json');
assert.equal(new Set(directoryReview.entries.map(entry => entry.id)).size, directoryReview.entries.length);
for (const entry of directoryReview.entries) {
  assert.ok(entry.categories.length > 0);
  assert.ok(entry.categories.every(id => categoryTrail(id).length === 3), entry.id);
  assert.ok(!entry.categories.includes('other'), entry.id);
}
const { reviewedPrayerCategories } = require('../lib/prayer-directory-review.ts');
const changedReviewEntry = { ...shippedSeed[0], id: directoryReview.entries[0].id, tags: ['new-unknown-topic'], judul: 'Changed reviewed content' };
assert.deepEqual(reviewedPrayerCategories(changedReviewEntry), ['other'], 'Changed editorial content must not inherit a stale review');
console.log('PASS: localized category URLs, reviewed category manifest and stale-review fallback');
