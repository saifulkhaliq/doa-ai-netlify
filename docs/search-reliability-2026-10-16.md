# Search reliability review — 2026-10-16

## Evidence and confirmed defects

- Production usage records for the preceding 24 hours contained 23 successful
  AI selections (average 13,170 ms, maximum 25,106 ms) and one recorded timeout
  at 15,030 ms. These describe provider calls, not all HTTP requests.
- One production browser search returned HTTP 200 JSON. The particular historical
  gateway responses behind the user's reports were not captured; do not claim a
  specific hosting timeout was reproduced in production.
- HomeSearchContext previously called response.json() before checking status,
  then mapped every thrown error to the connection/offline copy. An HTML gateway
  error, malformed response or truncated JSON therefore had that same message.
- No browser request deadline existed. AI could use 45 seconds after corpus
  retrieval; a slow first provider could consume the entire failover budget.
- A successful but malformed/empty result could be accepted as a blank result view.

## Fix

The browser validates response status and result shape, distinguishes offline,
network, timeout, input and service/format failures, and limits the initial
request to 35 seconds. Only a failed request can trigger one 12-second recovery
request with mode=langsung. This bypasses AI while using the same current
publication-gated corpus, input validation and honest lexical-fallback notice.
It does not re-run a paid AI selection. Confirmed no-match and input errors do
not trigger recovery. Caller cancellation never starts recovery or changes the
newer request's UI. Situation text stays in shared in-memory state.

The server subtracts corpus/settings time from a 28-second application budget
before AI selection. Multiple providers reserve part of the remaining budget
for failover. Prompt semantics, model reasoning settings and the complete
approved candidate catalog remain unchanged. Provider failure/exception returns
the existing honest fallback. A retry button retains the user's situation.

The old 10/26-second Netlify comment was outdated. Current platform reference:
https://docs.netlify.com/build/functions/configuration/ (synchronous limit 60s).
The application budget is deliberately lower; it is not a claim about a custom
execution limit configured on this particular site.

## Verification

Core regressions cover HTML 502/504, malformed JSON and invalid/empty result
shapes, exactly one direct recovery, actual offline versus network errors,
400 without recovery, persistent service failure, no-match without recovery,
client timeout, caller cancellation, direct mode without any AI call, and slow
primary-provider failover. Existing publication/content/session checks pass.
Lint and production build pass.

Browser checks against the local production build intercepted only /api/doa:
an HTML 504 triggered mode=langsung and real corpus results; two HTML 503s
showed service trouble rather than offline. The retained situation and retry
button recovered results when interception was removed. No production failure
was injected; all browser interception was cleared after testing.
