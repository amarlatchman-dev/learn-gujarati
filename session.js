import { phrases, lessons } from "./content.js";

export function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// New learners: meet two phrases, then check them right away.
// Refreshers: try to remember each phrase first. Forgotten ones are quizzed (see addRusty).
export function buildLesson(lesson, path) {
  const steps = [];
  if (path === "refresh") {
    lesson.phrases.forEach((id) => steps.push({ type: "recall", id }));
  } else {
    for (let i = 0; i < lesson.phrases.length; i += 2) {
      const pair = lesson.phrases.slice(i, i + 2);
      pair.forEach((id) => steps.push({ type: "teach", id }));
      shuffle(pair).forEach((id) => steps.push({ type: "quiz", id }));
    }
  }
  lesson.talk.forEach((turn) => steps.push({ type: "talk", turn }));
  return steps;
}

// Going back and answering again shouldn't stack up copies of the same quiz.
const alreadyComing = (steps, at, id) => steps.some((s, i) => i > at && s.type === "quiz" && s.id === id && !s.seen);

// Put a quiz a few steps ahead, always before the conversation starts.
export function requeue(steps, at, id, gap = 2) {
  if (alreadyComing(steps, at, id)) return;
  const talk = steps.findIndex((s, i) => i > at && s.type === "talk");
  const end = talk === -1 ? steps.length : talk;
  steps.splice(Math.min(at + 1 + gap, end), 0, { type: "quiz", id, retry: true });
}

export function addRusty(steps, at, id) {
  if (alreadyComing(steps, at, id)) return;
  const talk = steps.findIndex((s, i) => i > at && s.type === "talk");
  steps.splice(talk === -1 ? steps.length : talk, 0, { type: "quiz", id });
}

export function quizOptions(id) {
  const home = lessons.find((l) => l.phrases.includes(id));
  const near = shuffle(home.phrases.filter((p) => p !== id)).slice(0, 2);
  return shuffle([id, ...near]);
}

export const phraseIds = Object.keys(phrases);
