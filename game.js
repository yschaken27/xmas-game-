// game.js – the game's state and rules.
// No Socket.IO code in here: this file only knows about players and phases.
// server.js calls these functions and sends the results to the browsers.

const crypto = require('crypto');

// The emoji a player can choose from when joining.
const EMOJIS = ['🎅', '🤶', '🦌', '⛄', '🎄', '🎁', '🍪', '🔔', '⭐', '❄️', '🧦', '🍷'];
const MAX_NAME_LENGTH = 20;
// A shrunk 200×200 selfie is ~15 KB. Anything far bigger isn't from our join page.
const MAX_PHOTO_BYTES = 100 * 1024;

// Built-in test quiz, until the quiz editor arrives in step 9.
// "correct" is the index of the right answer: 0 = A, 1 = B, 2 = C, 3 = D.
const TEST_QUIZ = [
  { question: 'In which country did the tradition of the Christmas tree start?',
    answers: ['Norway', 'Germany', 'England', 'USA'], correct: 1 },
  { question: "What is the name of the Grinch's dog?",
    answers: ['Max', 'Buddy', 'Rex', 'Charlie'], correct: 0 },
  { question: "How many reindeer pull Santa's sleigh, including Rudolph?",
    answers: ['7', '8', '12', '9'], correct: 3 },
  { question: 'In "Home Alone", where is the McCallister family flying to?',
    answers: ['London', 'Rome', 'Paris', 'New York'], correct: 2 },
  { question: 'Which song starts with "Dashing through the snow"?',
    answers: ['Let It Snow', 'Jingle Bells', 'White Christmas', 'Silent Night'], correct: 1 },
];

const ANSWER_TIME_MS = 20000; // 20 s per question (becomes an admin setting in step 9)
const READING_TIME_MS = 5000; // 5 s to read the question before the answers appear
const BASE_POINTS = 500;      // for any correct answer…
const SPEED_POINTS = 500;     // …plus up to 500 more for answering fast
const LEADERBOARD_SIZE = 5;   // how many players the TV leaderboard shows

// The whole game lives in this one object, in the server's memory.
//
// The phases, in order (a "state machine"):
//   lobby → reading → answering → reveal → (Next) → leaderboard → (Next) → reading → …
//   … after the last question: reveal → (Next) → finished
const game = {
  phase: 'lobby',
  players: [],        // { id, name, emoji, photo, photoId, connected, socketId,
                      //   score, lastPoints, previousRank }
  questions: [],      // the quiz being played
  questionIndex: -1,  // which question we're on (0 = the first)
  answers: new Map(), // playerId → { choice, remainingMs } for the current question
  deadline: 0,        // server time (ms) when answering ends
  paused: false,
  remainingWhenPaused: 0,
};

function findPlayerById(id) {
  return game.players.find((player) => player.id === id);
}

// "Tom" and "tom " count as the same name.
function isNameTaken(name) {
  const wanted = name.toLowerCase();
  return game.players.some((player) => player.name.toLowerCase() === wanted);
}

// Check the selfie sent by the phone and turn it into raw image bytes.
// The phone sends it as a "data URL": text like "data:image/jpeg;base64,/9j/4AAQ…".
// Returns the bytes (a Buffer), or null if it isn't a valid small JPEG.
function decodePhoto(dataUrl) {
  const prefix = 'data:image/jpeg;base64,';
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith(prefix)) return null;
  const bytes = Buffer.from(dataUrl.slice(prefix.length), 'base64');
  if (bytes.length === 0 || bytes.length > MAX_PHOTO_BYTES) return null;
  // Every JPEG file starts with the bytes FF D8 FF.
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) return null;
  return bytes;
}

function findPlayerByPhotoId(photoId) {
  return game.players.find((player) => player.photoId === photoId);
}

// Try to add a new player. Returns { player } on success or { error } if not allowed.
function addPlayer(name, emoji, photoDataUrl) {
  if (game.phase !== 'lobby') {
    return { error: 'The quiz has already started – joining is closed.' };
  }
  if (typeof name !== 'string' || name.trim() === '') {
    return { error: 'Please enter your name.' };
  }
  name = name.trim();
  if (name.length > MAX_NAME_LENGTH) {
    return { error: `Names can be at most ${MAX_NAME_LENGTH} characters.` };
  }
  if (!EMOJIS.includes(emoji)) {
    return { error: 'Please pick an emoji.' };
  }
  if (isNameTaken(name)) {
    return { error: `"${name}" is already taken – try another name.` };
  }
  const photo = decodePhoto(photoDataUrl);
  if (!photo) {
    return { error: 'Please take a selfie first.' };
  }

  const player = {
    // A long random id. It works like a secret key: whoever has it IS this player,
    // so we never send ids to other people's screens.
    id: crypto.randomUUID(),
    name: name,
    emoji: emoji,
    photo: photo,                   // the selfie's bytes, kept in memory
    // A SEPARATE random id for the photo's web address (/photos/<photoId>).
    // It's safe to share, unlike the player id.
    photoId: crypto.randomUUID(),
    connected: true,
    socketId: null,
    score: 0,           // total points
    lastPoints: 0,      // points earned on the latest question
    previousRank: null, // rank before the latest question (for the ↑↓ arrows)
  };
  game.players.push(player);
  return { player: player };
}

function startGame() {
  if (game.phase !== 'lobby') {
    return { error: 'The game has already started.' };
  }
  if (game.players.length === 0) {
    return { error: 'Wait until at least one player has joined.' };
  }
  game.questions = TEST_QUIZ;
  game.questionIndex = -1;
  return {};
}

// ---------- The question loop ----------
// "now" is passed in (instead of reading the clock here) so the rules stay
// simple and testable; server.js owns the clock and the timers.

// Go to the next question and show it without answers (reading time).
// Returns false when there are no questions left.
function goToNextQuestion() {
  if (game.questionIndex + 1 >= game.questions.length) {
    game.phase = 'finished';
    return false;
  }
  game.questionIndex += 1;
  game.answers = new Map();
  game.paused = false;
  game.phase = 'reading';
  return true;
}

// Reading time is over: show the answers and start the clock.
function openAnswers(now) {
  game.phase = 'answering';
  game.deadline = now + ANSWER_TIME_MS;
}

// ---------- Scoring and ranking ----------

// Points for one answer: 500 for being right + up to 500 for speed.
// Example: right with 15 of 20 seconds left → 500 + 500 × 15/20 = 875.
function pointsFor(answer, question) {
  if (!answer || answer.choice !== question.correct) return 0;
  const speed = answer.remainingMs / ANSWER_TIME_MS; // 1 = instant, 0 = last moment
  return Math.round(BASE_POINTS + SPEED_POINTS * speed);
}

// Rank = 1 + how many players have MORE points. Equal scores share a rank
// (e.g. two players on 1000 are both 1st, the next one is 3rd).
function rankOf(player) {
  return 1 + game.players.filter((other) => other.score > player.score).length;
}

// The question is over: hand out points and go to the reveal.
function closeQuestion() {
  const question = game.questions[game.questionIndex];
  const isFirstQuestion = game.questionIndex === 0;

  // Remember everyone's rank BEFORE adding points, for the ↑↓ arrows.
  for (const player of game.players) {
    player.previousRank = isFirstQuestion ? null : rankOf(player);
  }
  for (const player of game.players) {
    player.lastPoints = pointsFor(game.answers.get(player.id), question);
    player.score += player.lastPoints;
  }
  game.phase = 'reveal';
  game.paused = false;
}

function showLeaderboard() {
  game.phase = 'leaderboard';
}

function isLastQuestion() {
  return game.questionIndex === game.questions.length - 1;
}

// Everyone, best first, with only what screens may see.
function ranking() {
  return game.players
    .map((player) => {
      const rank = rankOf(player);
      return {
        name: player.name,
        emoji: player.emoji,
        photoUrl: photoUrl(player),
        score: player.score,
        rank: rank,
        // Positive = moved up, negative = moved down, null = no arrow.
        change: player.previousRank === null ? null : player.previousRank - rank,
      };
    })
    .sort((a, b) => a.rank - b.rank);
}

// How many players picked A, B, C and D (no names: the chart is anonymous).
function answerCounts() {
  const counts = [0, 0, 0, 0];
  for (const answer of game.answers.values()) counts[answer.choice] += 1;
  return counts;
}

// Freeze the clock: remember how much time was left.
function pause(now) {
  if (game.phase !== 'answering' || game.paused) return false;
  game.paused = true;
  game.remainingWhenPaused = game.deadline - now;
  return true;
}

// Continue: the new deadline is "now + whatever was left".
function resume(now) {
  if (!game.paused) return false;
  game.paused = false;
  game.deadline = now + game.remainingWhenPaused;
  return true;
}

function remainingMs(now) {
  if (game.paused) return game.remainingWhenPaused;
  return Math.max(0, game.deadline - now);
}

// A player taps an answer. Returns { error } or {}.
function submitAnswer(playerId, choice, now) {
  const player = findPlayerById(playerId);
  if (!player) return { error: 'Unknown player.' };
  if (game.phase !== 'answering') return { error: 'Answering is closed.' };
  if (game.paused) return { error: 'The game is paused.' };
  if (game.answers.has(playerId)) return { error: 'You already answered.' }; // first tap is final
  if (![0, 1, 2, 3].includes(choice)) return { error: 'Invalid answer.' };

  // We store how much time was LEFT when the answer arrived; the speed bonus
  // in step 5 is based on this. Pauses don't count, because the deadline moved.
  game.answers.set(playerId, { choice: choice, remainingMs: remainingMs(now) });
  return {};
}

// Has every connected player answered? (Offline players don't hold up the game.)
function everyoneAnswered() {
  const online = game.players.filter((player) => player.connected);
  return online.length > 0 && online.every((player) => game.answers.has(player.id));
}

// What every screen may know about the current question. NEVER the correct answer.
function publicState(now) {
  const question = game.questions[game.questionIndex];
  const state = {
    phase: game.phase,
    questionNumber: game.questionIndex + 1,
    totalQuestions: game.questions.length,
    paused: game.paused,
    answerTimeMs: ANSWER_TIME_MS,
    remainingMs: game.phase === 'answering' ? remainingMs(now) : 0,
    answeredCount: game.answers.size,
    playerCount: game.players.length,
  };
  if (question && game.phase !== 'finished') {
    state.question = question.question;
    state.isLastQuestion = isLastQuestion();
    // During reading time the answers are still hidden.
    if (game.phase !== 'reading') state.answers = question.answers;
  }
  // Only AFTER answering is over do the screens learn the correct answer.
  if (game.phase === 'reveal' || game.phase === 'leaderboard') {
    state.correct = question.correct;
    state.counts = answerCounts();
  }
  if (game.phase === 'leaderboard') {
    state.leaderboard = ranking().slice(0, LEADERBOARD_SIZE);
  }
  if (game.phase === 'finished') {
    state.ranking = ranking();
  }
  return state;
}

// A player's own result, shown on their phone after a question.
function resultOf(playerId) {
  const player = findPlayerById(playerId);
  if (!player || !['reveal', 'leaderboard', 'finished'].includes(game.phase)) return null;
  const answer = game.answers.get(playerId);
  return {
    answered: Boolean(answer),
    correct: player.lastPoints > 0,
    points: player.lastPoints,
    score: player.score,
    rank: rankOf(player),
    playerCount: game.players.length,
  };
}

// The answer this player gave to the current question (or null).
function answerOf(playerId) {
  const answer = game.answers.get(playerId);
  return answer ? answer.choice : null;
}

// Back to an empty lobby (used for testing between games).
function resetGame() {
  game.phase = 'lobby';
  game.players = [];
  game.questions = [];
  game.questionIndex = -1;
  game.answers = new Map();
  game.paused = false;
}

function photoUrl(player) {
  return '/photos/' + player.photoId;
}

// What everyone may see about the players: no ids, no socket details.
function publicLobby() {
  return {
    phase: game.phase,
    players: game.players.map((player) => ({
      name: player.name,
      emoji: player.emoji,
      photoUrl: photoUrl(player),
      connected: player.connected,
    })),
  };
}

module.exports = {
  EMOJIS,
  MAX_NAME_LENGTH,
  game,
  findPlayerById,
  findPlayerByPhotoId,
  photoUrl,
  addPlayer,
  READING_TIME_MS,
  startGame,
  goToNextQuestion,
  openAnswers,
  closeQuestion,
  showLeaderboard,
  isLastQuestion,
  resultOf,
  ranking,
  pause,
  resume,
  remainingMs,
  submitAnswer,
  everyoneAnswered,
  publicState,
  answerOf,
  resetGame,
  publicLobby,
};
