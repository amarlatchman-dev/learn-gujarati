import test from "node:test";
import assert from "node:assert/strict";
import { phrases, lessons } from "./content.js";
import { buildLesson, requeue, addRusty, quizOptions, phraseIds } from "./session.js";
import { toDevanagari } from "./audio.js";
import { feedbackText, issueUrl } from "./feedback.js";

test("every phrase is complete and taught exactly once", () => {
  for (const id of phraseIds) {
    const p = phrases[id];
    assert.ok(p.say && p.en, id);
    assert.match(p.gu, /^[\u0A80-\u0AFF\s,?]+$/, id);
  }
  assert.deepEqual(lessons.flatMap((l) => l.phrases).sort(), [...phraseIds].sort());
});

test("conversations only use phrases from their own lesson", () => {
  for (const l of lessons) for (const t of l.talk) {
    const replies = [t.good, ...t.others];
    assert.equal(new Set(replies).size, 3);
    for (const id of [...replies, t.hear].filter(Boolean)) assert.ok(l.phrases.includes(id), `${l.id}: ${id}`);
  }
});

test("new learners see each phrase before being quizzed on it", () => {
  for (const l of lessons) {
    const steps = buildLesson(l, "new");
    for (const id of l.phrases) {
      const taught = steps.findIndex((s) => s.type === "teach" && s.id === id);
      const quizzed = steps.findIndex((s) => s.type === "quiz" && s.id === id);
      assert.ok(taught >= 0 && quizzed > taught);
    }
  }
});

test("forgotten and missed phrases come back before the conversation", () => {
  const steps = buildLesson(lessons[0], "refresh");
  addRusty(steps, 0, "kemChho");
  requeue(steps, 6, "majama");
  const talk = steps.findIndex((s) => s.type === "talk");
  assert.equal(steps.filter((s) => s.type === "quiz").length, 2);
  assert.ok(steps.every((s, i) => s.type !== "quiz" || i < talk));
});

test("quiz options are unique and include the answer", () => {
  for (const id of phraseIds) {
    const o = quizOptions(id);
    assert.ok(o.includes(id));
    assert.equal(new Set(o).size, 3);
  }
});

test("Hindi fallback converts the script", () => {
  assert.equal(toDevanagari("કેમ છો?"), "केम छो?");
});

test("feedback names the phrase and survives being put in a link", () => {
  const entry = { id: "aavjo", kind: "We'd say it differently", note: "પાછા આવજો & soon #1" };
  const text = feedbackText(entry);
  assert.match(text, /Aavjo \(આવજો\)/);
  assert.equal(new URL(issueUrl(entry)).searchParams.get("body"), text);
  assert.doesNotMatch(feedbackText({ note: "Jaldi aavo" }), /undefined/);
});

test("going back and missing a phrase again adds only one repeat quiz", () => {
  const steps = buildLesson(lessons[0], "refresh");
  addRusty(steps, 0, "kemChho");
  addRusty(steps, 0, "kemChho");
  requeue(steps, 0, "kemChho");
  const quizzes = () => steps.filter((s) => s.type === "quiz");
  assert.equal(quizzes().length, 1);
  quizzes()[0].seen = true;
  requeue(steps, 0, "kemChho");
  assert.equal(quizzes().length, 2);
});
