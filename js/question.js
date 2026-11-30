// One question: decoding, shuffling answers, checking the answer
class Question {
  constructor(data) {
    this.category = Question.decode(data.category);
    this.type = data.type;
    this.text = Question.decode(data.question);
    this.correct = Question.decode(data.correct_answer);
    const all = [...data.incorrect_answers, data.correct_answer].map(Question.decode);
    this.answers = data.type === "boolean" ? ["True", "False"] : Question.shuffle(all);
  }

  isCorrect(answer) { return answer === this.correct; }

  static decode(html) {
    const t = document.createElement("textarea");
    t.innerHTML = html;
    return t.value;
  }

  static shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
}
