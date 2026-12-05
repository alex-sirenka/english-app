// English Tenses Challenge - app logic

const LEARNING_STATS_KEY = "englishTensesChallenge.learningStats.v1";
const RECENT_WINDOW = 20;
const MIN_ATTEMPTS_FOR_FOCUS = 4;
const MASTERY_THRESHOLD = 0.9;

const startScreen = document.getElementById("start-screen");
const quizScreen = document.getElementById("quiz-screen");
const resultsScreen = document.getElementById("results-screen");

const startBtn = document.getElementById("start-btn");
const pickingEl = document.getElementById("picking");

const quizTitleEl = document.getElementById("quiz-title");
const quizProgressEl = document.getElementById("quiz-progress");
const progressFillEl = document.getElementById("progress-fill");
const questionSourceLabelEl = document.getElementById("question-source-label");
const questionInstructionEl = document.getElementById("question-instruction");
const questionTextEl = document.getElementById("question-text");
const answerAreaEl = document.getElementById("answer-area");
const nextBtn = document.getElementById("next-btn");

const resultsScoreEl = document.getElementById("results-score");
const resultsCommentEl = document.getElementById("results-comment");
const resultsReviewEl = document.getElementById("results-review");
const restartBtn = document.getElementById("restart-btn");

let state = null;

const TYPE_LABELS = {
  toNegative: "making negative sentences",
  toPositive: "making positive sentences",
  toQuestion: "forming questions",
};

const TYPE_INSTRUCTIONS = {
  toNegative: "Build a negative sentence",
  toPositive: "Build a positive sentence",
  toQuestion: "Build a positive question",
};

const SOURCE_LABELS = {
  positive: "Starting positive sentence:",
  negative: "Starting negative sentence:",
  question: "Starting question:",
};

function normalize(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[.!?]+$/g, "")
    .replace(/\s+/g, " ");
}

function loadLearningStats() {
  try {
    return JSON.parse(localStorage.getItem(LEARNING_STATS_KEY)) || {};
  } catch {
    return {};
  }
}

function saveLearningStats(stats) {
  localStorage.setItem(LEARNING_STATS_KEY, JSON.stringify(stats));
}

function areaKey(tense, type) {
  return `${tense}|${type}`;
}

function describeArea(area) {
  if (!area) return "";
  return `${TENSES[area.tense]} + ${TYPE_LABELS[area.type] || area.type}`;
}

function getAdaptiveFocus() {
  const stats = loadLearningStats();
  let weakest = null;

  Object.entries(stats).forEach(([key, history]) => {
    if (!Array.isArray(history) || history.length < MIN_ATTEMPTS_FOR_FOCUS) return;
    const [tense, type] = key.split("|");
    if (!Object.prototype.hasOwnProperty.call(TENSES, tense) || !QUESTION_TYPES.includes(type)) return;
    const total = history.length;
    const correct = history.filter(Boolean).length;
    const rate = correct / total;
    const mistakes = total - correct;

    if (rate >= MASTERY_THRESHOLD || mistakes === 0) return;
    if (!weakest || mistakes > weakest.mistakes || (mistakes === weakest.mistakes && rate < weakest.rate)) {
      weakest = { tense, type, total, correct, rate, mistakes };
    }
  });

  return weakest;
}

function recordLearningStats(answers) {
  const stats = loadLearningStats();

  answers.forEach(({ question, isCorrect }) => {
    const key = areaKey(question.tense, question.type);
    const history = Array.isArray(stats[key]) ? stats[key] : [];
    history.push(Boolean(isCorrect));
    stats[key] = history.slice(-RECENT_WINDOW);
  });

  saveLearningStats(stats);
}

function pickChallenge() {
  const isQuiz = Math.random() < 0.5;
  const focus = getAdaptiveFocus();

  let title;
  let count;

  if (isQuiz) {
    title = "Quiz: Mixed Tenses";
    count = 15;
  } else {
    title = "Test: Mixed Tenses";
    count = 18;
  }

  const questions = generateQuestions(null, count, { focus });

  return { mode: isQuiz ? "quiz" : "test", title, questions, focus };
}

function startChallenge() {
  pickingEl.classList.remove("hidden");
  startBtn.disabled = true;

  setTimeout(() => {
    const challenge = pickChallenge();
    state = {
      title: challenge.title,
      questions: challenge.questions,
      focus: challenge.focus,
      index: 0,
      answers: [],
      selectedOption: null,
    };
    pickingEl.classList.add("hidden");
    startBtn.disabled = false;
    showScreen(quizScreen);
    renderQuestion();
  }, 700);
}

function showScreen(screen) {
  [startScreen, quizScreen, resultsScreen].forEach((s) => s.classList.add("hidden"));
  screen.classList.remove("hidden");
}

function instructionFor(question) {
  if (!TYPE_INSTRUCTIONS[question.type] || !Object.prototype.hasOwnProperty.call(TENSES, question.tense)) {
    throw new Error(`Unsupported transformation: ${question.tense} / ${question.type}`);
  }
  return `${TENSES[question.tense]}: ${TYPE_INSTRUCTIONS[question.type]}`;
}

function sourceLabelFor(question) {
  if (!Object.prototype.hasOwnProperty.call(SOURCE_LABELS, question.sourceForm)) {
    throw new Error(`Unsupported source form: ${question.sourceForm}`);
  }
  return SOURCE_LABELS[question.sourceForm];
}

function renderQuestion() {
  const q = state.questions[state.index];
  quizTitleEl.textContent = state.title;
  quizProgressEl.textContent = `Question ${state.index + 1} / ${state.questions.length}`;
  progressFillEl.style.width = `${(state.index / state.questions.length) * 100}%`;

  nextBtn.disabled = true;
  nextBtn.textContent = state.index === state.questions.length - 1 ? "Finish 🏁" : "Next ➡";
  answerAreaEl.innerHTML = "";

  questionSourceLabelEl.textContent = sourceLabelFor(q);
  questionTextEl.textContent = q.question;
  questionInstructionEl.textContent = instructionFor(q);
  renderWordOrder(q.words, q.sentenceAcceptable, q.answerWordCounts);
}

function renderWordOrder(words, acceptableAnswers, answerLengths) {
  const selectedIndices = [];
  const correctAnswers = new Set(acceptableAnswers.map(normalize));
  let drag = null;
  let suppressClick = false;

  const sentenceSection = document.createElement("div");
  sentenceSection.className = "word-section";
  const sentenceLabel = document.createElement("p");
  sentenceLabel.id = "sentence-label";
  sentenceLabel.className = "word-label";
  sentenceLabel.textContent = "Your answer";
  const sentence = document.createElement("div");
  sentence.className = "word-tiles sentence-tiles";
  sentence.setAttribute("role", "group");
  sentence.setAttribute("aria-labelledby", sentenceLabel.id);
  const sentencePlaceholder = document.createElement("span");
  sentencePlaceholder.className = "word-placeholder";
  sentencePlaceholder.textContent = "Drag or select words from the bank below.";
  sentence.appendChild(sentencePlaceholder);
  const hint = document.createElement("p");
  hint.className = "word-hint";
  hint.textContent = "Drag to rearrange words, or select a word to return it to the bank.";
  sentenceSection.appendChild(sentenceLabel);
  sentenceSection.appendChild(sentence);
  sentenceSection.appendChild(hint);

  const bankSection = document.createElement("div");
  bankSection.className = "word-section";
  const bankLabel = document.createElement("p");
  bankLabel.id = "word-bank-label";
  bankLabel.className = "word-label";
  bankLabel.textContent = "Word bank";
  const bank = document.createElement("div");
  bank.className = "word-tiles word-bank";
  bank.setAttribute("role", "group");
  bank.setAttribute("aria-labelledby", bankLabel.id);
  const bankPlaceholder = document.createElement("span");
  bankPlaceholder.className = "word-placeholder";
  bankPlaceholder.textContent = "All words used.";
  bank.appendChild(bankPlaceholder);
  const bankHint = document.createElement("p");
  bankHint.className = "word-hint";
  bankHint.textContent = `Use ${answerLengths.join(" or ")} words.${words.length > answerLengths[0] ? " Some words may be extra." : ""}`;
  bankSection.appendChild(bankLabel);
  bankSection.appendChild(bank);
  bankSection.appendChild(bankHint);

  const clearBtn = document.createElement("button");
  clearBtn.type = "button";
  clearBtn.className = "word-clear";
  clearBtn.textContent = "Clear";
  clearBtn.setAttribute("aria-label", "Clear sentence");
  const announcement = document.createElement("span");
  announcement.className = "visually-hidden";
  announcement.setAttribute("aria-live", "polite");

  const tiles = words.map((word, index) => {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "word-tile";
    tile.textContent = word;
    tile.addEventListener("click", (event) => {
      if (suppressClick) return;
      const selectedIndex = selectedIndices.indexOf(index);
      if (selectedIndex === -1) selectedIndices.push(index);
      else selectedIndices.splice(selectedIndex, 1);
      update();
      tile.focus({ preventScroll: event.detail !== 0 });
    });
    tile.addEventListener("pointerdown", (event) => {
      if (drag || !event.isPrimary || event.button !== 0) return;
      drag = {
        index,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        x: event.clientX,
        y: event.clientY,
        active: false,
        preview: null,
        frame: null,
      };
      tile.setPointerCapture(event.pointerId);
    });
    tile.addEventListener("pointermove", (event) => {
      if (!drag || drag.pointerId !== event.pointerId) return;
      drag.x = event.clientX;
      drag.y = event.clientY;
      if (!drag.active && Math.hypot(drag.x - drag.startX, drag.y - drag.startY) >= 8) {
        drag.active = true;
        drag.preview = document.createElement("div");
        drag.preview.className = "word-tile word-drag-preview";
        drag.preview.textContent = word;
        drag.preview.setAttribute("aria-hidden", "true");
        document.body.appendChild(drag.preview);
        tile.classList.add("dragging");
        drag.frame = window.requestAnimationFrame(scrollWhileDragging);
      }
      if (drag.active) {
        event.preventDefault();
        drag.preview.style.left = `${drag.x}px`;
        drag.preview.style.top = `${drag.y}px`;
        showDropTarget(dropTargetAt(drag.x, drag.y));
      }
    });
    tile.addEventListener("pointerup", (event) => {
      if (!drag || drag.pointerId !== event.pointerId) return;
      const dragged = drag.active;
      const target = dragged ? dropTargetAt(event.clientX, event.clientY) : null;
      clearDrag();
      if (!dragged) return;
      suppressClick = true;
      window.setTimeout(() => { suppressClick = false; }, 0);
      if (target && moveWord(index, target)) update();
      tile.focus({ preventScroll: true });
    });
    tile.addEventListener("pointercancel", (event) => {
      if (drag && drag.pointerId === event.pointerId) clearDrag();
    });
    tile.addEventListener("lostpointercapture", (event) => {
      if (drag && drag.pointerId === event.pointerId) clearDrag();
    });
    return tile;
  });

  function dropTargetAt(x, y) {
    const element = document.elementFromPoint(x, y);
    const zone = element?.closest(".sentence-tiles, .word-bank");
    if (zone !== sentence && zone !== bank) return null;
    const targetTile = element.closest(".word-tile");
    if (zone === sentence && targetTile && sentence.contains(targetTile)) {
      const rect = targetTile.getBoundingClientRect();
      return { zone, index: tiles.indexOf(targetTile), after: x >= rect.left + rect.width / 2 };
    }
    return { zone, index: -1, after: false };
  }

  function showDropTarget(target) {
    sentence.classList.toggle("drop-target", target?.zone === sentence);
    bank.classList.toggle("drop-target", target?.zone === bank);
    tiles.forEach((tile) => tile.classList.remove("drop-before", "drop-after"));
    if (target && target.index >= 0 && target.index !== drag.index) {
      tiles[target.index].classList.add(target.after ? "drop-after" : "drop-before");
    }
  }

  function scrollWhileDragging() {
    if (!drag || !drag.active) return;
    const edge = 48;
    const distance = drag.y < edge
      ? -Math.ceil((edge - drag.y) / 4)
      : drag.y > window.innerHeight - edge
        ? Math.ceil((drag.y - (window.innerHeight - edge)) / 4)
        : 0;
    if (distance) {
      window.scrollBy(0, distance);
      showDropTarget(dropTargetAt(drag.x, drag.y));
    }
    drag.frame = window.requestAnimationFrame(scrollWhileDragging);
  }

  function clearDrag() {
    if (drag.frame !== null) window.cancelAnimationFrame(drag.frame);
    drag.preview?.remove();
    tiles[drag.index].classList.remove("dragging");
    sentence.classList.remove("drop-target");
    bank.classList.remove("drop-target");
    tiles.forEach((tile) => tile.classList.remove("drop-before", "drop-after"));
    drag = null;
  }

  function moveWord(index, target) {
    const current = selectedIndices.indexOf(index);
    if (target.zone === bank) {
      if (current === -1) return false;
      selectedIndices.splice(current, 1);
      return true;
    }
    if (target.index === index) return false;
    if (current !== -1) selectedIndices.splice(current, 1);
    const targetPosition = selectedIndices.indexOf(target.index);
    const position = targetPosition === -1
      ? selectedIndices.length
      : targetPosition + (target.after ? 1 : 0);
    selectedIndices.splice(position, 0, index);
    return true;
  }

  clearBtn.addEventListener("click", (event) => {
    selectedIndices.length = 0;
    update();
    tiles[0]?.focus({ preventScroll: event.detail !== 0 });
  });

  [sentenceSection, bankSection, clearBtn, announcement].forEach((element) =>
    answerAreaEl.appendChild(element)
  );

  function update() {
    selectedIndices.forEach((index) => {
      tiles[index].setAttribute("aria-label", `Remove ${words[index]} from sentence`);
      sentence.appendChild(tiles[index]);
    });
    tiles.forEach((tile, index) => {
      if (!selectedIndices.includes(index)) {
        tile.setAttribute("aria-label", `Add ${words[index]} to sentence`);
        bank.appendChild(tile);
      }
    });

    const givenAnswer = selectedIndices.map((index) => words[index]).join(" ");
    sentencePlaceholder.hidden = selectedIndices.length > 0;
    bankPlaceholder.hidden = selectedIndices.length < words.length;
    clearBtn.disabled = selectedIndices.length === 0;
    announcement.textContent = givenAnswer ? `Your answer: ${givenAnswer}` : "No words selected.";

    if (answerLengths.includes(selectedIndices.length)) {
      recordAnswer(givenAnswer, correctAnswers.has(normalize(givenAnswer)));
    } else {
      state.pendingAnswer = null;
      nextBtn.disabled = true;
    }
  }

  update();
}

function recordAnswer(givenAnswer, isCorrect) {
  state.pendingAnswer = { givenAnswer, isCorrect };
  nextBtn.disabled = false;
}

function evaluateCurrentQuestion() {
  const q = state.questions[state.index];
  const pending = state.pendingAnswer;
  if (!pending) throw new Error("Cannot continue without a complete answer.");

  state.answers.push({
    question: q,
    givenAnswer: pending.givenAnswer,
    isCorrect: pending.isCorrect,
  });

  state.pendingAnswer = null;
}

function nextQuestion() {
  evaluateCurrentQuestion();

  if (state.index < state.questions.length - 1) {
    state.index += 1;
    renderQuestion();
  } else {
    progressFillEl.style.width = "100%";
    showResults();
  }
}

function showResults() {
  const total = state.answers.length;
  const correct = state.answers.filter((a) => a.isCorrect).length;
  const percent = Math.round((correct / total) * 100);
  recordLearningStats(state.answers);
  const nextFocus = getAdaptiveFocus();

  resultsScoreEl.textContent = `${correct} / ${total} correct (${percent}%)`;

  let comment;
  if (percent >= 90) comment = "🏆 Amazing! You're a tenses superstar!";
  else if (percent >= 70) comment = "🎉 Great job! Keep practicing!";
  else if (percent >= 50) comment = "👍 Good effort! A little more practice will help.";
  else comment = "💪 Keep going! Practice makes perfect.";
  if (nextFocus) {
    const focusRate = Math.round(nextFocus.rate * 100);
    comment += ` Next round will practice ${describeArea(nextFocus)} (${focusRate}% recently).`;
  } else {
    comment += " Weak areas are at 90%+ recently, so the next round will be fully mixed.";
  }
  resultsCommentEl.textContent = comment;

  resultsReviewEl.innerHTML = "";
  state.answers.forEach((a, i) => {
    const q = a.question;
    const item = document.createElement("div");
    item.className = `review-item ${a.isCorrect ? "" : "incorrect"}`.trim();

    const questionLabel = `${sourceLabelFor(q)} ${q.question} ${instructionFor(q)}`;

    item.innerHTML = `
      <div class="review-question">${i + 1}. ${a.isCorrect ? "✅" : "❌"} ${escapeHtml(
      questionLabel
    )}</div>
      <div class="review-answer">Your answer: <strong>${escapeHtml(a.givenAnswer)}</strong></div>
      ${
        a.isCorrect
          ? ""
          : `<div class="review-answer">Correct answer: <strong>${escapeHtml(
              q.sentenceAnswer
            )}</strong></div>`
      }
      <div class="review-explanation">💡 ${escapeHtml(q.explanation)}</div>
    `;
    resultsReviewEl.appendChild(item);
  });

  showScreen(resultsScreen);
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

startBtn.addEventListener("click", startChallenge);
nextBtn.addEventListener("click", nextQuestion);
restartBtn.addEventListener("click", () => {
  state = null;
  showScreen(startScreen);
});
