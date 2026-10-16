# DOA-AI visual system

User direction, 2026-10-16: modern, simple, mobile-first, high readability;
use the explicit Portion color reference and KFGQPC Uthmani Hafs for Arabic.

## Direction and roles
Use the palette inspected directly at https://portion.my.id/ on 2026-10-16.
The user's explicit reference replaces the earlier plum/terracotta exploration
and the earlier request to avoid green. Keep the existing DOA-AI layout and type.

`surface` #f5f7f6; `control` #7d9186; `selection` #edf5ef; `scrollbar` #7d9186; `paper` #ffffff; `line` #e1e7e3; `brand` #257457; `heading` #202d27; `accent` #1d5d45; `accent-soft` #edf5ef; `ink` #34443a; `muted` #626f68.

Observed reference values: #257457 primary actions, #1d5d45 dark green,
#edf5ef soft green, #626f68 supporting text, #202d27 headings,
#34443a secondary foreground, #e1e7e3 dividers, white backgrounds and #f5f7f6
panels. Map these exact colors to the application's semantic roles. The input
boundary/scrollbar #7d9186 is a derived supporting shade for visible controls.
Logo and favicon follow the primary green. Keep red for destructive/error states.
Keep the existing single focus treatment, reading progress and search state.

User refinement: page background only uses `canvas` #eef2ef, a quiet gray-green.
Apply canvas to body only. Keep paper, panels, inputs, header, buttons, text,
logo and favicon at their existing reference colors. Do not replace paper with
canvas globally.

Calculated sRGB contrast against white / pale panel:
- heading: 14.32 / 13.31
- ink: 10.32 / 9.6
- muted: 5.26 / 4.89
- brand: 5.65 / 5.25
- accent: 7.77 / 7.22

White on primary: 5.65; control against white / panel: 3.35 / 3.11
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

Portion revision validation: lint and production build passed. Browser review
of the locally served production home confirmed computed page #ffffff, panel
#f5f7f6 and primary button #257457, matching the inspected reference.
