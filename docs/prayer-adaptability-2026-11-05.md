# Contextual prayer guidance and dotted yeh

AI-assisted editorial review, 5 November 2026. This is an adaptability review,
not a new authentication of every report or a scholar's certification.

## Scope and decisions

The read-only production snapshot contains 491 entries: 396 approved and 95
drafts. The audit ledger records every ID, status, Arabic SHA-256 and decision.
All entries were screened for named recipients, placeholders, deictic references,
gender/number, historical speakers, Quran passages and fixed liturgical names.

- 31 approved entries receive contextual adaptation guidance.
- 9 receive historical/grammatical context rather than unrestricted substitution.
- 2 clarify the referent without requiring a wording change (town and garment).
- 141 Quran-source entries retain their text without substitution markers.
- 213 other approved entries receive no editable-slot designation. This includes
  ordinary self-directed prayers and established formulas, not a claim that all
  their grammatical forms are universally immutable.
- 95 drafts remain held; eight contextual candidates are explicitly logged.
  These include the anxiety prayer, Badr report, newborn congratulations and
  deceased-child prayer. This work does not approve them.

The original corpus, source grades, translations and approval status are not
mutated. No personalized prayer generator or automatic name replacement is added.
The annotation manifest is separate from the source text. It covers prayer pages,
search/saved cards and the dhikr reader through the shared rendering components.

## Editorial boundaries

Daws is a tribe, not an unnamed person. Personal guidance prayers may name their
recipient, with matching pronouns and a meaningful request; the result is not
attributed verbatim to the hadith. Saad's healing clause is distinguished from the
historical migration clause. Abu Salamah's name and subsequent pronouns refer to
the deceased. Fulan ibn fulan is an actual placeholder in Ibn Masud's report.
Istikhara explicitly instructs the reader to name the matter.

References supporting these distinctions include Bukhari 2937, 5659, 1166,
Muslim 920, Al-Adab Al-Mufrad 707 and Abu Dawud 4020, linked in the manifest.
The pronouns in the prayers for two children, travelers, hosts, benefactors and
the sick were checked against each entry's source text and existing review.
Named prophets in salawat, testimony of faith and Quran are not replaceable slots.
Historical references such as Mudar, Yusuf, Abbas, the Prophet's community,
Madinah and the Prophet's sacrifice receive distinct context notes.

Additional consulted explanations:

- [Ibn Baz: feminine self-description in prayer](https://binbaz.org.sa/fatwas/7251/حكم-دعاء-المراة-بقولها-اللهم-اني-عبدك)
- [Islamweb 45429: feminine forms, explicitly including Sayyid al-Istighfar](https://islamweb.net/ar/fatwa/print.php?id=45429)
- [Ibn Baz: funeral pronouns](https://binbaz.org.sa/fatwas/14536/الدعاء-الذي-يقال-في-صلاة-الجنازة)
- [Dorar: funeral prayer, gender/number and the differing views on the spouse clause](https://dorar.net/azkar/adhkar/468)

## Rendering and integrity

Hafs 0.18 renders final U+064A with no dots. Browser comparison confirmed that
disabling optional shaping features does not fix this. Existing Amiri Quran
fallback renders it with dots. The renderer selects that font for the complete
affected word, preserving joining and vowels. U+0649 is not converted to U+064A.
No font bytes or corpus characters are modified; Quran tatweel, combining hamza,
pause signs and numbered verse ornaments are retained. Font hashes:

- Hafs: `e5c5a2d84dadfbc3d8d7086ab7f19800cb3b218294ffecbb70054dc008600dc3`
- Amiri: `a406aa685f307d96327deecaae6d69322d28e30cd7ec8929badbee19a7e6c585`

Annotation lookup requires an exact reviewed ID/alias and exact Arabic text. Any
text edit hides stale guidance until editorial review updates the manifest.
Highlight ranges respect whole Arabic word boundaries and preserve every code
point, including whitespace. Orange highlighting plus solid underline identifies
adaptation guidance; dotted underline identifies context. Explanations are visible
in Indonesian and English, associated with the text by aria-describedby, with
editorial attribution and references available through a native details control.

## Validation

Core tests cover manifest aliases, stale-text rejection, source-text round trips,
whole-word matches, both istikhara occurrences, Quran exclusion and dotted-yeh
selection. Production build, Arabic audit and Arabic audit tests pass. Repository
lint excluding ignored local browser tooling has no errors; the pre-existing
unused getCorpusTayang warning remains.

Chrome at 390 px: six representative prayer pages in both languages preserve exact
Arabic DOM text, show the correct note and have no horizontal overflow. Visual
checks confirm dotted ya in Ya Hayyu and connected highlighted Arabic. Dhikr
browser regression checks preserve morning/evening cursors, repetition counts,
locale changes, reload, shared-reading filter and the storage-disabled fallback.

## Required workflow for future additions and edits

The decisions above are maintenance requirements established on 5 November 2026.
The counts describe that review snapshot; they are not limits on future coverage.

1. Review each new or edited entry for names, placeholders, speaker/recipient,
   referents, gender and number. Consult the actual source and relevant explanation
   before marking an adaptable part. A name match alone is insufficient evidence.
   Distinguish personal adaptation, a referent needing only intention, and a
   historical or liturgical expression whose context must be retained.
2. Preserve the sourced Arabic, transliteration and meaning as the quotation.
   Record personal-adaptation guidance separately. Do not generate personalized
   Arabic or perform blanket name/pronoun substitution. Explain agreement across
   related words and any clause that does not transfer to another situation.
   Never turn Quran names, salawat or testimony of faith into replacement slots.
3. Maintain `data/prayer-adaptations.json`: reviewed ID and explicit aliases,
   exact Arabic, whole-word targets, `adapt` / `referent` / `context`, Indonesian
   and English notes, and supporting references. Review both languages together.
   An Arabic edit intentionally disables the old note; recheck every target and
   explanation before updating the exact-text guard. Do not weaken that guard or
   normalize Arabic to make an old annotation match.
4. Record review scope and evidence. Preserve the dated 491-entry ledger as a
   historical snapshot; record later reviews separately with their date, affected
   IDs, text fingerprints and decisions. Candidates still in draft remain subject
   to the ordinary publication review; an annotation does not approve an entry.
5. Use the shared `PrayerArabic` and `ArabicText` components across public prayer
   pages, search/saved cards and dhikr. Preserve reading IDs used for Quran verse
   lookup. Use orange highlighting with solid underline for adaptation and dotted
   underline for context/referents. Show the explanation without requiring hover;
   retain accessible association, keyboard access, source links and honest
   AI-assisted editorial attribution. Do not assign verification to readers.
6. Fix font shaping through presentation. Retain original Hafs/Amiri files and
   licenses; route complete words ending in U+064A through the companion font.
   Preserve U+0649, all source characters, tatweel and Quran signs. Do not split
   individual joining letters into separate font runs. New Arabic displays must
   use the shared renderer rather than bypassing its shaping and pause-sign rules.
7. Run `npm test` and `npm run build` for renderer/annotation changes. For corpus
   changes also run `python scripts/audit-arabic.py` and
   `python tests/arabic-audit.py`. Verify exact Arabic DOM/copy text, dotted final
   yeh versus genuine alif maqsura, joining/harakat, pause signs and Quran markers.
   Check ID/EN notes on mobile and desktop; changes touching the dhikr reader
   must also pass [the progress scenarios](dhikr-reader-state.md).

## Follow-up review on 5 November 2026

The later [reader/editorial update](reader-editorial-update-2026-11-05.md)
extends this review to 53 annotations, adds bilingual grammatical examples to
all 31 adaptable entries, and records 26 non-Quran yeh corrections. The original
491-row ledger above remains historical; consult `data/reader-review-2026-11-05.json`
for the subsequent decisions and fingerprints. Optional editorial pauses are
stored separately in `data/prayer-pauses.json`; source-text copying excludes them.
