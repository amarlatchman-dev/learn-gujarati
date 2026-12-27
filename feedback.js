import { phrases } from "./content.js";

const NEW_ISSUE = "https://github.com/amarlatchman-dev/learn-gujarati/issues/new";
const kinds = ["We'd say it differently", "The meaning is off", "The sound or spelling is off", "Something else"];

export function feedbackText({ id, kind, note }) {
  const p = phrases[id];
  return [
    "Learn Gujarati feedback",
    p ? `Phrase: ${p.say} (${p.gu}), “${p.en}”` : "New phrase idea",
    p && `What's wrong: ${kind}`,
    `Suggestion: ${note}`,
  ].filter(Boolean).join("\n");
}

export function issueUrl(entry) {
  const title = entry.id ? `Phrase: ${phrases[entry.id].say}` : "New phrase idea";
  return `${NEW_ISSUE}?${new URLSearchParams({ title, body: feedbackText(entry) })}`;
}

// Opens over the current screen, so a lesson keeps its place. Leave out id to suggest a new phrase.
export function openFeedback(id) {
  const p = phrases[id];
  const box = document.createElement("dialog");
  box.setAttribute("aria-labelledby", "fb-title");
  box.innerHTML = `<form>
    <h2 id="fb-title">${p ? "Suggest a fix" : "Suggest a phrase"}</h2>
    ${p ? `<p><strong>${p.say}</strong><br>${p.en}</p>
    <fieldset><legend>What's off?</legend>${kinds.map((k, i) => `<label><input type="radio" name="kind" value="${k}" ${i ? "" : "checked"}> ${k}</label>`).join("")}</fieldset>` : ""}
    <label for="fb-note">${p ? "What would you say instead?" : "What's the phrase, and when would you say it?"}</label>
    <textarea id="fb-note" rows="3" maxlength="1000" aria-describedby="fb-help"></textarea>
    <p id="fb-help" class="hint">English letters or Gujarati script are both fine.</p>
    <p class="status" role="status"></p>
    ${navigator.share ? `<button type="button" class="main" data-send="share">Send to a person</button>` : ""}
    <button type="button" class="${navigator.share ? "second" : "main"}" data-send="copy">Copy as a message</button>
    <button type="button" class="quiet" data-send="github">Post publicly on GitHub (needs an account)</button>
    <button type="button" class="quiet" data-close>Cancel</button></form>`;
  document.body.append(box);
  const note = box.querySelector("textarea");
  const status = box.querySelector(".status");

  const send = {
    async share(entry) {
      try {
        await navigator.share({ text: feedbackText(entry) });
        box.close();
      } catch (e) {
        if (e.name !== "AbortError") status.textContent = "Sharing didn't open. Try “Copy as a message” instead.";
      }
    },
    async copy(entry) {
      try {
        await navigator.clipboard.writeText(feedbackText(entry));
        status.textContent = "Copied. Paste it into a message to whoever shared this app with you.";
      } catch {
        status.textContent = "Copying was blocked. Select your text above and copy it yourself.";
      }
    },
    github: (entry) => window.open(issueUrl(entry), "_blank", "noopener"),
  };

  box.querySelectorAll("[data-send]").forEach((b) => b.addEventListener("click", () => {
    const text = note.value.trim();
    if (!text) {
      status.textContent = "Add your suggestion first.";
      note.focus();
      return;
    }
    send[b.dataset.send]({ id, kind: box.querySelector("[name=kind]:checked")?.value, note: text });
  }));
  box.querySelector("form").addEventListener("submit", (e) => e.preventDefault());
  box.querySelector("[data-close]").addEventListener("click", () => box.close());
  box.addEventListener("close", () => box.remove());
  box.showModal();
}
