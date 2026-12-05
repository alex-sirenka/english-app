const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { test } = require("node:test");
const vm = require("node:vm");

let seed = 105673298;
const seededMath = Object.create(Math);
seededMath.random = () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
};
const context = vm.createContext({ Math: seededMath });
const generator = vm.runInContext(`${readFileSync(join(__dirname, "questions.js"), "utf8")}
  ({ TENSES, QUESTION_TYPES, SUBJECTS, VERBS, LESSON_VERBS, READING_PASSAGES,
    generateQuestions, makePresentPerfect, makeFormQuestion, makeSentenceOrderQuestion,
    makeTransformationQuestion, makeSentenceAnswer, prepareSentenceQuestion, sentenceWords });`, context);

function validateChoices(question) {
  assert.ok(question.options.includes(question.answer));
  assert.ok(question.options.length >= 2);
  const normalized = question.options.map((option) => option.toLowerCase().trim());
  assert.equal(new Set(normalized).size, question.options.length);
  assert.ok(question.explanation);
}

function canBuild(sentence, words) {
  const bank = words.map((word) => word.toLowerCase().replace(/[.!?]+$/, ""));
  for (const word of generator.sentenceWords(sentence)) {
    const index = bank.indexOf(word.toLowerCase().replace(/[.!?]+$/, ""));
    if (index === -1) return false;
    bank.splice(index, 1);
  }
  return true;
}

function validateSentence(question) {
  assert.match(question.sentenceAnswer, /[.!?]$/);
  assert.doesNotMatch(question.sentenceAnswer, /___|\([^)]*\)/);
  assert.ok(generator.sentenceWords(question.sentenceAnswer).length >= 3);
  assert.ok(question.sentenceAcceptable.includes(question.sentenceAnswer));
  for (const sentence of question.sentenceAcceptable) {
    assert.ok(canBuild(sentence, question.words), `Missing words for "${sentence}"`);
  }
  const accepted = new Set([question.answer, ...(question.acceptable || [])]
    .map((answer) => answer.toLowerCase().trim().replace(/[.!?]+$/, "")));
  let buildableWrong = false;
  for (const option of question.options) {
    const sentence = generator.makeSentenceAnswer(question, option);
    if (canBuild(sentence, question.words)) {
      assert.ok(question.answerWordCounts.includes(generator.sentenceWords(sentence).length), sentence);
      if (!accepted.has(option.toLowerCase().trim().replace(/[.!?]+$/, ""))) buildableWrong = true;
    }
  }
  assert.ok(buildableWrong, `No incorrect answer can be built for "${question.question || question.brokenSentence}"`);
}

test("Present Perfect keeps irregular participles separate from simple past", () => {
  const expected = { swim: "swum", ride: "ridden", eat: "eaten", drink: "drunk",
    go: "gone", fly: "flown", break: "broken", fall: "fallen", write: "written" };
  for (const [base, participle] of Object.entries(expected)) {
    assert.equal(generator.VERBS.find((verb) => verb.base === base).participle, participle);
  }
  assert.equal(generator.LESSON_VERBS.find((verb) => verb.base === "dig").participle, "dug");
});

test("mixed sessions contain only transformations and cover every tense and direction", () => {
  for (let iteration = 0; iteration < 250; iteration++) {
    for (const count of [15, 18]) {
      const questions = generator.generateQuestions(null, count);
      assert.equal(questions.length, count);
      for (const tense of Object.keys(generator.TENSES)) {
        assert.ok(questions.some((question) => question.tense === tense), tense);
      }
      for (const type of generator.QUESTION_TYPES) {
        assert.ok(questions.some((question) => question.type === type), type);
      }
      for (const [type, sourceForm] of [
        ["toNegative", "positive"], ["toPositive", "negative"],
        ["toQuestion", "positive"], ["toQuestion", "negative"],
        ["toPositive", "question"], ["toNegative", "question"],
      ]) {
        assert.ok(questions.some((question) => question.type === type && question.sourceForm === sourceForm));
      }
      questions.forEach((question) => {
        assert.ok(generator.QUESTION_TYPES.includes(question.type));
        assert.match(question.question, question.sourceForm === "question" ? /\?$/ : /\.$/);
        assert.notEqual(
          question.question.toLowerCase().replace(/[.!?]$/, ""),
          question.sentenceAnswer.toLowerCase().replace(/[.!?]$/, "")
        );
        assert.equal(question.sentenceAnswer.endsWith("?"), question.type === "toQuestion");
        validateChoices(question);
        validateSentence(question);
      });
    }
  }
});

function makeSwimTransformation(tense, type, sourceForm, subject) {
  const subjectIndex = generator.SUBJECTS.findIndex((item) => item.text === subject);
  const verbIndex = generator.LESSON_VERBS.findIndex((item) => item.base === "swim");
  assert.ok(subjectIndex >= 0 && verbIndex >= 0);
  const previousRandom = seededMath.random;
  let call = 0;
  seededMath.random = () => {
    call += 1;
    if (call === 1) return (subjectIndex + 0.5) / generator.SUBJECTS.length;
    if (call === 2) return 0;
    if (call === 3) return (verbIndex + 0.5) / generator.LESSON_VERBS.length;
    return 0;
  };
  try {
    return generator.makeTransformationQuestion(tense, type, sourceForm);
  } finally {
    seededMath.random = previousRandom;
  }
}

test("each tense transforms positive and negative sentences with correct agreement and irregular forms", () => {
  const cases = [
    ["presentSimple", "every day", [
      ["She swims", "She doesn't swim", "She does not swim", "Does she swim"],
      ["I swim", "I don't swim", "I do not swim", "Do I swim"],
      ["They swim", "They don't swim", "They do not swim", "Do they swim"],
    ]],
    ["presentContinuous", "right now", [
      ["She is swimming", "She isn't swimming", "She is not swimming", "Is she swimming"],
      ["I am swimming", "I'm not swimming", "I am not swimming", "Am I swimming"],
      ["They are swimming", "They aren't swimming", "They are not swimming", "Are they swimming"],
    ]],
    ["pastSimple", "yesterday", [
      ["She swam", "She didn't swim", "She did not swim", "Did she swim"],
      ["I swam", "I didn't swim", "I did not swim", "Did I swim"],
      ["They swam", "They didn't swim", "They did not swim", "Did they swim"],
    ]],
    ["pastContinuous", "when the phone rang", [
      ["She was swimming", "She wasn't swimming", "She was not swimming", "Was she swimming"],
      ["I was swimming", "I wasn't swimming", "I was not swimming", "Was I swimming"],
      ["They were swimming", "They weren't swimming", "They were not swimming", "Were they swimming"],
    ]],
    ["futureSimple", "tomorrow", [
      ["She will swim", "She won't swim", "She will not swim", "Will she swim"],
      ["I will swim", "I won't swim", "I will not swim", "Will I swim"],
      ["They will swim", "They won't swim", "They will not swim", "Will they swim"],
    ]],
    ["presentPerfect", "today", [
      ["She has swum", "She hasn't swum", "She has not swum", "Has she swum"],
      ["I have swum", "I haven't swum", "I have not swum", "Have I swum"],
      ["They have swum", "They haven't swum", "They have not swum", "Have they swum"],
    ]],
    ["pastPerfect", "before the visitors arrived", [
      ["She had swum", "She hadn't swum", "She had not swum", "Had she swum"],
      ["I had swum", "I hadn't swum", "I had not swum", "Had I swum"],
      ["They had swum", "They hadn't swum", "They had not swum", "Had they swum"],
    ]],
  ];

  for (const [tense, time, subjects] of cases) {
    for (const [index, [positive, negative, expanded, question]] of subjects.entries()) {
      const subject = ["She", "I", "They"][index];
      const sentence = (prefix, punctuation = ".") => `${prefix} across the pool ${time}${punctuation}`;
      const toNegative = makeSwimTransformation(tense, "toNegative", "positive", subject);
      assert.equal(toNegative.question, sentence(positive));
      assert.equal(toNegative.answer, sentence(negative));
      assert.deepEqual([...toNegative.acceptable], [sentence(negative), sentence(expanded)]);
      const toPositive = makeSwimTransformation(tense, "toPositive", "negative", subject);
      assert.equal(toPositive.question, sentence(negative));
      assert.equal(toPositive.answer, sentence(positive));
      for (const sourceForm of ["positive", "negative"]) {
        const toQuestion = makeSwimTransformation(tense, "toQuestion", sourceForm, subject);
        assert.equal(toQuestion.question, sentence(sourceForm === "positive" ? positive : negative));
        assert.equal(toQuestion.answer, sentence(question, "?"));
        validateSentence(generator.prepareSentenceQuestion(toQuestion));
      }
      for (const [type, expected] of [["toPositive", positive], ["toNegative", negative]]) {
        const fromQuestion = makeSwimTransformation(tense, type, "question", subject);
        assert.equal(fromQuestion.question, sentence(question, "?"));
        assert.equal(fromQuestion.answer, sentence(expected));
        if (type === "toNegative") assert.ok(fromQuestion.acceptable.includes(sentence(expanded)));
        validateSentence(generator.prepareSentenceQuestion(fromQuestion));
      }
      validateSentence(generator.prepareSentenceQuestion(toNegative));
      validateSentence(generator.prepareSentenceQuestion(toPositive));
    }
  }
});

test("compound subjects keep correct agreement and name capitalization", () => {
  const singular = makeSwimTransformation("presentSimple", "toQuestion", "positive", "My sister");
  assert.equal(singular.question, "My sister swims across the pool every day.");
  assert.equal(singular.answer, "Does my sister swim across the pool every day?");
  validateSentence(generator.prepareSentenceQuestion(singular));

  const plural = makeSwimTransformation("presentPerfect", "toNegative", "positive", "Tom and Anna");
  assert.equal(plural.question, "Tom and Anna have swum across the pool today.");
  assert.equal(plural.answer, "Tom and Anna haven't swum across the pool today.");
  assert.ok(plural.acceptable.includes("Tom and Anna have not swum across the pool today."));
  validateSentence(generator.prepareSentenceQuestion(plural));

  const question = makeSwimTransformation("presentPerfect", "toQuestion", "negative", "Tom and Anna");
  assert.equal(question.answer, "Have Tom and Anna swum across the pool today?");

  const fromQuestion = makeSwimTransformation("presentPerfect", "toPositive", "question", "Tom and Anna");
  assert.equal(fromQuestion.question, "Have Tom and Anna swum across the pool today?");
  assert.equal(fromQuestion.answer, "Tom and Anna have swum across the pool today.");
});

test("negative sources include both contracted and expanded forms", () => {
  const questions = [];
  for (let iteration = 0; iteration < 20; iteration++) {
    questions.push(...generator.generateQuestions(null, 15).filter((question) => question.sourceForm === "negative"));
  }
  assert.ok(questions.some((question) => /\b(?:do|does|did|am|is|are|was|were|will|have|has|had) not\b/.test(question.question)));
  assert.ok(questions.some((question) => /(?:n't|'m)\b/.test(question.question)));
});

test("Present Perfect drills use correct agreement, participles and time references", () => {
  for (let iteration = 0; iteration < 500; iteration++) {
    for (const type of ["mcq", "fill", "correction"]) {
      const question = generator.makePresentPerfect(type);
      validateChoices(question);
      assert.ok(/\b(?:has|have|hasn't|haven't)\b/.test(question.answer));
      assert.ok(!/\b(?:yesterday|ago|last week|has swam|have swam)\b/.test(`${question.question || ""} ${question.answer}`));
      const sentence = type === "correction" ? question.answer : question.question;
      const singular = !sentence.startsWith("Tom and Anna ") && /^(?:He|She|Winnie|Tom|Anna|Grandma|My (?:brother|sister|dad|mom|teacher|best friend)) /.test(sentence);
      assert.ok(new RegExp(`\\b${singular ? "has" : "have"}(?:n't)? `).test(question.answer));
    }
    const question = generator.makeFormQuestion("presentPerfect");
    assert.ok(/^(?:Has|Have) /.test(question.answer));
    assert.ok(question.question.includes("Present Perfect"));
  }
});

test("word-order tiles and choices preserve exactly the same words", () => {
  const tokens = (text) => text.toLowerCase().replace(/\.$/, "").split(/\s+/).sort().join(" ");
  for (const tense of Object.keys(generator.TENSES)) {
    for (let iteration = 0; iteration < 100; iteration++) {
      const question = generator.makeSentenceOrderQuestion(tense);
      validateChoices(question);
      const words = question.answer.replace(/\.$/, "").split(/\s+/);
      assert.deepEqual([...question.words].sort(), words.slice().sort());
      assert.notEqual(question.words.join(" "), words.join(" "));
      for (const option of question.options) assert.equal(tokens(option), tokens(question.answer));
    }
  }
});

test("gap answers become full sentences, including questions and contractions", () => {
  const cases = [
    [{ type: "mcq", question: "He ___ a pumpkin every day." }, "plants", "He plants a pumpkin every day."],
    [{ type: "fill", question: "My sister ___ (not / clean) the room." }, "does not clean", "My sister does not clean the room."],
    [{ type: "fill", question: "___ my brother ___ (visit) a small island last week?" }, "did my brother visit", "Did my brother visit a small island last week?"],
    [{ type: "fill", question: "I ___ (not / swim) right now." }, "'m not swimming", "I'm not swimming right now."],
    [{ type: "fill", question: "Look! I ___ (not / swim)." }, "am not swimming", "Look! I am not swimming."],
  ];
  for (const [question, answer, expected] of cases) {
    assert.equal(generator.makeSentenceAnswer(question, answer), expected);
  }

  const question = generator.prepareSentenceQuestion({
    type: "mcq",
    question: "She ___ right now.",
    answer: "is swimming",
    options: ["is swimming", "swims", "was swimming"],
  });
  assert.deepEqual([...question.answerWordCounts], [4, 5]);
  assert.ok(question.words.includes("swims"));
});

test("reading answers use full sentences with competing answer words", () => {
  const source = generator.READING_PASSAGES.find(
    (passage) => passage.question === "What did Winnie make from the empty pumpkin shell?"
  );
  const question = generator.prepareSentenceQuestion({ ...source, type: "comprehension" });
  assert.equal(question.sentenceAnswer, "Winnie made a helicopter from the empty pumpkin shell.");
  for (const word of ["helicopter", "wheelbarrow", "broomstick", "basket"]) {
    assert.ok(question.words.includes(word), word);
  }
  validateSentence(question);

  for (const passage of generator.READING_PASSAGES) {
    validateSentence(generator.prepareSentenceQuestion({ ...passage, type: "comprehension" }));
  }
});

test("Past Perfect expresses an action before a second past event", () => {
  for (const type of generator.QUESTION_TYPES) {
    const questions = generator.generateQuestions("pastPerfect", 18, { focus: { tense: "pastPerfect", type } });
    assert.equal(questions.length, 18);
    assert.ok(questions.every((question) => question.tense === "pastPerfect"));
    for (const question of questions) {
      validateChoices(question);
      assert.match(question.answer.toLowerCase(), /\bhad(?:n't)? /);
      assert.ok(`${question.question} ${question.answer}`.includes("before the visitors arrived"));
    }
  }
});

test("adaptive practice focuses only on valid transformation types", () => {
  let focusedCount = 0;
  for (let iteration = 0; iteration < 50; iteration++) {
    const questions = generator.generateQuestions(null, 15, { focus: { tense: "presentPerfect", type: "toQuestion" } });
    focusedCount += questions.filter((question) => question.tense === "presentPerfect" && question.type === "toQuestion").length;
    assert.ok(questions.some((question) => question.tense === "presentPerfect" && question.type === "toQuestion"));
  }
  assert.ok(focusedCount > 100, "Short mixed quizzes must leave room for adaptive practice");
  for (const type of generator.QUESTION_TYPES) {
    for (let iteration = 0; iteration < 50; iteration++) {
      const questions = generator.generateQuestions("presentPerfect", 18, { focus: { tense: "presentPerfect", type } });
      assert.equal(questions.length, 18);
      assert.ok(questions.every((question) => question.tense === "presentPerfect"));
      questions.forEach(validateChoices);
    }
  }
  const oldFocus = generator.generateQuestions(null, 15, { focus: { tense: "presentPerfect", type: "correction" } });
  assert.ok(oldFocus.every((question) => generator.QUESTION_TYPES.includes(question.type)));
});