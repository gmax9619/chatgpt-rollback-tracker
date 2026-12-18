"use strict";
const t = (key, values) => TrackerI18n.t(key, values);
const locale = () => TrackerI18n.locale();
let lastEditorial = null;
let lastMonitor = null;
let monitorInFlight = false;
let editorialLoadFailed = false;
let monitorLoadFailed = false;
let shareMessage = "";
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
  return new Intl.DateTimeFormat(locale(), { dateStyle: "medium", timeZone: "UTC" }).format(utcDate(date));
}
function updateElapsed() {
  if (!lastEditorial) return;
  const minutes = Math.floor(Math.max(0, Date.now() - utcDate(lastEditorial.announcedOn).getTime()) / 60000);
  element("days").textContent = Number.isFinite(minutes) ? t("{d}d {h}h {m}m", {
    d: Math.floor(minutes / 1440),
    h: String(Math.floor(minutes / 60) % 24).padStart(2, "0"),
    m: String(minutes % 60).padStart(2, "0")
  }) : "—";
}
const editorialStates = { "not-reversed": "NO.", reversed: "YES.", partial: "PARTIAL.", unknown: "UNKNOWN." };
function monitorAssessment(data, failed, now = Date.now()) {
  if (failed) return "failure";
  if (!data || data.schema !== 1 || !data.policy || !data.community) return "pending";
  const checked = Date.parse(data.checkedAt);
  if (!Number.isFinite(checked) || checked > now + 5 * 60 * 1000) return "pending";
  if (now - checked > 2 * 60 * 60 * 1000) return "stale";
  if (data.policy.state === "review") return "review";
  if (data.policy.state !== "matched") return "unavailable";
  // Older snapshots do not yet include all the new official watches.
  const sources = data.policy.sources || [];
  if (sources.length < 4 || sources.some(source => !source.fingerprint || source.state !== "matched")) return "pending";
  return "matched";
}
function hasPolicyReview(data, now = Date.now()) {
  const checked = Date.parse(data?.checkedAt);
  return data?.schema === 1 && Number.isFinite(checked) &&
    checked <= now + 5 * 60 * 1000 &&
    Array.isArray(data.policy?.sources) &&
    data.policy.sources.some(source => source.state === "review");
}
function renderHero() {
  if (editorialLoadFailed || !lastEditorial) return;
  const data = lastEditorial;
  const state = Object.hasOwn(editorialStates, data.status) ? data.status : "unknown";
  const assessment = monitorAssessment(lastMonitor, monitorLoadFailed);
  // Keep the editorial result visible when monitoring is delayed or unavailable.
  // An actual policy-change signal still requires review, even in a cached snapshot.
  const needsReview = hasPolicyReview(lastMonitor);
  element("status").dataset.state = needsReview ? "unknown" : state;
  element("status-label").textContent = t(needsReview ? "REVIEW." : editorialStates[state]);
  element("status-detail").textContent = t(data.summary);
  const notice = element("status-freshness");
  notice.hidden = assessment === "matched" && !needsReview;
  const reason = {
    pending:"Waiting for a complete automatic check.",
    stale:"Automatic check delayed.",
    failure:"The monitoring feed is unavailable.",
    unavailable:"Official sources are unavailable.",
    review:needsReview ? "" : "Some official source checks are incomplete."
  }[assessment];
  const past = t("Last verified: {state} ({date} UTC).", {state:t(editorialStates[state]),date:formatDate(data.reviewedOn)});
  const parts = [
    needsReview ? t("Official wording changed or needs review. A rollback has not been established.") : "",
    reason ? t(reason) : "",
    past
  ];
  notice.textContent = notice.hidden ? "" : parts.filter(Boolean).join(" ");
}
function render(data) {
  renderHero();
  element("reviewed").textContent = formatDate(data.reviewedOn) + " (UTC)";
  element("rollout").textContent = t(data.plusRollout);
  element("rollout-note").textContent = t(data.plusRolloutNote);
  element("announced").textContent = t("Reference: {date} UTC", {date:formatDate(data.announcedOn)});
  updateElapsed();
  renderPolicy(data);
  renderCommunity(data.community);

  element("events").replaceChildren();
  element("source-list").replaceChildren();
  for (const event of [...data.events].sort((a,b) => b.date.localeCompare(a.date))) {
    const article = document.createElement("article");
    article.className = "event";
    article.dataset.kind = event.kind;
    const head = document.createElement("div");
    head.className = "event-head";
    const time = makeElement("time", formatDate(event.date));
    time.dateTime = event.date;
    head.append(time, makeElement("span", t(event.kind === "official" ? "Official" : "Community report"), "tag"));
    article.append(head, makeElement("h3", t(event.title)), makeElement("p", t(event.description)));
    addLink(article, t("Read source"), event.url, "source-link");
    element("events").append(article);
  }
  for (const source of data.sources) {
    const item = document.createElement("div");
    item.className = "source";
    addLink(item, t(source.name), source.url, "source-link");
    item.append(makeElement("small", t(source.description)));
    element("source-list").append(item);
  }
}
function setTag(id, text, tone) {
  const tag = element(id);
  tag.textContent = text;
  tag.dataset.tone = tone || "";
}
function renderPolicy(data) {
  element("policy-review").textContent = t("Reviewed {date}", {date:formatDate(data.reviewedOn)});
  const list = element("policy-facts");
  list.replaceChildren();
  for (const fact of data.policyFacts || []) {
    const item = makeElement("article", "", "fact");
    item.append(makeElement("span", t(fact.label), "eyebrow"), makeElement("strong", t(fact.value)), makeElement("p", t(fact.detail)));
    list.append(item);
  }
}
function renderCommunity(data) {
  if (!data) return;
  element("community-review").textContent = t("Snapshot {date}", {date:formatDate(data.reviewedOn)});
  element("pulse-summary").textContent = t(data.summary);
  element("pulse-note").textContent = t(data.note);
  const list = element("community-posts");
  list.replaceChildren();
  for (const post of data.posts || []) {
    const card = makeElement("article", "", "post");
    const meta = makeElement("div", "", "post-meta");
    const tag = makeElement("span", t(post.theme), "tag");
    tag.dataset.tone = post.tone === "critical" ? "critical" : "";
    meta.append(makeElement("span", t(post.platform) + " · " + formatDate(post.date)), tag);
    const bottom = makeElement("div", "", "post-bottom");
    if (Number.isInteger(post.score)) bottom.append(makeElement("span", t("↑ {score} score at review", {score:post.score.toLocaleString(locale())}), "score"));
    addLink(bottom, t("Read discussion"), post.url, "source-link");
    card.append(meta, makeElement("h3", t(post.title)), makeElement("p", t(post.description)), bottom);
    list.append(card);
  }
}
const MONITOR_URL = "https://raw.githubusercontent.com/gmax9619/chatgpt-rollback-tracker/monitor-data/monitor.json";
const MONITOR_INTERVAL = 5 * 60 * 1000;
function formatTimestamp(value) {
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? new Intl.DateTimeFormat(locale(), {
    dateStyle: "medium", timeStyle: "short", timeZone: "UTC"
  }).format(date) + " UTC" : t("Unknown time");
}
function renderMonitor(data) {
  if (data.schema !== 1 || !data.policy || !data.community) throw new Error("Invalid monitor format");
  const checked = Date.parse(data.checkedAt);
  if (!Number.isFinite(checked)) {
    element("monitor-value").textContent = t("Awaiting check");
    element("monitor-hero").textContent = t("Automatic check pending");
    element("monitor-explanation").textContent = t("The monitoring feed is ready; the first scheduled result has not been published.");
    return;
  }
  const assessment = monitorAssessment(data, false);
  const stale = assessment === "stale";
  const good = assessment === "matched";
  const label = t(stale ? "Check stale" : assessment === "pending" ? "Awaiting check" : good ? "Wording present" : hasPolicyReview(data) ? "Review needed" : "Check unavailable");
  element("monitor-value").textContent = label;
  element("monitor-time").textContent = formatTimestamp(data.checkedAt);
  element("monitor-hero").textContent = t("Automatic check: {state} · {time}", {state:label,time:formatTimestamp(data.checkedAt)});
  element("monitor-hero").dataset.tone = good ? "good" : "warning";
  setTag("monitor-state", label, good ? "good" : "warning");
  element("monitor-explanation").textContent = t(stale
    ? "The latest published check is over two hours old. Do not treat it as a current result."
    : assessment === "pending" ? "Waiting for a complete automatic check."
    : good ? "Monitored sources passed the configured checks, with no unreviewed relevant text changes detected. This is not proof that every policy detail is unchanged."
    : "One or more source checks need attention. A rollback has not been established.");
  const checks = element("source-checks");
  checks.replaceChildren();
  for (const source of data.policy.sources || []) {
    const item = makeElement("div", "", "check-row");
    const body = makeElement("div", "");
    addLink(body, t(source.name), source.url, "source-link");
    const missing = Array.isArray(source.missing) ? source.missing : [];
    const detail = source.state === "unavailable" ? t("Source could not be checked")
      : missing.length ? t("Missing: {items}", {items:missing.map(x => t(x)).join(", ")})
      : source.reason === "changed" ? t("Relevant wording changed; human review required")
      : source.mode === "watch" ? t("Watched; no unreviewed change detected")
      : t("Expected wording found");
    body.append(makeElement("small", detail));
    if (source.changedAt) body.append(makeElement("small", t("Change detected: {time}", {time:formatTimestamp(source.changedAt)})));
    const tag = makeElement("span", t(source.state === "matched" ? source.mode === "watch" ? "Watched" : "Matched" : source.state === "review" ? "Review" : "Unavailable"), "tag");
    tag.dataset.tone = source.state === "matched" ? "good" : "warning";
    item.append(body, tag);
    checks.append(item);
  }
  const community = data.community;
  const list = element("issue-list");
  list.replaceChildren();
  if (community.state !== "ok") {
    setTag("issue-count", t("Unavailable"), "warning");
    element("issue-note").textContent = t("The latest automatic issue search could not be completed. No issue count is inferred.");
    return;
  }
  setTag("issue-count", t(community.incomplete ? "{n}+ indexed matches" : "{n} matches", {n:community.total.toLocaleString(locale())}), stale ? "warning" : "");
  element("issue-note").textContent = t("Since {since} (UTC) · latest {n} results · checked {checked}{stale}.", {since:formatDate(community.since),n:community.issues.length,checked:formatTimestamp(data.checkedAt),stale:stale?t(" · stale"):""});
  const href = safeLink(community.searchUrl);
  if (href) element("issue-search").href = href;
  if (!community.issues.length) list.append(makeElement("p", t("No matching issues returned by this search."), "muted"));
  for (const issue of community.issues) {
    const row = makeElement("div", "", "check-row");
    const body = makeElement("div", "");
    addLink(body, issue.title, issue.url, "source-link");
    body.append(makeElement("small", "#" + issue.number + " · " + formatDate(issue.createdAt.slice(0, 10)) + " · " + t("{n} comments", {n:issue.comments})));
    row.append(body, makeElement("span", t(issue.state === "closed" ? "Closed" : "Open"), "tag"));
    list.append(row);
  }
}
function renderMonitorFailure() {
  if (lastMonitor && lastMonitor.checkedAt) renderMonitor(lastMonitor);
  element("monitor-value").textContent = t("Feed unavailable");
  if (!lastMonitor || !lastMonitor.checkedAt) {
    element("monitor-time").textContent = t("See GitHub Actions for run status.");
  }
  element("monitor-explanation").textContent = t("The monitoring feed could not be loaded. Any source results still displayed are cached.");
  element("monitor-hero").textContent = t("Automatic feed unavailable");
  element("monitor-hero").dataset.tone = "warning";
  setTag("monitor-state", t("Feed unavailable"), "warning");
}
async function loadMonitor() {
  if (monitorInFlight) return;
  monitorInFlight = true;
  element("refresh-monitor").disabled = true;
  try {
    const response = await fetch(MONITOR_URL, { cache: "no-cache", credentials: "omit", referrerPolicy: "no-referrer", signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error("HTTP " + response.status);
    const data = await response.json();
    renderMonitor(data);
    lastMonitor = data;
    monitorLoadFailed = false;
  } catch (error) {
    console.warn("Monitor feed unavailable:", error);
    monitorLoadFailed = true;
    renderMonitorFailure();
  } finally {
    monitorInFlight = false;
    element("refresh-monitor").disabled = false;
    renderHero();
  }
}
function renderEditorialFailure() {
  element("status-freshness").hidden = true;
  element("status-freshness").textContent = "";
  element("status-label").textContent = t("UNKNOWN.");
  element("status").dataset.state = "unknown";
  element("status-detail").textContent = t("Tracker data could not be loaded. Please check the official usage policy directly.");
  element("source-list").replaceChildren();
  addLink(element("source-list"), t("Official shared usage policy"), "https://help.openai.com/en/articles/20001625-understanding-chatgpt-and-codex-shared-usage-limits", "source-link");
}
async function load() {
  try {
    const response = await fetch("./data/status.json", { cache: "no-cache" });
    if (!response.ok) throw new Error("HTTP " + response.status);
    lastEditorial = await response.json();
    editorialLoadFailed = false;
    render(lastEditorial);
  } catch (error) {
    console.error("Could not load tracker data:", error);
    editorialLoadFailed = true;
    renderEditorialFailure();
  }
}
document.addEventListener("tracker:languagechange", () => {
  if (editorialLoadFailed) renderEditorialFailure();
  else if (lastEditorial) render(lastEditorial);
  if (monitorLoadFailed) renderMonitorFailure();
  else if (lastMonitor) renderMonitor(lastMonitor);
  renderHero();
  if (shareMessage) element("share-feedback").textContent = t(shareMessage);
});
element("share").addEventListener("click", async () => {
  try {
    const shareURL = new URL(window.location.href);
    shareURL.search = "";
    shareURL.hash = "";
    await navigator.clipboard.writeText(shareURL.href);
    shareMessage = "Link copied.";
    element("share-feedback").textContent = t(shareMessage);
  } catch {
    shareMessage = "Copy the address from your browser.";
    element("share-feedback").textContent = t(shareMessage);
  }
});
element("refresh-monitor").addEventListener("click", loadMonitor);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) loadMonitor();
});
load();
loadMonitor();
setInterval(loadMonitor, MONITOR_INTERVAL);
setInterval(updateElapsed, 1000);
// Re-evaluate freshness even when network requests fail or timers resume after sleep.
setInterval(() => {
  if (monitorLoadFailed) renderMonitorFailure();
  else if (lastMonitor) renderMonitor(lastMonitor);
  renderHero();
}, 60000);
