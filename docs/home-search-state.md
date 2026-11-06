# Home search across languages

Changing language between `/` and `/en` changes presentation only. Keep the
exact situation draft, returned prayer entries and their order. Render the same
bilingual entries with the selected language; never repeat AI selection just
because the language changed.

`HomeSearchProvider`, mounted inside `LocaleProvider` in the shared root layout,
owns the input, request controller, result and status. `HomeClient` only renders
them. A route change cannot abort an active search or reset its loading state.
A subsequent explicit search still aborts the preceding request. The standard
fallback notice is rendered in the current language.

State stays in memory for the current application session. Personal situations
are not added to URLs, cookies, localStorage or sessionStorage. A full browser
reload starts a fresh search session.

Regression checks:

- Type a situation without searching; switch ID to EN and back. Text stays exact.
- Search, then switch both ways. Prayer IDs, Arabic text and order stay the same;
  meanings, titles, context and controls use the selected language.
- Edit the situation after a result, without submitting; switch language. Keep
  the edited draft and the previous results independently.
- Switch during loading. The shared provider retains the request; it completes
  for the original situation without an extra search.
- Start another explicit search. Only that request may replace the results.

Validation on 2026-10-16: production build served locally, using the real home
routes and API with the public seed corpus and lexical fallback. Input-only
switching and EN to ID to EN after searching passed; Arabic arrays were compared
in order and the unsent edited draft was retained. Core tests, lint and the
production build passed. No production administrator login was used.

Search reliability: keep request cancellation scoped to the shared provider.
See search-reliability-2026-10-16.md for error classification, deadlines and
the single recovery attempt that bypasses AI.

Result navigation (2026-11-02): after a successful explicit search, the shared
provider sets pendingResultsScroll. HomeClient scrolls to the results section
after the cards mount and consumes that flag. Locale remounts, edits to the input
and collection updates must not repeat the scroll. Reduced motion uses instant
scrolling. Test new searches with the same results, in-flight locale changes,
no-match/errors, and returning to already displayed results.

Reading presentation (2026-11-05): four result-card options (transliteration,
meaning, source, when to read) default to true. Only these booleans persist in
`doa-ai-home-reading-v1` through `useStoredValue`, with an in-memory fallback.
They are shared across languages. This exception does not permit persisting
the situation or results. Verify reload, ID/EN switching and denied storage.
User clarification: optional sections are accordions, with no internal scrolling.
Checked means open; unchecked means closed, while the section heading remains
visible. Clicking a section heading updates the same shared preference for all
results. Verify Enter/Space, hidden-panel focus behavior, locale/reload persistence
and exact Arabic. See [the corrected requirements](reader-accordion-and-transliteration-2026-11-05.md).

Navigation refinement (2026-11-06): show BackToSearch only when results exist
and the search panel has passed above the fixed header. Activation scrolls and
focuses the panel without submitting or changing state. The shared Document
wrapper renders the route's html lang and no-translate markers; do not split
root layouts by language. See [the navigation guide](home-navigation-and-document-language-2026-11-06.md).
