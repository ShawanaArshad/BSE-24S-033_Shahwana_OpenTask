// 1. Quiz question bank
const quizData = {
  html: [
    { question: "Which HTML tag is used to create a hyperlink?", options: ["<link>", "<a>", "<href>", "<url>"], answer: 1, explanation: "The <a> (anchor) element creates a hyperlink." },
    { question: "Which attribute provides alternative text for an image?", options: ["title", "src", "alt", "href"], answer: 2, explanation: "The alt attribute describes an image when it cannot be seen or loaded." },
    { question: "Which tag represents the main heading of a page?", options: ["<h1>", "<head>", "<title>", "<p>"], answer: 0, explanation: "The <h1> element is the highest-level heading on a page." },
    { question: "Which element creates an unordered (bulleted) list?", options: ["<ol>", "<li>", "<dl>", "<ul>"], answer: 3, explanation: "The <ul> element creates an unordered list; each item is placed in an <li>." },
    { question: "What is the main purpose of semantic HTML?", options: ["To add animations", "To give content meaningful structure", "To connect a database", "To write CSS"], answer: 1, explanation: "Semantic elements describe the meaning and role of page content." }
  ],
  css: [
    { question: "Which CSS property changes the color of text?", options: ["font-style", "background", "color", "text-decoration"], answer: 2, explanation: "The color property sets the foreground color of text." },
    { question: "Which value of display enables a flex layout?", options: ["block", "flex", "inline", "table"], answer: 1, explanation: "Setting display: flex makes an element a flex container." },
    { question: "Which is the correct symbol for a class selector?", options: ["#", ".", "*", "@"], answer: 1, explanation: "A dot (.) selects HTML elements by their class name." },
    { question: "Which CSS rule is commonly used to apply styles at different screen sizes?", options: ["@font-face", "@keyframes", "@import", "@media"], answer: 3, explanation: "A media query applies CSS when conditions such as viewport width match." },
    { question: "Which sequence correctly describes the CSS box model, from inside to outside?", options: ["Content, padding, border, margin", "Margin, border, content, padding", "Padding, content, margin, border", "Content, margin, padding, border"], answer: 0, explanation: "The box model moves outward from content to padding, border, and margin." }
  ],
  javascript: [
    { question: "Which keyword declares a block-scoped variable that can be reassigned?", options: ["const", "let", "static", "fixed"], answer: 1, explanation: "let declares a block-scoped variable whose value can be reassigned." },
    { question: "Which method selects an element by its ID?", options: ["document.queryAll()", "document.getClass()", "document.getElementById()", "window.selectId()"], answer: 2, explanation: "getElementById() returns the element with the matching ID." },
    { question: "Which operator checks both value and data type?", options: ["=", "==", "!=", "==="], answer: 3, explanation: "The strict equality operator (===) compares value and type." },
    { question: "Which method attaches an event handler to an element?", options: ["addEventListener()", "appendChild()", "getAttribute()", "writeEvent()"], answer: 0, explanation: "addEventListener() registers a function for an event such as click." },
    { question: "What does JSON.parse() do?", options: ["Changes HTML", "Converts JSON text into a JavaScript value", "Deletes an object", "Converts a number to a string"], answer: 1, explanation: "JSON.parse() reads JSON text and creates the corresponding JavaScript value." }
  ],
  mixed: [
    { question: "Which Bootstrap class creates a responsive fixed-width container?", options: [".row", ".container", ".section", ".wrapper"], answer: 1, explanation: "The .container class provides a responsive centered layout with max-width breakpoints." },
    { question: "Which jQuery statement waits until the document is ready?", options: ["$(window).load()", "$(document).ready()", "$().start()", "$.ready(document)"], answer: 1, explanation: "$(document).ready() runs its callback when the DOM is ready for manipulation." },
    { question: "Which HTML attribute connects a label to a form input?", options: ["for", "name", "class", "action"], answer: 0, explanation: "The label's for attribute should match the input's id." },
    { question: "Which jQuery method adds new content inside the selected element?", options: [".remove()", ".hide()", ".append()", ".empty()"], answer: 2, explanation: ".append() inserts content at the end of the selected element." },
    { question: "Which Bootstrap component displays content in a layer above the page?", options: ["Grid", "Navbar", "Card", "Modal"], answer: 3, explanation: "A Bootstrap modal displays content in a dialog over the page." }
  ]
};

// 2. Application state
let currentCategory = "";
let currentQuestions = [];
let currentQuestionIndex = 0;
let selectedAnswer = null;
let userProfile = null;
let isRegistered = false;
let quizAnswers = [];

const profileForm = document.getElementById("profileForm");
const studentNameInput = document.getElementById("studentName");
const studentEmailInput = document.getElementById("studentEmail");
const studentPasswordInput = document.getElementById("studentPassword");
const quizPanel = document.getElementById("quizPanel");
const answerOptions = document.getElementById("answerOptions");
const nextQuestionButton = document.getElementById("nextQuestionBtn");
const resultModalElement = document.getElementById("resultModal");
const resultModal = new bootstrap.Modal(resultModalElement);

// 3. Small helper functions
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, function (character) {
    const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" };
    return entities[character];
  });
}

function getCategoryName(category) {
  const names = { html: "HTML Basics", css: "CSS Essentials", javascript: "JavaScript", mixed: "Mixed Practice" };
  return names[category] || "Practice Quiz";
}

// This function returns the number of correct answers.
function calculateScore(questions, answers) {
  return questions.reduce(function (score, question, index) {
    return score + (question.answer === answers[index] ? 1 : 0);
  }, 0);
}

function showFieldError(input, errorElement, message) {
  errorElement.textContent = message;
  input.classList.toggle("is-invalid", Boolean(message));
  input.classList.toggle("is-valid", !message && input.value.trim() !== "");
}

// 4. Validate the registration form
function validateProfile() {
  const name = studentNameInput.value.trim();
  const email = studentEmailInput.value.trim();
  const password = studentPasswordInput.value;
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  let isValid = true;

  const nameError = name ? "" : "Please enter your name.";
  const emailError = !email ? "Please enter your email address." : (!emailPattern.test(email) ? "Please enter a valid email address." : "");
  const passwordError = !password ? "Please enter a password." : (password.length < 6 ? "Password must be at least 6 characters." : "");

  showFieldError(studentNameInput, document.getElementById("nameError"), nameError);
  showFieldError(studentEmailInput, document.getElementById("emailError"), emailError);
  showFieldError(studentPasswordInput, document.getElementById("passwordError"), passwordError);

  if (nameError || emailError || passwordError) isValid = false;
  return isValid;
}

profileForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const formMessage = document.getElementById("formMessage");

  if (!validateProfile()) {
    formMessage.textContent = "Please correct the highlighted fields before continuing.";
    formMessage.classList.add("error");
    return;
  }

  userProfile = {
    name: studentNameInput.value.trim(),
    email: studentEmailInput.value.trim()
  };
  isRegistered = true;
  formMessage.textContent = "Profile ready! Choose any topic above to start your quiz.";
  formMessage.classList.remove("error");
  document.getElementById("profileSubmit").innerHTML = 'Profile ready ✓';
  document.getElementById("topicNotice").textContent = "Welcome, " + userProfile.name.split(" ")[0] + "! Choose a topic to begin.";
});

// 5. Start a quiz and display a question
function startQuiz(category) {
  if (!isRegistered) {
    document.getElementById("topicNotice").textContent = "Please complete the short profile form before starting a quiz.";
    document.getElementById("profile").scrollIntoView({ behavior: "smooth", block: "center" });
    studentNameInput.focus({ preventScroll: true });
    return;
  }

  currentCategory = category;
  currentQuestions = quizData[category];
  currentQuestionIndex = 0;
  selectedAnswer = null;
  quizAnswers = [];
  document.getElementById("quizHeading").textContent = getCategoryName(category);
  document.getElementById("topicNotice").textContent = "";
  renderQuestion();
  $("#quizPanel").stop(true, true).fadeIn(260);
  document.getElementById("quizSection").scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderQuestion() {
  const question = currentQuestions[currentQuestionIndex];
  const totalQuestions = currentQuestions.length;
  const questionNumber = currentQuestionIndex + 1;
  const progress = Math.round((questionNumber / totalQuestions) * 100);

  document.getElementById("questionCounter").textContent = "QUESTION " + questionNumber + " OF " + totalQuestions;
  document.getElementById("progressPercent").textContent = progress + "%";
  document.getElementById("quizProgressFill").style.width = progress + "%";
  document.getElementById("questionText").textContent = question.question;
  document.getElementById("answerFeedback").textContent = "Select one answer to continue.";
  answerOptions.innerHTML = "";
  selectedAnswer = null;
  nextQuestionButton.disabled = true;
  nextQuestionButton.textContent = currentQuestionIndex === totalQuestions - 1 ? "See my result →" : "Next question →";

  question.options.forEach(function (option, index) {
    const answerButton = document.createElement("button");
    answerButton.type = "button";
    answerButton.className = "answer-option";
    answerButton.dataset.answerIndex = index;
    answerButton.innerHTML = '<span class="answer-letter">' + String.fromCharCode(65 + index) + '</span><span></span>';
    answerButton.querySelector("span:last-child").textContent = option;
    answerButton.addEventListener("click", function () {
      selectAnswer(index);
    });
    answerOptions.appendChild(answerButton);
  });

  // Animate the progress bar using jQuery.
  $("#quizProgressFill").stop(true).animate({ width: progress + "%" }, 220);
}

// 6. Handle an answer selection
function selectAnswer(answerIndex) {
  selectedAnswer = answerIndex;
  const optionButtons = answerOptions.querySelectorAll(".answer-option");
  optionButtons.forEach(function (button, index) {
    button.classList.toggle("selected", index === answerIndex);
    button.setAttribute("aria-pressed", String(index === answerIndex));
  });
  document.getElementById("answerFeedback").textContent = "Answer selected. Continue when you are ready.";
  $("#nextQuestionBtn").prop("disabled", false);
}

// 7. Move to the next question or finish the quiz
nextQuestionButton.addEventListener("click", function () {
  if (selectedAnswer === null) return;
  quizAnswers.push(selectedAnswer);

  if (currentQuestionIndex < currentQuestions.length - 1) {
    currentQuestionIndex += 1;
    renderQuestion();
  } else {
    finishQuiz();
  }
});

function finishQuiz() {
  const score = calculateScore(currentQuestions, quizAnswers);
  const total = currentQuestions.length;
  const percentage = Math.round((score / total) * 100);
  const firstName = userProfile.name.split(" ")[0];

  document.getElementById("resultGreeting").textContent = "Well done, " + firstName + "! Here is your " + getCategoryName(currentCategory) + " result.";
  document.getElementById("resultScore").textContent = score + "/" + total;
  document.getElementById("resultPercent").textContent = percentage + "% score";

  let resultMessage = "Good effort! Review the topic and give it another try.";
  if (percentage === 100) resultMessage = "Perfect score! You have mastered this set of questions.";
  else if (percentage >= 60) resultMessage = "Great work! You have a good understanding of this topic.";
  else if (percentage >= 40) resultMessage = "Nice start! A little more practice will make you stronger.";
  document.getElementById("resultMessage").textContent = resultMessage;

  document.getElementById("questionText").textContent = "You have completed this quiz.";
  answerOptions.innerHTML = "";
  document.getElementById("answerFeedback").textContent = "Your result is ready. You can choose another topic or try this one again.";
  nextQuestionButton.disabled = true;
  nextQuestionButton.textContent = "Quiz completed";

  addActivityItem(getCategoryName(currentCategory), score, total);
  resultModal.show();
}

// 8. Add a completed quiz to the activity list with jQuery.
function addActivityItem(categoryName, score, total) {
  const safeCategory = escapeHTML(categoryName);
  const activityMarkup = '<li class="activity-item">' +
    '<div class="activity-main"><span class="activity-mark">✓</span>' +
    '<span class="activity-copy"><strong>' + safeCategory + '</strong><small>Completed just now</small></span></div>' +
    '<span class="activity-score">' + score + '/' + total + '</span>' +
    '<button type="button" class="remove-activity" aria-label="Remove this result" title="Remove result">×</button>' +
    '</li>';

  $("#emptyHistory").remove();
  $("#activityList").append(activityMarkup);
  if ($("#activityList .activity-item").length > 5) {
    $("#activityList .activity-item").first().remove();
  }
}

// 9. Topic search filter (extra feature)
document.getElementById("topicSearch").addEventListener("input", function (event) {
  const searchTerm = event.target.value.trim().toLowerCase();
  let visibleCards = 0;

  document.querySelectorAll(".topic-card").forEach(function (card) {
    const searchableText = (card.dataset.topicName + " " + card.dataset.topicDescription).toLowerCase();
    const matches = searchableText.includes(searchTerm);
    card.classList.toggle("d-none", !matches);
    if (matches) visibleCards += 1;
  });

  document.getElementById("noTopicsMessage").classList.toggle("d-none", visibleCards !== 0);
});

// 10. Buttons and page interactions
// jQuery is used for the required ready handler, selectors, attributes, effects and dynamic removal.
$(document).ready(function () {
  // Tag, ID, class and attribute selectors.
  $("footer").attr("data-page-footer", "ready");
  $("#currentYear").text(new Date().getFullYear());
  $(".topic-card").addClass("js-enhanced");
  $("button[data-topic]").each(function () {
    $(this).attr("aria-label", "Start " + $(this).data("topic") + " quiz");
  });

  // Start a quiz when a topic card button is clicked.
  $(document).on("click", "button[data-topic]", function () {
    startQuiz($(this).data("topic"));
  });

  // jQuery effect 1: slideToggle for the quick tips.
  $("#tipsToggle").on("click", function () {
    const isExpanded = $(this).attr("aria-expanded") !== "true";
    $(this).attr("aria-expanded", String(isExpanded));
    $(this).find(".tips-toggle-icon").text(isExpanded ? "−" : "＋");
    $("#tipsPanel").stop(true, true).slideToggle(220);
  });

  // jQuery effect 2: animate a small icon on topic-card hover.
  $(".topic-card").on("mouseenter", function () {
    $(this).find(".topic-icon").stop(true).animate({ opacity: 0.72 }, 100).animate({ opacity: 1 }, 140);
  });

  // jQuery .remove(): remove a dynamically-added activity item.
  $(document).on("click", ".remove-activity", function () {
    $(this).closest(".activity-item").remove();
    if ($("#activityList .activity-item").length === 0) {
      $("#activityList").append('<li class="history-empty" id="emptyHistory">Your completed quizzes will appear here.</li>');
    }
  });

  // Fade the quiz panel out when the learner closes it.
  $("#exitQuiz").on("click", function () {
    $("#quizPanel").stop(true, true).fadeOut(180);
    document.getElementById("topics").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  // Keep the result modal close action accessible and return focus to the topic section.
  resultModalElement.addEventListener("hidden.bs.modal", function () {
    document.getElementById("topics").scrollIntoView({ behavior: "smooth", block: "start" });
  });
});
