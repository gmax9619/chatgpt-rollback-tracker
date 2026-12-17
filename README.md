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
- `script.js`: renders the data and UTC calendar-day counter
- `data/status.json`: editorial policy state, dates, linked timeline and sources

## Editorial policy

Update `data/status.json` only after checking the linked official sources. Allowed states: `not-reversed`, `reversed`, `partial`, `unknown`. Use UTC calendar dates. Do not infer a reversal from a reset or a community post alone; clearly label community reports. Site displays the last editorial review, not the last automated check. Do not publish account details, secrets, or unverified cancellation totals.

## Automated source checks

The scheduled workflow runs a small dependency-free Python script to check for selected policy language on public official sources. If a source is unavailable or expected language is missing, it fails for manual review. It cannot conclusively determine whether or when a policy changed. Check the Actions tab, and run the workflow manually when needed. The workflow does not overwrite the editorial status.

GitHub Pages publishes the main branch. Review and push changes to publish updated status.
