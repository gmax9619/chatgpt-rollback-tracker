"use strict";
const element = (id) => document.getElementById(id);
function safeLink(url) {
  try { const parsed = new URL(url); return parsed.protocol === "https:" ? parsed.href : null; }
  catch { return null; }
}
function addLink(parent, label, url, className) {
  const href = safeLink(url);
  if (!href) return;
  const link = document.createElement("a");
  link.href = href;
  link.className = className;
  link.textContent = label + " ↗";
  parent.append(link);
}
function makeElement(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}
function utcDate(date) {
  return new Date(date + "T00:00:00Z");
}
function formatDate(date) {
  return new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" }).format(utcDate(date));
}
function render(data) {
  const states = { "not-reversed": "NO.", reversed: "YES.", partial: "PARTIAL.", unknown: "UNKNOWN." };
  const state = Object.hasOwn(states, data.status) ? data.status : "unknown";
  element("status").dataset.state = state;
  element("status-label").textContent = states[state];
  element("status-detail").textContent = data.summary;
  element("reviewed").textContent = formatDate(data.reviewedOn) + " (UTC)";
  element("rollout").textContent = data.plusRollout;
  element("rollout-note").textContent = data.plusRolloutNote;
  element("announced").textContent = "Reference: " + formatDate(data.announcedOn) + " UTC";
  const updateElapsed = () => {
    const minutes = Math.floor(Math.max(0, Date.now() - utcDate(data.announcedOn).getTime()) / 60000);
    element("days").textContent = Number.isFinite(minutes)
      ? Math.floor(minutes / 1440) + "d " + String(Math.floor(minutes / 60) % 24).padStart(2, "0") + "h " + String(minutes % 60).padStart(2, "0") + "m"
      : "—";
  };
  updateElapsed();
  setInterval(updateElapsed, 1000);
  renderPolicy(data);
  renderCommunity(data.community);

  for (const event of [...data.events].sort((a,b) => b.date.localeCompare(a.date))) {
    const article = document.createElement("article");
    article.className = "event";
    article.dataset.kind = event.kind;
    const head = document.createElement("div");
    head.className = "event-head";
    const time = makeElement("time", formatDate(event.date));
    time.dateTime = event.date;
    head.append(time, makeElement("span", event.kind === "official" ? "Official" : "Community report", "tag"));
    article.append(head, makeElement("h3", event.title), makeElement("p", event.description));
    addLink(article, "Read source", event.url, "source-link");
    element("events").append(article);
  }
  for (const source of data.sources) {
    const item = document.createElement("div");
    item.className = "source";
    addLink(item, source.name, source.url, "source-link");
    item.append(makeElement("small", source.description));
    element("source-list").append(item);
  }
}
function setTag(id, text, tone) {
  const tag = element(id);
  tag.textContent = text;
  tag.dataset.tone = tone || "";
}
function renderPolicy(data) {
  element("policy-review").textContent = "Reviewed " + formatDate(data.reviewedOn);
  const list = element("policy-facts");
  list.replaceChildren();
  for (const fact of data.policyFacts || []) {
    const item = makeElement("article", "", "fact");
    item.append(makeElement("span", fact.label, "eyebrow"), makeElement("strong", fact.value), makeElement("p", fact.detail));
    list.append(item);
  }
}
function renderCommunity(data) {
  if (!data) return;
  element("community-review").textContent = "Snapshot " + formatDate(data.reviewedOn);
  element("pulse-summary").textContent = data.summary;
  element("pulse-note").textContent = data.note;
  const list = element("community-posts");
  list.replaceChildren();
  for (const post of data.posts || []) {
    const card = makeElement("article", "", "post");
    const meta = makeElement("div", "", "post-meta");
    const tag = makeElement("span", post.theme, "tag");
    tag.dataset.tone = post.tone === "critical" ? "critical" : "";
    meta.append(makeElement("span", post.platform + " · " + formatDate(post.date)), tag);
    const bottom = makeElement("div", "", "post-bottom");
    if (Number.isInteger(post.score)) bottom.append(makeElement("span", "↑ " + post.score.toLocaleString("en") + " score at review", "score"));
    addLink(bottom, "Read discussion", post.url, "source-link");
    card.append(meta, makeElement("h3", post.title), makeElement("p", post.description), bottom);
    list.append(card);
  }
}
const MONITOR_URL = "https://raw.githubusercontent.com/gmax9619/chatgpt-rollback-tracker/monitor-data/monitor.json";
const MONITOR_INTERVAL = 5 * 60 * 1000;
function formatTimestamp(value) {
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? new Intl.DateTimeFormat("en", {
    dateStyle: "medium", timeStyle: "short", timeZone: "UTC"
  }).format(date) + " UTC" : "Unknown time";
}
function renderMonitor(data) {
  if (data.schema !== 1 || !data.policy || !data.community) throw new Error("Invalid monitor format");
  const checked = Date.parse(data.checkedAt);
  if (!Number.isFinite(checked)) {
    element("monitor-value").textContent = "Awaiting check";
    element("monitor-hero").textContent = "Automatic check pending";
    element("monitor-explanation").textContent = "The monitoring feed is ready; the first scheduled result has not been published.";
    return;
  }
  const stale = Date.now() - checked > 2 * 60 * 60 * 1000;
  const state = data.policy.state;
  const good = state === "matched" && !stale;
  const label = stale ? "Check stale" : state === "matched" ? "Wording present" : state === "review" ? "Review needed" : "Check unavailable";
  element("monitor-value").textContent = label;
  element("monitor-time").textContent = formatTimestamp(data.checkedAt);
  element("monitor-hero").textContent = "Automatic check: " + label;
  element("monitor-hero").dataset.tone = good ? "good" : "warning";
  setTag("monitor-state", label, good ? "good" : "warning");
  element("monitor-explanation").textContent = stale
    ? "The latest published check is over two hours old. Do not treat it as a current result."
    : state === "matched" ? "Expected shared-allowance and Instant-chat policy wording was found. The editorial status above remains a separate verification."
    : "One or more source checks need attention. This does not establish a rollback; the main status is the last editorial review.";
  const checks = element("source-checks");
  checks.replaceChildren();
  for (const source of data.policy.sources || []) {
    const item = makeElement("div", "", "check-row");
    const body = makeElement("div", "");
    addLink(body, source.name, source.url, "source-link");
    const missing = Array.isArray(source.missing) ? source.missing : [];
    body.append(makeElement("small", missing.length ? "Missing: " + missing.join(", ") : source.state === "matched" ? "Expected wording found" : "Source could not be checked"));
    const tag = makeElement("span", source.state === "matched" ? "Matched" : source.state === "review" ? "Review" : "Unavailable", "tag");
    tag.dataset.tone = source.state === "matched" ? "good" : "warning";
    item.append(body, tag);
    checks.append(item);
  }
  const community = data.community;
  const list = element("issue-list");
  list.replaceChildren();
  if (community.state !== "ok") {
    setTag("issue-count", "Unavailable", "warning");
    element("issue-note").textContent = "The latest automatic issue search could not be completed. No issue count is inferred.";
    return;
  }
  setTag("issue-count", String(community.total) + (community.incomplete ? "+ indexed matches" : " matches"), stale ? "warning" : "");
  element("issue-note").textContent = "Since " + community.since + " (UTC) · latest " + community.issues.length + " results · checked " + formatTimestamp(data.checkedAt) + (stale ? " · stale" : "") + ".";
  const href = safeLink(community.searchUrl);
  if (href) element("issue-search").href = href;
  if (!community.issues.length) list.append(makeElement("p", "No matching issues returned by this search.", "muted"));
  for (const issue of community.issues) {
    const row = makeElement("div", "", "check-row");
    const body = makeElement("div", "");
    addLink(body, issue.title, issue.url, "source-link");
    body.append(makeElement("small", "#" + issue.number + " · " + formatDate(issue.createdAt.slice(0, 10)) + " · " + issue.comments + " comments"));
    row.append(body, makeElement("span", issue.state === "closed" ? "Closed" : "Open", "tag"));
    list.append(row);
  }
}
let lastMonitor = null;
async function loadMonitor() {
  try {
    const response = await fetch(MONITOR_URL, { cache: "no-cache", signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error("HTTP " + response.status);
    const data = await response.json();
    renderMonitor(data);
    lastMonitor = data;
  } catch (error) {
    console.warn("Monitor feed unavailable:", error);
    if (lastMonitor && lastMonitor.checkedAt) renderMonitor(lastMonitor);
    else {
      element("monitor-value").textContent = "Feed unavailable";
      element("monitor-time").textContent = "See GitHub Actions for run status.";
      element("monitor-explanation").textContent = "The monitoring feed could not be loaded. The last editorial review is still shown above.";
    }
    element("monitor-hero").textContent = "Automatic feed unavailable";
    element("monitor-hero").dataset.tone = "warning";
    setTag("monitor-state", "Feed unavailable", "warning");
  }
}
async function load() {
  try {
    const response = await fetch("./data/status.json", { cache: "no-cache" });
    if (!response.ok) throw new Error("HTTP " + response.status);
    render(await response.json());
  } catch (error) {
    console.error("Could not load tracker data:", error);
    element("status-label").textContent = "UNKNOWN.";
    element("status").dataset.state = "unknown";
    element("status-detail").textContent = "Tracker data could not be loaded. Please check the official usage policy directly.";
    addLink(element("source-list"), "Official shared usage policy", "https://help.openai.com/en/articles/20001625-understanding-chatgpt-and-codex-shared-usage-limits", "source-link");
  }
}
element("share").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(window.location.href.split("#")[0]);
    element("share-feedback").textContent = "Link copied.";
  } catch {
    element("share-feedback").textContent = "Copy the address from your browser.";
  }
});
load();
loadMonitor();
setInterval(loadMonitor, MONITOR_INTERVAL);
