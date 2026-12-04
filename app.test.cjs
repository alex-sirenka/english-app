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

function createApp(questions) {
  const elements = new Map();
  const timers = [];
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
  const context = vm.createContext({ document, window });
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
    });`, context);
  app.start(questions);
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
    type: "sentenceOrder",
    question: "Put the words in order",
    words: ["a", "dog", "She", "has", "cat", "and", "a"],
    sentenceAnswer: "She has a cat and a dog.",
    sentenceAcceptable: ["She has a cat and a dog."],
    answerWordCounts: [7],
  };
  const choice = {
    type: "mcq",
    question: "She ___ every day.",
    words: ["walk", "day", "She", "walks", "every"],
    sentenceAnswer: "She walks every day.",
    sentenceAcceptable: ["She walks every day."],
    answerWordCounts: [4],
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
  for (const word of ["She", "walks", "every", "day"]) selectWord(nextBank, word);
  assert.equal(next.disabled, false);
  assert.equal(app.pending().isCorrect, true);
  assert.equal(wordButtons(nextBank).length, 1);
});

test("removing and clearing words updates completion and scoring", () => {
  const question = {
    type: "sentenceOrder",
    question: "Put the words in order",
    words: ["run", "i", "quickly"],
    sentenceAnswer: "I run quickly!",
    sentenceAcceptable: ["I run quickly!"],
    answerWordCounts: [3],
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
  assert.equal(next.disabled, true);
  assert.equal(app.pending(), null);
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
    type: "sentenceOrder",
    question: "Put the words in order",
    words: ["map", "She", "a", "has"],
    sentenceAnswer: "She has a map.",
    sentenceAcceptable: ["She has a map."],
    answerWordCounts: [4],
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
});

test("all question types render sentence tiles instead of answer options", () => {
  for (const type of ["mcq", "fill", "correction", "formQuestion", "sentenceOrder", "comprehension"]) {
    const question = {
      type,
      question: "Question prompt",
      brokenSentence: "She have a map.",
      passage: "She has a map.",
      words: ["a", "She", "map", "has", "have"],
      sentenceAnswer: "She has a map.",
      sentenceAcceptable: ["She has a map."],
      answerWordCounts: [4],
    };
    const { app, elements } = createApp([question]);
    const area = elements.get("answer-area");
    const bank = area.querySelectorAll(".word-bank")[0];
    assert.ok(bank, type);
    assert.equal(area.querySelectorAll(".option-btn").length, 0, type);
    assert.equal(area.querySelectorAll(".passage-card").length, type === "comprehension" ? 1 : 0);
    for (const word of ["She", "has", "a", "map"]) selectWord(bank, word);
    assert.equal(elements.get("next-btn").disabled, false, type);
    assert.equal(app.pending().isCorrect, true, type);
  }
});

test("extra words and accepted long forms are scored as complete sentences", () => {
  const question = {
    type: "fill",
    question: "She ___ (not / run).",
    words: ["She", "doesn't", "run", "does", "not", "runs"],
    sentenceAnswer: "She doesn't run.",
    sentenceAcceptable: ["She doesn't run.", "She does not run."],
    answerWordCounts: [3, 4],
  };
  const { app, elements } = createApp([question]);
  const area = elements.get("answer-area");
  const bank = area.querySelectorAll(".word-bank")[0];
  const next = elements.get("next-btn");
  for (const word of ["She", "does", "not", "run"]) selectWord(bank, word);
  assert.equal(next.disabled, false);
  assert.equal(app.pending().isCorrect, true);

  area.querySelectorAll(".word-clear")[0].click();
  for (const word of ["She", "does", "runs"]) selectWord(bank, word);
  assert.equal(next.disabled, false);
  assert.equal(app.pending().isCorrect, false);
  selectWord(bank, "not");
  selectWord(bank, "run");
  assert.equal(next.disabled, true);
  assert.equal(app.pending(), null);
});

test("a complete incorrect answer can have a different word count", () => {
  const question = {
    type: "mcq",
    question: "She ___ right now.",
    words: ["She", "is", "swimming", "swims", "right", "now"],
    sentenceAnswer: "She is swimming right now.",
    sentenceAcceptable: ["She is swimming right now."],
    answerWordCounts: [4, 5],
  };
  const { app, elements } = createApp([question]);
  const bank = elements.get("answer-area").querySelectorAll(".word-bank")[0];
  for (const word of ["She", "swims", "right", "now"]) selectWord(bank, word);
  assert.equal(elements.get("next-btn").disabled, false);
  assert.equal(app.pending().givenAnswer, "She swims right now");
  assert.equal(app.pending().isCorrect, false);
});
