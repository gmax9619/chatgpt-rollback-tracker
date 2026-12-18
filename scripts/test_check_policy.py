import unittest
from datetime import datetime, timedelta, timezone
from unittest.mock import patch

from check_policy import policy_check, SOURCES, VisibleText, fingerprint

NOW = datetime(2026, 12, 18, 12, tzinfo=timezone.utc)
PAGES = [
    "Plus, Pro and Business usage allowance is shared across ChatGPT and Codex. "
    "Chats on Instant don't count toward your allowance.",
    "ChatGPT and Codex share one included allowance. A text reply on Instant doesn't count.",
    "ChatGPT release notes",
    "ChatGPT and Codex now share a usage allowance.",
]
URLS = [item[1] for item in SOURCES]


def html(content):
    return "<html><article><p>" + content + "</p><p>" + "Unrelated content. " * 20 + "</p></article></html>"


class MonitorTests(unittest.TestCase):
    def check(self, pages, at=NOW, previous=None, reviewed="", editorial="not-reversed"):
        def read(url):
            content = pages[URLS.index(url)]
            if content is None:
                raise OSError("offline")
            return html(content)
        with patch("check_policy.read_url", side_effect=read):
            return policy_check(at, previous, reviewed, editorial)

    def test_first_baseline_and_unchanged(self):
        first = self.check(PAGES)
        self.assertEqual(first["state"], "matched")
        self.assertEqual(len(first["sources"]), 4)
        self.assertEqual(self.check(PAGES, NOW + timedelta(minutes=15), first)["state"], "matched")

    def test_new_release_note_and_pending_review(self):
        first = self.check(PAGES)
        changed = PAGES.copy()
        changed[2] += ". Separate usage limits are being restored."
        second = self.check(changed, NOW + timedelta(minutes=15), first)
        self.assertEqual(second["state"], "review")
        self.assertEqual(second["sources"][2]["reason"], "changed")
        third = self.check(changed, NOW + timedelta(minutes=30), second)
        self.assertEqual(third["state"], "review")
        self.assertEqual(self.check(changed, NOW + timedelta(hours=1), third,
                                    "2026-12-18T12:40:00Z")["state"], "matched")

    def test_missing_policy_phrase(self):
        changed = PAGES.copy()
        changed[0] = "Plus, Pro and Business have separate allowances."
        result = self.check(changed)
        self.assertEqual(result["state"], "review")
        self.assertIn("shared allowance", result["sources"][0]["missing"])

    def test_confirmed_reversal_can_be_displayed(self):
        changed = PAGES.copy()
        changed[0] = "Plus, Pro and Business have separate allowances."
        first = self.check(PAGES)
        second = self.check(changed, NOW + timedelta(minutes=15), first)
        self.assertEqual(second["state"], "review")
        result = self.check(changed, NOW + timedelta(minutes=30), second,
                            "2026-12-18T12:20:00Z", "reversed")
        self.assertEqual(result["state"], "matched")
        self.assertEqual(result["sources"][0]["mode"], "watch")

    def test_outage_retains_baseline(self):
        first = self.check(PAGES)
        missing = PAGES.copy()
        missing[2] = None
        second = self.check(missing, NOW + timedelta(minutes=15), first)
        self.assertEqual(second["state"], "review")
        self.assertEqual(second["sources"][2]["fingerprint"], first["sources"][2]["fingerprint"])
        self.assertEqual(self.check([None]*4)["state"], "unavailable")
        self.assertEqual(self.check(PAGES, NOW + timedelta(minutes=30), second)["state"], "matched")

    def test_markup_and_unrelated_timestamp(self):
        parser = VisibleText()
        parser.feed("<p>Shared <b>usage</b> limits.</p><script>separate usage limits</script><p>Updated yesterday</p>")
        self.assertEqual(fingerprint(parser.blocks()), fingerprint(["shared usage limits."]))
