# DOA-AI visual system

User direction, 2026-11-04. Use the Hallmark Furrow reference with #F5F1E9
and #FFFDFA backgrounds and #FB6B33 accent fills.

The homepage pairs a bold introduction with an orange search panel. Cards use
warm paper, fine rules and modest corners. All Latin typography, including
headings, labels and body text, uses self-hosted Plus Jakarta Sans from Google Fonts.
Its SIL Open Font License is included in public. Arabic keeps the original KFGQPC HAFS
Uthmanic Script 0.18 and its fallback.

## Color roles

Canvas #F5F1E9; surface and paper #FFFDFA; brand fill #FB6B33.
Heading #23251F; body #373A32; muted #62665B; link accent #96310D.
Bright orange uses dark text. Links on pale surfaces use the darker accent.
Controls use #8A8C7E boundaries and #D9D5CB rules. Errors retain their red roles.

## References

[Furrow](https://www.usehallmark.com/themes/furrow/) from
[Hallmark](https://github.com/Nutlope/hallmark) informs typography, orange
surfaces, ruled indexes, contour decoration and moulded controls.

Preserve search state, saved collections, reading progress, locale continuity,
all Arabic text and reviewed verse boundaries.

Reading refinement (2026-11-06): floating return-to-search uses a dark ink
surface, paper text, a simple up arrow, safe-area spacing and a 48 px target.
Long source-grade labels wrap in full with 6 px corners, not capsule ends.
See `docs/home-navigation-and-document-language-2026-11-06.md`.

## Arabic rendering and contextual guidance

Maintenance requirement, 2026-11-05: preserve the original Hafs 0.18 and Amiri
font files and licenses. Words ending in U+064A use the existing Amiri companion
so final ya retains visible dots; genuine U+0649 remains unchanged. Apply this
through the shared Arabic renderer, keeping complete words joined and preserving
every source character, Quran sign and verse marker.

Reviewed adaptable portions use pale orange highlighting and a solid underline.
Context/referent portions use a dotted underline. Keep dark ink and visible
ID/EN explanations; meaning must not depend on color or hover alone. Guidance
must distinguish personal adaptation from the source quotation and disclose
AI-assisted editorial review accurately. Follow
[the maintenance checklist](docs/prayer-adaptability-2026-11-05.md) when adding
or editing annotations or Arabic presentation.
