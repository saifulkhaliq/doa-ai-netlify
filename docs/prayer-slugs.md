# Prayer URLs

Indonesian prayer URLs use `doa_entries.slug`; English URLs use the persisted,
unique `slug_en`. Both the detail page and sitemap use `prayerSegment`.
Public search/dhikr responses include `slug_en` for their cards.

The database allocates English slugs from `judul_en` and appends `-2`, `-3`,
etc. for collisions. Once assigned, the slug is preserved on updates, including
title changes. A unique constraint and a transaction advisory lock protect
allocation. The backfill preserves editorial timestamps and corpus content.

Legacy IDs, Indonesian slugs on English routes, and the previous English
`title--doa-ID` URLs resolve to the same entry; the detail page issues a
permanent redirect to the current locale's canonical URL. Previously cached
browser collections without `slug_en` may still use that legacy URL, which
remains supported. Offline seed entries without a persisted slug also use
the legacy fallback.

Validation: core tests, production build, isolated PostgreSQL migration test
(unique slugs, repeated titles, stable URLs after title edits), and live
database checks for missing/duplicate English slugs.

Reading URLs follow the same rule since 2026-12-01: `/tadabur/<slug>` uses the
Indonesian `slug`, while `/en/readings/<slug>` uses the stored English
`slug_en` (falling back to an English slug derived from `judul_en`). The
canonical link, hreflang pair, sitemap entry, library list, previous/next
navigation and reader links all call `readingSegment(entry, locale)` from
`lib/readings.ts`, so an Indonesian slug on the English route (or the reverse)
resolves and answers a permanent redirect instead of duplicating the page.
