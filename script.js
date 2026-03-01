const questions = [
  {
    category: "Daily life",
    albanian: "zakon",
    options: ["habit", "accident", "income", "request"],
    answer: "habit",
    explanation: "Habit përdoret për një veprim të përditshëm që bëhet rregullisht."
  },
  {
    category: "Daily life",
    albanian: "fqinji",
    options: ["colleague", "neighbor", "stranger", "manager"],
    answer: "neighbor",
    explanation: "Neighbor do të thotë personi që jeton pranë teje."
  },
  {
    category: "Academic words",
    albanian: "hulumtim",
    options: ["research", "lecture", "grade", "chapter"],
    answer: "research",
    explanation: "Research përdoret për studim të thelluar të një teme."
  },
  {
    category: "Academic words",
    albanian: "provë / dëshmi",
    options: ["advice", "evidence", "schedule", "outline"],
    answer: "evidence",
    explanation: "Evidence do të thotë fakte që mbështesin një argument."
  },
  {
    category: "Work & communication",
    albanian: "afat",
    options: ["deadline", "vacation", "salary", "branch"],
    answer: "deadline",
    explanation: "Deadline është data ose koha e fundit për dorëzimin e një pune."
  },
  {
    category: "Work & communication",
    albanian: "negocioj",
    options: ["negotiate", "complain", "connect", "retire"],
    answer: "negotiate",
    explanation: "Negotiate do të thotë të diskutosh për të arritur marrëveshje."
  },
  {
    category: "Technology",
    albanian: "përditësim",
    options: ["shortcut", "update", "keyboard", "database"],
    answer: "update",
    explanation: "Update është version i ri i softuerit ose përmbajtjes."
  },
  {
    category: "Technology",
    albanian: "privatësi",
    options: ["storage", "privacy", "network", "monitor"],
    answer: "privacy",
    explanation: "Privacy i referohet mbrojtjes së të dhënave personale."
  },
  {
    category: "Environment",
    albanian: "ndotje",
    options: ["harvest", "pollution", "recycling", "climate"],
    answer: "pollution",
    explanation: "Pollution është ndotja e ajrit, ujit ose tokës."
  },
  {
    category: "Environment",
    albanian: "i qëndrueshëm",
    options: ["sustainable", "fragile", "urgent", "regional"],
    answer: "sustainable",
    explanation: "Sustainable përdoret për zgjidhje që zgjasin pa dëmtuar mjedisin."
  }
];

const questionEl = document.getElementById("question");
const categoryEl = document.getElementById("category");
const progressEl = document.getElementById("progress");
const scoreEl = document.getElementById("score");
const choicesEl = document.getElementById("choices");
const feedbackEl = document.getElementById("feedback");
const explanationEl = document.getElementById("explanation");
const startBtn = document.getElementById("startBtn");
const nextBtn = document.getElementById("nextBtn");
const restartBtn = document.getElementById("restartBtn");

let gameQuestions = [];
let currentIndex = 0;
let score = 0;
let answered = false;
let audioCtx = null;
let soundEnabled = true;

function shuffle(arr) {
  const clone = [...arr];
  for (let i = clone.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [clone[i], clone[j]] = [clone[j], clone[i]];
  }
  return clone;
}

function ensureAudioContext() {
  if (!soundEnabled) {
    return null;
  }

  if (audioCtx) {
    return audioCtx;
  }

  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) {
    soundEnabled = false;
    return null;
  }

  audioCtx = new AudioCtor();
  return audioCtx;
}

function playSound(type) {
  const ctx = ensureAudioContext();
  if (!ctx) {
    return;
  }

  if (ctx.state === "suspended") {
    ctx.resume();
  }

  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();

  oscillator.connect(gain);
  gain.connect(ctx.destination);

  oscillator.type = "sine";
  oscillator.frequency.value = type === "correct" ? 880 : 220;
  gain.gain.setValueAtTime(0.001, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);

  oscillator.start();
  oscillator.stop(ctx.currentTime + 0.2);
}

function updateStatus() {
  progressEl.textContent = `${Math.min(currentIndex + 1, gameQuestions.length)}/${gameQuestions.length}`;
  scoreEl.textContent = `${score}`;
}

function renderQuestion() {
  answered = false;
  feedbackEl.className = "feedback hidden";
  feedbackEl.textContent = "";
  explanationEl.textContent = "";
  nextBtn.disabled = true;

  const q = gameQuestions[currentIndex];
  categoryEl.textContent = q.category;
  questionEl.textContent = `Si përkthehet "${q.albanian}" në anglisht?`;
  choicesEl.innerHTML = "";

  q.options.forEach((option) => {
    const btn = document.createElement("button");
    btn.className = "choice-btn";
    btn.textContent = option;
    btn.addEventListener("click", () => handleAnswer(btn, option));
    choicesEl.appendChild(btn);
  });

  updateStatus();
}

function handleAnswer(button, selected) {
  if (answered) {
    return;
  }

  answered = true;
  const q = gameQuestions[currentIndex];
  const isCorrect = selected === q.answer;

  Array.from(choicesEl.children).forEach((btn) => {
    btn.disabled = true;
    if (btn.textContent === q.answer) {
      btn.classList.add("correct");
    }
  });

  if (isCorrect) {
    score += 1;
    button.classList.add("correct");
    feedbackEl.className = "feedback correct";
    feedbackEl.textContent = "Saktë!";
    playSound("correct");
  } else {
    button.classList.add("wrong");
    feedbackEl.className = "feedback wrong";
    feedbackEl.textContent = "Gabim!";
    playSound("wrong");
  }

  explanationEl.textContent = q.explanation;
  nextBtn.disabled = false;
  updateStatus();
}

function endGame() {
  questionEl.textContent = "Loja përfundoi!";
  categoryEl.textContent = "-";
  choicesEl.innerHTML = "";
  feedbackEl.className = "feedback correct";
  feedbackEl.textContent = `Rezultati final: ${score} nga ${gameQuestions.length}`;
  explanationEl.textContent = "Kliko \"Rinis lojën\" për të luajtur përsëri.";
  nextBtn.disabled = true;
  updateStatus();
}

function startGame() {
  gameQuestions = shuffle(questions);
  currentIndex = 0;
  score = 0;
  startBtn.disabled = true;
  restartBtn.disabled = false;
  renderQuestion();
}

function nextQuestion() {
  currentIndex += 1;
  if (currentIndex >= gameQuestions.length) {
    endGame();
    return;
  }
  renderQuestion();
}

function restartGame() {
  startGame();
}

startBtn.addEventListener("click", startGame);
nextBtn.addEventListener("click", nextQuestion);
restartBtn.addEventListener("click", restartGame);
