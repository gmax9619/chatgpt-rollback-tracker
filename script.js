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
  element("announced").textContent = "Since " + formatDate(data.announcedOn) + " UTC";
  const updateDays = () => {
    const days = Math.max(0, Math.floor(Date.now() / 86400000) - Math.floor(utcDate(data.announcedOn).getTime() / 86400000));
    element("days").textContent = Number.isFinite(days) ? days : "—";
  };
  updateDays();
  setInterval(updateDays, 60 * 1000);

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
