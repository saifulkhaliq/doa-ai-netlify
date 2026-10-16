# DOA-AI visual system

User direction, 2026-10-16: modern, simple, mobile-first, high readability;
replace green and use KFGQPC Uthmani Hafs for Arabic.

## Direction and roles
An everyday reader with editorial restraint: paper background, dark ink,
slate-blue actions and small clay labels. Content and the supplied hands mark
provide identity. No ornamental motifs, promotional stats, gradients or glass.
`paper` #f6f5f2; `line` #d9dde4; `brand` #3c526d; `heading` #202b3b;
`ink` #29313c; `muted` #556172; `accent` #86513e; `accent-soft` #f1e7e1.
White reading surfaces; colors are named by role. Red/amber only for real states.

## Type and rhythm
Arabic: original KFGQPC HAFS Uthmanic Script Regular 0.18, self-hosted unchanged;
regular weight, no synthetic styles, line-height 2.1. Its cmap covers all 62
Arabic code points in the 188 published entries. Keep corpus text exact.
Visual testing found that this font maps the Arabic comma to a dotted placeholder.
A CSS unicode-range excludes comma, semicolon, question mark and the Quran zero
marks U+06DF/U+06E0. A self-hosted, unchanged Amiri Quran fallback renders affected
mark clusters faithfully; Hafs remains the primary face. Neither font bytes nor
corpus strings are modified. Test comma (leaving home) and U+06DF (13:28).
Headlines: local Noto Serif Regular. Body/controls: system sans for familiar app
affordances. Fonts use swap without global preload; no external font request.
Reading cards: 16px radius, one border, no shadow. Body at least 16px; supporting
labels 12–14px with high contrast. Targets 44px, focus visible, motion reduced.

## Surface modes
Home: Operate, with the situation input dominant. Dhikr: Read/Operate, preserving
navigation and counters. Library/readings: Read, with clear sources and meaning.
Collection: expandable titles, with removal attached to the appropriate entry.

## Applied guidance and adaptations
- Huashu: https://github.com/alchaincyf/huashu-design/blob/3bd465d7ad29ffcb284113beb48910b469f00797/SKILL.md
  Existing context, real assets and no filler. Its own scope excludes production
  web apps; its prototype approval pipeline is not applied to deployment here.
- Impeccable: https://github.com/pbakaus/impeccable/blob/6af45ac9a5eb8792f033d3242f52e99812fd91fa/.agents/skills/impeccable/SKILL.md
  Read/Operate restraint and craft-floor hierarchy, role colors, readable
  measures, no decorative eyebrows or nested-card scaffolding, rendered checks.
  The binary launcher is unavailable and was not installed; context comes from
  the existing application and user's brief. This is an adapted guidance pass.
- UI-UX Pro Max: local design-system and accessibility guidance. Search returned
  a reading/editorial style with an unsuitable promotional template and antique
  palette. Those were rejected. Exact colors here are a project design decision.

## Required regressions
Check home, dhikr, collection and reader in ID/EN at phone/tablet/desktop widths.
Verify actual fonts, diacritics, large Arabic and wrapping. Re-run the scenarios
in `docs/dhikr-reader-state.md`; language changes never reset reading progress.
