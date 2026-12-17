"use strict";

// Community wishes are a shared, public counter. No account or API key is needed.
// Only the user's explicit button click calls /hit. Refreshes use /get.
(() => {
  const endpoint = "https://abacus.jasoncameron.dev";
  const counterPath = "gmax9619.github.io-chatgpt-rollback-tracker/wishes-v1";
  const $ = (id) => document.getElementById(id);
  const count = $("wish-count");
  const button = $("wish-button");
  const label = $("wish-button-label");
  const feedback = $("wish-feedback");
  const refresh = $("wish-refresh");
  let sending = false;
  let queued = 0;
  let readPending = false;
  let available = false;
  let requestVersion = 0;

  function note(message, tone = "") {
    feedback.textContent = message;
    feedback.dataset.tone = tone;
  }
  function updateButton() {
    button.disabled = !available;
    refresh.disabled = sending || readPending;
    label.textContent = available ? "Pray for rollback" : readPending ? "Loading…" : "Counter unavailable";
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
    if (sending || readPending) return;
    readPending = true;
    const version = ++requestVersion;
    if (!available) note("Loading shared counter…");
    updateButton();
    try {
      const value = await counterRequest("get");
      if (version !== requestVersion) return;
      showCount(value);
      available = true;
      note("Tap to add a wish. Every click counts.");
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

  // Queue each deliberate click, including rapid clicks. Send sequentially so
  // responses stay ordered. Never retry a write if its outcome is uncertain.
  async function sendWishes() {
    if (sending || !available) return;
    sending = true;
    requestVersion++;
    updateButton();
    let confirmed = 0;
    try {
      while (queued > 0) {
        queued--;
        note(queued ? "Sending wish · " + queued + " more in queue" : "Sending wish…");
        const value = await counterRequest("hit");
        showCount(value);
        confirmed++;
      }
      note(confirmed === 1 ? "Wish counted! 🙏" : confirmed + " wishes counted! 🙏", "good");
    } catch (error) {
      const unsent = queued;
      queued = 0;
      available = false;
      note("Could not confirm the last wish. " + (unsent ? unsent + " queued wishes were not sent. " : "") + "Refresh before trying again.", "warning");
      console.warn("Unable to confirm wish:", error);
    } finally {
      sending = false;
      updateButton();
    }
  }

  button.addEventListener("click", () => {
    if (!available) return;
    queued++;
    sendWishes();
  });
  refresh.addEventListener("click", readCount);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) { updateButton(); readCount(); }
  });
  setInterval(() => {
    updateButton();
    if (!document.hidden) readCount();
  }, 60000);
  readCount();
})();
