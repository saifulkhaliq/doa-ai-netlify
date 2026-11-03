# DOA-AI visual system

User direction, 2026-11-02: retain the simple, mobile-first layout and high
readability; replace the green accents with calm brown and warm neutral surfaces.
Keep KFGQPC Uthmani Hafs for Arabic and all reading/search state commitments.

## Direction and roles
The latest explicit brown request replaces the earlier Portion green reference.
Keep semantic roles centralized in app/globals.css; do not add scattered colors.

`canvas` #f2efeb; `surface` #f8f6f3; `control` #9a8876;
`selection` / `accent-soft` #f1e9df; `scrollbar` #9a8876;
`paper` #ffffff; `line` #e5ddd3; `brand` #795b43;
`heading` #302820; `accent` #604631; `ink` #463c32; `muted` #726557.

Logo, favicon, links, primary actions, reading counters and focus use these roles.
White paper remains distinct from the warm page and panels. Keep red for errors
and destructive actions. Fonts, source text and reader progress remain exact.

Calculated sRGB contrast against white / pale panel:
- heading: 14.48 / 13.43
- ink: 10.75 / 9.97
- muted: 5.65 / 5.24
- brand: 6.19 / 5.74
- accent: 8.69 / 8.05
- control: 3.41 / 3.16

White on primary exceeds 4.5:1; supporting control boundaries exceed 3:1 against
white and the pale panel. Checks cover defined solid pairs, not whole-site certification.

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

## Atelier and Furrow references

The public shell and reading surfaces draw on Hallmark's Atelier and Furrow.
Atelier informs the serif hierarchy, thin rules and paper stock. Furrow informs
the contour illustration and reading index. The homepage uses a two-column
opening on wider screens and a single column on small screens. The original
search field, results scroll and reader state keep their existing behavior.

Reference [Hallmark](https://github.com/Nutlope/hallmark).
