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
      remove: (name) => {
        this.className = this.className.split(/\s+/).filter((part) => part !== name).join(" ");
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

  click() {
    if (!this.disabled && this.listeners.click) this.listeners.click({ detail: 1 });
  }

  focus() {}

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
  const document = {
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, new Element("div"));
      return elements.get(id);
    },
    createElement(tagName) {
      return new Element(tagName);
    },
  };
  const context = vm.createContext({ document });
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
  return { app, elements };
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

test("sentence building handles repeated words and preserves other question types", () => {
  const order = {
    type: "sentenceOrder",
    question: "Put the words in order",
    words: ["a", "dog", "She", "has", "cat", "and", "a"],
    answer: "She has a cat and a dog.",
  };
  const choice = {
    type: "mcq",
    question: "She ___ every day.",
    options: ["walk", "walks"],
    answer: "walks",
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
  const options = area.querySelectorAll(".option-btn");
  options.find((option) => option.textContent === "walks").click();
  assert.equal(next.disabled, false);
  assert.equal(app.pending().isCorrect, true);
});

test("removing and clearing words updates completion and scoring", () => {
  const question = {
    type: "sentenceOrder",
    question: "Put the words in order",
    words: ["run", "i", "quickly"],
    answer: "I run quickly!",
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
