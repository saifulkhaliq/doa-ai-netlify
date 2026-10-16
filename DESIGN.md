# DOA-AI visual system

User direction, 2026-10-16: modern, simple, mobile-first, high readability;
replace green and use KFGQPC Uthmani Hafs for Arabic.

## Direction and roles
An everyday reader with bright warm-cream pages, near-white ivory cards,
terracotta actions and restrained honey-brown labels. Content and the supplied
hands mark provide identity. No ornamental motifs, gradients or glass.
`surface` #fffdf8; `control` #9b846d; `selection` #ffe0bc; `scrollbar` #b59b80; `paper` #fff8ed; `line` #ead8bf; `brand` #a45238; `heading` #3f3027; `accent` #805f30; `accent-soft` #ffecd5; `ink` #4b3b30; `muted` #786453.
Use semantic roles throughout public/admin panels. Reserve white for text on dark
actions. Error/destructive states retain red; distinguish them with explicit text.
Logo and favicon use the same terracotta. Keep the existing single focus treatment.

Palette revision, 2026-10-16: user asked for brighter and warmer after the muted
plum version. Raise surface brightness and replace plum/gray with terracotta,
honey and warm brown. Exact colors are a project choice informed by UI-UX Pro
Max's Book & Reading Tracker role guidance. Preserve the reading-first layout.

Calculated sRGB contrast against paper / surface:
- heading: 11.96 / 12.42
- ink: 10.12 / 10.5
- muted: 5.31 / 5.51
- brand: 5.18 / 5.38
- accent: 5.53 / 5.74

White action text on brand: 5.47; control boundary against paper: 3.36.
Checks cover defined solid-color pairs, not whole-site certification.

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

Palette validation (2026-10-16): core tests, lint and production build passed.
Browser review of the local production build covered home at desktop/phone,
dhikr at phone (including page 2 retained across ID to EN), reading library
and a Quran passage at tablet, and empty collection at desktop. Phone/tablet
checks found no horizontal overflow. This pass changes only color roles and
surface classes; prayer text, fonts, routes and progress logic stay intact.
