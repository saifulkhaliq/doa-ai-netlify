# Language changes preserve dhikr progress

User requirement recorded 2026-10-16: changing the interface language must leave
the reader on the same reading/page, rather than returning to page 1.

The Indonesian and English routes mount separate page instances. Component-only
state was therefore lost on navigation. Dhikr now keeps a validated, locale-neutral
session in `sessionStorage` under `doa-ai-dzikir-session-v1`. It stores the active
morning/evening session, a reading ID and fallback index per time, and repetition
counts. Existing reading preferences remain in their existing local-storage key.
If browser storage is unavailable, the shared hook retains an in-memory fallback.
No server data or account is required.

Reading IDs, not translated titles, resolve the restored page. A removed/filtered
ID falls back to an index bounded by the current list, and an empty list safely
resolves to 0. Text visibility and reading-mode changes do not reset the cursor.
Morning and evening each remember their last reading in the tab. Language changes
must never cause an implicit new reading session or clear repetition counts.

Required regression scenarios for locale/reader changes:

1. Morning, swipe, page 5: ID → EN → ID preserves the same reading, 5 / total,
   both navigation bars, enabled/disabled states, preferences and count.
2. Evening, swipe, a middle page: both language directions preserve evening and
   its own reading; selecting morning restores its separately saved cursor.
3. Shared readings hidden: language changes preserve the filtered reading and
   filtered page number. First/last page navigation stays correctly disabled.
4. A full reload restores the same tab's session. A removed ID or shorter/empty
   list never causes an out-of-range page or a crash.
5. Storage disabled: same-tab locale navigation still preserves session state
   through the hook's in-memory fallback. A full reload cannot preserve memory
   when all browser storage is unavailable.

Automated core tests cover validation, serialization/remount, stable IDs, separate
time cursors and stale/filtered bounds. Browser checks must cover actual route
navigation and storage hook wiring, not merely the pure cursor helper.
