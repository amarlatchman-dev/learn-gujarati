// Audio, best source first: a family recording, a Gujarati voice, then a Hindi voice.

// Gujarati and Devanagari share a Unicode layout, 0x180 apart, so a Hindi voice
// can read a close approximation when no Gujarati voice is installed.
export const toDevanagari = (text) =>
  [...text].map((ch) => {
    const c = ch.codePointAt(0);
    return c >= 0x0a80 && c <= 0x0aff ? String.fromCodePoint(c - 0x180) : ch;
  }).join("");

let voices = [];
const synth = globalThis.speechSynthesis;
const pick = (lang) => voices.find((v) => v.lang.toLowerCase().replace("_", "-").startsWith(lang));

export function initVoices(onChange) {
  if (!synth) return;
  const load = () => { voices = synth.getVoices(); onChange(); };
  synth.addEventListener?.("voiceschanged", load);
  load();
}

export const voiceKind = () => (pick("gu") ? "gu" : pick("hi") ? "hi" : "none");

let dbPromise;
function db() {
  dbPromise ??= new Promise((resolve, reject) => {
    const req = indexedDB.open("learn-gujarati", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("clips");
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

async function store(mode, run) {
  const d = await db();
  return new Promise((resolve, reject) => {
    const tx = d.transaction("clips", mode);
    const req = run(tx.objectStore("clips"));
    tx.oncomplete = () => resolve(req.result);
    tx.onerror = tx.onabort = () => reject(tx.error);
  });
}

export const recorded = new Set();
export async function loadRecorded() {
  (await store("readonly", (s) => s.getAllKeys())).forEach((k) => recorded.add(k));
}
export async function deleteClip(id) {
  await store("readwrite", (s) => s.delete(id));
  recorded.delete(id);
}

export const canHear = (id) => recorded.has(id) || voiceKind() !== "none";

let player;
let playToken = 0;
export function stopAudio() {
  playToken++;
  player?.pause();
  synth?.cancel();
}

export async function play(id, gu, slow = false) {
  stopAudio();
  const token = playToken;
  if (recorded.has(id)) {
    const blob = await store("readonly", (s) => s.get(id));
    if (token !== playToken) return;
    const url = URL.createObjectURL(blob);
    player = new Audio(url);
    player.playbackRate = slow ? 0.7 : 1;
    player.onended = player.onpause = () => URL.revokeObjectURL(url);
    await player.play().catch(() => {});
    return;
  }
  const kind = voiceKind();
  if (kind === "none") return;
  const u = new SpeechSynthesisUtterance(kind === "gu" ? gu : toDevanagari(gu));
  u.voice = pick(kind);
  u.lang = u.voice.lang;
  u.rate = slow ? 0.55 : 0.85;
  synth.speak(u);
}

// Starts recording and returns a function that stops and saves the clip.
export async function record(id) {
  stopAudio();
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const rec = new MediaRecorder(stream);
  const chunks = [];
  rec.ondataavailable = (e) => chunks.push(e.data);
  const stopped = new Promise((resolve) => { rec.onstop = resolve; });
  rec.start();
  return async () => {
    if (rec.state !== "inactive") rec.stop();
    await stopped;
    stream.getTracks().forEach((t) => t.stop());
    const blob = new Blob(chunks, { type: rec.mimeType });
    if (!blob.size) throw new Error("Empty recording");
    await store("readwrite", (s) => s.put(blob, id));
    recorded.add(id);
  };
}
