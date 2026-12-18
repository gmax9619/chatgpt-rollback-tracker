# ChatGPT Rollback Tracker

An independent, open-source tracker for changes to the shared ChatGPT and Codex usage policy. It is not affiliated with OpenAI.

## Website

https://gmax9619.github.io/chatgpt-rollback-tracker/

## Development

No build step or external frontend dependencies.

```sh
python3 -m http.server 8000
```

Open http://localhost:8000. Use a local HTTP server rather than opening the HTML file directly because the browser fetches JSON.

- `index.html`: structure
- `style.css`: responsive layout
- `script.js`: renders data, the elapsed reference clock, and refreshes the monitor feed every five minutes
- `data/status.json`: editorial policy state, dates, policy facts, linked timeline, sources, and curated community highlights

## Editorial policy

Update `data/status.json` only after checking the linked official sources. Allowed states: `not-reversed`, `reversed`, `partial`, `unknown`. Use UTC calendar dates. Do not infer a reversal from a reset or a community post alone; clearly label community reports. The site distinguishes the last editorial review from the last automated check. The elapsed clock uses 00:00 UTC on the announcement date as a reference; it does not claim an exact start time for a staged rollout. Do not publish account details, secrets, or unverified cancellation totals.

## Automated source checks

The scheduled workflow runs a dependency-free Python script, scheduled every 15 minutes (actual execution can be delayed by GitHub). It checks selected policy phrases and hashes policy-related text passages in four official sources: two help articles, release notes and the Chat and Work announcement. It searches the public Codex issue tracker for issues created within the trailing seven calendar days (no earlier than the announcement) containing "shared usage". Search matches include both complaints and questions; this is not a count of verified bugs or users.

The workflow writes its results, including timestamps and errors, to `monitor.json` on the separate `monitor-data` branch. The website reads that public JSON directly and refreshes it every five minutes, when the tab becomes visible, or when the refresh button is pressed. This button reads the published feed, not the official websites. This avoids dependence on Pages rebuilding for bot commits: GitHub Pages publishes the main branch only. GitHub Actions schedules may be delayed; results older than two hours are marked stale. The workflow uses the repository's temporary GitHub token, not a personal access token. A workflow success means the snapshot was published, not that all sources matched.

Missing phrases, detected changes or unavailable sources are not proof of a rollback. The first successful read establishes a baseline. Later changes in relevant text remain flagged until a human reviews the official sources and updates `reviewedAt` (UTC ISO timestamp) and `reviewedOn` (UTC date) in `data/status.json`; a new detection after that review remains pending. The headline retains the last verified editorial status when automatic checks are delayed, incomplete or unavailable, with a visible warning and its review date. A detected policy change or missing expected wording remains REVIEW until resolved, including when the detected signal becomes stale or the feed is temporarily unavailable. UNKNOWN is reserved for missing or unknown editorial data. The workflow never overwrites the editorial status. Only a human-confirmed policy reversal can set the editorial status to reversed. After an editorially confirmed partial or full reversal, the old shared-usage assertions are no longer required; relevant text changes are still monitored. The text monitor can miss changes stated elsewhere or implemented without documentation. Run `python3 -m unittest discover -s scripts -p 'test_*.py'` locally.

## Community highlights

The Reddit and developer community posts are manually reviewed editorial examples, with score snapshots and dates. They are not a random sample, and their scores do not establish the number of affected users or overall cancellation rates. Add or refresh examples by editing the community object in `data/status.json`, always linking the original post and recording the review date. The live Codex issue search is separate. Reddit live collection would require a supported API integration; it is not enabled.

Review and push editorial and UI changes to main to publish the site.

## Community wishes

The prayer button uses the public [Abacus counter API](https://v2.jasoncameron.dev/abacus/) at `gmax9619.github.io-chatgpt-rollback-tracker/wishes-v1`. Reading the count never increments it; only an explicit button click calls the hit endpoint. The count is shared among visitors and refreshed once per minute on an active tab. Every explicit click adds a wish, including repeat clicks; rapid clicks are queued and sent in order. The API provider's rate limits still apply. This is a lighthearted community counter, not a secure poll: the public API can be called directly. No sign-in or personal details are requested, and requests omit credentials and referrer. The service receives ordinary network metadata such as IP addresses and has its own availability and retention limits. No developer token is stored in the frontend. If the service fails, the site shows an unavailable count rather than inventing a value.

`wish.js` contains the counter UI and networking. To test writes, use a separate test namespace or stub the fetch response; do not inflate the public count.

## Privacy and security

The site uses a restrictive Content Security Policy and suppresses referrers. Shared links omit query parameters and fragments. Public monitoring requests omit credentials. The shared counter and GitHub still receive ordinary network metadata; no visitor account or personal token is required.

## Languages

English is the default, with Korean and Japanese available in the header selector. The active choice is remembered in local storage (or for the current session where storage is unavailable). UI and curated content use the translation dictionary in `i18n.js`; the English `data/status.json` remains the canonical editorial file. When updating editorial copy, add its exact English string and Korean/Japanese translations to the dictionary. Untranslated new content falls back to English. Automatically fetched GitHub issue titles remain in their original language, while date, count, status, and surrounding labels are localized. Language changes re-render cached data, not the network request or wish counter state.
