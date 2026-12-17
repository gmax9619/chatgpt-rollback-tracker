"use strict";

// Community wishes are a shared, public counter. No account or API key is needed.
// Only the user's explicit button click calls /hit. Refreshes use /get.
(() => {
  const endpoint = "https://abacus.jasoncameron.dev";
  const counterPath = "gmax9619.github.io-chatgpt-rollback-tracker/wishes-v1";
  const storageKey = "rollback-tracker:wish-day:v1";
  const $ = (id) => document.getElementById(id);
  const count = $("wish-count");
  const button = $("wish-button");
  const label = $("wish-button-label");
  const feedback = $("wish-feedback");
  const refresh = $("wish-refresh");
  let pending = false;
  let readPending = false;
  let available = false;
  let lastDay = "";
  let requestVersion = 0;
  let retryAfter = 0;

  function utcDay() { return new Date().toISOString().slice(0, 10); }
  function storedDay() {
    try { return localStorage.getItem(storageKey) || ""; }
    catch { return ""; }
  }
  function alreadyWished() { return lastDay === utcDay() || storedDay() === utcDay(); }
  function note(message, tone = "") {
    feedback.textContent = message;
    feedback.dataset.tone = tone;
  }
  function updateButton() {
    const wished = alreadyWished();
    button.disabled = pending || wished || !available || Date.now() < retryAfter;
    refresh.disabled = pending || readPending;
    label.textContent = pending ? "Sending wish…" : wished ? "Wish sent today" : !available ? "Counter unavailable" : Date.now() < retryAfter ? "Please wait" : "Pray for rollback";
  }
  async function counterRequest(action) {
    const response = await fetch(endpoint + "/" + action + "/" + counterPath, {
      cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer",
      signal: AbortSignal.timeout(12000)
    });
    if (action === "get" && response.status === 404) {
      const error = await response.json();
      if (error.error === "Key not found") return 0;
    }
    if (!response.ok) throw new Error("Counter HTTP " + response.status);
    const data = await response.json();
    if (!Number.isSafeInteger(data.value) || data.value < 0) throw new Error("Invalid counter value");
    return data.value;
  }
  function showCount(value) { count.textContent = value.toLocaleString("en-US"); }

  async function readCount() {
    if (pending || readPending) return;
    readPending = true;
    const version = ++requestVersion;
    if (!available) note("Loading shared counter…");
    updateButton();
    try {
      const value = await counterRequest("get");
      if (version !== requestVersion) return;
      showCount(value);
      available = true;
      if (Date.now() >= retryAfter) note(alreadyWished() ? "Your wish has been counted today. Thank you!" : "Add your wish to the shared count.", alreadyWished() ? "good" : "");
    } catch (error) {
      if (version !== requestVersion) return;
      available = false;
      count.textContent = "—";
      note("Shared counter is temporarily unavailable. Try refreshing.", "warning");
      console.warn("Unable to read wish counter:", error);
    } finally {
      readPending = false;
      updateButton();
    }
  }

  button.addEventListener("click", async () => {
    if (pending || alreadyWished() || !available || Date.now() < retryAfter) return;
    const day = utcDay();
    pending = true;
    requestVersion++; // Ignore an older read that finishes after this write.
    note("Sending your wish…");
    updateButton();
    try {
      const value = await counterRequest("hit");
      showCount(value);
      lastDay = day;
      try { localStorage.setItem(storageKey, day); } catch { /* session fallback */ }
      note("Wish counted. Thank you for joining in!", "good");
    } catch (error) {
      // A timeout can happen after the increment was applied. Never retry automatically.
      retryAfter = Date.now() + 60000;
      note("Could not confirm your wish. It may have been counted; refresh before trying again.", "warning");
      console.warn("Unable to confirm wish:", error);
      setTimeout(updateButton, 60000);
    } finally {
      pending = false;
      updateButton();
    }
  });

  refresh.addEventListener("click", readCount);
  window.addEventListener("storage", (event) => {
    if (event.key === storageKey) { updateButton(); if (alreadyWished()) note("Your wish has been counted today. Thank you!", "good"); }
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) { updateButton(); readCount(); }
  });
  setInterval(() => {
    updateButton();
    if (!document.hidden) readCount();
  }, 60000);
  readCount();
})();
