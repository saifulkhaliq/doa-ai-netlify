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
