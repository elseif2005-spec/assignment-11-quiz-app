
const TIME = 15;
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// Shows the questions, runs the 15s timer, handles click / keyboard answers
class Game {
  constructor(quiz, container, onRestart) {
    this.quiz = quiz;
    this.container = container;
    this.onRestart = onRestart;
    this.locked = false;
    this.timer = null;
    this.onKey = this.onKey.bind(this);
  }

  start() {
    document.addEventListener("keydown", this.onKey);
    this.show();
  }

  show() {
    const q = this.quiz.current;
    const n = this.quiz.questions.length;
    const i = this.quiz.index;
    this.locked = false;
    this.time = TIME;
    const icon = { easy: "fa-face-smile", medium: "fa-face-meh", hard: "fa-skull" }[this.quiz.difficulty];

    this.container.innerHTML = `
      <div class="game-card question-card">
        <div class="xp-bar-container">
          <div class="xp-bar-header">
            <span class="xp-label"><i class="fa-solid fa-bolt"></i> Progress</span>
            <span class="xp-value">Round ${i + 1}/${n}</span>
          </div>
          <div class="xp-bar"><div class="xp-bar-fill" style="width:${(i / n) * 100}%"></div></div>
        </div>
        <div class="stats-row">
          <div class="stat-badge category"><i class="fa-solid fa-bookmark"></i><span>${esc(q.category)}</span></div>
          <div class="stat-badge difficulty ${this.quiz.difficulty}"><i class="fa-solid ${icon}"></i><span>${this.quiz.difficulty}</span></div>
          <div class="stat-badge timer"><i class="fa-solid fa-stopwatch"></i><span class="timer-value">${this.time}</span>s</div>
          <div class="stat-badge counter"><i class="fa-solid fa-gamepad"></i><span>${i + 1}/${n}</span></div>
        </div>
        <h2 class="question-text">${esc(q.text)}</h2>
        <div class="answers-grid">
          ${q.answers.map((a, k) => `
            <button class="answer-btn" data-answer="${esc(a)}">
              <span class="answer-key">${k + 1}</span>
              <span class="answer-text">${esc(a)}</span>
            </button>`).join("")}
        </div>
        <p class="keyboard-hint"><i class="fa-regular fa-keyboard"></i> Press 1-${q.answers.length} to select</p>
        <div class="score-panel">
          <div class="score-item"><div class="score-item-label">Score</div><div class="score-item-value">${this.quiz.score}</div></div>
        </div>
      </div>`;

    this.buttons = [...this.container.querySelectorAll(".answer-btn")];
    this.buttons.forEach((b) => b.addEventListener("click", () => this.choose(b)));
    this.startTimer();
  }

  startTimer() {
    clearInterval(this.timer);
    const badge = this.container.querySelector(".stat-badge.timer");
    const value = badge.querySelector(".timer-value");
    this.timer = setInterval(() => {
      this.time--;
      value.textContent = this.time;
      if (this.time <= 5) badge.classList.add("warning");
      if (this.time <= 0) this.timeUp();
    }, 1000);
  }

  choose(btn) {
    if (this.locked) return;
    this.locked = true;
    clearInterval(this.timer);
    const ok = this.quiz.checkAnswer(btn.dataset.answer);
    ok ? sounds.correct() : sounds.wrong();
    this.mark(btn, ok);
    this.container.querySelector(".score-item-value").textContent = this.quiz.score;
    this.goNext();
  }

  timeUp() {
    this.locked = true;
    clearInterval(this.timer);
    sounds.timeUp();
    this.mark(null, false);
    const msg = document.createElement("div");
    msg.className = "time-up-message";
    msg.innerHTML = '<i class="fa-solid fa-clock"></i> TIME\'S UP!';
    this.container.querySelector(".question-card").appendChild(msg);
    this.goNext();
  }

  // color the chosen button and reveal the right one
  mark(chosen, ok) {
    this.buttons.forEach((b) => {
      b.classList.add("disabled");
      if (b.dataset.answer === this.quiz.current.correct) b.classList.add(chosen && ok ? "correct" : "correct-reveal");
    });
    if (chosen) chosen.classList.add(ok ? "correct" : "wrong");
  }

  goNext() {
    setTimeout(() => {
      this.quiz.next();
      this.quiz.finished ? this.end() : this.show();
    }, 1400);
  }

  onKey(e) {
    if (this.locked || !this.buttons) return;
    const b = this.buttons[parseInt(e.key, 10) - 1];
    if (b) this.choose(b);
  }

  end() {
    document.removeEventListener("keydown", this.onKey);
    sounds.win();
    const top = this.quiz.saveScore();
    const rank = (i) => (i === 0 ? "gold" : i === 1 ? "silver" : i === 2 ? "bronze" : "");
    this.container.innerHTML = `
      <div class="game-card results-card">
        <h2 class="results-title">Quiz Complete!</h2>
        <p class="results-score-display">${this.quiz.score}/${this.quiz.questions.length}</p>
        <p class="results-percentage">${this.quiz.percentage}% Accuracy</p>
        <div class="leaderboard">
          <h4 class="leaderboard-title"><i class="fa-solid fa-trophy"></i> Leaderboard</h4>
          <ul class="leaderboard-list">
            ${top.map((h, i) => `<li class="leaderboard-item ${rank(i)}">
              <span class="leaderboard-rank">#${i + 1}</span>
              <span class="leaderboard-name">${esc(h.name)}</span>
              <span class="leaderboard-score">${h.percentage}%</span></li>`).join("")}
          </ul>
        </div>
        <div class="action-buttons">
          <button class="btn-restart"><i class="fa-solid fa-rotate-right"></i> Play Again</button>
        </div>
      </div>`;
    this.container.querySelector(".btn-restart").addEventListener("click", this.onRestart);
  }
}
