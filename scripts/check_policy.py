"""Publish a lightweight policy-language check and public Codex issue search.

No external dependencies. The feed is machine-generated evidence, not an
editorial judgment about whether OpenAI has reversed its policy.
"""
from datetime import datetime, timedelta, timezone
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request, urlopen
import hashlib
import json
import os
import re
import sys


BLOCK_TAGS = {"article", "main", "section", "div", "p", "li", "h1", "h2", "h3", "h4", "tr", "br"}


class VisibleText(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.parts = []
        self.hidden = 0

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style", "noscript"):
            self.hidden += 1
        elif tag in BLOCK_TAGS and not self.hidden:
            self.parts.append("\n")

    def handle_endtag(self, tag):
        if tag in ("script", "style", "noscript") and self.hidden:
            self.hidden -= 1
        elif tag in BLOCK_TAGS and not self.hidden:
            self.parts.append("\n")

        elif tag in ("td", "th") and not self.hidden:
            self.parts.append(" ")

    def handle_data(self, data):
        if not self.hidden:
            self.parts.append(data)

    def text(self):
        return " ".join(self.blocks())

    def blocks(self):
        text = "".join(self.parts).lower().replace("’", "'")
        return [" ".join(block.split()) for block in text.splitlines() if block.strip()]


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
            "Instant exclusion": r"text repl(?:y|ies) on instant (?:doesn't|don't|does not|do not) count",
        },
    ),
    (
        "Official release notes",
        "https://help.openai.com/en/articles/6825453-chatgpt-release-notes",
        {"page title": r"chatgpt release notes"},
    ),
    (
        "Chat and Work announcement",
        "https://learn.chatgpt.com/docs/whats-new/chat-and-work",
        {"shared allowance": r"chatgpt and codex.{0,40}share.{0,30}usage allowance"},
    ),
]

WATCH_NAMES = {"Official release notes", "Chat and Work announcement"}
RELEVANT = re.compile(
    r"(?:shared|combined|separate|independent|restor\w*|revers\w*|rollback|unif\w*)"
    r".{0,60}(?:usage|allowance|quotas?|limits?)"
    r"|(?:usage|allowance|quotas?|limits?).{0,60}"
    r"(?:shared|combined|separate|independent|restor\w*|revers\w*|rollback)"
    r"|(?:chatgpt and codex|chat and work).{0,100}(?:usage|allowance|limits?)"
    r"|(?:weekly only|five.hour and weekly)"
    r"|(?:instant.{0,80}(?:allowance|unlimited|count)|(?:five.hour|weekly).{0,80}(?:allowance|limit))"
)
# Hash policy-related text only; navigation and relative update timestamps are ignored.
def fingerprint(blocks):
    relevant = [block for block in blocks if RELEVANT.search(block)]
    return hashlib.sha256("\n".join(relevant).encode("utf-8")).hexdigest()


def read_url(url, headers=None):
    common = {
        "User-Agent": "RollbackTracker/0.2 (independent public source monitor)",
        "Accept-Language": "en",
    }
    request = Request(url, headers={**common, **(headers or {})})
    with urlopen(request, timeout=25) as response:
        body = response.read(12_000_001)
        if len(body) > 12_000_000:
            raise ValueError("Source exceeds size limit")
        return body.decode("utf-8", "replace")


def policy_check(now, previous=None, reviewed_at="", editorial_status="not-reversed"):
    sources = []
    previous_by_url = {item["url"]: item for item in (previous or {}).get("sources", [])}
    timestamp = now.isoformat(timespec="seconds").replace("+00:00", "Z")
    for name, url, patterns in SOURCES:
        old = previous_by_url.get(url, {})
        entry = {"name": name, "url": url, "state": "unavailable", "missing": [],
                 "mode": "watch" if name in WATCH_NAMES else "check", "reason": "unavailable"}
        # Keep the last good baseline and any pending change through outages.
        for key in ("fingerprint", "changedAt"):
            if old.get(key):
                entry[key] = old[key]
        try:
            parser = VisibleText()
            parser.feed(read_url(url))
            content = parser.text()
            if len(content) < 200:
                raise ValueError("Insufficient page text")
            # Once a reversal/partial reversal is editorially verified, the old
            # shared-policy wording is no longer a required assertion.
            watched_only = name in WATCH_NAMES or editorial_status in ("reversed", "partial")
            entry["mode"] = "watch" if watched_only else "check"
            required = {label: pattern for label, pattern in patterns.items()
                        if editorial_status not in ("reversed", "partial") or label == "page title"}
            entry["missing"] = [label for label, pattern in required.items()
                                if not re.search(pattern, content)]
            current = fingerprint(parser.blocks())
            if old.get("fingerprint") and old["fingerprint"] != current:
                entry["changedAt"] = timestamp
            elif entry.get("changedAt") and reviewed_at >= entry["changedAt"]:
                entry.pop("changedAt")
            entry["fingerprint"] = current
            if entry["missing"]:
                entry.update(state="review", reason="missing")
            elif entry.get("changedAt"):
                entry.update(state="review", reason="changed")
            else:
                entry.update(state="matched", reason="watched" if watched_only else "matched")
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
    output = Path(sys.argv[1] if len(sys.argv) > 1 else "monitor.json")
    previous = json.loads(output.read_text(encoding="utf-8")) if output.exists() else {}
    editorial = json.loads((Path(__file__).resolve().parents[1] / "data/status.json").read_text(encoding="utf-8"))
    feed = {
        "schema": 1,
        "checkedAt": now.isoformat(timespec="seconds").replace("+00:00", "Z"),
        "policy": policy_check(now, previous.get("policy"), editorial.get("reviewedAt", ""), editorial.get("status", "unknown")),
        "community": community_check(now),
    }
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
