
let questions = [];
let currentQuestion = 0;
let userAnswers = [];
let timeLeft = 600;
let timerInterval = null;
let selectedExam = "";
let selectedBranch = "";

function startQuiz() {

    selectedExam = document.getElementById("exam").value;
    selectedBranch = document.getElementById("branch").value;

    const subject = document.getElementById("subject").value;
    const duration = Number(document.getElementById("duration").value);

    questions = questionBank[selectedBranch].filter(q =>
        subject === "All" || q.subject === subject
    );

    if (questions.length === 0) {
        alert("No questions available for this subject. Please select another subject.");
        return;
    }

    questions = [...questions];
    currentQuestion = 0;
    userAnswers = new Array(questions.length).fill(null);

    timeLeft = duration * 60;

    document.getElementById("homeScreen").classList.add("d-none");
    document.getElementById("quizScreen").classList.remove("d-none");
    document.getElementById("resultScreen").classList.add("d-none");

    document.getElementById("examLabel").textContent = selectedExam;
    document.getElementById("branchLabel").textContent = selectedBranch;

    showQuestion();
    updateTimer();

    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        timeLeft--;
        updateTimer();

        if (timeLeft <= 0) {
            finishQuiz();
        }
    }, 1000);
}

function showQuestion() {

    const q = questions[currentQuestion];

    document.getElementById("questionNumber").textContent =
        `Question ${currentQuestion + 1} of ${questions.length}`;

    document.getElementById("questionText").textContent = q.question;
    document.getElementById("subjectLabel").textContent = q.subject;

    document.getElementById("progressBar").style.width =
        ((currentQuestion + 1) / questions.length * 100) + "%";

    const optionsDiv = document.getElementById("options");
    optionsDiv.innerHTML = "";

    q.options.forEach((option, index) => {

        const div = document.createElement("div");

        div.className = "option";

        if (userAnswers[currentQuestion] === index) {
            div.classList.add("selected");
        }

        div.textContent = String.fromCharCode(65 + index) + ". " + option;

        div.onclick = () => selectAnswer(index);

        optionsDiv.appendChild(div);
    });

    document.getElementById("nextBtn").textContent =
        currentQuestion === questions.length - 1
            ? "Finish Quiz"
            : "Next →";
}

function selectAnswer(index) {

    userAnswers[currentQuestion] = index;
    showQuestion();
}

function nextQuestion() {

    if (currentQuestion < questions.length - 1) {
        currentQuestion++;
        showQuestion();
    } else {
        finishQuiz();
    }
}

function previousQuestion() {

    if (currentQuestion > 0) {
        currentQuestion--;
        showQuestion();
    }
}

function updateTimer() {

    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    document.getElementById("timer").textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");
}

function finishQuiz() {

    if (!document.getElementById("quizScreen").classList.contains("d-none")) {

        clearInterval(timerInterval);

        let correctCount = 0;
        let wrongCount = 0;
        let skippedCount = 0;

        questions.forEach((q, index) => {

            if (userAnswers[index] === null) {
                skippedCount++;
            } else if (userAnswers[index] === q.answer) {
                correctCount++;
            } else {
                wrongCount++;
            }
        });

        const total = questions.length;
        const percentage = (correctCount / total) * 100;

        document.getElementById("score").textContent =
            `${correctCount}/${total}`;

        document.getElementById("correct").textContent = correctCount;
        document.getElementById("wrong").textContent = wrongCount;
        document.getElementById("unanswered").textContent = skippedCount;

        document.getElementById("percentage").textContent =
            `Percentage: ${percentage.toFixed(1)}%`;

        document.getElementById("resultExam").textContent =
            `${selectedExam} | ${selectedBranch}`;

        document.getElementById("quizScreen").classList.add("d-none");
        document.getElementById("resultScreen").classList.remove("d-none");
    }
}

function showReview() {

    const reviewSection = document.getElementById("reviewSection");
    const reviewList = document.getElementById("reviewList");

    reviewSection.classList.remove("d-none");
    reviewList.innerHTML = "";

    questions.forEach((q, index) => {

        const selected = userAnswers[index];
        const isCorrect = selected === q.answer;

        const card = document.createElement("div");

        card.className = "review-item " +
            (isCorrect ? "review-correct" :
                selected === null ? "" : "review-wrong");

        const heading = document.createElement("h5");
        heading.textContent = `${index + 1}. ${q.question}`;

        const yourAnswer = document.createElement("p");
        yourAnswer.textContent = "Your Answer: " +
            (selected === null ? "Not answered" : q.options[selected]);

        const correctAnswer = document.createElement("p");
        correctAnswer.textContent = "Correct Answer: " +
            q.options[q.answer];

        const explanation = document.createElement("p");
        explanation.textContent = "Explanation: " + q.explanation;

        card.append(heading, yourAnswer, correctAnswer, explanation);
        reviewList.appendChild(card);
    });

    reviewSection.scrollIntoView({ behavior: "smooth" });
}
