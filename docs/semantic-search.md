# Contextual prayer selection

The AI path now considers every published prayer/dhikr, rather than only the twelve
highest keyword matches. At introduction this is 139 entries. Drafts, aliases and
Quran reflection/recitation remain excluded by the existing publication gate.

Each candidate supplies its reviewed meaning, title, situation and full practice
context in the selected interface language. The model interprets the user's whole
story and its phrases: circumstances, subject, negation, temporal relations,
hardship, supported emotions, and hopes. It matches meaning at phrase level and
chooses the smallest complementary set of one to five prayers. Specific ritual,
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
timeouts and failover share a 45-second maximum budget (a lower configured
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
