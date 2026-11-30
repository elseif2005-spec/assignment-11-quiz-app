
const form = document.getElementById("quizOptions");
const nameInput = document.getElementById("playerName");
const category = document.getElementById("categoryMenu");
const difficulty = document.getElementById("difficultyOptions");
const amount = document.getElementById("questionsNumber");
const startBtn = document.getElementById("startQuiz");
const container = document.querySelector(".questions-container");

function formError(msg) {
  form.querySelector(".form-error")?.remove();
  const div = document.createElement("div");
  div.className = "form-error";
  div.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> ${msg}`;
  startBtn.parentNode.insertBefore(div, startBtn);
  setTimeout(() => div.remove(), 3000);
}

function showError(msg) {
  container.innerHTML = `
    <div class="game-card error-card">
      <div class="error-icon"><i class="fa-solid fa-triangle-exclamation"></i></div>
      <h3 class="error-title">Oops! Something went wrong</h3>
      <p class="error-message"></p>
      <button class="btn-play retry-btn"><i class="fa-solid fa-rotate-right"></i> Try Again</button>
    </div>`;
  container.querySelector(".error-message").textContent = msg;
  container.querySelector(".retry-btn").addEventListener("click", reset);
}

function reset() {
  container.innerHTML = "";
  form.classList.remove("hidden");
}

async function startQuiz() {
  const n = parseInt(amount.value, 10);
  if (!n || n < 1 || n > 50) return formError("Enter a number of rounds between 1 and 50.");

  sounds.init(); // sound needs a user click first

  const quiz = new Quiz(category.value, difficulty.value, n, nameInput.value.trim() || "Player");
  form.classList.add("hidden");
  container.innerHTML = `<div class="loading-overlay"><div class="loading-spinner"></div><p class="loading-text">Loading Questions...</p></div>`;

  try {
    await quiz.getQuestions();
    new Game(quiz, container, reset).start();
  } catch (err) {
    showError(err.message || "Failed to load questions.");
  }
}

startBtn.addEventListener("click", startQuiz);
amount.addEventListener("keydown", (e) => {
  if (e.key === "Enter") { e.preventDefault(); startQuiz(); }
});
