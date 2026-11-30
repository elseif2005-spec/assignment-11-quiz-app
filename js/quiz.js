
// Quiz data: settings, fetching from the API, score, current question
class Quiz {
  constructor(category, difficulty, amount, playerName) {
    this.category = category;
    this.difficulty = difficulty;
    this.amount = amount;
    this.playerName = playerName;
    this.questions = [];
    this.index = 0;
    this.score = 0;
  }

  async getQuestions() {
    let url = `https://opentdb.com/api.php?amount=${this.amount}&difficulty=${this.difficulty}`;
    if (this.category) url += `&category=${this.category}`;
    let res;
    try { res = await fetch(url); } catch (e) { throw new Error("Could not reach the questions server (opentdb.com). Check your internet, or turn off the ad blocker / VPN for this page."); }
    if (res.status === 429) throw new Error("Too many requests. Wait 5 seconds and press Try Again.");
    if (!res.ok) throw new Error("Server error (" + res.status + "). Try again.");
    const data = await res.json();
    if (data.response_code === 1) throw new Error("Not enough questions for these settings. Try fewer rounds or another category.");
    if (data.response_code === 5) throw new Error("Too many requests. Wait a few seconds and try again.");
    if (data.response_code !== 0) throw new Error("Could not load questions. Try again.");
    this.questions = data.results.map((q) => new Question(q));
  }

  get current() { return this.questions[this.index]; }
  get finished() { return this.index >= this.questions.length; }
  get percentage() { return Math.round((this.score / this.questions.length) * 100); }

  checkAnswer(answer) {
    const ok = this.current.isCorrect(answer);
    if (ok) this.score++;
    return ok;
  }

  next() { this.index++; }

  // keep the 10 best scores in localStorage
  saveScore() {
    const key = "quizApp_highScores";
    const list = JSON.parse(localStorage.getItem(key) || "[]");
    list.push({ name: this.playerName, percentage: this.percentage });
    list.sort((a, b) => b.percentage - a.percentage);
    const top = list.slice(0, 10);
    localStorage.setItem(key, JSON.stringify(top));
    return top;
  }
}
