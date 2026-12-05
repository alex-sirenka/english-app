// English Tenses Challenge - question generator.
// Instead of a fixed list, questions are built on the fly by combining
// verbs x subjects x time phrases x sentence patterns. This gives many
// thousands of possible unique questions per tense, so every session
// (and every quiz/test) can look different.

const TENSES = {
  presentSimple: "Present Simple",
  presentContinuous: "Present Continuous",
  pastSimple: "Past Simple",
  pastContinuous: "Past Continuous",
  futureSimple: "Future Simple",
  presentPerfect: "Present Perfect",
  pastPerfect: "Past Perfect",
};

const PAST_PARTICIPLES = {
  speak: "spoken", sing: "sung", go: "gone", eat: "eaten", drink: "drunk",
  run: "run", swim: "swum", ride: "ridden", drive: "driven", see: "seen",
  take: "taken", give: "given", draw: "drawn", break: "broken", fall: "fallen",
  grow: "grown", ring: "rung", rise: "risen", throw: "thrown", wear: "worn",
  write: "written", fly: "flown",
};

const VERBS = [
  ["play", "plays", "playing", "played"],
  ["watch", "watches", "watching", "watched"],
  ["work", "works", "working", "worked"],
  ["clean", "cleans", "cleaning", "cleaned"],
  ["cook", "cooks", "cooking", "cooked"],
  ["study", "studies", "studying", "studied"],
  ["walk", "walks", "walking", "walked"],
  ["talk", "talks", "talking", "talked"],
  ["listen", "listens", "listening", "listened"],
  ["visit", "visits", "visiting", "visited"],
  ["open", "opens", "opening", "opened"],
  ["close", "closes", "closing", "closed"],
  ["help", "helps", "helping", "helped"],
  ["wash", "washes", "washing", "washed"],
  ["wait", "waits", "waiting", "waited"],
  ["finish", "finishes", "finishing", "finished"],
  ["start", "starts", "starting", "started"],
  ["stop", "stops", "stopping", "stopped"],
  ["plan", "plans", "planning", "planned"],
  ["dance", "dances", "dancing", "danced"],
  ["jump", "jumps", "jumping", "jumped"],
  ["climb", "climbs", "climbing", "climbed"],
  ["paint", "paints", "painting", "painted"],
  ["smile", "smiles", "smiling", "smiled"],
  ["laugh", "laughs", "laughing", "laughed"],
  ["travel", "travels", "traveling", "traveled"],
  ["carry", "carries", "carrying", "carried"],
  ["try", "tries", "trying", "tried"],
  ["cry", "cries", "crying", "cried"],
  ["call", "calls", "calling", "called"],
  ["live", "lives", "living", "lived"],
  ["love", "loves", "loving", "loved"],
  ["use", "uses", "using", "used"],
  ["move", "moves", "moving", "moved"],
  ["arrive", "arrives", "arriving", "arrived"],
  ["learn", "learns", "learning", "learned"],
  ["teach", "teaches", "teaching", "taught"],
  ["speak", "speaks", "speaking", "spoke"],
  ["sing", "sings", "singing", "sang"],
  ["go", "goes", "going", "went"],
  ["do", "does", "doing", "did"],
  ["have", "has", "having", "had"],
  ["eat", "eats", "eating", "ate"],
  ["drink", "drinks", "drinking", "drank"],
  ["run", "runs", "running", "ran"],
  ["swim", "swims", "swimming", "swam"],
  ["ride", "rides", "riding", "rode"],
  ["drive", "drives", "driving", "drove"],
  ["see", "sees", "seeing", "saw"],
  ["buy", "buys", "buying", "bought"],
  ["bring", "brings", "bringing", "brought"],
  ["make", "makes", "making", "made"],
  ["take", "takes", "taking", "took"],
  ["give", "gives", "giving", "gave"],
  ["send", "sends", "sending", "sent"],
  ["build", "builds", "building", "built"],
  ["draw", "draws", "drawing", "drew"],
  ["break", "breaks", "breaking", "broke"],
  ["feel", "feels", "feeling", "felt"],
  ["fall", "falls", "falling", "fell"],
  ["grow", "grows", "growing", "grew"],
  ["keep", "keeps", "keeping", "kept"],
  ["leave", "leaves", "leaving", "left"],
  ["lose", "loses", "losing", "lost"],
  ["meet", "meets", "meeting", "met"],
  ["pay", "pays", "paying", "paid"],
  ["ring", "rings", "ringing", "rang"],
  ["rise", "rises", "rising", "rose"],
  ["sell", "sells", "selling", "sold"],
  ["sit", "sits", "sitting", "sat"],
  ["sleep", "sleeps", "sleeping", "slept"],
  ["stand", "stands", "standing", "stood"],
  ["tell", "tells", "telling", "told"],
  ["think", "thinks", "thinking", "thought"],
  ["throw", "throws", "throwing", "threw"],
  ["understand", "understands", "understanding", "understood"],
  ["wear", "wears", "wearing", "wore"],
  ["win", "wins", "winning", "won"],
  ["write", "writes", "writing", "wrote"],
  ["fly", "flies", "flying", "flew"],
  ["catch", "catches", "catching", "caught"],
].map(([base, s, ing, past]) => ({ base, s, ing, past, participle: PAST_PARTICIPLES[base] || past }));

const VERB_COMPLEMENTS = {
  play: " football",
  watch: " the fish",
  work: " on a little boat",
  clean: " the goggles",
  cook: " fish soup",
  study: " English",
  walk: " along the shore",
  talk: " to a friend on the beach",
  listen: " to the waves",
  visit: " a small island",
  open: " the hut door",
  close: " the yellow box",
  help: " my friend",
  wash: " the flippers",
  wait: " for the boat",
  finish: " the map",
  start: " the adventure",
  stop: " near the rocks",
  plan: " an island trip",
  dance: " on the sand",
  jump: " into the water",
  climb: " a coconut tree",
  paint: " a bright fish",
  smile: " at the camera",
  laugh: " at the funny crab",
  travel: " to a little island",
  carry: " a beach bag",
  try: " the flippers",
  cry: " near the wet towel",
  call: " from the shore",
  live: " near the sea",
  love: " the blue water",
  use: " a map",
  move: " the towel",
  arrive: " at the island",
  learn: " sea words",
  teach: " English",
  speak: " English",
  sing: " a sea song",
  go: " to the beach",
  do: " a treasure hunt",
  have: " a lovely swim",
  eat: " coconut cake",
  drink: " cold juice",
  run: " across the sand",
  swim: " under the waves",
  ride: " in a yellow boat",
  drive: " to the beach",
  see: " a dolphin",
  buy: " a postcard",
  bring: " a towel",
  make: " a sandcastle",
  take: " a photo of the sea",
  give: " a shell to a friend",
  send: " a postcard",
  build: " a sandcastle",
  draw: " a sea turtle",
  break: " a shell",
  feel: " happy",
  fall: " into the warm sand",
  grow: " palm trees",
  keep: " a shell collection",
  leave: " the island",
  lose: " the magic wand",
  meet: " a friendly dolphin",
  pay: " for ice cream",
  ring: " the little bell",
  rise: " above the waves",
  sell: " lemonade on the beach",
  sit: " under a palm tree",
  sleep: " in the beach hut",
  stand: " near the water",
  tell: " a sea story",
  think: " about the island",
  throw: " a shell into the sea",
  understand: " the map",
  wear: " swimming goggles",
  win: " the beach game",
  write: " a postcard",
  fly: " a kite",
  catch: " a little fish",
};

const CAT_I = { be: "am", wasWere: "was", doAux: "do", doNeg: "don't", verbForm: (v) => v.base };
const LESSON_VERBS = [
  ["plant", "plants", "planting", "planted", "planted", " vegetables in the garden"],
  ["grow", "grows", "growing", "grew", "grown", " pumpkins"],
  ["water", "waters", "watering", "watered", "watered", " the plants"],
  ["pull", "pulls", "pulling", "pulled", "pulled", " up the weeds"],
  ["dig", "digs", "digging", "dug", "dug", " a vegetable patch"],
  ["wave", "waves", "waving", "waved", "waved", " a magic wand"],
  ["shout", "shouts", "shouting", "shouted", "shouted", " a magic word"],
  ["chop", "chops", "chopping", "chopped", "chopped", " the pumpkin"],
  ["peel", "peels", "peeling", "peeled", "peeled", " the potatoes"],
  ["stir", "stirs", "stirring", "stirred", "stirred", " cream into the soup"],
  ["share", "shares", "sharing", "shared", "shared", " the pumpkin with friends"],
  ["change", "changes", "changing", "changed", "changed", " a pumpkin into a helicopter"],
  ["cook", "cooks", "cooking", "cooked", "cooked", " pumpkin soup"],
  ["make", "makes", "making", "made", "made", " pumpkin pies and scones"],
  ["eat", "eats", "eating", "ate", "eaten", " roast pumpkin"],
  ["buy", "buys", "buying", "bought", "bought", " cabbage and parsnips at the farmers' market"],
  ["carry", "carries", "carrying", "carried", "carried", " a basket of carrots and spinach"],
  ["climb", "climbs", "climbing", "climbed", "climbed", " down a giant beanstalk"],
  ["slide", "slides", "sliding", "slid", "slid", " down the beanstalk"],
  ["look", "looks", "looking", "looked", "looked", " out of the bathroom window"],
  ["open", "opens", "opening", "opened", "opened", " the garden gate"],
  ["find", "finds", "finding", "found", "found", " a snail near the beans"],
  ["meet", "meets", "meeting", "met", "met", " a friend at the market"],
  ["help", "helps", "helping", "helped", "helped", " in the garden"],
  ["finish", "finishes", "finishing", "finished", "finished", " making a table"],
  ["walk", "walks", "walking", "walked", "walked", " to the park"],
  ["break", "breaks", "breaking", "broke", "broken", " a cup"],
  ["ride", "rides", "riding", "rode", "ridden", " on the bus"],
  ["drive", "drives", "driving", "drove", "driven", " to the store"],
  ["drink", "drinks", "drinking", "drank", "drunk", " a cup of coffee"],
  ["swim", "swims", "swimming", "swam", "swum", " across the pool"],
  ["fix", "fixes", "fixing", "fixed", "fixed", " a car"],
  ["clean", "cleans", "cleaning", "cleaned", "cleaned", " the room"],
  ["cook", "cooks", "cooking", "cooked", "cooked", " eggs"],
  ["eat", "eats", "eating", "ate", "eaten", " pizza"],
  ["break", "breaks", "breaking", "broke", "broken", " the computer"],
  ["use", "uses", "using", "used", "used", " the Big Book of Spells"],
  ["fly", "flies", "flying", "flew", "flown", " in an orange helicopter"],
  ["get", "gets", "getting", "got", "gotten", " hot"],
  ["stop", "stops", "stopping", "stopped", "stopped", " working"],
].map(([base, s, ing, past, participle, complement]) => ({ base, s, ing, past, participle, complement }));

const CAT_S3 = { be: "is", wasWere: "was", doAux: "does", doNeg: "doesn't", verbForm: (v) => v.s };
const CAT_P2 = { be: "are", wasWere: "were", doAux: "do", doNeg: "don't", verbForm: (v) => v.base };

const SUBJECTS = [
  { text: "I", cat: CAT_I },
  { text: "You", cat: CAT_P2 },
  { text: "We", cat: CAT_P2 },
  { text: "They", cat: CAT_P2 },
  { text: "He", cat: CAT_S3 },
  { text: "She", cat: CAT_S3 },
  { text: "Winnie", cat: CAT_S3, proper: true },
  { text: "Tom", cat: CAT_S3, proper: true },
  { text: "Anna", cat: CAT_S3, proper: true },
  { text: "Grandma", cat: CAT_S3, proper: true },
  { text: "My brother", cat: CAT_S3 },
  { text: "My sister", cat: CAT_S3 },
  { text: "My dad", cat: CAT_S3 },
  { text: "My mom", cat: CAT_S3 },
  { text: "My teacher", cat: CAT_S3 },
  { text: "My best friend", cat: CAT_S3 },
  { text: "My parents", cat: CAT_P2 },
  { text: "The children", cat: CAT_P2 },
  { text: "My friends", cat: CAT_P2 },
  { text: "The students", cat: CAT_P2 },
  { text: "Tom and Anna", cat: CAT_P2, proper: true },
  { text: "My grandparents", cat: CAT_P2 },
];

const PS_PHRASES = ["every day", "every morning", "every weekend", "on Saturdays", "on Sundays", "twice a week", "after school", "in the evening"];
const PC_PHRASES = ["right now", "at the moment", "today"];
const PAST_PHRASES = ["yesterday", "last week", "last weekend", "a few days ago", "last Friday", "after school", "in the evening"];
const PAST_CONT_EVENTS = ["the phone rang", "it started to rain", "someone walked in", "the lights went out", "someone came home", "the bell rang", "someone knocked on the door", "the music stopped", "it began to snow", "the lesson started"];
const FUTURE_PHRASES = ["tomorrow", "next week", "next weekend", "soon", "after school", "in the evening"];
const PRESENT_PERFECT_PHRASES = ["today", "this week", "this month"];

const READING_PASSAGES = [
  {
    tense: "pastSimple", material: "pumpkin",
    passage: "Winnie bought vegetables at the farmers' market. Taking them home on her broomstick was difficult, so she decided to make a vegetable patch in her garden.",
    question: "Why did Winnie decide to grow vegetables?",
    options: ["They were difficult to carry home", "She disliked vegetables", "The market was closed", "Wilbur lost the basket"],
    answer: "They were difficult to carry home",
    answerTemplate: "{answer}.",
    explanation: "The vegetables were difficult to bring home on a broomstick.",
  },
  {
    tense: "pastSimple", material: "pumpkin",
    passage: "Winnie planted seeds, watered her plants, and removed weeds. Snails, rabbits, and caterpillars ate the plants. She tried magic to make the garden grow faster.",
    question: "What problem did Winnie have in her vegetable patch?",
    options: ["Creatures ate her plants", "She forgot where her house was", "Her helicopter broke", "There were no seeds"],
    answer: "Creatures ate her plants",
    answerTemplate: "{answer}.",
    explanation: "Snails, rabbits, and caterpillars ate the growing plants.",
  },
  {
    tense: "pastSimple", material: "pumpkin",
    passage: "Winnie cooked pies, scones, and soup from a huge pumpkin. She shared the remaining pumpkin with visitors. Later, she used magic to turn the empty shell into a helicopter.",
    question: "What did Winnie make from the empty pumpkin shell?",
    options: ["A helicopter", "A wheelbarrow", "A broomstick", "A basket"],
    answer: "A helicopter",
    answerTemplate: "Winnie made {answer} from the empty pumpkin shell.",
    explanation: "The shell became a helicopter, not a house or a coach.",
  },
  {
    tense: "pastContinuous", material: "pumpkin",
    passage: "The vegetables were growing around Winnie's house while she was indoors. Leaves were covering the windows, and a giant cabbage was blocking the door.",
    question: "What was blocking the door?",
    options: ["A giant cabbage", "A bowl of soup", "A broomstick", "A wheelbarrow"],
    answer: "A giant cabbage",
    answerTemplate: "{answer} was blocking the door.",
    explanation: "Was blocking describes the cabbage in the way of the door.",
  },
  {
    tense: "presentSimple", material: "pumpkin",
    passage: "Winnie enjoys broccoli, cauliflower, peas, and parsnips. Roast pumpkin is her favourite. Wilbur prefers pumpkin soup with plenty of cream.",
    question: "What does Wilbur like in his pumpkin soup?",
    options: ["Cream", "Pumpkin seeds", "Spinach", "Tomatoes"],
    answer: "Cream",
    answerTemplate: "Wilbur likes {answer} in his pumpkin soup.",
    explanation: "Wilbur likes cream stirred into his soup.",
  },
  {
    tense: "presentPerfect", material: "pumpkin",
    passage: "Winnie has cooked pumpkin soup today. The visitors have taken the leftover pumpkin, but she hasn't changed the empty shell yet. It is still in the garden.",
    question: "What hasn't Winnie done yet?",
    options: ["Changed the empty shell", "Cooked pumpkin soup", "Shared the pumpkin", "Met the visitors"],
    answer: "Changed the empty shell",
    answerTemplate: "Winnie hasn't {answer} yet.",
    explanation: "Hasn't changed uses has not + past participle for an action not completed yet.",
  },
  {
    tense: "presentPerfect",
    passage: "Anna has ridden the bus to the park today. Her friends have walked there. Tom hasn't finished his homework yet, so he is still at home.",
    question: "Why is Tom still at home?",
    options: ["He hasn't finished his homework", "He has broken a cup", "He has gone fishing", "He has cleaned the room"],
    answer: "He hasn't finished his homework",
    answerTemplate: "{answer}.",
    explanation: "Hasn't finished describes unfinished homework with a present result.",
  },
  {
    tense: "pastPerfect", material: "pumpkin",
    passage: "The pumpkin had broken away from its vine before Winnie finished her spell. The rest of the garden became small again, but the fallen pumpkin stayed enormous.",
    question: "What had happened before Winnie finished her spell?",
    options: ["The pumpkin had broken away from the vine", "Winnie had made a helicopter", "Wilbur had eaten all the soup", "The visitors had emptied the shell"],
    answer: "The pumpkin had broken away from the vine",
    answerTemplate: "{answer} before Winnie finished her spell.",
    explanation: "Had + past participle marks the earlier of two past events.",
  },
  {
    tense: "pastSimple",
    passage: "Mira found a tiny island with golden sand and tall palm trees. She packed her goggles, took a map, and walked to the beach hut.",
    question: "What did Mira take with her?",
    options: ["A map", "A football", "A red jacket", "A cake"],
    answer: "A map",
    answerTemplate: "Mira took {answer} with her.",
    explanation: "The passage says she took a map.",
  },
  {
    tense: "pastContinuous",
    passage: "Sam was swimming under the waves when he saw a green turtle. His sister was taking photos from the little yellow boat.",
    question: "What was Sam doing when he saw the turtle?",
    options: ["He was swimming", "He was sleeping", "He was cooking", "He was writing"],
    answer: "He was swimming",
    answerTemplate: "{answer} when he saw the turtle.",
    explanation: "The action in progress was: Sam was swimming.",
  },
  {
    tense: "presentSimple",
    passage: "Lena loves the sea. Every weekend she watches the fish, listens to the waves, and writes new words in her notebook.",
    question: "What does Lena write in her notebook?",
    options: ["New words", "A shopping list", "A song", "A map"],
    answer: "New words",
    answerTemplate: "Lena writes {answer} in her notebook.",
    explanation: "The passage says she writes new words in her notebook.",
  },
  {
    tense: "presentContinuous",
    passage: "Look! The children are building a sandcastle. Their parents are sitting under a palm tree and watching the blue sea.",
    question: "What are the children building?",
    options: ["A sandcastle", "A submarine", "A beach hut", "A boat"],
    answer: "A sandcastle",
    answerTemplate: "The children are building {answer}.",
    explanation: "The passage says the children are building a sandcastle.",
  },
  {
    tense: "pastSimple",
    passage: "The little cat hated the cold water, so it climbed a coconut tree. Later, it slept in the warm sun.",
    question: "Why did the cat climb the tree?",
    options: ["It hated the cold water", "It wanted a postcard", "It lost a shell", "It saw a rainbow"],
    answer: "It hated the cold water",
    answerTemplate: "The cat climbed the tree because {answer}.",
    explanation: "The cat climbed the tree because it hated the cold water.",
  },
  {
    tense: "pastContinuous",
    passage: "Nina was looking for her silver wand when the bell rang. It was behind a big rock near the shore.",
    question: "Where was the wand?",
    options: ["Behind a big rock", "In a school bag", "On a bus", "Under a bed"],
    answer: "Behind a big rock",
    answerTemplate: "The wand was {answer}.",
    explanation: "The passage says the wand was behind a big rock.",
  },
  {
    tense: "futureSimple",
    passage: "Tomorrow Ben will visit a small island. He will take his goggles and a map, but he will not take his bike.",
    question: "What will Ben take tomorrow?",
    options: ["His goggles and a map", "His bike", "A football", "A red jacket"],
    answer: "His goggles and a map",
    answerTemplate: "Ben will take {answer} tomorrow.",
    explanation: "The passage says Ben will take his goggles and a map.",
  },
];

function randomChoice(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffleArray(array) {
  const arr = array.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function sampleN(arr, n) {
  return shuffleArray(arr).slice(0, n);
}

function uniq(arr) {
  return [...new Set(arr)];
}

function lowerSubject(subject) {
  if (subject.proper || subject.text === "I") return subject.text;
  return subject.text.charAt(0).toLowerCase() + subject.text.slice(1);
}

function capitalizeFirst(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function complementFor(verb) {
  return verb.complement || VERB_COMPLEMENTS[verb.base] || "";
}

function selectVerbFor(tenseKey) {
  const pool = Math.random() < 0.65 ? LESSON_VERBS : VERBS;
  const awkwardEverywhere = new Set(["grow", "rise", "stop"]);
  const awkwardContinuous = new Set(["feel", "love", "see", "understand"]);
  return randomChoice(
    pool.filter((verb) => {
      if (awkwardEverywhere.has(verb.base) && !verb.complement) return false;
      if ((tenseKey === "presentContinuous" || tenseKey === "pastContinuous") && awkwardContinuous.has(verb.base)) return false;
      return true;
    })
  );
}

function isRegularPast(verb) {
  const b = verb.base;
  const candidates = [b + "ed", b.endsWith("e") ? b + "d" : null, b.replace(/y$/, "ied"), b + b.slice(-1) + "ed"].filter(Boolean);
  return candidates.includes(verb.past);
}

function mutateWord(text, index, replacement) {
  const words = text.split(/\s+/);
  const current = words[index];
  const punctuation = current.match(/[?!.,;:]+$/)?.[0] || "";
  words[index] = `${replacement}${punctuation}`;
  return words.join(" ");
}

function normalizeChoice(value) {
  return value.toLowerCase().trim().replace(/[.!?]+$/g, "").replace(/\s+/g, " ");
}

function makeSelectableOptions(question) {
  const answer = question.answer;
  const accepted = new Set([answer, ...(question.acceptable || [])].map(normalizeChoice));
  const candidates = [...accepted].map((value) => {
    const matching = [answer, ...(question.acceptable || [])].find((item) => normalizeChoice(item) === value);
    return matching || value;
  });
  const answerWords = answer.split(/\s+/);
  const verbVariants = new Map();

  answerWords.forEach((word, index) => {
    const bare = word.toLowerCase().replace(/[?!.,;:]+$/g, "");
    const verb = [...VERBS, ...LESSON_VERBS].find((item) => [item.base, item.s, item.ing, item.past, item.participle].includes(bare));
    if (verb) verbVariants.set(index, [verb.base, verb.s, verb.ing, verb.past, verb.participle]);
  });

  verbVariants.forEach((forms, index) => {
    forms.forEach((form) => candidates.push(mutateWord(answer, index, form)));
  });

  const auxiliaryChoices = {
    presentSimple: ["do", "does", "don't", "doesn't", "did", "didn't"],
    presentContinuous: ["am", "is", "are", "was", "were"],
    pastSimple: ["did", "didn't", "do", "does", "was", "were"],
    pastContinuous: ["was", "were", "is", "are", "did"],
    futureSimple: ["will", "won't", "do", "does", "did"],
    presentPerfect: ["have", "has", "haven't", "hasn't", "had", "did"],
    pastPerfect: ["had", "hadn't", "have", "has", "did"],
  }[question.tense] || [];

  if (answerWords.length > 1) {
    auxiliaryChoices.forEach((auxiliary) => candidates.push(mutateWord(answer, 0, auxiliary)));
  }

  if (question.type === "formQuestion" && question.subjectText && answerWords.length > 2) {
    const subjectWordCount = question.subjectText.split(/\s+/).length;
    const auxiliary = answerWords[0];
    const subjectWords = answerWords.slice(1, subjectWordCount + 1).join(" ");
    const remaining = answerWords.slice(subjectWordCount + 1).join(" ");
    candidates.push(`${capitalizeFirst(subjectWords)} ${auxiliary.toLowerCase()} ${remaining}`);
    verbVariants.forEach((forms, index) => {
      if (index === subjectWordCount + 1) {
        forms.forEach((form) => candidates.push(mutateWord(answer, index, form)));
      }
    });
  }

  const options = [];
  const seen = new Set();
  candidates.forEach((candidate) => {
    const key = normalizeChoice(candidate);
    if (!key || seen.has(key)) return;
    seen.add(key);
    options.push(candidate);
  });

  if (options.length < 4) {
    const fallbackForms = ["do", "does", "did", "will", "am", "is", "are", "was", "were"];
    fallbackForms.forEach((form) => {
      if (options.length >= 4 || answerWords.length === 0) return;
      const candidate = mutateWord(answer, 0, form);
      const key = normalizeChoice(candidate);
      if (!seen.has(key) && !accepted.has(key)) {
        seen.add(key);
        options.push(candidate);
      }
    });
  }

  const correctOptions = options.filter((option) => accepted.has(normalizeChoice(option)));
  const distractors = options.filter((option) => !accepted.has(normalizeChoice(option)));
  return shuffleArray([...correctOptions, ...distractors].slice(0, 4));
}

function makeFormQuestion(tenseKey) {
  const subject = randomChoice(SUBJECTS);
  const verb = selectVerbFor(tenseKey);
  const subjLower = lowerSubject(subject);
  const complement = complementFor(verb);
  let answer;
  let prompt;
  let explanation;
  let phrase;

  if (tenseKey === "presentSimple") {
    phrase = randomChoice(PS_PHRASES);
    answer = `${capitalizeFirst(subject.cat.doAux)} ${subjLower} ${verb.base}${complement} ${phrase}?`;
    prompt = `${subject.text} / ${verb.base}${complement} / ${phrase}`;
    explanation = "Present Simple questions use Do/Does + subject + base verb.";
  } else if (tenseKey === "presentContinuous") {
    phrase = randomChoice(PC_PHRASES);
    answer = `${capitalizeFirst(subject.cat.be)} ${subjLower} ${verb.ing}${complement} ${phrase}?`;
    prompt = `${subject.text} / ${verb.base}${complement} / ${phrase}`;
    explanation = "Present Continuous questions use Am/Is/Are + subject + verb-ing.";
  } else if (tenseKey === "pastSimple") {
    phrase = randomChoice(PAST_PHRASES);
    answer = `Did ${subjLower} ${verb.base}${complement} ${phrase}?`;
    prompt = `${subject.text} / ${verb.base}${complement} / ${phrase}`;
    explanation = "Past Simple questions use Did + subject + base verb.";
  } else if (tenseKey === "pastContinuous") {
    phrase = `when ${randomChoice(PAST_CONT_EVENTS)}`;
    answer = `${capitalizeFirst(subject.cat.wasWere)} ${subjLower} ${verb.ing}${complement} ${phrase}?`;
    prompt = `${subject.text} / ${verb.base}${complement} / ${phrase}`;
    explanation = "Past Continuous questions use Was/Were + subject + verb-ing.";
  } else if (tenseKey === "presentPerfect" || tenseKey === "pastPerfect") {
    const auxiliary = tenseKey === "pastPerfect" ? "Had" : subject.cat === CAT_S3 ? "Has" : "Have";
    phrase = tenseKey === "pastPerfect" ? "before the visitors arrived" : randomChoice(PRESENT_PERFECT_PHRASES);
    answer = `${auxiliary} ${subjLower} ${verb.participle}${complement} ${phrase}?`;
    prompt = `${subject.text} / ${verb.base}${complement} / ${phrase}`;
    explanation = `${TENSES[tenseKey]} questions use ${tenseKey === "pastPerfect" ? "Had" : "Have/Has"} + subject + past participle.`;
  } else {
    phrase = randomChoice(FUTURE_PHRASES);
    answer = `Will ${subjLower} ${verb.base}${complement} ${phrase}?`;
    prompt = `${subject.text} / ${verb.base}${complement} / ${phrase}`;
    explanation = "Future Simple questions use Will + subject + base verb.";
  }

  return {
    tense: tenseKey,
    type: "formQuestion",
    question: `Make a ${TENSES[tenseKey]} question: ${prompt}`,
    subjectText: subjLower,
    baseVerb: verb.base,
    subject,
    verb,
    timePhrase: phrase,
    answer,
    acceptable: [answer],
    explanation,
    sig: `formQuestion|${tenseKey}|${prompt}`,
  };
}

// ---------------- PRESENT SIMPLE ----------------

function explainPresentSimple(subject) {
  if (subject.cat === CAT_S3) return "He/she/it (and singular names or nouns) need -s in the Present Simple.";
  if (subject.cat === CAT_I) return "With 'I', use the base verb form (no -s) in the Present Simple.";
  return "With you/we/they (and plural nouns), use the base verb form (no -s) in the Present Simple.";
}

function makePresentSimple(type) {
  const subject = randomChoice(SUBJECTS);
  const verb = selectVerbFor("presentSimple");
  const correct = subject.cat.verbForm(verb);
  const explanation = explainPresentSimple(subject);
  const phrase = randomChoice(PS_PHRASES);

  if (type === "mcq") {
    const wrongPool = uniq([verb.base, verb.s, verb.ing, verb.past]).filter((c) => c !== correct);
    const options = shuffleArray([correct, ...sampleN(wrongPool, 3)]);
    return {
      tense: "presentSimple", type: "mcq",
      question: `${subject.text} ___${complementFor(verb)} ${phrase}.`,
      options, answer: correct, explanation,
      sig: `presentSimple|mcq|${subject.text}|${verb.base}|${phrase}`,
    };
  }

  if (type === "fill") {
    const mode = randomChoice(["affirmative", "negative", "question"]);
    if (mode === "negative") {
      const answer = `${subject.cat.doNeg} ${verb.base}`;
      const alt = subject.cat.doNeg === "doesn't" ? `does not ${verb.base}` : `do not ${verb.base}`;
      return {
        tense: "presentSimple", type: "fill",
        question: `${subject.text} ___ (not / ${verb.base})${complementFor(verb)} ${phrase}.`,
        answer, acceptable: [answer, alt], explanation: "Negative Present Simple: don't/doesn't + base verb.",
        sig: `presentSimple|fill-neg|${subject.text}|${verb.base}|${phrase}`,
      };
    }
    if (mode === "question") {
      const subjLower = lowerSubject(subject);
      const answer = `${subject.cat.doAux} ${subjLower} ${verb.base}`;
      return {
        tense: "presentSimple", type: "fill",
        question: `___ ${subjLower} ___ (${verb.base})${complementFor(verb)} ${phrase}?`,
        answer, acceptable: [answer], explanation: "Questions in Present Simple: Do/Does + subject + base verb.",
        sig: `presentSimple|fill-q|${subject.text}|${verb.base}|${phrase}`,
      };
    }
    return {
      tense: "presentSimple", type: "fill",
      question: `${subject.text} ___ (${verb.base})${complementFor(verb)} ${phrase}.`,
      answer: correct, acceptable: [correct], explanation,
      sig: `presentSimple|fill-aff|${subject.text}|${verb.base}|${phrase}`,
    };
  }

  // correction
  const correctSentence = `${subject.text} ${correct}${complementFor(verb)} ${phrase}.`;
  const wrongPool = uniq([verb.base, verb.s, verb.ing, verb.past]).filter((c) => c !== correct);
  const wrongSentences = sampleN(wrongPool, 3).map((f) => `${subject.text} ${f}${complementFor(verb)} ${phrase}.`);
  return {
    tense: "presentSimple", type: "correction",
    brokenSentence: wrongSentences[0],
    options: shuffleArray([correctSentence, ...wrongSentences]),
    answer: correctSentence, explanation,
    sig: `presentSimple|corr|${subject.text}|${verb.base}|${phrase}`,
  };
}

// ---------------- PRESENT CONTINUOUS ----------------

function presentContinuousFrame() {
  if (Math.random() < 0.3) {
    return { prefix: `${randomChoice(["Look!", "Listen!"])} `, phraseText: "" };
  }
  return { prefix: "", phraseText: ` ${randomChoice(PC_PHRASES)}` };
}

function makePresentContinuous(type) {
  const subject = randomChoice(SUBJECTS);
  const verb = selectVerbFor("presentContinuous");
  const correct = `${subject.cat.be} ${verb.ing}`;
  const explanation = `Use am/is/are + verb-ing (here: ${correct}) for actions happening now.`;
  const others = ["am", "is", "are"].filter((b) => b !== subject.cat.be);
  const wrongPool = uniq([subject.cat.verbForm(verb), verb.past, `${others[0]} ${verb.ing}`, `${others[1]} ${verb.ing}`]).filter((c) => c !== correct);

  if (type === "mcq") {
    const { prefix, phraseText } = presentContinuousFrame();
    const options = shuffleArray([correct, ...sampleN(wrongPool, 3)]);
    return {
      tense: "presentContinuous", type: "mcq",
      question: `${prefix}${subject.text} ___${complementFor(verb)}${phraseText}.`,
      options, answer: correct, explanation,
      sig: `presentContinuous|mcq|${subject.text}|${verb.base}|${prefix}|${phraseText}`,
    };
  }

  if (type === "fill") {
    const mode = randomChoice(["affirmative", "negative", "question"]);
    if (mode === "negative") {
      const answer = subject.cat === CAT_I ? `am not ${verb.ing}` : `${subject.cat.be}n't ${verb.ing}`;
      const alt = subject.cat === CAT_I ? `'m not ${verb.ing}` : `${subject.cat.be} not ${verb.ing}`;
      return {
        tense: "presentContinuous", type: "fill",
        question: `${subject.text} ___ (not / ${verb.base})${complementFor(verb)} right now.`,
        answer, acceptable: [answer, alt], explanation: "Negative Present Continuous: am/is/are + not + verb-ing.",
        sig: `presentContinuous|fill-neg|${subject.text}|${verb.base}`,
      };
    }
    if (mode === "question") {
      const subjLower = lowerSubject(subject);
      const phrase = randomChoice(PC_PHRASES);
      const answer = `${subject.cat.be} ${subjLower} ${verb.ing}`;
      return {
        tense: "presentContinuous", type: "fill",
        question: `___ ${subjLower} ___ (${verb.base})${complementFor(verb)} ${phrase}?`,
        answer, acceptable: [answer], explanation: "Questions in Present Continuous: Am/Is/Are + subject + verb-ing.",
        sig: `presentContinuous|fill-q|${subject.text}|${verb.base}|${phrase}`,
      };
    }
    const { prefix, phraseText } = presentContinuousFrame();
    return {
      tense: "presentContinuous", type: "fill",
      question: `${prefix}${subject.text} ___ (${verb.base})${complementFor(verb)}${phraseText}.`,
      answer: correct, acceptable: [correct], explanation,
      sig: `presentContinuous|fill-aff|${subject.text}|${verb.base}|${prefix}|${phraseText}`,
    };
  }

  // correction
  const { prefix, phraseText } = presentContinuousFrame();
  const correctSentence = `${prefix}${subject.text} ${correct}${complementFor(verb)}${phraseText}.`;
  const wrongSentences = sampleN(wrongPool, 3).map((f) => `${prefix}${subject.text} ${f}${complementFor(verb)}${phraseText}.`);
  return {
    tense: "presentContinuous", type: "correction",
    brokenSentence: wrongSentences[0],
    options: shuffleArray([correctSentence, ...wrongSentences]),
    answer: correctSentence, explanation,
    sig: `presentContinuous|corr|${subject.text}|${verb.base}|${prefix}|${phraseText}`,
  };
}

// ---------------- PAST SIMPLE ----------------

function makePastSimple(type) {
  const subject = randomChoice(SUBJECTS);
  const verb = selectVerbFor("pastSimple");
  const correct = verb.past;
  const explanation = isRegularPast(verb)
    ? `Regular verbs add -ed for the Past Simple: ${verb.base} → ${verb.past}.`
    : `'${verb.base}' is irregular; the past form is '${verb.past}'.`;
  const phrase = randomChoice(PAST_PHRASES);
  const wrongPool = uniq([verb.base, verb.s, verb.ing]).filter((c) => c !== correct);

  if (type === "mcq") {
    const options = shuffleArray([correct, ...sampleN(wrongPool, Math.min(3, wrongPool.length))]);
    return {
      tense: "pastSimple", type: "mcq",
      question: `${subject.text} ___${complementFor(verb)} ${phrase}.`,
      options, answer: correct, explanation,
      sig: `pastSimple|mcq|${subject.text}|${verb.base}|${phrase}`,
    };
  }

  if (type === "fill") {
    const mode = randomChoice(["affirmative", "negative", "question"]);
    if (mode === "negative") {
      const answer = `didn't ${verb.base}`;
      return {
        tense: "pastSimple", type: "fill",
        question: `${subject.text} ___ (not / ${verb.base})${complementFor(verb)} ${phrase}.`,
        answer, acceptable: [answer, `did not ${verb.base}`], explanation: "Negative Past Simple: didn't + base verb.",
        sig: `pastSimple|fill-neg|${subject.text}|${verb.base}|${phrase}`,
      };
    }
    if (mode === "question") {
      const subjLower = lowerSubject(subject);
      const answer = `did ${subjLower} ${verb.base}`;
      return {
        tense: "pastSimple", type: "fill",
        question: `___ ${subjLower} ___ (${verb.base})${complementFor(verb)} ${phrase}?`,
        answer, acceptable: [answer], explanation: "Questions in Past Simple: Did + subject + base verb.",
        sig: `pastSimple|fill-q|${subject.text}|${verb.base}|${phrase}`,
      };
    }
    return {
      tense: "pastSimple", type: "fill",
      question: `${subject.text} ___ (${verb.base})${complementFor(verb)} ${phrase}.`,
      answer: correct, acceptable: [correct], explanation,
      sig: `pastSimple|fill-aff|${subject.text}|${verb.base}|${phrase}`,
    };
  }

  // correction
  const correctSentence = `${subject.text} ${correct}${complementFor(verb)} ${phrase}.`;
  const wrongSentences = sampleN(wrongPool, Math.min(3, wrongPool.length)).map((f) => `${subject.text} ${f}${complementFor(verb)} ${phrase}.`);
  return {
    tense: "pastSimple", type: "correction",
    brokenSentence: wrongSentences[0],
    options: shuffleArray([correctSentence, ...wrongSentences]),
    answer: correctSentence, explanation,
    sig: `pastSimple|corr|${subject.text}|${verb.base}|${phrase}`,
  };
}

// ---------------- PAST CONTINUOUS ----------------

function makePastContinuous(type) {
  const subject = randomChoice(SUBJECTS);
  const verb = selectVerbFor("pastContinuous");
  const correct = `${subject.cat.wasWere} ${verb.ing}`;
  const explanation = `Use was/were + verb-ing (here: ${correct}) for an action in progress in the past.`;
  const event = randomChoice(PAST_CONT_EVENTS);
  const otherWasWere = subject.cat.wasWere === "was" ? "were" : "was";
  const wrongPool = uniq([subject.cat.verbForm(verb), verb.past, `${otherWasWere} ${verb.ing}`, `${subject.cat.wasWere} ${verb.base}`]).filter((c) => c !== correct);

  if (type === "mcq") {
    const options = shuffleArray([correct, ...sampleN(wrongPool, 3)]);
    return {
      tense: "pastContinuous", type: "mcq",
      question: `${subject.text} ___${complementFor(verb)} when ${event}.`,
      options, answer: correct, explanation,
      sig: `pastContinuous|mcq|${subject.text}|${verb.base}|${event}`,
    };
  }

  if (type === "fill") {
    const mode = randomChoice(["affirmative", "negative", "question"]);
    if (mode === "negative") {
      const answer = `${subject.cat.wasWere}n't ${verb.ing}`;
      return {
        tense: "pastContinuous", type: "fill",
        question: `${subject.text} ___ (not / ${verb.base})${complementFor(verb)} when ${event}.`,
        answer, acceptable: [answer, `${subject.cat.wasWere} not ${verb.ing}`], explanation: "Negative Past Continuous: wasn't/weren't + verb-ing.",
        sig: `pastContinuous|fill-neg|${subject.text}|${verb.base}|${event}`,
      };
    }
    if (mode === "question") {
      const subjLower = lowerSubject(subject);
      const answer = `${subject.cat.wasWere} ${subjLower} ${verb.ing}`;
      return {
        tense: "pastContinuous", type: "fill",
        question: `___ ${subjLower} ___ (${verb.base})${complementFor(verb)} when ${event}?`,
        answer, acceptable: [answer], explanation: "Questions in Past Continuous: Was/Were + subject + verb-ing.",
        sig: `pastContinuous|fill-q|${subject.text}|${verb.base}|${event}`,
      };
    }
    return {
      tense: "pastContinuous", type: "fill",
      question: `${subject.text} ___ (${verb.base})${complementFor(verb)} when ${event}.`,
      answer: correct, acceptable: [correct], explanation,
      sig: `pastContinuous|fill-aff|${subject.text}|${verb.base}|${event}`,
    };
  }

  // correction
  const correctSentence = `${subject.text} ${correct}${complementFor(verb)} when ${event}.`;
  const wrongSentences = sampleN(wrongPool, 3).map((f) => `${subject.text} ${f}${complementFor(verb)} when ${event}.`);
  return {
    tense: "pastContinuous", type: "correction",
    brokenSentence: wrongSentences[0],
    options: shuffleArray([correctSentence, ...wrongSentences]),
    answer: correctSentence, explanation,
    sig: `pastContinuous|corr|${subject.text}|${verb.base}|${event}`,
  };
}

// ---------------- FUTURE SIMPLE ----------------

function makeFutureSimple(type) {
  const subject = randomChoice(SUBJECTS);
  const verb = selectVerbFor("futureSimple");
  const correct = `will ${verb.base}`;
  const explanation = "Future Simple uses will + base verb. Use won't + base verb for negatives.";
  const phrase = randomChoice(FUTURE_PHRASES);
  const wrongPool = uniq([verb.base, verb.s, verb.past, `will ${verb.past}`]).filter((c) => c !== correct);

  if (type === "mcq") {
    const options = shuffleArray([correct, ...sampleN(wrongPool, 3)]);
    return {
      tense: "futureSimple", type: "mcq",
      question: `${subject.text} ___${complementFor(verb)} ${phrase}.`,
      options, answer: correct, explanation,
      sig: `futureSimple|mcq|${subject.text}|${verb.base}|${phrase}`,
    };
  }

  if (type === "fill") {
    const mode = randomChoice(["affirmative", "negative", "question"]);
    if (mode === "negative") {
      const answer = `won't ${verb.base}`;
      return {
        tense: "futureSimple", type: "fill",
        question: `${subject.text} ___ (not / ${verb.base})${complementFor(verb)} ${phrase}.`,
        answer, acceptable: [answer, `will not ${verb.base}`], explanation,
        sig: `futureSimple|fill-neg|${subject.text}|${verb.base}|${phrase}`,
      };
    }
    if (mode === "question") {
      const subjLower = lowerSubject(subject);
      const answer = `will ${subjLower} ${verb.base}`;
      return {
        tense: "futureSimple", type: "fill",
        question: `___ ${subjLower} ___ (${verb.base})${complementFor(verb)} ${phrase}?`,
        answer, acceptable: [answer], explanation: "Future Simple questions use Will + subject + base verb.",
        sig: `futureSimple|fill-q|${subject.text}|${verb.base}|${phrase}`,
      };
    }
    return {
      tense: "futureSimple", type: "fill",
      question: `${subject.text} ___ (${verb.base})${complementFor(verb)} ${phrase}.`,
      answer: correct, acceptable: [correct], explanation,
      sig: `futureSimple|fill-aff|${subject.text}|${verb.base}|${phrase}`,
    };
  }

  const correctSentence = `${subject.text} ${correct}${complementFor(verb)} ${phrase}.`;
  const wrongSentences = sampleN(wrongPool, 3).map((form) => `${subject.text} ${form}${complementFor(verb)} ${phrase}.`);
  return {
    tense: "futureSimple", type: "correction",
    brokenSentence: wrongSentences[0],
    options: shuffleArray([correctSentence, ...wrongSentences]),
    answer: correctSentence, explanation,
    sig: `futureSimple|corr|${subject.text}|${verb.base}|${phrase}`,
  };
}

function makePresentPerfect(type, tenseKey = "presentPerfect") {
  const subject = randomChoice(SUBJECTS);
  const verb = selectVerbFor(tenseKey);
  const auxiliary = tenseKey === "pastPerfect" ? "had" : subject.cat === CAT_S3 ? "has" : "have";
  const otherAuxiliary = auxiliary === "has" ? "have" : "has";
  const negative = Math.random() < 0.4;
  const correct = `${auxiliary}${negative ? "n't" : ""} ${verb.participle}`;
  const phrase = tenseKey === "pastPerfect" ? "before the visitors arrived" : negative ? "yet" : "today";
  const explanation = tenseKey === "pastPerfect"
    ? `Past Perfect uses had + past participle (${verb.base}: ${verb.participle}) for an action before another past event. Use hadn't for negatives.`
    : `Present Perfect uses have/has + past participle (${verb.base}: ${verb.participle}). Use haven't/hasn't for negatives; no finished past time such as yesterday.`;
  const wrongPool = uniq([
    `${otherAuxiliary}${negative ? "n't" : ""} ${verb.participle}`,
    `${auxiliary}${negative ? "n't" : ""} ${verb.base}`,
    `${auxiliary}${negative ? "n't" : ""} ${verb.past}`,
    `${auxiliary}${negative ? "n't" : ""} ${verb.ing}`,
  ]).filter((form) => form !== correct);
  const question = `${subject.text} ___${type === "fill" ? ` (${negative ? "not / " : ""}${verb.base})` : ""}${complementFor(verb)} ${phrase}.`;
  const sig = `${tenseKey}|${type}|${subject.text}|${verb.base}|${negative}`;

  if (type === "correction") {
    const answer = `${subject.text} ${correct}${complementFor(verb)} ${phrase}.`;
    const wrongSentences = sampleN(wrongPool, 3).map((form) => `${subject.text} ${form}${complementFor(verb)} ${phrase}.`);
    return { tense: tenseKey, type, brokenSentence: wrongSentences[0], answer,
      options: shuffleArray([answer, ...wrongSentences]), explanation, sig };
  }

  return { tense: tenseKey, type, question, answer: correct,
    acceptable: negative ? [correct, `${auxiliary} not ${verb.participle}`] : [correct],
    options: shuffleArray([correct, ...sampleN(wrongPool, 3)]), explanation, sig };
}

const TENSE_BUILDERS = {
  presentSimple: makePresentSimple,
  presentContinuous: makePresentContinuous,
  pastSimple: makePastSimple,
  pastContinuous: makePastContinuous,
  futureSimple: makeFutureSimple,
  presentPerfect: makePresentPerfect,
  pastPerfect: (type) => makePresentPerfect(type, "pastPerfect"),
};

function makeComprehensionQuestion(tenseKey, material) {
  const matching = READING_PASSAGES.filter((passage) => passage.tense === tenseKey && (!material || passage.material === material));
  const source = randomChoice(matching.length ? matching : READING_PASSAGES);
  return {
    tense: source.tense,
    type: "comprehension",
    material: source.material,
    passage: source.passage,
    question: source.question,
    options: shuffleArray(source.options),
    answer: source.answer,
    answerTemplate: source.answerTemplate,
    explanation: source.explanation,
    sig: `comprehension|${source.question}`,
  };
}

function makeSentenceOrderQuestion(tenseKey) {
  const source = TENSE_BUILDERS[tenseKey]("correction");
  const words = source.answer.replace(/\.$/, "").split(/\s+/);
  let scrambled = shuffleArray(words);
  if (scrambled.join(" ") === words.join(" ")) scrambled = words.slice(1).concat(words[0]);
  const wrongOrders = [
    words.slice(1).concat(words[0]),
    words.slice().reverse(),
    words.slice(2).concat(words.slice(0, 2)),
  ].map((order) => `${order.join(" ")}.`);
  return { ...source, type: "sentenceOrder",
    question: `Put the words in order (${TENSES[tenseKey]})`,
    words: scrambled,
    options: shuffleArray([source.answer, ...wrongOrders]),
    explanation: `A statement places the subject before the verb or auxiliary. ${source.explanation}`,
    sig: `sentenceOrder|${source.sig}` };
}

const QUESTION_TYPES = ["toNegative", "toPositive", "toQuestion"];
const TRANSFORMATION_PATTERNS = [
  { type: "toNegative", sourceForm: "positive" },
  { type: "toPositive", sourceForm: "negative" },
  { type: "toQuestion", sourceForm: "positive" },
  { type: "toQuestion", sourceForm: "negative" },
  { type: "toPositive", sourceForm: "question" },
  { type: "toNegative", sourceForm: "question" },
];

const TRANSFORMATION_RULES = {
  presentSimple: {
    toPositive: "Use the base verb, or the he/she/it form for a singular subject.",
    toNegative: "Use do/does + not + the base verb.",
    toQuestion: "Use Do/Does + subject + the base verb.",
  },
  presentContinuous: {
    toPositive: "Use am/is/are + verb-ing.",
    toNegative: "Use am/is/are + not + verb-ing.",
    toQuestion: "Use Am/Is/Are + subject + verb-ing.",
  },
  pastSimple: {
    toPositive: "Use the past form of the verb.",
    toNegative: "Use did + not + the base verb.",
    toQuestion: "Use Did + subject + the base verb.",
  },
  pastContinuous: {
    toPositive: "Use was/were + verb-ing.",
    toNegative: "Use was/were + not + verb-ing.",
    toQuestion: "Use Was/Were + subject + verb-ing.",
  },
  futureSimple: {
    toPositive: "Use will + the base verb.",
    toNegative: "Use will + not + the base verb.",
    toQuestion: "Use Will + subject + the base verb.",
  },
  presentPerfect: {
    toPositive: "Use have/has + the past participle.",
    toNegative: "Use have/has + not + the past participle.",
    toQuestion: "Use Have/Has + subject + the past participle.",
  },
  pastPerfect: {
    toPositive: "Use had + the past participle.",
    toNegative: "Use had + not + the past participle.",
    toQuestion: "Use Had + subject + the past participle.",
  },
};

function makeTransformationQuestion(tenseKey, type, sourceForm) {
  if (!TRANSFORMATION_PATTERNS.some((pattern) => pattern.type === type && pattern.sourceForm === sourceForm)) {
    throw new Error(`Unsupported transformation: ${sourceForm} to ${type}`);
  }
  if (!Object.prototype.hasOwnProperty.call(TENSES, tenseKey)) {
    throw new Error(`Unsupported tense: ${tenseKey}`);
  }

  const original = makeFormQuestion(tenseKey);
  const { subject, verb } = original;
  const ending = `${complementFor(verb)} ${original.timePhrase}`;
  let auxiliary;
  let positiveAuxiliary = "";
  let positiveVerb;
  let otherVerb;
  let wrongVerb;
  let wrongAuxiliary;

  if (tenseKey === "presentSimple") {
    auxiliary = subject.cat.doAux;
    positiveVerb = subject.cat.verbForm(verb);
    otherVerb = verb.base;
    wrongVerb = type === "toPositive" && subject.cat === CAT_S3 ? verb.base : verb.s;
    wrongAuxiliary = auxiliary === "does" ? "do" : "does";
  } else if (tenseKey === "pastSimple") {
    auxiliary = "did";
    positiveVerb = verb.past;
    otherVerb = verb.base;
    wrongVerb = type === "toPositive" ? verb.base : verb.past;
    wrongAuxiliary = "does";
  } else {
    if (tenseKey === "presentContinuous") {
      auxiliary = subject.cat.be;
      otherVerb = verb.ing;
      wrongVerb = verb.base;
      wrongAuxiliary = auxiliary === "is" ? "are" : "is";
    } else if (tenseKey === "pastContinuous") {
      auxiliary = subject.cat.wasWere;
      otherVerb = verb.ing;
      wrongVerb = verb.base;
      wrongAuxiliary = auxiliary === "was" ? "were" : "was";
    } else if (tenseKey === "futureSimple") {
      auxiliary = "will";
      otherVerb = verb.base;
      wrongVerb = verb.s;
      wrongAuxiliary = "does";
    } else {
      auxiliary = tenseKey === "pastPerfect" ? "had" : subject.cat === CAT_S3 ? "has" : "have";
      otherVerb = verb.participle;
      wrongVerb = verb.ing;
      wrongAuxiliary = auxiliary === "has" ? "have" : "has";
    }
    positiveAuxiliary = auxiliary;
    positiveVerb = otherVerb;
  }

  const contractions = {
    do: "don't", does: "doesn't", did: "didn't", is: "isn't", are: "aren't",
    was: "wasn't", were: "weren't", will: "won't", have: "haven't",
    has: "hasn't", had: "hadn't",
  };
  const positive = `${subject.text} ${positiveAuxiliary ? `${positiveAuxiliary} ` : ""}${positiveVerb}${ending}.`;
  const negativeLong = `${subject.text} ${auxiliary} not ${otherVerb}${ending}.`;
  const negativeShort = auxiliary === "am"
    ? `I'm not ${otherVerb}${ending}.`
    : `${subject.text} ${contractions[auxiliary]} ${otherVerb}${ending}.`;
  const negativeForms = [negativeShort, negativeLong];
  const answer = type === "toPositive" ? positive : type === "toNegative" ? negativeShort : original.answer;
  const acceptable = type === "toNegative" ? negativeForms : [answer];
  const source = sourceForm === "positive"
    ? positive
    : sourceForm === "negative" ? randomChoice(negativeForms) : original.answer;
  const subjectLength = subject.text.split(/\s+/).length;
  const verbIndex = type === "toQuestion"
    ? subjectLength + 1
    : subjectLength + (type === "toNegative" || positiveAuxiliary ? 1 : 0);
  const wrongVerbAnswer = mutateWord(answer, verbIndex, wrongVerb);
  const wrongAuxiliaryAnswer = type === "toQuestion"
    ? mutateWord(answer, 0, wrongAuxiliary)
    : type === "toNegative"
      ? mutateWord(negativeLong, subjectLength, wrongAuxiliary)
      : positiveAuxiliary ? mutateWord(answer, subjectLength, wrongAuxiliary) : null;

  return {
    tense: tenseKey,
    type,
    sourceForm,
    question: source,
    subjectText: original.subjectText,
    baseVerb: verb.base,
    answer,
    acceptable,
    options: uniq([...acceptable, wrongVerbAnswer, ...(wrongAuxiliaryAnswer ? [wrongAuxiliaryAnswer] : [])]),
    explanation: `${sourceForm === "negative"
      ? "Remove the negative first. "
      : sourceForm === "question" ? "Change the question to statement word order. " : ""}${TRANSFORMATION_RULES[tenseKey][type]}`,
    sig: `${type}|${sourceForm}|${original.sig}`,
  };
}

function sentenceWords(sentence) {
  return sentence.trim().replace(/[.!?]+$/, "").split(/\s+/);
}

function wordKey(word) {
  return word.toLowerCase().replace(/[.!?]+$/, "");
}

function missingWords(available, sentence) {
  const counts = new Map();
  available.forEach((word) => {
    const key = wordKey(word);
    counts.set(key, (counts.get(key) || 0) + 1);
  });
  return sentenceWords(sentence).filter((word) => {
    const key = wordKey(word);
    const count = counts.get(key) || 0;
    if (count === 0) return true;
    counts.set(key, count - 1);
    return false;
  });
}

function makeSentenceAnswer(question, answer) {
  if (question.type === "comprehension") {
    if (!question.answerTemplate?.includes("{answer}")) {
      throw new Error(`Missing answer template for: ${question.question}`);
    }
    const fragment = question.answerTemplate.startsWith("{answer}")
      ? answer
      : answer.charAt(0).toLowerCase() + answer.slice(1);
    return question.answerTemplate.replace("{answer}", fragment);
  }

  if (question.type === "mcq" || question.type === "fill") {
    const prompt = question.question.replace(/\s*\([^)]*\)/g, "");
    const gaps = prompt.match(/___/g) || [];
    let sentence;
    if (gaps.length === 1) {
      sentence = prompt.replace("___", () => answer);
    } else if (gaps.length === 2 && /^___\s+.*?\s+___/.test(prompt)) {
      sentence = prompt.replace(/^___\s+.*?\s+___/, () => answer);
    } else {
      throw new Error(`Cannot build a sentence from: ${question.question}`);
    }
    return capitalizeFirst(sentence).replace(/\bI\s+'m\b/g, "I'm");
  }

  if (["correction", "formQuestion", "sentenceOrder", ...QUESTION_TYPES].includes(question.type)) {
    return answer;
  }
  throw new Error(`Unsupported question type: ${question.type}`);
}

function prepareSentenceQuestion(question) {
  const fragments = [question.answer, ...(question.acceptable || [])];
  const acceptedFragments = new Set(fragments.map(normalizeChoice));
  const sentences = new Map();
  fragments.forEach((fragment) => {
    const sentence = makeSentenceAnswer(question, fragment);
    sentences.set(normalizeChoice(sentence), sentence);
  });
  const sentenceAcceptable = [...sentences.values()];
  const sentenceAnswer = makeSentenceAnswer(question, question.answer);
  const optionSentences = question.options.map((option) => makeSentenceAnswer(question, option));
  const bank = sentenceWords(sentenceAnswer);
  sentenceAcceptable.forEach((sentence) => bank.push(...missingWords(bank, sentence)));

  const incorrectSentences = shuffleArray(optionSentences.filter(
    (_, index) => !acceptedFragments.has(normalizeChoice(question.options[index]))
  ));
  incorrectSentences.sort((a, b) => missingWords(bank, a).length - missingWords(bank, b).length);
  let extraWords = 0;
  let hasIncorrect = false;
  incorrectSentences.forEach((sentence) => {
    const missing = missingWords(bank, sentence);
    if (hasIncorrect && extraWords + missing.length > 3) return;
    bank.push(...missing);
    extraWords += missing.length;
    hasIncorrect = true;
  });
  const possibleSentences = optionSentences.filter((sentence) => missingWords(bank, sentence).length === 0);
  const answerWordCounts = [...new Set([...sentenceAcceptable, ...possibleSentences]
    .map((sentence) => sentenceWords(sentence).length))].sort((a, b) => a - b);

  const words = shuffleArray(bank);
  if (normalizeChoice(words.join(" ")) === normalizeChoice(sentenceAnswer)) {
    const different = words.findIndex((word, index) => index > 0 && wordKey(word) !== wordKey(words[0]));
    if (different > 0) [words[0], words[different]] = [words[different], words[0]];
  }
  return { ...question, sentenceAnswer, sentenceAcceptable, answerWordCounts, words };
}

// tenseFilter is kept for flexibility; the app passes null so every session is mixed.
function generateQuestions(tenseFilter, count, options = {}) {
  const tenseKeys = tenseFilter ? [tenseFilter] : Object.keys(TENSES);
  if (tenseKeys.some((tense) => !Object.prototype.hasOwnProperty.call(TENSES, tense))) {
    throw new Error(`Unsupported tense: ${tenseFilter}`);
  }
  const focus = options.focus && tenseKeys.includes(options.focus.tense) && QUESTION_TYPES.includes(options.focus.type)
    ? options.focus : null;
  const seen = new Set();
  const result = [];
  const planned = [];
  const maxAttempts = count * 80;
  let attempts = 0;
  const patterns = shuffleArray(TRANSFORMATION_PATTERNS);

  if (tenseFilter) {
    patterns.forEach((pattern) => planned.push({ tenseKey: tenseFilter, ...pattern }));
  } else {
    shuffleArray(tenseKeys).forEach((tenseKey, index) => {
      planned.push({ tenseKey, ...patterns[index % patterns.length] });
    });
  }
  if (focus) {
    planned.push({ tenseKey: focus.tense, ...randomChoice(patterns.filter((pattern) => pattern.type === focus.type)) });
  }
  const maxFocused = Math.floor(count * 0.55);
  let focusedCount = 0;

  while (result.length < count && attempts < maxAttempts) {
    attempts += 1;
    const next = planned.shift();
    const canUseFocus = focus && focusedCount < maxFocused && Math.random() < 0.7;
    const tenseKey = next ? next.tenseKey : canUseFocus ? focus.tense : randomChoice(tenseKeys);
    const pattern = next || randomChoice(canUseFocus ? patterns.filter((item) => item.type === focus.type) : patterns);
    const q = makeTransformationQuestion(tenseKey, pattern.type, pattern.sourceForm);
    if (seen.has(q.sig)) {
      if (next) planned.unshift(next);
      continue;
    }
    seen.add(q.sig);
    delete q.sig;
    result.push(prepareSentenceQuestion(q));
    if (focus && q.tense === focus.tense && q.type === focus.type) focusedCount += 1;
  }
  if (result.length !== count) throw new Error(`Could not generate ${count} unique transformations.`);
  return result;
}
