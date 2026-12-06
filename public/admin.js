// admin.js – the admin page: settings, quiz editor and "Launch game".
// Used BEFORE the game on the laptop; never shown on the TV.

const socket = io();

// After a deploy, reload to get the new code (same as the other pages).
let knownServerVersion = null;
socket.on('serverVersion', (version) => {
  if (knownServerVersion === null) knownServerVersion = version;
  else if (version !== knownServerVersion) location.reload();
});

const settingInputs = document.querySelectorAll('[data-setting]');
let limits = null;   // allowed min/max per setting, sent by the server after login
let started = false; // the quiz editor is loaded once, after the first login

// ---------- Login (same password and same check as /host) ----------

function logIn(password) {
  socket.emit('hostLogin', password, (result) => {
    if (!result.ok) {
      document.getElementById('loginError').textContent = result.error;
      sessionStorage.removeItem('hostPassword');
      return;
    }
    // Same key as host.js uses, so the host screen logs in by itself after Launch.
    sessionStorage.setItem('hostPassword', password);
    limits = result.limits;
    document.getElementById('loginScreen').classList.add('hidden');
    document.getElementById('adminScreen').classList.remove('hidden');
    if (!started) {
      started = true;
      showSettings(result.settings);
      loadQuizzes();
      showBackup();
      showLobbyPicture();
    }
  });
}

document.getElementById('loginForm').addEventListener('submit', (event) => {
  event.preventDefault();
  logIn(document.getElementById('password').value);
});

socket.on('connect', () => {
  const saved = sessionStorage.getItem('hostPassword');
  if (saved) logIn(saved);
});

// ---------- Settings ----------
// Saved in this browser (localStorage), so you don't have to type them again
// next time. The server's own values are only used the very first time.

function showSettings(serverSettings) {
  const saved = JSON.parse(localStorage.getItem('settings') || 'null');
  // Saved values win; the server's fill in settings that are newer than the save.
  const settings = { ...serverSettings, ...saved };
  for (const input of settingInputs) {
    const name = input.dataset.setting;
    input.value = settings[name];
    if (input.type === 'number') {
      input.min = limits[name].min;
      input.max = limits[name].max;
    }
  }
  showTeamSettings();
}

// The team settings only matter in team mode, so hide them in solo.
function showTeamSettings() {
  const teams = document.querySelector('[data-setting="mode"]').value === 'teams';
  for (const row of document.querySelectorAll('.team-setting')) row.classList.toggle('hidden', !teams);
}

// Read the form into an object like { quizTime: 20, …, mode: 'teams', teamCount: 3 }.
// Fields marked data-number are sent as numbers, the others as text.
function readSettings() {
  const settings = {};
  for (const input of settingInputs) {
    const name = input.dataset.setting;
    settings[name] = 'number' in input.dataset ? Number(input.value) : input.value;
  }
  return settings;
}

// Briefly show "✓ Saved" in an element.
function flashSaved(elementId) {
  const message = document.getElementById(elementId);
  message.textContent = '✓ Saved';
  clearTimeout(message.hideTimer);
  message.hideTimer = setTimeout(() => { message.textContent = ''; }, 1500);
}

for (const input of settingInputs) {
  input.addEventListener('change', () => {
    showTeamSettings();
    localStorage.setItem('settings', JSON.stringify(readSettings()));
    flashSaved('savedMessage');
  });
}

// ---------- Quizzes: loading, choosing, saving ----------

let quizzes = [];     // every quiz saved in this browser
let current = null;   // the quiz shown in the editor

const LETTERS = ['A', 'B', 'C', 'D'];

// A small random id, e.g. "q-k3j9x2". Only used to tell quizzes apart.
function newId() {
  return 'q-' + Math.random().toString(36).slice(2, 10);
}

function emptyQuizQuestion() {
  return { type: 'quiz', question: '', answers: ['', '', '', ''], correct: null };
}

function emptyVoteQuestion() {
  return { type: 'vote', question: '' };
}

// The first time, you get a filled-in example to see how it works.
function exampleQuiz() {
  return {
    id: newId(),
    name: 'Example quiz',
    rounds: [
      {
        title: 'Christmas Knowledge',
        double: false,
        questions: [
          { type: 'quiz', question: 'In which country did the tradition of the Christmas tree start?',
            answers: ['Norway', 'Germany', 'England', 'USA'], correct: 1 },
          { type: 'vote', question: 'Who is most likely to fall asleep before midnight?' },
        ],
      },
      {
        title: 'Movies & Music',
        double: true,
        questions: [
          { type: 'quiz', question: "What is the name of the Grinch's dog?",
            answers: ['Max', 'Buddy', 'Rex', 'Charlie'], correct: 0 },
        ],
      },
    ],
  };
}

async function loadQuizzes() {
  quizzes = await getAllQuizzes();
  if (quizzes.length === 0) {
    const example = exampleQuiz();
    await saveQuizToBrowser(example);
    quizzes = [example];
  }
  // Open the quiz you used last time (remembered in localStorage).
  const lastId = localStorage.getItem('selectedQuizId');
  selectQuiz(quizzes.find((quiz) => quiz.id === lastId) || quizzes[0]);
}

function selectQuiz(quiz) {
  current = quiz;
  localStorage.setItem('selectedQuizId', quiz.id);
  renderPicker();
  renderEditor();
}

// Save the current quiz. Typing changes it many times per second, so we wait
// until you stop typing for 0.4 s and then save once ("debouncing").
let saveTimer = null;
function saveSoon() {
  updateSummary();
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    current.updatedAt = Date.now();
    await saveQuizToBrowser(current);
    flashSaved('quizSaved');
  }, 400);
}

// Save immediately (after adding/removing things, or before launching).
async function saveNow() {
  clearTimeout(saveTimer);
  current.updatedAt = Date.now();
  await saveQuizToBrowser(current);
  updateSummary();
  flashSaved('quizSaved');
}

function renderPicker() {
  const select = document.getElementById('quizSelect');
  select.innerHTML = '';
  const sorted = [...quizzes].sort((a, b) => a.name.localeCompare(b.name));
  for (const quiz of sorted) {
    const option = document.createElement('option');
    option.value = quiz.id;
    option.textContent = quiz.name;
    option.selected = quiz.id === current.id;
    select.appendChild(option);
  }
}

document.getElementById('quizSelect').addEventListener('change', async (event) => {
  await saveNow(); // don't lose the last few letters of the previous quiz
  selectQuiz(quizzes.find((quiz) => quiz.id === event.target.value));
});

// prompt() asks for a name in a small popup; it returns null if you press Cancel.
function askName(question, suggestion) {
  const answer = prompt(question, suggestion);
  if (answer === null) return null;
  return answer.trim().slice(0, 60) || null;
}

document.getElementById('newQuizButton').addEventListener('click', async () => {
  const name = askName('Name of the new quiz:', 'Party quiz');
  if (!name) return;
  const quiz = { id: newId(), name: name, rounds: [{ title: 'Round 1', double: false, questions: [emptyQuizQuestion()] }] };
  quizzes.push(quiz);
  await saveQuizToBrowser(quiz);
  selectQuiz(quiz);
});

// ---------- 🎲 Random quiz from the question bank ----------
// The server picks the questions (the bank never comes to the browser, so
// players can't peek at it). Question texts of launched quizzes are kept in
// localStorage, so the next random quiz picks different ones.
const PLAYED_KEY = 'playedQuestions';

function playedQuestions() {
  try {
    return JSON.parse(localStorage.getItem(PLAYED_KEY)) || [];
  } catch (error) {
    return [];
  }
}

function rememberPlayed(quiz) {
  const played = new Set(playedQuestions());
  for (const round of quiz.rounds) for (const question of round.questions) played.add(question.bankKey || question.question);
  localStorage.setItem(PLAYED_KEY, JSON.stringify([...played]));
}

document.getElementById('randomQuizButton').addEventListener('click', () => {
  const count = Number(document.getElementById('randomCount').value);
  const info = document.getElementById('randomInfo');
  socket.emit('randomQuiz', { count: count, avoid: playedQuestions() }, async (result) => {
    if (!result.ok) {
      info.textContent = result.error;
      return;
    }
    const date = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    // Picture questions (flags, country shapes, count puzzles) arrive as a
    // drawing (SVG). Turn each into a JPEG picture, like a photo you upload yourself.
    for (const round of result.rounds) {
      for (const question of round.questions) {
        if (question.pictureSvg) {
          question.image = await drawingToJpeg(question.pictureSvg);
          delete question.pictureSvg;
        }
      }
    }
    const quiz = { id: newId(), name: `🎲 Random quiz (${count}) – ${date}`, rounds: result.rounds };
    quizzes.push(quiz);
    await saveQuizToBrowser(quiz);
    selectQuiz(quiz);
    info.textContent = `✅ Made "${quiz.name}" – ${result.freshLeft} unplayed quiz questions left in the bank.`;
  });
});

document.getElementById('renameQuizButton').addEventListener('click', async () => {
  const name = askName('New name:', current.name);
  if (!name) return;
  current.name = name;
  await saveNow();
  renderPicker();
});

document.getElementById('duplicateQuizButton').addEventListener('click', async () => {
  // structuredClone makes a full, separate copy (changing the copy won't touch the original).
  const copy = structuredClone(current);
  copy.id = newId();
  copy.name = (current.name + ' (copy)').slice(0, 60);
  quizzes.push(copy);
  await saveQuizToBrowser(copy);
  selectQuiz(copy);
});

document.getElementById('deleteQuizButton').addEventListener('click', async () => {
  if (quizzes.length === 1) {
    alert('This is your only quiz – make a new one before deleting this one.');
    return;
  }
  if (!confirm(`Delete "${current.name}"? This can't be undone.`)) return;
  await deleteQuizFromBrowser(current.id);
  quizzes = quizzes.filter((quiz) => quiz.id !== current.id);
  selectQuiz(quizzes[0]);
});

// ---------- Export / Import ----------
// A quiz file is plain text in JSON format, e.g.
//   { "format": "xmas-quiz", "version": 1, "name": "Party", "rounds": [ … ] }
// "format" lets us recognise our own files when importing.

document.getElementById('exportButton').addEventListener('click', async () => {
  await saveNow();
  const file = { format: 'xmas-quiz', version: 1, name: current.name, rounds: current.rounds };
  // JSON.stringify(…, null, 2) = nicely indented, so it's readable in Notepad.
  const text = JSON.stringify(file, null, 2);
  // A "Blob" is a file that only exists in memory. We make a temporary link
  // to it and click that link, which makes the browser download it.
  const blob = new Blob([text], { type: 'application/json' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = current.name.replace(/[\\/:*?"<>|]/g, '_') + '.json'; // no characters Windows forbids in file names
  link.click();
  URL.revokeObjectURL(link.href);
});

document.getElementById('importButton').addEventListener('click', () => {
  document.getElementById('importInput').click();
});

document.getElementById('importInput').addEventListener('change', async (event) => {
  const errorEl = document.getElementById('importError');
  errorEl.textContent = '';
  const chosen = event.target.files[0];
  event.target.value = ''; // so choosing the same file again also works
  if (!chosen) return;
  if (chosen.size > 30 * 1024 * 1024) {
    errorEl.textContent = 'That file is too big to be a quiz.';
    return;
  }
  let data;
  try {
    data = JSON.parse(await chosen.text()); // read the file and turn the text back into objects
  } catch {
    errorEl.textContent = "That file can't be read – is it a quiz file exported from here?";
    return;
  }
  const rounds = roundsFromFile(data);
  if (!rounds) {
    errorEl.textContent = "That file doesn't look like a quiz exported from here.";
    return;
  }
  let name = typeof data.name === 'string' && data.name.trim() ? data.name.trim().slice(0, 60) : 'Imported quiz';
  if (quizzes.some((quiz) => quiz.name === name)) name = (name + ' (imported)').slice(0, 60);
  const quiz = { id: newId(), name: name, rounds: rounds };
  quizzes.push(quiz);
  await saveQuizToBrowser(quiz);
  selectQuiz(quiz);
  flashSaved('quizSaved');
});

// Check the shape of an imported file and build clean rounds from it.
// Returns null if it isn't a quiz. Empty texts are allowed (you can finish
// them in the editor); "Launch game" checks completeness later.
function roundsFromFile(data) {
  if (!data || data.format !== 'xmas-quiz' || !Array.isArray(data.rounds) || data.rounds.length === 0) return null;
  const text = (value, max) => (typeof value === 'string' ? value.slice(0, max) : '');
  const rounds = [];
  for (const round of data.rounds) {
    if (!round || !Array.isArray(round.questions)) return null;
    const questions = [];
    for (const question of round.questions) {
      if (!question) return null;
      // Keep a picture only if it looks like one of ours (a JPEG data URL, not huge).
      const image = typeof question.image === 'string' && question.image.startsWith('data:image/jpeg;base64,') &&
        question.image.length < 500 * 1024 ? question.image : null;
      if (question.type === 'vote') {
        questions.push({ type: 'vote', question: text(question.question, 200), image: image });
      } else if (question.type === 'quiz' && Array.isArray(question.answers) && question.answers.length === 4) {
        questions.push({
          type: 'quiz',
          question: text(question.question, 200),
          answers: question.answers.map((answer) => text(answer, 80)),
          correct: [0, 1, 2, 3].includes(question.correct) ? question.correct : null,
          image: image,
        });
      } else {
        return null;
      }
    }
    rounds.push({ title: text(round.title, 50), double: round.double === true, questions: questions });
  }
  return rounds;
}

// ---------- The editor ----------
// renderEditor() rebuilds the whole editor from `current`. We call it after
// adding, removing or moving things. While typing we DON'T rebuild (that would
// make you lose your cursor); we just update `current` and save.

function updateSummary() {
  const questionTotal = current.rounds.reduce((total, round) => total + round.questions.length, 0);
  const roundWord = current.rounds.length === 1 ? 'round' : 'rounds';
  const questionWord = questionTotal === 1 ? 'question' : 'questions';
  document.getElementById('quizSummary').textContent =
    `${current.rounds.length} ${roundWord} · ${questionTotal} ${questionWord}`;
}

// Small helpers to make elements with less typing.
function make(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function textInput(value, placeholder, maxLength, onInput) {
  const input = make('input');
  input.type = 'text';
  input.value = value;
  input.placeholder = placeholder;
  input.maxLength = maxLength;
  input.addEventListener('input', () => {
    onInput(input.value);
    saveSoon();
  });
  return input;
}

function iconButton(text, title, onClick) {
  const button = make('button', 'icon-btn', text);
  button.type = 'button';
  button.title = title; // shown when you hover over it
  button.addEventListener('click', () => {
    onClick();
    renderEditor(); // show the change straight away…
    saveNow();      // …and save it in the background
  });
  return button;
}

// Swap item i with its neighbour (direction -1 = up, +1 = down).
function move(list, i, direction) {
  const j = i + direction;
  if (j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
}

function renderEditor() {
  const editor = document.getElementById('editor');
  editor.innerHTML = '';
  current.rounds.forEach((round, roundIndex) => {
    editor.appendChild(renderRound(round, roundIndex));
  });
  updateSummary();
}

function renderRound(round, roundIndex) {
  const box = make('div', 'round');

  const head = make('div', 'round-head');
  head.appendChild(make('span', 'label', `Round ${roundIndex + 1}`));
  head.appendChild(textInput(round.title, 'Round title, e.g. Movies & Music', 50, (value) => { round.title = value; }));

  const doubleLabel = make('label');
  const doubleBox = make('input');
  doubleBox.type = 'checkbox';
  doubleBox.checked = round.double;
  doubleBox.addEventListener('change', () => { round.double = doubleBox.checked; saveSoon(); });
  doubleLabel.append(doubleBox, '⭐ Double points');
  head.appendChild(doubleLabel);

  head.appendChild(iconButton('↑', 'Move round up', () => move(current.rounds, roundIndex, -1)));
  head.appendChild(iconButton('↓', 'Move round down', () => move(current.rounds, roundIndex, +1)));
  head.appendChild(iconButton('🗑', 'Delete round', () => {
    if (current.rounds.length === 1) return alert('A quiz needs at least one round.');
    if (confirm(`Delete round ${roundIndex + 1} and all its questions?`)) current.rounds.splice(roundIndex, 1);
  }));
  box.appendChild(head);

  round.questions.forEach((question, questionIndex) => {
    box.appendChild(renderQuestion(round, question, questionIndex));
  });

  const addRow = make('div', 'add-row');
  const addQuiz = make('button', 'small-btn', '+ Quiz question');
  addQuiz.type = 'button';
  addQuiz.addEventListener('click', () => { round.questions.push(emptyQuizQuestion()); renderEditor(); saveNow(); });
  const addVote = make('button', 'small-btn', '+ Most Likely To');
  addVote.type = 'button';
  addVote.addEventListener('click', () => { round.questions.push(emptyVoteQuestion()); renderEditor(); saveNow(); });
  addRow.append(addQuiz, addVote);
  box.appendChild(addRow);
  return box;
}

function renderQuestion(round, question, questionIndex) {
  const box = make('div', 'question');

  const head = make('div', 'question-head');
  const typeLabel = question.type === 'vote' ? '🙋 Most Likely To' : '❓ Quiz question';
  head.appendChild(make('span', 'type', `${questionIndex + 1}. ${typeLabel}`));
  head.appendChild(iconButton('🗑', 'Delete question', () => {
    if (confirm('Delete this question?')) round.questions.splice(questionIndex, 1);
  }));
  box.appendChild(head);

  const placeholder = question.type === 'vote' ? 'Who is most likely to …?' : 'Question';
  box.appendChild(textInput(question.question, placeholder, 200, (value) => { question.question = value; }));

  box.appendChild(renderPictureRow(question));

  if (question.type === 'quiz') {
    // A unique name per question groups its 4 radio buttons: only one can be ticked.
    const radioGroup = newId();
    question.answers.forEach((answer, answerIndex) => {
      const row = make('div', 'answer-row');
      const radio = make('input');
      radio.type = 'radio';
      radio.name = radioGroup;
      radio.title = 'This is the correct answer';
      radio.checked = question.correct === answerIndex;
      radio.addEventListener('change', () => { question.correct = answerIndex; saveSoon(); });
      const letter = make('span', `letter answer-${answerIndex}`, LETTERS[answerIndex]);
      const input = textInput(answer, `Answer ${LETTERS[answerIndex]}`, 80, (value) => { question.answers[answerIndex] = value; });
      row.append(radio, letter, input);
      box.appendChild(row);
    });
  }
  return box;
}

// ---------- Pictures ----------

// The picture part of a question: "Add picture", or a preview + "Remove".
function renderPictureRow(question) {
  const row = make('div', 'picture-row');
  if (question.image) {
    const preview = make('img');
    preview.src = question.image;
    preview.alt = 'Question picture';
    const remove = make('button', 'small-btn danger', 'Remove picture');
    remove.type = 'button';
    remove.addEventListener('click', () => { question.image = null; renderEditor(); saveNow(); });
    row.append(preview, remove);
    return row;
  }
  const add = make('button', 'small-btn', '🖼 Add picture');
  add.type = 'button';
  const input = make('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.className = 'hidden';
  add.addEventListener('click', () => input.click());
  input.addEventListener('change', async () => {
    const file = input.files[0];
    if (!file) return;
    try {
      question.image = await shrinkPicture(file);
    } catch {
      alert("That picture can't be read – try a JPG or PNG.");
      return;
    }
    renderEditor();
    saveNow();
  });
  row.append(add, input);
  return row;
}

const PICTURE_MAX_SIDE = 1024;      // pixels: sharp enough for a TV, small to send
const PICTURE_MAX_LENGTH = 380000;  // characters of data URL ≈ 280 KB (server allows 300 KB)

// Shrink a picture the same way as the selfies: draw it smaller on a canvas
// and save that as a JPEG. Returns a data URL ("data:image/jpeg;base64,…").
// maxSide / maxLength can be bigger for the lobby picture (a full TV background).
function shrinkPicture(file, maxSide = PICTURE_MAX_SIDE, maxLength = PICTURE_MAX_LENGTH) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      // Scale so the longest side is at most PICTURE_MAX_SIDE (never enlarge).
      const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);
      const context = canvas.getContext('2d');
      context.fillStyle = '#fff'; // transparent parts of a PNG become white, not black
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(image.src);
      // Try good quality first; if it's still too big, lower the quality.
      for (const quality of [0.8, 0.65, 0.5, 0.35]) {
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        if (dataUrl.length <= maxLength) return resolve(dataUrl);
      }
      reject(new Error('Picture too big'));
    };
    image.onerror = () => reject(new Error('Not a picture'));
    image.src = URL.createObjectURL(file);
  });
}

document.getElementById('addRoundButton').addEventListener('click', () => {
  current.rounds.push({ title: `Round ${current.rounds.length + 1}`, double: false, questions: [emptyQuizQuestion()] });
  renderEditor();
  saveNow();
});

// ---------- Checking the quiz before launching ----------
// Returns a list of problems in plain words (empty list = all good).
// The server checks again, but this gives friendlier, more complete messages.

function findProblems(quiz) {
  const problems = [];
  if (quiz.rounds.length === 0) problems.push('Add at least one round.');
  quiz.rounds.forEach((round, r) => {
    const where = `Round ${r + 1}`;
    if (!round.title.trim()) problems.push(`${where}: give the round a title.`);
    if (round.questions.length === 0) problems.push(`${where}: add at least one question.`);
    round.questions.forEach((question, q) => {
      const at = `${where}, question ${q + 1}`;
      if (!question.question.trim()) problems.push(`${at}: the question is empty.`);
      if (question.type === 'quiz') {
        question.answers.forEach((answer, a) => {
          if (!answer.trim()) problems.push(`${at}: answer ${LETTERS[a]} is empty.`);
        });
        if (question.correct === null) problems.push(`${at}: tick the correct answer.`);
      }
    });
  });
  return problems;
}

// ---------- Launch ----------

document.getElementById('launchButton').addEventListener('click', async () => {
  const errorEl = document.getElementById('launchError');
  const problemsEl = document.getElementById('problems');
  errorEl.textContent = '';
  problemsEl.innerHTML = '';

  // The browser checks min/max/whole numbers first (quick feedback);
  // the server checks again, because it never trusts a browser.
  const form = document.getElementById('settingsForm');
  if (!form.reportValidity()) return;

  await saveNow();
  const problems = findProblems(current);
  if (problems.length > 0) {
    errorEl.textContent = `"${current.name}" isn't ready yet:`;
    for (const problem of problems) problemsEl.appendChild(make('li', '', problem));
    return;
  }

  // Send only what the game needs (not the id or the save time).
  const quiz = { name: current.name, rounds: current.rounds };
  socket.emit('launchGame', { settings: readSettings(), quiz: quiz }, (result) => {
    if (!result.ok) {
      errorEl.textContent = result.error;
      return;
    }
    rememberPlayed(quiz); // a next random quiz won't pick these questions again
    // Go to the host screen in this same tab: sessionStorage (with the password)
    // stays, so the host screen logs in automatically.
    location.href = '/host';
  });
});

// ---------- Restore game (step 15) ----------
// The host laptop saved a backup of the running game in this browser.
// If the server restarted mid-game, send it back and carry on.

let backup = null;

async function showBackup() {
  const info = document.getElementById('backupInfo');
  const button = document.getElementById('restoreButton');
  backup = await getBackup();
  const { base, progress } = backup;
  // Both parts must exist and belong to the same game.
  if (!base || !progress || base.gameId !== progress.gameId) {
    info.textContent = 'No backup in this browser yet. It is made automatically on the host screen once a game starts.';
    button.classList.add('hidden');
    return;
  }
  const quizName = base.quiz ? base.quiz.name : 'Built-in test quiz';
  const time = new Date(progress.savedAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const done = progress.questionIndex + 1;
  const where = done === 0 ? 'before the first question' : `after question ${done} of ${progress.totalQuestions}`;
  const date = new Date(progress.savedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  info.textContent = `"${quizName}" – ${where}, ${progress.players.length} players` +
    (progress.teams.length ? `, ${progress.teams.length} teams` : '') + ` (saved ${date} ${time}).`;
  button.classList.remove('hidden');
}

document.getElementById('restoreButton').addEventListener('click', () => {
  const errorEl = document.getElementById('restoreError');
  if (!confirm('Restore this game? Whatever is on the server now is replaced. Players then tap their name on their phone.')) return;
  const button = document.getElementById('restoreButton');
  button.disabled = true;
  button.textContent = 'Restoring…';
  socket.emit('restoreGame', { base: backup.base, progress: backup.progress }, (result) => {
    button.disabled = false;
    button.textContent = '🛟 Restore game';
    if (!result.ok) {
      errorEl.textContent = result.error;
      return;
    }
    location.href = '/host'; // continue on the TV screen
  });
});

// ---------- Lobby picture (step 16) ----------
// Shown behind the QR code on the TV. Stored in THIS browser (IndexedDB), like
// the quizzes: the host screen on this same laptop reads it from there, so the
// picture never has to travel through the server.

async function showLobbyPicture() {
  const picture = await getMedia('lobbyPicture');
  const preview = document.getElementById('lobbyPicturePreview');
  preview.classList.toggle('hidden', !picture);
  if (picture) preview.src = picture.dataUrl;
  document.getElementById('lobbyPictureButton').textContent = picture ? '🔄 Change picture' : '🖼 Choose picture';
  document.getElementById('removeLobbyPictureButton').classList.toggle('hidden', !picture);
}

document.getElementById('lobbyPictureButton').addEventListener('click', () => {
  document.getElementById('lobbyPictureInput').click();
});
// ---------- Music (step 17) ----------
// Two music files, stored as the file itself (a "Blob") in IndexedDB, next to
// the lobby picture. The host screen on this laptop plays them.
const MAX_MUSIC_BYTES = 15 * 1024 * 1024;

for (const row of document.querySelectorAll('.music-row')) {
  const id = row.dataset.music; // 'lobbyMusic' or 'questionMusic'
  const nameEl = row.querySelector('.music-name');
  const player = row.querySelector('audio');
  const removeButton = row.querySelector('.remove');
  const input = row.querySelector('input');
  const errorEl = row.querySelector('.error-dark');

  async function show() {
    const item = await getMedia(id);
    nameEl.textContent = item ? item.name : 'built-in 🎄';
    if (player.src) URL.revokeObjectURL(player.src); // free the old temporary address
    player.removeAttribute('src');
    if (item) player.src = URL.createObjectURL(item.blob);
    player.classList.toggle('hidden', !item);
    removeButton.classList.toggle('hidden', !item);
    row.querySelector('.choose').textContent = item ? '🔄 Change music' : '🎵 Choose music';
  }

  row.querySelector('.choose').addEventListener('click', () => input.click());
  input.addEventListener('change', async () => {
    const file = input.files[0];
    input.value = '';
    if (!file) return;
    if (!file.type.startsWith('audio/')) {
      errorEl.textContent = 'That is not a music file.';
      return;
    }
    if (file.size > MAX_MUSIC_BYTES) {
      errorEl.textContent = `Too big (${Math.round(file.size / 1024 / 1024)} MB) – max 15 MB.`;
      return;
    }
    try {
      await saveMedia({ id: id, blob: file, name: file.name });
      errorEl.textContent = '';
      show();
    } catch (error) {
      errorEl.textContent = 'Could not save that file – try another one.';
    }
  });
  removeButton.addEventListener('click', async () => {
    await deleteMedia(id);
    show();
  });
  show();
}


document.getElementById('lobbyPictureInput').addEventListener('change', async (event) => {
  const file = event.target.files[0];
  event.target.value = '';
  if (!file) return;
  const errorEl = document.getElementById('lobbyPictureError');
  try {
    // A TV is ~1920 px wide; ~1.5 MB of data URL is plenty for a sharp background.
    const dataUrl = await shrinkPicture(file, 1920, 2000000);
    await saveMedia({ id: 'lobbyPicture', dataUrl: dataUrl, name: file.name });
    errorEl.textContent = '';
    showLobbyPicture();
  } catch (error) {
    errorEl.textContent = 'That picture could not be used – try another one.';
  }
});

document.getElementById('removeLobbyPictureButton').addEventListener('click', async () => {
  await deleteMedia('lobbyPicture');
  showLobbyPicture();
});

// Draw a drawing (SVG text) on a canvas and save it as a JPEG data URL.
function drawingToJpeg(svgText) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 900;
      canvas.height = 600;
      canvas.getContext('2d').drawImage(image, 0, 0, 900, 600);
      resolve(canvas.toDataURL('image/jpeg', 0.9));
    };
    image.onerror = () => reject(new Error('Drawing failed'));
    image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgText);
  });
}
