import { phrases, lessons } from "./content.js";
import { buildLesson, requeue, addRusty, quizOptions, shuffle } from "./session.js";
import * as audio from "./audio.js";
import { openFeedback } from "./feedback.js";

const KEY = "learn-gujarati";
const fresh = () => ({ path: null, done: [], weak: [], known: [], script: false });
let state = fresh();
try { state = { ...state, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { /* start fresh */ }
const save = () => localStorage.setItem(KEY, JSON.stringify(state));

const app = document.querySelector("#app");
let view = "home";
let run = null; // { lesson, steps, at }
let stopRecording = null;

const markWeak = (id) => { if (!state.weak.includes(id)) state.weak.push(id); state.known = state.known.filter((x) => x !== id); save(); };
const markKnown = (id) => { if (!state.known.includes(id)) state.known.push(id); state.weak = state.weak.filter((x) => x !== id); save(); };

function show(html, focus = true) {
  app.innerHTML = html;
  if (focus) { window.scrollTo(0, 0); app.querySelector("h1")?.focus(); }
}
const on = (sel, fn) => app.querySelectorAll(sel).forEach((el) => el.addEventListener("click", () => fn(el)));
const words = (id) => `<span class="say">${phrases[id].say}</span>${state.script ? `<span class="script" lang="gu">${phrases[id].gu}</span>` : ""}`;
const hear = (id, slow) => audio.play(id, phrases[id].gu, slow);
const players = (id) => audio.canHear(id)
  ? `<div class="players"><button class="play" data-play="${id}">Play</button><button class="quiet" data-slow="${id}">Slower</button></div>` : "";
const fix = (id) => `<button class="quiet fix" data-fix="${id}">Suggest a fix</button>`;
function wirePlayers() {
  on("[data-fix]", (el) => openFeedback(el.dataset.fix));
  on("[data-play]", (el) => hear(el.dataset.play));
  on("[data-slow]", (el) => hear(el.dataset.slow, true));
}

function voiceNote() {
  const kind = audio.voiceKind();
  if (kind === "gu") return "";
  const fix = "For the real sound, open this in Microsoft Edge, or record a relative in the phrasebook.";
  return `<p class="notice">${kind === "hi"
    ? `This browser has no Gujarati voice, so a Hindi voice is standing in. It's close, but not exact. ${fix}`
    : `This browser has no Gujarati voice, so phrases are shown as text. ${fix}`}</p>`;
}

function welcome() {
  view = "welcome";
  show(`<section class="hero"><h1 tabindex="-1">Kem chho?</h1>
    <p>That's “hello, how are you?” You already know some Gujarati.</p></section>
    <h2>Where are you starting from?</h2>
    <div class="paths">
      <button data-path="new"><strong>It's new to me</strong><span>I want enough to get by with friends and family.</span></button>
      <button data-path="refresh"><strong>I grew up hearing it</strong><span>It's in there somewhere. Help me bring it back.</span></button>
    </div>`);
  on("[data-path]", (el) => { state.path = el.dataset.path; save(); home(); });
}

function home(focus = true) {
  audio.stopAudio();
  if (!state.path) return welcome();
  view = "home"; run = null;
  const next = lessons.find((l) => !state.done.includes(l.id));
  const verb = state.path === "refresh" ? "Refresh" : "Learn";
  show(`<section class="hero"><h1 tabindex="-1">${next ? next.title : "Keep it fresh"}</h1>
      <p>${next ? `In a few minutes you'll be able to ${next.win}.` : "You've finished every lesson. Replay any of them, or brush up below."}</p>
      ${next ? `<button class="main" data-lesson="${next.id}">${verb} this</button>` : ""}</section>
    ${voiceNote()}
    ${state.weak.length ? `<button class="row" data-review><strong>Practise tricky phrases</strong><span>${state.weak.length} to go</span></button>` : ""}
    <h2>All situations</h2>
    <div class="list">${lessons.map((l) => `<button class="row" data-lesson="${l.id}"><strong>${l.title}</strong><span>${state.done.includes(l.id) ? "Done" : `${l.phrases.length} phrases`}</span></button>`).join("")}</div>
    <button class="row" data-book><strong>Phrasebook</strong><span>Replay or record</span></button>
    <div class="settings"><label><input type="checkbox" id="script" ${state.script ? "checked" : ""}> Show Gujarati script</label>
      <button class="quiet" data-switch>Switch to ${state.path === "refresh" ? "new learner" : "refresher"}</button></div>`, focus);
  on("[data-lesson]", (el) => {
    const lesson = lessons.find((l) => l.id === el.dataset.lesson);
    run = { lesson, steps: buildLesson(lesson, state.path), at: 0 };
    step();
  });
  on("[data-review]", () => {
    run = { lesson: null, steps: shuffle(state.weak).slice(0, 8).map((id) => ({ type: "quiz", id })), at: 0 };
    step();
  });
  on("[data-book]", () => book());
  on("[data-switch]", () => { state.path = state.path === "refresh" ? "new" : "refresh"; save(); home(); });
  app.querySelector("#script").addEventListener("change", (e) => { state.script = e.target.checked; save(); });
}

const next = () => { run.steps[run.at].seen = true; run.at++; step(); };
const back = () => { run.at--; step(); };
// Skipping is for cards already done, or any card in a lesson finished before.
const canSkip = () => run.steps[run.at].seen || state.done.includes(run.lesson?.id);

function frame(body) {
  const pct = Math.round((run.at / run.steps.length) * 100);
  show(`<header class="bar"><button class="quiet" data-exit>Leave</button>
    <div class="progress" role="progressbar" aria-label="Lesson progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%"></i></div></header>
    <nav class="steps" aria-label="Cards"><button class="quiet" data-back ${run.at ? "" : "disabled"}>Back</button>
      ${canSkip() ? `<button class="quiet" data-skip>Skip</button>` : ""}</nav>${body}`);
  on("[data-back]", back);
  on("[data-skip]", () => { run.at++; step(); });
  on("[data-exit]", () => home());
  wirePlayers();
}

function step() {
  audio.stopAudio();
  view = "lesson";
  const s = run.steps[run.at];
  if (!s) return finish();
  ({ teach, recall, quiz, talk })[s.type](s);
}

function teach({ id }) {
  const p = phrases[id];
  frame(`<section class="card"><h1 tabindex="-1">${words(id)}</h1><p class="meaning">${p.en}</p>
    ${players(id)}${p.note ? `<p class="note">${p.note}</p>` : ""}${fix(id)}</section>
    <p class="hint">Say it out loud once or twice.</p><button class="main" data-next>I said it</button>`);
  on("[data-next]", next);
  hear(id);
}

function recall({ id }) {
  const p = phrases[id];
  frame(`<section class="card"><h1 tabindex="-1">${words(id)}</h1>${players(id)}
    <div id="answer" hidden><p class="meaning">${p.en}</p>${p.note ? `<p class="note">${p.note}</p>` : ""}${fix(id)}</div></section>
    <div id="actions"><p class="hint">What does it mean?</p><button class="main" data-reveal>Show meaning</button></div>`);
  on("[data-reveal]", () => {
    app.querySelector("#answer").hidden = false;
    app.querySelector("#actions").innerHTML = `<div class="pair"><button class="second" data-rusty>I'd forgotten</button><button class="main" data-knew>I knew it</button></div>`;
    on("[data-knew]", () => { markKnown(id); next(); });
    on("[data-rusty]", () => { markWeak(id); addRusty(run.steps, run.at, id); next(); });
    app.querySelector("[data-knew]").focus();
  });
  hear(id);
}

// Shared by quizzes and conversations: pick one, get told, move on.
function choose(good, message) {
  on("[data-choice]", (el) => {
    const right = el.dataset.choice === good;
    app.querySelectorAll("[data-choice]").forEach((b) => {
      b.disabled = true;
      if (b.dataset.choice === good) b.classList.add("right");
    });
    if (!right) el.classList.add("wrong");
    const { retry } = run.steps[run.at];
    if (!right) { markWeak(good); requeue(run.steps, run.at, good); }
    else if (!retry) markKnown(good);
    app.querySelector("#words")?.removeAttribute("hidden");
    app.querySelector("[data-peek]")?.remove();
    app.querySelector("#feedback").innerHTML = `<p><strong>${right ? "Yes." : "Not quite."}</strong> ${message}</p><button class="main" data-next>Continue</button>${fix(good)}`;
    on("#feedback [data-fix]", (b) => openFeedback(b.dataset.fix));
    on("[data-next]", next);
    app.querySelector("[data-next]").focus();
    return right;
  });
}

function quiz({ id }) {
  const listen = audio.canHear(id);
  frame(`<section class="card"><h1 tabindex="-1" class="ask">${listen ? "What did you hear?" : "What does this mean?"}</h1>${players(id)}
    <p id="words" ${listen ? "hidden" : ""}>${words(id)}</p>${listen ? `<button class="quiet" data-peek>Show the words</button>` : ""}</section>
    <div class="choices">${quizOptions(id).map((o) => `<button data-choice="${o}">${phrases[o].en}</button>`).join("")}</div>
    <div id="feedback" aria-live="polite"></div>`);
  on("[data-peek]", (el) => { app.querySelector("#words").hidden = false; el.remove(); });
  choose(id, `${phrases[id].say} means “${phrases[id].en}”.`);
  hear(id);
}

function talk({ turn }) {
  frame(`<section class="card"><h1 tabindex="-1" class="ask">${turn.cue}</h1>
    ${turn.hear ? `<div class="bubble">${words(turn.hear)}</div>${players(turn.hear)}` : ""}</section>
    <p class="hint">What do you say?</p>
    <div class="choices">${shuffle([turn.good, ...turn.others]).map((o) => `<button data-choice="${o}">${words(o)}</button>`).join("")}</div>
    <div id="feedback" aria-live="polite"></div>`);
  choose(turn.good, `${turn.hear ? `They said “${phrases[turn.hear].en}”. ` : ""}Your reply: ${phrases[turn.good].say} (“${phrases[turn.good].en}”).`);
  on("[data-choice]", () => hear(turn.good));
  if (turn.hear) hear(turn.hear);
}

function finish() {
  view = "finish";
  const { lesson } = run;
  if (lesson && !state.done.includes(lesson.id)) { state.done.push(lesson.id); save(); }
  show(`<section class="hero"><h1 tabindex="-1">${lesson ? "Bahu saras!" : "Practice done"}</h1>
    <p>${lesson ? `Very good! You can now ${lesson.win}.` : state.weak.length ? `${state.weak.length} still tricky. They'll be here next time.` : "Nothing tricky left. Nicely done."}</p>
    <button class="main" data-home>Done</button></section>
    <button class="quiet" data-back>Back to the last card</button>
    ${lesson ? `<h2>Try it today</h2><p>Say this to someone who speaks Gujarati:</p><div class="card">${words(lesson.talk[0].good)}<p class="meaning">${phrases[lesson.talk[0].good].en}</p>${players(lesson.talk[0].good)}</div>` : ""}`);
  on("[data-home]", () => home());
  on("[data-back]", back);
  wirePlayers();
}

function book(message = "") {
  view = "book";
  const y = window.scrollY;
  show(`<header class="bar"><button class="quiet" data-exit>Back</button></header><h1 tabindex="-1">Phrasebook</h1>
    <p>Record a parent, grandparent or friend saying a phrase, and their voice is used in every lesson. Recordings stay in this browser.</p>
    <button class="second" data-idea>Suggest a new phrase</button>
    <p class="error" role="alert">${message}</p>
    ${lessons.map((l) => `<h2>${l.title}</h2><div class="list">${l.phrases.map((id) => `<div class="entry"><div>${words(id)}<span class="en">${phrases[id].en}</span></div>
      <div class="tools">${audio.canHear(id) ? `<button class="quiet" data-play="${id}" aria-label="Play ${phrases[id].say}">Play</button>` : ""}
      ${audio.recorded.has(id) ? `<button class="quiet" data-remove="${id}" aria-label="Delete recording of ${phrases[id].say}">Delete recording</button>` : `<button class="quiet" data-rec="${id}" aria-label="Record ${phrases[id].say}">Record</button>`}<button class="quiet" data-fix="${id}" aria-label="Suggest a fix for ${phrases[id].say}">Fix</button></div></div>`).join("")}</div>`).join("")}`, !message && !book.keep);
  if (book.keep) window.scrollTo(0, y);
  book.keep = false;
  const refresh = (m) => { book.keep = true; book(m); if (m) window.scrollTo(0, 0); };
  wirePlayers();
  on("[data-idea]", () => openFeedback());
  on("[data-exit]", async () => { if (stopRecording) await finishRecording().catch(() => {}); home(); });
  on("[data-remove]", async (el) => {
    if (!confirm("Delete this recording? It can't be recovered.")) return;
    try { await audio.deleteClip(el.dataset.remove); refresh(); } catch { refresh("That recording couldn't be deleted. Try again."); }
  });
  on("[data-rec]", async (el) => {
    if (stopRecording) {
      try { await finishRecording(); refresh(); } catch { refresh("That recording didn't save. Try again."); }
      return;
    }
    app.querySelectorAll("button").forEach((b) => { b.disabled = true; });
    try {
      stopRecording = await audio.record(el.dataset.rec);
      el.disabled = false; el.textContent = "Stop and save"; el.classList.add("live");
      el.setAttribute("aria-label", "Stop and save recording"); el.focus();
    } catch { refresh("The microphone isn't available. Allow it in your browser's site settings, then try again."); }
  });
}
async function finishRecording() {
  const stop = stopRecording;
  stopRecording = null;
  await stop();
}

navigator.serviceWorker?.register("sw.js").catch(() => { /* still works online */ });
audio.initVoices(() => { if (view === "home") home(false); });
audio.loadRecorded().catch(() => {}).then(() => { if (view === "home") home(false); });
home();
