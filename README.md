# English Tenses Challenge

Open [index.html](index.html) in a browser. No installation or server is needed.

## Learning materials

The generator keeps the original beach vocabulary and five tenses, and adds:

- Vocabulary from the supplied *Winnie's Amazing Pumpkin* book by Valerie Thomas and Korky Paul: vegetables, gardening, cooking, magic, the farmers' market, a beanstalk, and the pumpkin helicopter.
- Past Simple for story events, Past Continuous for ongoing past actions, and Past Perfect for an event completed before another past event (the pumpkin had broken away from its vine).
- Present Perfect statements, negatives, questions, and participles based on the two supplied Wordwall activities.

Sources:

- https://wordwall.net/resource/105674560/esl/present-perfect-statements-anagram
- https://wordwall.net/resource/105673298/esl/present-perfect-statements-complete-the-sentence
- The 19-page PDF supplied in chat.

The anagram source's "has swam" is corrected to "has swum". The verb table stores simple past and past participles separately. "Gotten" follows the American English form used in the gap-completion source.

Each mixed quiz/test covers all seven tenses through sentence transformations. Every exercise shows a labelled starting sentence or question and states which form to build, without changing the tense. Turn a positive sentence into a negative one, turn a negative into a positive, make a positive question from either, or turn a question into a positive or negative sentence. For example, "Does she play football?" becomes "She plays football" or "She doesn't play football." Standalone reading-comprehension questions are not included.

Build each answer from a shuffled word bank. Drag words into place or select them; drag selected words to reorder them, select one to return it, or use Clear to start again. There is no required word count, and some words are extra. Any non-empty answer can be submitted, but only correct sentences score points. Contracted and uncontracted negatives are accepted and can require different word counts. Answers are checked without regard to capitalization or final punctuation. New vocabulary is favoured without removing earlier vocabulary. Adaptive practice focuses on transformation types; statistics for the former exercise types remain stored but are not used to select a focus.

## Verification

Run the dependency-free tests with Node.js:

```bash
node --test questions.test.cjs app.test.cjs
node --check questions.js
node --check app.js
```

Tests cover transformations in both directions across all tenses, participles, subject agreement, contracted and uncontracted negatives, seeded mixed sessions, sentence-building tiles and scoring, and adaptive practice.

Browser verification covered a complete 18-question challenge, scoring and review, mouse and touch dragging, keyboard controls, and a mobile layout.