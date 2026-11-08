# Prayer directory — 2026-11-08

The new Daftar Doa / Prayer directory page is available at `/indeks` and
`/en/directory`. It combines a scrollable category sidebar, a keyword field
above the prayer list, and links to existing standalone prayer readers. The
header mega menu uses the same three-level taxonomy, including on mobile.

## Maintenance

- `lib/prayer-directory.ts` owns bilingual category labels, stable locale-neutral
  category IDs and exact editorial-tag matching. A prayer can appear in several
  topics; parent counts count each prayer once. Unmatched entries remain visible
  under Other prayers and in All prayers. Categories are topical navigation,
  not new claims about prescribed times, virtues or repetition counts.
- `PrayerDirectoryPage` obtains entries only through `getCorpusTayang`, retaining
  its publication gates, and excludes duplicate aliases. It sends only bilingual
  summaries, categories, tags and canonical links to the browser.
- Keyword filtering runs locally over titles, situations and tags in both
  languages; all query words must match. It combines with the selected category,
  performs no AI request and does not persist the query. Normalization applies
  only to the search comparison, never to stored/displayed corpus text.
- Category URLs use `?category=` and survive locale switching, reload and history
  navigation. Keyword input is component state, not a cross-locale persistence
  guarantee. Unknown category IDs safely show all prayers.
- Keep the shared root, home search provider, dhikr session, collection keys,
  original Arabic, fonts and reader components intact. Reuse the existing exact
  title/situation comparison when rendering summaries.
- Use unique React IDs for controls because Next's retained route trees can
  coexist. Browser tests must scope result counts to visible elements.

## Validation

- Added core checks for unique IDs, three-level paths, complete category coverage,
  exact tag matching, parent filters, keyword matches and locale routing.
- Core, home-language and AI-limit suites passed. Production build passed.
- Browser verification with the current public corpus: 347 prayers, 5 under
  Parents; keyword and empty states, category deep links, ID/EN switching,
  standalone reader links, Escape and focus return, mobile navigation and
  overflow checks at 375/768/1024/1440 px passed. Zero `/api/doa` requests and
  zero browser page errors. Screenshots reviewed locally.
- Scoped lint passes. Full-project lint has pre-existing errors in ignored
  `.local` experiment scripts and an existing unused test-variable warning.

## Publication checklist — required for every future prayer

User decision, 2026-11-08: publishing a prayer also requires checking its
visibility in Daftar Doa. Indexing is automatic from the current public corpus
on a new page request; there is no separate indexing job or manual ID registry.
An already-open page contains its loaded snapshot and must be refreshed to see
new publications. Database-only publication does not require a frontend deploy;
changes to the taxonomy or application code do.

1. Complete the existing editorial/publication requirements in both languages.
   Confirm the entry is an eligible `doa` or `dzikir`, passes `getCorpusTayang`
   publication checks, and is not a duplicate alias. Never bypass these gates
   merely to make an entry visible. Reflection-only material remains in Tadabur.
2. Check the entry's reviewed tags against `lib/prayer-directory.ts`. Select an
   accurate leaf topic under the three-level taxonomy. If no topic fits, add
   a justified bilingual category/tag mapping, or explicitly document why
   Other prayers is appropriate. Exact tags are matched, not inferred Arabic.
   Do not assign tags that imply unsupported prescribed times or virtues.
3. Refresh `/indeks` and `/en/directory`. Confirm the new prayer appears in
   All prayers and the intended leaf category, and is included once in each
   applicable parent count. Other prayers is a safety net, not a reason to skip
   category review. Never replace the dynamic public-corpus source with a
   build-time snapshot, hand-maintained IDs or a permanently cached list.
4. Search for distinctive words from the title, situation and tags in ID/EN.
   Verify a matching query finds the entry, including within its category,
   without requesting `/api/doa`. Clear active filters before diagnosing a
   missing entry. Search checks do not authorize changing the quoted Arabic.
5. Open the result in both languages and confirm its canonical reader link,
   exact text and publication status. Verify category links in the mega menu
   and sidebar use the same shared taxonomy.
6. After unpublishing/holding an entry, refresh and confirm it is absent from
   both directories and inaccessible through its reader link. After tag edits,
   confirm category membership and counts reflect the current published data.
7. Record the checked IDs, category assignments, languages and outcome in the
   dated editorial ledger. For code/taxonomy changes, run `npm test`, scoped
   lint and `npm run build`, then verify the deployed directory in a browser.

## Navigation refinement — 2026-11-08

The search-help paragraph links to the localized homepage for AI-assisted
search. This link only navigates; it never submits or copies the keyword into
an AI request. Desktop and mobile header order is Beranda, Koleksi, Daftar Doa,
Dzikir, Tadabur, Tentang (with their English equivalents). ID/EN shortcuts and
both navigation layouts were verified in the browser; scoped lint and
TypeScript checks passed.
