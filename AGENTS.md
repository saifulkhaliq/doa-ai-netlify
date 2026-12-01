<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Preserve reading progress when changing language

User requirement (2026-10-16): changing language is a presentation change and must
preserve the active dhikr reading. In swipe mode, page X must remain page X across
`/dzikir` ↔ `/en/dhikr`, including morning/evening selection, shared-reading filter,
reading preferences and repetition counts. Keep reading identity language-neutral;
do not store separate progress under locale-specific keys. Session progress belongs
to the browser tab, with a safe fallback when storage is unavailable. See
`docs/dhikr-reader-state.md` for the required regression scenarios before changing
locale routing, reading state, filters, or storage hooks.

## Visual and font commitments

Follow DESIGN.md for the user's latest palette (2026-11-04): #F5F1E9 and
#FFFDFA backgrounds, #FB6B33 accent fills, and dark ink for contrast. Use
the Hallmark Furrow reference and Plus Jakarta Sans (Google Fonts) for all Latin text,
including headings and interface/body text. This request
replaces the earlier brown and green palettes. Preserve semantic color roles. Arabic uses
the original KFGQPC HAFS Uthmanic Script 0.18; retain its license and original
font bytes. Visual work must preserve exact corpus text and all reader progress.

## Editorial responsibility and beginner-friendly copy

User requirement (2026-10-16): public instructions must not assign source,
wording, translation or hadith verification to users. DOA-AI reviews before
publication; users are helped to read, understand and save. Keep sources and
review notes transparent, identify AI-assisted review accurately, and never
imply an infallible or scholar-certified process. Apply in both ID and EN.
See docs/content-review-stage5-2026-10-16.md for the latest targeted review.


## Preserve home search when changing language

User requirement (2026-10-16): switching between `/` and `/en` must preserve
the exact situation field and the selected prayer results, including their order.
A language change must not repeat the search or cancel an in-flight request.
HomeSearchProvider in the shared root layout owns this state in memory only.
Do not move it back into route-specific pages or persist personal situations in
URLs, localStorage or sessionStorage. See docs/home-search-state.md.

## Arabic orthography and audit policy

User requirement (2026-10-16): preserve Uthmani for Quran and use Imlai for
hadith wording. Classify by the quoted text: Quran recitations linked to a
hadith practice reference still remain Uthmani. Never replace hamza seats,
strip Quran signs, or use search normalization on stored/displayed Arabic.
The Ayat al-Kursi combining-hamza spelling is intentional Uthmani, not an
automatic correction target. Review source evidence before updating text
fingerprints. See docs/arabic-text-audit-2026-10-16.md and run
python scripts/audit-arabic.py plus python tests/arabic-audit.py for corpus edits.

User correction (2026-10-17): preserve U+0640 TATWEEL in Quran text,
especially the combining-hamza carrier in Ayat al-Kursi. The exact source
sequence is ya + fatha + tatweel + hamza-above + damma; never strip tatweel
as decorative cleanup or ignore it in canonical comparison. The earlier
audit tolerance missed two copies of this word. See
docs/kursi-tatweel-correction-2026-10-17.md.

## Quran verse boundaries and Indonesian terminology

User requirement (2026-10-17): full Quran surat readings must show reviewed
verse boundaries and mushaf-style numbered markers. Keep markers out of
stored Arabic, and keep the unnumbered basmala separate for surat 112–114.
Hafs 0.18 shapes Arabic-Indic digits into numbered ornaments: do not prepend
U+06DD or manually overlay another frame. Preserve the font and Arabic bytes.
Use Surat/surat in Indonesian titles and copy; keep English fields separate.
See docs/quran-verse-markers.md for verification and progress-state requirements.

## Dhikr source coverage and bilingual editorial completeness

User requirement (2026-11-05): additions and edits to morning/evening dhikr must
preserve coverage of the official Hisnul Muslim chapter 27, numbers 75–98.
Use `data/dhikr-source-manifest.json` and
`docs/dhikr-hisn-27-2026-11-05.md` for the source mapping and maintenance rules.
The chapter has 24 numbered items; cards split surat and morning/evening variants,
so card totals are not source-item totals. Preserve distinct evidence for wording,
time, repetition and virtues; a daily target must not become two daily targets.
Complete reviewed Arabic/tashkil, ID/EN transliteration, ID/EN meaning, source
grading, situation, tags and context together. Follow the current corpus's
locale-specific transliteration. Approval is an editorial status, not a sahih grade;
retain differing assessments and earlier review evidence.

## Contextual adaptations and dotted Arabic yeh

User requirement (2026-11-05): AI does not invent prayers. Review new or edited
entries for contextual names, placeholders, referents and gender/number. Explain
legitimate personal adaptations while preserving the quoted source text. Quran,
salawat names and historical references must not become automatic replaceable slots.
Use `docs/prayer-adaptability-2026-11-05.md` and its future-edit checklist.
Maintain `data/prayer-adaptations.json` with exact IDs/aliases, Arabic, whole-word
targets, bilingual guidance and references; changed Arabic requires a new review.
Use the shared `PrayerArabic` / `ArabicText` renderers and preserve Quran markers.
Solid underline/highlight denotes adaptation; dotted underline denotes context.
Keep guidance visible and accessible in ID/EN, with accurate AI-assisted attribution.

Final U+064A ي must remain visibly dotted. Keep the original Hafs font bytes and
use the existing Amiri companion for complete affected words as implemented in
`lib/arabic-display.ts`. Never replace ي with ى (or the reverse) to fix rendering,
split joining letters, or normalize stored/displayed Arabic. Verify text round trips,
joining, vowels, pause signs and verse markers when changing Arabic presentation.

## Reading controls and editorial maintenance

User requirement (2026-11-05): follow `docs/reader-editorial-update-2026-11-05.md`
for Quran-only grades (`-`, no empty frontend badge), locale-specific
transliteration audits, reviewed database yeh corrections, beginner adaptation
examples and exact-text editorial pause manifests. Never force valid identical
ID/EN transliterations to differ. Keep Quran wording and signs unchanged.
Use `PrayerActions` for deep links, sharing and source-text copy options.
Hide a situation line when equal to its localized title after trimming outer
whitespace and ignoring one final period; do not use fuzzy matching.
Home result cards use four optional accordions, not internal scrolling. Their
open states follow the four shared checkboxes; section-heading buttons update
the same preferences. Keep every accordion heading visible when closed.
Persist only the four display booleans under the locale-neutral
`doa-ai-home-reading-v1` key, with a safe storage fallback; preserve home search
and dhikr session state. New editorial decisions belong in a dated ledger;
retain previous review evidence and update relevant Markdown guidance.

The About page's responsive transliteration tables must follow the active ID/EN
corpus convention, including sy/ż/ṡ/‘/’ versus sh/dh/th/ʿ/ʾ. See
`docs/reader-accordion-and-transliteration-2026-11-05.md` for the corrected
interaction requirements and public guide maintenance rules.

User requirement (2026-11-06): show the floating BackToSearch navigation only
when results exist and the search panel is entirely above the usable viewport.
Return scroll/focus to the panel without submitting or resetting state. Respect
reduced motion and safe areas. Keep ID/EN html lang correct in initial HTML and
after navigation, plus translate=no/notranslate metadata. Preserve the shared
root and Arabic lang/dir. SourceGrade uses modest 6 px corners and wraps full
grading text. See `docs/home-navigation-and-document-language-2026-11-06.md`.

User refinement (2026-11-05): adaptation-guide Arabic examples stay RTL but
align left, with responsive 24–30 px type. Home checkbox labels are Transliterasi,
Arti, Sumber, Info kapan dibaca (and concise EN equivalents); preserve keys/state.
See `docs/ai-rate-limit-and-reading-guidance-2026-11-05.md`.

## AI request limits

User decision (2026-11-06): the current 10/minute/IP limit is provisional,
pending review. Follow `docs/ai-rate-limit-interim-decision-2026-11-06.md` for
the 13–20 November review window, evidence required and candidate improvements.
Do not treat proposed session limits, direct-search exemptions or budget caps
as already approved implementation changes.

All AI HTTP endpoints must use `enforceAiRateLimit` before corpus/provider work:
10 valid requests per rolling 60 seconds per trusted connection IP, shared
across instances, locales and endpoints through the atomic Supabase RPC.
Currently the AI entry point is `POST /api/doa`, including direct recovery.
Only Netlify's connection-IP header is trusted; never use client-supplied
forwarding headers as fallback. Store HMAC keys, not raw IPs or search text.
Return 429 with Retry-After and no automatic browser retry. Fail closed (503)
if the production limiter is unavailable. The in-memory loopback limiter is
development-only. New AI handlers must be added to the inventory and tests in
`docs/ai-rate-limit-and-reading-guidance-2026-11-05.md`.

## Keep newly published prayers discoverable

User requirement (2026-11-08): every newly published, eligible non-duplicate
prayer/dhikr must appear in Daftar Doa (`/indeks`, `/en/directory`), be searchable
by keyword without AI, and be reachable through an appropriate category.
Follow `docs/prayer-directory-2026-11-08.md` and its publication checklist for
new entries, edits to tags/titles/situations, publication-state changes, and
changes to corpus loading or taxonomy. Keep the directory sourced dynamically
from `getCorpusTayang`; never maintain a frozen list of prayer IDs. Preserve
publication gates and the Other prayers fallback so unclassified entries remain
visible. Map reviewed tags to the shared three-level bilingual taxonomy and
verify the live published entry in All prayers, category results, keyword search,
and its ID/EN reader links. Drafts, held entries and duplicate aliases must not
be exposed as additional published prayers. The header order is Home, Collection,
Prayer directory, Dhikr, Readings, About; directory search help links to the
localized homepage for AI search.


User refinement (2026-11-08): all published directory categories were reviewed
against their existing editorial content. Use the exact-content category manifest
`data/prayer-directory-review-2026-11-08.json`, its fingerprint guard in
`lib/prayer-directory-review.ts`, and `node scripts/audit-prayer-directory.cjs`
when publishing or editing entries. A new/changed entry must remain visible via
tag fallback, but requires renewed category review; never refresh fingerprints
without reading the changed text, meaning, context and sources. Keep historical
reports distinct from general-practice guidance. See the dated audit ledger
`docs/prayer-directory-category-audit-2026-11-08.md` for all 347 decisions.
Public directory query keys and values follow the language: `kategori=orang-tua`
(ID) versus `category=parents` (EN); reader context is `asal=daftar-doa` versus
`source=directory`. Internal category IDs remain locale-neutral. Accept old URLs,
canonicalize their parameters, and retain reader context through canonical slug
redirects and locale changes. Opening a directory result keeps the actual prayer
deeplink plus shared sidebar, full breadcrumb and return link; preserve keyword
input only in memory. Do not move home search or dhikr state into directory state.

## Crawlable, cacheable public pages

User requirement (2026-12-01): Google Search Console reported 780 pages stuck in
"Discovered – currently not indexed" while only the homepage was indexed. Public
pages must stay prerenderable and CDN-cacheable. Keep corpus reads behind
`use cache` + `cacheLife` in `lib/korpus-store.ts`, `lib/reading-store.ts`,
`lib/prayer-directory-store.ts` and `lib/quote-store.ts` (admin reads stay
`no-store`). Do not read `searchParams`, `cookies()`, `headers()`,
`connection()` or `no-store` fetches in a public page or its server components;
read URL data in a client component inside `<Suspense>` and give the fallback the
same complete markup (`components/PrayerReader.tsx`,
`components/PrayerDirectory.tsx`). Keep `generateStaticParams` for
`/doa/[id]`, `/en/prayers/[id]`, `/tadabur/[id]` and `/en/readings/[id]`, and keep
`ensureStatic = 'navigation'` so legacy URLs answer with a real `308` and unknown
URLs with a real `404`. `app/sitemap.ts` stays static, locale-paired and dated
through `ditelaah_pada`. Verify with `npm run build` plus `npm start` and check
the response headers (`s-maxage`), the static HTML of one prayer, the directory
link count, the sitemap size and the 404/308 statuses. Do not reintroduce a
second `robots` meta in the root layout. See `docs/seo-indexing-2026-12-01.md`.

## AI search latency and progress UX

User requirement (2026-12-01): reduce AI-search timeout failures and keep users
informed while a search runs long, without degrading result quality. Send each
candidate's context to the model in full — never truncate `konteks` in the prompt,
because its review notes carry usage cues the model needs (truncating it caused
wrong `tidak_cocok` answers). Give the first provider attempt a large budget
(LLM_ATTEMPT_CAP_MS, default 20s — healthy providers answer in 4-19s) and reserve
min(4s, remaining/left) for backup providers; keep the 28s server budget, the 35s
client AI timeout and exactly one direct (non-AI) recovery attempt. Never accept
an empty (tidak_cocok) AI answer while direct keyword matches exist: try the next
provider and prefer a non-empty answer, and let /api/doa fall back to those
keyword results with a warning instead of returning "no results at all". The progress
dialog must show staged, time-based messages with an elapsed counter and, after
15s, a link to the keyword directory; fallback and timeout copy must say that AI
processing may have run out of time. See docs/ai-search-latency-ux-2026-12-01.md
(including the A/B correction section).
