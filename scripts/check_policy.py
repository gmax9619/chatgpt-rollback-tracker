"""Publish a lightweight policy-language check and public Codex issue search.

No external dependencies. The feed is machine-generated evidence, not an
editorial judgment about whether OpenAI has reversed its policy.
"""
from datetime import datetime, timedelta, timezone
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request, urlopen
import json
import os
import re
import sys


class VisibleText(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.parts = []
        self.hidden = 0

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style", "noscript"):
            self.hidden += 1

    def handle_endtag(self, tag):
        if tag in ("script", "style", "noscript") and self.hidden:
            self.hidden -= 1

    def handle_data(self, data):
        if not self.hidden:
            self.parts.append(data)

    def text(self):
        return " ".join(" ".join(self.parts).lower().replace("’", "'").split())


SOURCES = [
    (
        "Shared usage policy",
        "https://help.openai.com/en/articles/20001625-understanding-chatgpt-and-codex-shared-usage-limits",
        {
            "shared allowance": r"usage allowance.{0,90}shared across chatgpt and codex",
            "Instant exclusion": r"(?:instant.{0,120}(?:don't count toward|don't draw on|does not count toward|doesn't count toward)|(?:don't count toward|don't draw on|does not count toward|doesn't count toward).{0,90}instant)",
            "Plus included": r"plus.{0,90}pro.{0,90}business",
        },
    ),
    (
        "Usage guidance",
        "https://help.openai.com/en/articles/20001516-managing-usage-with-gpt-6-astra-in-chatgpt-and-codex",
        {
            "shared allowance": r"chatgpt and codex share one included allowance|with shared usage.{0,150}same allowance",
            "Plus rollout": r"rolling out shared usage to plus",
            "Instant exclusion": r"text reply on instant doesn't count",
        },
    ),
]


def read_url(url, headers=None):
    common = {
        "User-Agent": "RollbackTracker/0.2 (independent public source monitor)",
        "Accept-Language": "en",
    }
    request = Request(url, headers={**common, **(headers or {})})
    with urlopen(request, timeout=25) as response:
        return response.read(3_000_000).decode("utf-8", "replace")


def policy_check():
    sources = []
    for name, url, patterns in SOURCES:
        entry = {"name": name, "url": url, "state": "unavailable", "missing": []}
        try:
            parser = VisibleText()
            parser.feed(read_url(url))
            content = parser.text()
            entry["missing"] = [label for label, pattern in patterns.items()
                                if not re.search(pattern, content)]
            entry["state"] = "review" if entry["missing"] else "matched"
        except Exception as exc:
            print(f"Source unavailable: {name}: {type(exc).__name__}")
        sources.append(entry)
    states = {item["state"] for item in sources}
    state = "matched" if states == {"matched"} else "unavailable" if states == {"unavailable"} else "review"
    return {"state": state, "sources": sources}


def community_check(now):
    since = max(now.date() - timedelta(days=7), datetime(2026, 12, 14).date()).isoformat()
    query = f'repo:openai/codex is:issue created:>={since} "shared usage"'
    search_url = "https://github.com/search?" + urlencode({"q": query, "type": "issues"})
    result = {"state": "unavailable", "since": since, "searchUrl": search_url, "issues": []}
    try:
        params = urlencode({"q": query, "sort": "created", "order": "desc", "per_page": 8})
        headers = {"Accept": "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28"}
        token = os.getenv("GITHUB_TOKEN")
        if token:
            headers["Authorization"] = "Bearer " + token
        payload = json.loads(read_url("https://api.github.com/search/issues?" + params, headers))
        if not isinstance(payload.get("total_count"), int) or not isinstance(payload.get("items"), list):
            raise ValueError("Unexpected issue search response")
        issues = [
            {
                "number": item["number"],
                "title": item["title"],
                "url": item["html_url"],
                "createdAt": item["created_at"],
                "state": item["state"],
                "comments": item["comments"],
            }
            for item in payload["items"]
        ]
        result.update(state="ok", total=payload["total_count"],
                      incomplete=bool(payload.get("incomplete_results")), issues=issues)
    except Exception as exc:
        print(f"Community search unavailable: {type(exc).__name__}")
    return result


def main():
    now = datetime.now(timezone.utc)
    feed = {
        "schema": 1,
        "checkedAt": now.isoformat(timespec="seconds").replace("+00:00", "Z"),
        "policy": policy_check(),
        "community": community_check(now),
    }
    output = Path(sys.argv[1] if len(sys.argv) > 1 else "monitor.json")
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(feed, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print("Policy:", feed["policy"]["state"])
    print("Community:", feed["community"]["state"])
    if feed["policy"]["state"] != "matched":
        print("::warning::Source language needs review; no rollback is inferred.")
    if feed["community"]["state"] != "ok":
        print("::warning::Public Codex issue search unavailable.")


if __name__ == "__main__":
    main()
