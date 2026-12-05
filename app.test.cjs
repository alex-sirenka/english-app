const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { test } = require("node:test");
const vm = require("node:vm");

class Element {
  constructor(tagName) {
    this.tagName = tagName.toUpperCase();
    this.children = [];
    this.parentNode = null;
    this.attributes = {};
    this.listeners = {};
    this.className = "";
    this.classList = {
      add: (name) => {
        if (!this.className.split(/\s+/).includes(name)) this.className += ` ${name}`;
      },
      remove: (...names) => {
        this.className = this.className.split(/\s+/).filter((part) => !names.includes(part)).join(" ");
      },
      toggle: (name, enabled) => {
        if (enabled) this.classList.add(name);
        else this.classList.remove(name);
      },
    };
    this.style = {};
    this.disabled = false;
    this.hidden = false;
    this.textContent = "";
  }

  appendChild(child) {
    if (child.parentNode) {
      const siblings = child.parentNode.children;
      siblings.splice(siblings.indexOf(child), 1);
    }
    child.parentNode = this;
    this.children.push(child);
    return child;
  }

  set innerHTML(value) {
    this.children.forEach((child) => { child.parentNode = null; });
    this.children = [];
    this.html = value;
  }

  get innerHTML() {
    if (this.html !== undefined) return this.html;
    return this.textContent.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  setAttribute(name, value) {
    this.attributes[name] = value;
  }

  addEventListener(type, listener) {
    this.listeners[type] = listener;
  }

  dispatch(type, event) {
    if (this.listeners[type]) this.listeners[type]({ preventDefault() {}, ...event });
  }

  click() {
    if (!this.disabled) this.dispatch("click", { detail: 1 });
  }

  focus() {}

  setPointerCapture() {}

  getBoundingClientRect() {
    return { left: 0, width: 100 };
  }

  contains(element) {
    for (let current = element; current; current = current.parentNode) {
      if (current === this) return true;
    }
    return false;
  }

  closest(selector) {
    const classes = selector.split(",").map((part) => part.trim().slice(1));
    for (let current = this; current; current = current.parentNode) {
      if (classes.some((name) => current.className.split(/\s+/).includes(name))) return current;
    }
    return null;
  }

  remove() {
    if (!this.parentNode) return;
    const siblings = this.parentNode.children;
    siblings.splice(siblings.indexOf(this), 1);
    this.parentNode = null;
  }

  querySelectorAll(selector) {
    const className = selector.slice(1);
    const matches = [];
    const visit = (element) => {
      element.children.forEach((child) => {
        if (child.className.split(/\s+/).includes(className)) matches.push(child);
        visit(child);
      });
    };
    visit(this);
    return matches;
  }
}

function createApp(questions, initialStats = {}) {
  const elements = new Map();
  const timers = [];
  let storedStats = JSON.stringify(initialStats);
  const localStorage = {
    getItem: () => storedStats,
    setItem: (key, value) => { storedStats = value; },
  };
  const document = {
    body: new Element("body"),
    target: null,
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, new Element("div"));
      return elements.get(id);
    },
    createElement(tagName) {
      return new Element(tagName);
    },
    elementFromPoint() {
      return this.target;
    },
  };
  const window = {
    innerHeight: 844,
    requestAnimationFrame: () => 1,
    cancelAnimationFrame() {},
    scrollBy() {},
    setTimeout: (callback) => timers.push(callback),
  };
  const context = vm.createContext({ document, window, localStorage });
  vm.runInContext(readFileSync(join(__dirname, "questions.js"), "utf8"), context);
  const source = readFileSync(join(__dirname, "app.js"), "utf8");
  const app = vm.runInContext(`${source}
    ({
      start(questions) {
        state = { title: "Test", questions, index: 0, answers: [] };
        renderQuestion();
      },
      pending: () => state.pendingAnswer,
      answers: () => state.answers,
      focus: getAdaptiveFocus,
      recordStats: recordLearningStats,
      stats: () => JSON.parse(localStorage.getItem(LEARNING_STATS_KEY)),
    });`, context);
  if (questions.length) app.start(questions);
  return { app, elements, document, flushTimers: () => timers.splice(0).forEach((timer) => timer()) };
}

function wordButtons(container) {
  return container.children.filter((child) => child.className === "word-tile");
}

function selectWord(bank, word) {
  const tile = wordButtons(bank).find((button) => button.textContent === word);
  assert.ok(tile, `Expected "${word}" in the word bank`);
  tile.click();
  return tile;
}

test("sentence building handles repeated words and continues to another question type", () => {
  const order = {
    tense: "presentSimple",
    type: "toPositive",
    sourceForm: "negative",
    question: "She does not have a cat and a dog.",
    words: ["a", "dog", "She", "has", "cat", "and", "a"],
    sentenceAnswer: "She has a cat and a dog.",
    sentenceAcceptable: ["She has a cat and a dog."],
  };
  const choice = {
    tense: "presentSimple",
    type: "toNegative",
    sourceForm: "positive",
    question: "She walks every day.",
    words: ["walk", "day", "She", "walks", "every", "doesn't"],
    sentenceAnswer: "She doesn't walk every day.",
    sentenceAcceptable: ["She doesn't walk every day."],
  };
  const { app, elements } = createApp([order, choice]);
  const area = elements.get("answer-area");
  const bank = area.querySelectorAll(".word-bank")[0];
  const next = elements.get("next-btn");
  assert.equal(next.disabled, true);

  const selected = ["She", "has", "a", "cat", "and", "a", "dog"]
    .map((word) => selectWord(bank, word));
  assert.notEqual(selected[2], selected[5]);
  assert.equal(next.disabled, false);
  assert.equal(app.pending().givenAnswer, "She has a cat and a dog");
  assert.equal(app.pending().isCorrect, true);

  next.click();
  assert.equal(app.answers()[0].isCorrect, true);
  assert.equal(elements.get("question-text").textContent, choice.question);
  assert.equal(next.disabled, true);
  assert.equal(area.querySelectorAll(".option-btn").length, 0);
  const nextBank = area.querySelectorAll(".word-bank")[0];
  for (const word of ["She", "doesn't", "walk", "every", "day"]) selectWord(nextBank, word);
  assert.equal(next.disabled, false);
  assert.equal(app.pending().isCorrect, true);
  assert.equal(wordButtons(nextBank).length, 1);
});

test("removing and clearing words updates completion and scoring", () => {
  const question = {
    tense: "presentSimple",
    type: "toPositive",
    sourceForm: "negative",
    question: "I do not run quickly.",
    words: ["run", "i", "quickly"],
    sentenceAnswer: "I run quickly!",
    sentenceAcceptable: ["I run quickly!"],
  };
  const { app, elements } = createApp([question]);
  const area = elements.get("answer-area");
  const bank = area.querySelectorAll(".word-bank")[0];
  const clear = area.querySelectorAll(".word-clear")[0];
  const next = elements.get("next-btn");
  assert.equal(clear.disabled, true);

  selectWord(bank, "i");
  const quickly = selectWord(bank, "quickly");
  const run = selectWord(bank, "run");
  assert.equal(next.disabled, false);
  assert.equal(app.pending().isCorrect, false);

  run.click();
  assert.equal(next.disabled, false);
  assert.equal(app.pending().givenAnswer, "i quickly");
  assert.equal(app.pending().isCorrect, false);
  quickly.click();
  selectWord(bank, "run");
  selectWord(bank, "quickly");
  assert.equal(next.disabled, false);
  assert.equal(app.pending().isCorrect, true);

  clear.click();
  assert.equal(next.disabled, true);
  assert.equal(clear.disabled, true);
  assert.equal(app.pending(), null);
  assert.equal(wordButtons(bank).length, question.words.length);
});

test("dragging moves, inserts, reorders and returns tiles without a following click", () => {
  const question = {
    tense: "presentSimple",
    type: "toPositive",
    sourceForm: "negative",
    question: "She does not have a map.",
    words: ["map", "She", "a", "has", "does"],
    sentenceAnswer: "She has a map.",
    sentenceAcceptable: ["She has a map."],
  };
  const { app, elements, document, flushTimers } = createApp([question]);
  const area = elements.get("answer-area");
  const bank = area.querySelectorAll(".word-bank")[0];
  const sentence = area.querySelectorAll(".sentence-tiles")[0];
  const tile = (container, text) => wordButtons(container).find((button) => button.textContent === text);
  const drag = (button, target) => {
    document.target = target;
    button.dispatch("pointerdown", { pointerId: 1, isPrimary: true, button: 0, clientX: 0, clientY: 0 });
    button.dispatch("pointermove", { pointerId: 1, clientX: 25, clientY: 25 });
    button.dispatch("pointerup", { pointerId: 1, clientX: 25, clientY: 25 });
    button.click();
    flushTimers();
  };
  const selected = () => wordButtons(sentence).map((button) => button.textContent).join(" ");

  drag(tile(bank, "She"), sentence);
  assert.equal(selected(), "She");
  selectWord(bank, "map");
  drag(tile(bank, "has"), tile(sentence, "map"));
  assert.equal(selected(), "She has map");
  drag(tile(sentence, "map"), tile(sentence, "She"));
  assert.equal(selected(), "map She has");
  drag(tile(sentence, "map"), bank);
  assert.equal(selected(), "She has");
  drag(tile(bank, "a"), null);
  assert.equal(selected(), "She has");
  assert.ok(tile(bank, "a"));
  assert.equal(document.body.querySelectorAll(".word-drag-preview").length, 0);

  selectWord(bank, "a");
  selectWord(bank, "map");
  assert.equal(app.pending().givenAnswer, "She has a map");
  assert.equal(app.pending().isCorrect, true);
  drag(tile(bank, "does"), sentence);
  assert.equal(app.pending().givenAnswer, "She has a map does");
  assert.equal(app.pending().isCorrect, false);
  assert.equal(elements.get("next-btn").disabled, false);
  drag(tile(sentence, "does"), bank);
  assert.equal(app.pending().isCorrect, true);
});

test("each transformation renders its source, instruction, tiles, and review", () => {
  const cases = [
    ["toPositive", "negative", "She does not have a map.", "She has a map.", ["She", "has", "a", "map"], "Build a positive sentence", "Starting negative sentence:"],
    ["toNegative", "positive", "She has a map.", "She doesn't have a map.", ["She", "doesn't", "have", "a", "map"], "Build a negative sentence", "Starting positive sentence:"],
    ["toQuestion", "negative", "She doesn't have a map.", "Does she have a map?", ["Does", "she", "have", "a", "map"], "Build a positive question", "Starting negative sentence:"],
    ["toPositive", "question", "Does she have a map?", "She has a map.", ["She", "has", "a", "map"], "Build a positive sentence", "Starting question:"],
    ["toNegative", "question", "Does she have a map?", "She doesn't have a map.", ["She", "doesn't", "have", "a", "map"], "Build a negative sentence", "Starting question:"],
  ];
  for (const [type, sourceForm, source, answer, words, instruction, sourceLabel] of cases) {
    const question = {
      tense: "presentSimple",
      type,
      sourceForm,
      question: source,
      words,
      sentenceAnswer: answer,
      sentenceAcceptable: [answer],
      explanation: "Use the requested form.",
    };
    const { app, elements } = createApp([question]);
    const area = elements.get("answer-area");
    const bank = area.querySelectorAll(".word-bank")[0];
    assert.ok(bank, type);
    assert.equal(area.querySelectorAll(".option-btn").length, 0, type);
    assert.equal(area.querySelectorAll(".passage-card").length, 0);
    assert.equal(elements.get("question-source-label").textContent, sourceLabel);
    assert.equal(elements.get("question-text").textContent, source);
    assert.ok(elements.get("question-instruction").textContent.includes(instruction));
    assert.ok(elements.get("question-instruction").textContent.includes("Present Simple"));
    for (const word of words) selectWord(bank, word);
    assert.equal(elements.get("next-btn").disabled, false, type);
    assert.equal(app.pending().isCorrect, true, type);
    elements.get("next-btn").click();
    const review = elements.get("results-review").children[0].html;
    assert.ok(review.includes(instruction));
    assert.ok(review.includes(sourceLabel));
    assert.ok(review.includes(source));
  }
});

test("any non-empty answer can be submitted without a word-count hint", () => {
  const question = {
    tense: "presentSimple",
    type: "toNegative",
    sourceForm: "positive",
    question: "She runs.",
    words: ["She", "doesn't", "run", "does", "not", "runs"],
    sentenceAnswer: "She doesn't run.",
    sentenceAcceptable: ["She doesn't run.", "She does not run."],
    explanation: "Use the negative form.",
  };
  const { app, elements } = createApp([question]);
  const area = elements.get("answer-area");
  const bank = area.querySelectorAll(".word-bank")[0];
  const next = elements.get("next-btn");
  assert.deepEqual(
    area.querySelectorAll(".word-hint").map((hint) => hint.textContent),
    ["Drag to rearrange words, or select a word to return it to the bank."]
  );
  assert.equal(next.disabled, true);
  selectWord(bank, "She");
  assert.equal(next.disabled, false);
  assert.equal(app.pending().givenAnswer, "She");
  assert.equal(app.pending().isCorrect, false);
  for (const word of ["does", "not", "run"]) selectWord(bank, word);
  assert.equal(next.disabled, false);
  assert.equal(app.pending().isCorrect, true);

  area.querySelectorAll(".word-clear")[0].click();
  assert.equal(next.disabled, true);
  assert.equal(app.pending(), null);
  for (const word of ["She", "does", "runs"]) selectWord(bank, word);
  assert.equal(next.disabled, false);
  assert.equal(app.pending().isCorrect, false);
  selectWord(bank, "not");
  selectWord(bank, "run");
  selectWord(bank, "doesn't");
  assert.equal(wordButtons(bank).length, 0);
  assert.equal(next.disabled, false);
  assert.equal(app.pending().givenAnswer, "She does runs not run doesn't");
  assert.equal(app.pending().isCorrect, false);
  next.click();
  assert.equal(app.answers()[0].givenAnswer, "She does runs not run doesn't");
  assert.equal(app.answers()[0].isCorrect, false);
  assert.equal(elements.get("results-score").textContent, "0 / 1 correct (0%)");
});

test("a complete incorrect answer can have a different word count", () => {
  const question = {
    tense: "presentContinuous",
    type: "toPositive",
    sourceForm: "negative",
    question: "She isn't swimming right now.",
    words: ["She", "is", "swimming", "swims", "right", "now"],
    sentenceAnswer: "She is swimming right now.",
    sentenceAcceptable: ["She is swimming right now."],
  };
  const { app, elements } = createApp([question]);
  const bank = elements.get("answer-area").querySelectorAll(".word-bank")[0];
  for (const word of ["She", "swims", "right", "now"]) selectWord(bank, word);
  assert.equal(elements.get("next-btn").disabled, false);
  assert.equal(app.pending().givenAnswer, "She swims right now");
  assert.equal(app.pending().isCorrect, false);
});

test("adaptive focus ignores old exercise statistics without deleting them", () => {
  const oldHistory = [false, false, false, false, false];
  const legacyOnly = createApp([], { "pastSimple|comprehension": oldHistory });
  assert.equal(legacyOnly.app.focus(), null);

  const { app } = createApp([], {
    "pastSimple|comprehension": oldHistory,
    "invalidTense|toNegative": oldHistory,
    "presentPerfect|toQuestion": [false, false, false, true],
  });
  assert.equal(app.focus().tense, "presentPerfect");
  assert.equal(app.focus().type, "toQuestion");
  app.recordStats([{ question: { tense: "presentPerfect", type: "toQuestion" }, isCorrect: true }]);
  assert.deepEqual(Array.from(app.stats()["pastSimple|comprehension"]), oldHistory);
  assert.deepEqual(Array.from(app.stats()["presentPerfect|toQuestion"]), [false, false, false, true, true]);
});
