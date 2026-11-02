# Contextual prayer selection

The AI path now considers every published prayer/dhikr, rather than only the twelve
highest keyword matches. At introduction this is 139 entries in the shipped seed; the configured database supplies the current corpus. Drafts, aliases and
Quran reflection/recitation remain excluded by the existing publication gate.

Each candidate supplies its reviewed meaning, title, situation and full practice
context in the selected interface language. The model interprets the user's whole
story and its phrases: circumstances, subject, negation, temporal relations,
hardship, supported emotions, and hopes. It matches meaning at phrase level and
returns clearly relevant prayers in order, up to twelve. There is no preferred
count or quota per need: several distinct prayers may fit the same situation.
The model scans the catalog for overlooked matches without padding weak ones. Specific ritual,
time or event limits take precedence over thematic similarity. Inferences must
remain grounded in the user's wording; vague distress does not imply a diagnosis,
debt, wrongdoing, death, or an unrelated ritual.

The model returns IDs only. Server-owned corpus entries supply every Arabic,
transliteration, translation, context and source field. Unknown IDs are discarded,
duplicate IDs/identical normalized Arabic are removed, and contradictory no-match
responses trigger provider failover. No model-generated explanation or prayer is
published. Both catalog and situation are explicitly untrusted data.

One provider request performs semantic selection. Sorting the localized catalog
before the final situation message creates a stable prefix for providers that
support prompt caching. The larger catalog costs more input tokens than the old
12-item shortlist; there is no added embedding service or extra analysis call.
Reconsider semantic retrieval when the corpus grows substantially. Provider
timeouts and failover share a 28-second maximum budget (a lower configured
LLM_TIMEOUT_MS is respected). GPT-5 uses medium reasoning and a 4096-token
completion budget after live tests found minimal/low reasoning too imprecise for
the full catalog. Guidance: https://developers.openai.com/cookbook/examples/gpt-5/gpt-5_prompting_guide
On failure, the same loaded corpus is used
for direct keyword matching, visibly labelled as a limited fallback, including
when that fallback finds nothing.

Regression tests cover: no lexical match still reaching all approved candidates;
localized meanings supplied for matching; stable catalog ordering; model output
unable to replace source content; invalid/contradictory output; explicit fallback;
and the existing publication, reader separation and alias protections. Mock tests
verify these boundaries, not the quality of a live model's semantic decisions.
Live acceptance scenarios should include indirect financial distress, caregiving
with hope, negated travel, gratitude, unrelated input and instruction injection.

The brand mark and SVG favicon reconstruct the user-supplied cupped-hands
silhouette as vector paths. Both share the same two mirrored palm shapes, rounded
fingers and open thumb creases. The header mark inherits the existing brand color;
the favicon has an ivory backing for legibility on browser tab backgrounds.

## Recall and result navigation — 2026-11-02

The previous prompt normally selected 1–3 results and required separate substantial
needs for selections four and five. Direct fallback was capped at three. Both
paths now share a safety ceiling of 12; fewer matches are still valid. Generic
provider output budgets increased from 300 to 1200 tokens to accommodate ID lists.
AI selection still uses one full-catalog request and returns only existing IDs.

Direct fallback now searches reviewed meanings as well as titles, situations,
tags and context, with title/tag matches weighted above meaning and context.
Small, explicit Indonesian word-form mappings improve matching. It remains
visibly labelled as keyword matching; it is not a semantic interpretation of
negation or all practice restrictions. Identical comparison texts are removed;
substring overlap no longer hides different complete prayers. Arabic comparison
keys are temporary and never replace stored or displayed text.

Home results show their count and scroll to the section containing reading-card
only after a successful explicit search has rendered. A consumed flag lives in
the shared provider, so saving a result or switching language does not scroll
again. An in-flight request can finish after a locale switch. Reduced motion
uses instant scrolling; sticky-header clearance uses the existing scroll padding.
Situations remain in memory only, with no new URL or storage persistence.

Regression coverage includes meaning-only ID/EN matches, complete prayers with
shared phrases, duplicate exclusion, draft/alias/reflection rejection, longer
AI lists and direct recovery returning more than three results. Corpus contents,
publication status, font bytes and reading progress are outside this change.

Browser acceptance refinement: direct keyword matches are included in the final
situation message as cross-checks for the AI, while the full stable catalog is
retained. They are never appended automatically. Explicit morning/evening, night and sleep-time wording
and explicit during-salah metadata are checked again on the server, for both AI
and direct fallback, to reject obvious practice mismatches. This is a narrow
safeguard over reviewed wording, not a complete natural-language rule engine.
