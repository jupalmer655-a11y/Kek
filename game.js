const GAME = {
  playerName: "Оля",
  heroName: "Анатолий",
  heroNameAccusative: "Анатолия",
  heroNameGenitive: "Анатолия",
  xpPerLevel: 100,
  levels: [
    {
      seconds: 15,
      question: "{hero} прислал голосовое на 4 минуты. Ты:",
      answers: [
        "Слушаю со скоростью 2x",
        "Слушаю внимательно, каждое слово",
        "Читаю расшифровку в телефоне",
      ],
      correct: 1,
      feedback: "Именно так! Ты его понимаешь с полуслова.",
      wrong: "Почти, но {hero} любит, когда его слушают внимательно.",
    },
    {
      seconds: 15,
      question: "Какой ответ {hero} ждет на вопрос «как дела?»",
      answers: [
        "Нормально",
        "Сначала мем, потом подробности",
        "Длинный отчет в таблице",
      ],
      correct: 1,
      feedback: "Мем принят. Доверие к ответу выросло.",
      wrong: "Слишком сухо. Тут нужен фирменный вайб.",
    },
    {
      seconds: 14,
      question: "{hero} сказал «я уже выхожу». Что это значит?",
      answers: [
        "Он уже на улице",
        "Он ищет ключи и заряжает телефон",
        "Он отменил встречу",
      ],
      correct: 1,
      feedback: "Да! Секретный перевод найден.",
      wrong: "Не совсем. У этой фразы есть скрытый режим.",
    },
    {
      seconds: 14,
      question: "Какой подарок точно попадет в сердечко?",
      answers: [
        "Вещь без истории",
        "Что-то личное, с внутренней шуткой",
        "Случайный сертификат",
      ],
      correct: 1,
      feedback: "В точку. Личные детали решают.",
      wrong: "{hero} ценит, когда подарок сделан именно для него.",
    },
    {
      seconds: 13,
      question: "Финальный уровень: что делает тебя победителем?",
      answers: [
        "Угадать все с первого раза",
        "Помнить важные мелочи и смеяться вместе",
        "Нажать самую яркую кнопку",
      ],
      correct: 1,
      feedback: "Победа! Это был единственный правильный путь.",
      wrong: "Близко, но финальный ключ лежит в деталях.",
    },
  ],
};

const screens = {
  start: document.querySelector("#screen-start"),
  level: document.querySelector("#screen-level"),
  question: document.querySelector("#screen-question"),
  complete: document.querySelector("#screen-complete"),
  final: document.querySelector("#screen-final"),
};

const elements = {
  startButton: document.querySelector("#start-button"),
  levelNumber: document.querySelector("#level-number"),
  questionBadge: document.querySelector("#question-badge"),
  questionText: document.querySelector("#question-text"),
  timerRing: document.querySelector("#timer-ring"),
  timerCount: document.querySelector("#timer-count"),
  heroNameTitle: document.querySelector("#hero-name-title"),
  finalTitle: document.querySelector("#final-title"),
  finalCopy: document.querySelector("#final-copy"),
  heartLabel: document.querySelector("#heart-label"),
  feedback: document.querySelector("#feedback"),
  answers: document.querySelector("#answers"),
  progressFill: document.querySelector("#progress-fill"),
  levelResult: document.querySelector("#level-result"),
  nextLevelButton: document.querySelector("#next-level-button"),
  finalLevels: document.querySelector("#final-levels"),
  finalXp: document.querySelector("#final-xp"),
  confetti: document.querySelector("#confetti"),
  certificateButton: document.querySelector("#certificate-button"),
  chestButton: document.querySelector("#chest-button"),
  secretMessage: document.querySelector("#secret-message"),
  replayButton: document.querySelector("#replay-button"),
};

const state = {
  levelIndex: 0,
  xp: 0,
  secondsLeft: 0,
  timerId: null,
  answered: false,
};

const answerLetters = ["A", "B", "C", "D"];

applyPersonalization();

function setScreen(screenName) {
  Object.values(screens).forEach((screen) => screen.classList.remove("is-active"));
  screens[screenName].classList.add("is-active");
}

function resetGame() {
  clearTimer();
  state.levelIndex = 0;
  state.xp = 0;
  state.secondsLeft = 0;
  state.answered = false;
  elements.secretMessage.hidden = true;
  elements.chestButton.setAttribute("aria-expanded", "false");
  setScreen("start");
}

function startGame() {
  state.levelIndex = 0;
  state.xp = 0;
  showLevelIntro();
}

function showLevelIntro() {
  clearTimer();
  elements.levelNumber.textContent = String(state.levelIndex + 1);
  setScreen("level");
  window.setTimeout(showQuestion, 1150);
}

function showQuestion() {
  const level = currentLevel();
  state.answered = false;
  state.secondsLeft = level.seconds;

  elements.questionBadge.textContent = `Вопрос ${state.levelIndex + 1}`;
  elements.questionText.textContent = personalize(level.question);
  elements.feedback.textContent = "";
  elements.feedback.className = "feedback";
  elements.progressFill.style.width = `${(state.levelIndex / GAME.levels.length) * 100}%`;

  renderAnswers(level);
  updateTimerView(level.seconds);
  startTimer();
  setScreen("question");
}

function renderAnswers(level) {
  elements.answers.replaceChildren();

  level.answers.forEach((answer, index) => {
    const button = document.createElement("button");
    const letter = document.createElement("small");
    const text = document.createElement("span");

    button.className = "answer-button";
    button.type = "button";
    letter.textContent = answerLetters[index];
    text.textContent = answer;

    button.append(letter, text);
    button.addEventListener("click", () => selectAnswer(index, button));
    elements.answers.append(button);
  });
}

function selectAnswer(index, button) {
  if (state.answered) {
    return;
  }

  const level = currentLevel();
  const isCorrect = index === level.correct;

  if (!isCorrect) {
    button.classList.add("is-wrong");
    button.disabled = true;
    elements.feedback.textContent = personalize(level.wrong);
    elements.feedback.className = "feedback is-bad";
    return;
  }

  state.answered = true;
  state.xp += GAME.xpPerLevel;
  clearTimer();
  button.classList.add("is-correct");
  elements.feedback.textContent = personalize(level.feedback);
  elements.feedback.className = "feedback is-good";
  disableAnswers();

  window.setTimeout(showLevelComplete, 900);
}

function startTimer() {
  clearTimer();
  state.timerId = window.setInterval(() => {
    state.secondsLeft -= 1;
    updateTimerView(currentLevel().seconds);

    if (state.secondsLeft <= 0) {
      clearTimer();
      elements.feedback.textContent = "Время вышло, но шанс еще есть: выбирай правильный путь.";
      elements.feedback.className = "feedback is-bad";
    }
  }, 1000);
}

function updateTimerView(totalSeconds) {
  const safeSeconds = Math.max(state.secondsLeft, 0);
  const progress = Math.max((safeSeconds / totalSeconds) * 100, 0);

  elements.timerCount.textContent = String(safeSeconds);
  elements.timerRing.style.setProperty("--timer-progress", `${progress}%`);
  elements.timerRing.classList.toggle("is-low", safeSeconds <= 5 && safeSeconds > 0);
}

function clearTimer() {
  if (state.timerId) {
    window.clearInterval(state.timerId);
    state.timerId = null;
  }
}

function disableAnswers() {
  elements.answers.querySelectorAll("button").forEach((button) => {
    button.disabled = true;
  });
}

function showLevelComplete() {
  const completedLevel = state.levelIndex + 1;
  const isLastLevel = completedLevel === GAME.levels.length;

  elements.progressFill.style.width = `${(completedLevel / GAME.levels.length) * 100}%`;
  elements.levelResult.textContent = `+${GAME.xpPerLevel} XP · Всего: ${state.xp} XP`;
  elements.nextLevelButton.textContent = isLastLevel ? "Финал →" : `Уровень ${completedLevel + 1} →`;
  launchConfetti();
  setScreen("complete");
}

function goNext() {
  if (state.levelIndex === GAME.levels.length - 1) {
    showFinal();
    return;
  }

  state.levelIndex += 1;
  showLevelIntro();
}

function showFinal() {
  elements.finalLevels.textContent = `${GAME.levels.length}/${GAME.levels.length}`;
  elements.finalXp.textContent = String(state.xp);
  setScreen("final");
}

function launchConfetti() {
  const colors = ["#ffd25e", "#f36d26", "#6ef4e8", "#50e3a4", "#ded8ff"];
  const pieces = 28;

  elements.confetti.replaceChildren();

  for (let index = 0; index < pieces; index += 1) {
    const piece = document.createElement("span");
    const angle = (Math.PI * 2 * index) / pieces;
    const distance = 90 + Math.random() * 170;
    const x = Math.cos(angle) * distance;
    const y = Math.sin(angle) * distance + Math.random() * 40;

    piece.style.setProperty("--piece-color", colors[index % colors.length]);
    piece.style.setProperty("--x", `${x}px`);
    piece.style.setProperty("--y", `${y}px`);
    piece.style.left = `${46 + Math.random() * 8}%`;
    piece.style.animationDelay = `${Math.random() * 130}ms`;
    elements.confetti.append(piece);
  }
}

function currentLevel() {
  return GAME.levels[state.levelIndex];
}

elements.startButton.addEventListener("click", startGame);
elements.nextLevelButton.addEventListener("click", goNext);
elements.replayButton.addEventListener("click", resetGame);

elements.certificateButton.addEventListener("click", () => {
  elements.secretMessage.hidden = false;
  elements.secretMessage.textContent =
    `Официальный сертификат: ${GAME.playerName} прошла 5/5 уровней и получает статус главного эксперта по ${GAME.heroNameGenitive}.`;
});

elements.chestButton.addEventListener("click", () => {
  const isOpen = elements.chestButton.getAttribute("aria-expanded") === "true";

  elements.chestButton.setAttribute("aria-expanded", String(!isOpen));
  elements.secretMessage.hidden = isOpen;
  elements.secretMessage.textContent =
    "Секретный сундук открыт: внутри вечер без дел, любимая еда и обещанный приз.";
});

function applyPersonalization() {
  document.title = `Знаешь ли ты ${GAME.heroNameAccusative}?`;
  elements.heroNameTitle.textContent = `${GAME.heroNameAccusative}?`;
  elements.finalTitle.textContent = `Игра пройдена, ${GAME.playerName}! 🏆`;
  elements.finalCopy.textContent = `Ты знаешь ${GAME.heroNameAccusative} лучше, чем он сам`;
  elements.heartLabel.textContent = `от ${GAME.heroNameGenitive}`;
}

function personalize(text) {
  return text
    .replaceAll("{hero}", GAME.heroName)
    .replaceAll("{heroAccusative}", GAME.heroNameAccusative)
    .replaceAll("{heroGenitive}", GAME.heroNameGenitive)
    .replaceAll("{player}", GAME.playerName);
}
