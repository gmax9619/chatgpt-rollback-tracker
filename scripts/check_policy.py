"""Lightweight source-language check, not a policy classifier."""
from html.parser import HTMLParser
from urllib.request import Request, urlopen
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
        "https://help.openai.com/en/articles/20001625-understanding-chatgpt-and-codex-shared-usage-limits",
        [r"plus.{0,90}pro.{0,90}business", r"usage allowance.{0,90}shared across chatgpt and codex"],
    ),
    (
        "https://learn.chatgpt.com/docs/whats-new/chat-and-work",
        [r"chatgpt and codex.{0,30}share a usage allowance"],
    ),
]


def main():
    needs_review = False
    for url, patterns in SOURCES:
        print(f"Source: {url}")
        try:
            request = Request(url, headers={"User-Agent": "RollbackTracker/0.1 (independent policy monitor)", "Accept-Language": "en"})
            with urlopen(request, timeout=25) as response:
                parser = VisibleText()
                parser.feed(response.read(3_000_000).decode("utf-8", "replace"))
            content = parser.text()
            missing = [pattern for pattern in patterns if not re.search(pattern, content)]
            if missing:
                print("REVIEW NEEDED: expected language not found:", missing)
                needs_review = True
            else:
                print("Expected shared-usage wording present.")
        except Exception as exc:
            print("REVIEW NEEDED: source check failed:", exc)
            needs_review = True
    print("A missing phrase or fetch error does not establish a policy reversal.")
    return int(needs_review)


if __name__ == "__main__":
    sys.exit(main())
