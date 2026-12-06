// game.js – the game's state and rules.
// No Socket.IO code in here: this file only knows about players and phases.
// server.js calls these functions and sends the results to the browsers.

const crypto = require('crypto');

// The emoji a player can choose from when joining.
const EMOJIS = ['🎅', '🤶', '🦌', '⛄', '🎄', '🎁', '🍪', '🔔', '⭐', '❄️', '🧦', '🍷'];
const MAX_NAME_LENGTH = 20;
// A shrunk 200×200 selfie is ~15 KB. Anything far bigger isn't from our join page.
const MAX_PHOTO_BYTES = 100 * 1024;
// A question picture is shrunk by the admin page to ~100 KB.
const MAX_IMAGE_BYTES = 300 * 1024;
// A team photo is shrunk on the captain's phone to 480×360 (~40 KB).
const MAX_TEAM_PHOTO_BYTES = 150 * 1024;

// Built-in test quiz, until the quiz editor arrives in step 9.
// Kept short (3 questions) so testing is quick; the real quiz comes from the editor.
// A quiz is a list of ROUNDS; each round has a title, a "double points" switch
// and its own questions.
// Quiz questions: "correct" is the index of the right answer: 0 = A, 1 = B, 2 = C, 3 = D.
// Questions without a "type" are quiz questions.
const TEST_QUIZ = [
  {
    title: 'Christmas Knowledge',
    double: false,
    questions: [
      { question: 'In which country did the tradition of the Christmas tree start?',
        answers: ['Norway', 'Germany', 'England', 'USA'], correct: 1 },
      // A "Most Likely To" question: players vote for each other, so it has no
      // answers and no correct answer.
      { type: 'vote', question: 'Who is most likely to fall asleep before midnight?' },
    ],
  },
  {
    title: 'Movies & Music',
    double: true,
    questions: [
      { question: "What is the name of the Grinch's dog?",
        answers: ['Max', 'Buddy', 'Rex', 'Charlie'], correct: 0 },
    ],
  },
];

// Game settings. The admin page can change them before a game ("Launch game");
// these are the defaults if it never does.
const DEFAULT_SETTINGS = {
  quizTime: 20,      // seconds to answer a quiz question
  voteTime: 30,      // seconds to vote: finding a face among 20 takes longer
  readingTime: 5,    // seconds to read the question before the answers appear
  mode: 'solo',      // 'solo' or 'teams'
  teamCount: 2,      // number of teams (2–4), only used in team mode
  teamNames: 'auto', // 'auto' = Christmas names, 'own' = each team picks a name
};
// The allowed range for each NUMBER setting: the server never trusts what a browser sends.
const SETTING_LIMITS = {
  quizTime: { min: 5, max: 120, label: 'Quiz answer time', unit: ' seconds' },
  voteTime: { min: 5, max: 120, label: 'Most Likely To vote time', unit: ' seconds' },
  readingTime: { min: 0, max: 15, label: 'Reading time', unit: ' seconds' },
  teamCount: { min: 2, max: 4, label: 'Number of teams', unit: '' },
};
// The allowed values for each CHOICE setting.
const SETTING_CHOICES = {
  mode: ['solo', 'teams'],
  teamNames: ['auto', 'own'],
};
// Automatic team names, used in this order.
const CHRISTMAS_TEAM_NAMES = ['Team Rudolph', 'Team Grinch', 'Team Elf', 'Team Snowman'];
const VOTE_POINTS = 100;       // for voting for the Most Likely To winner (solo)
const BASE_POINTS = 500;      // for any correct answer…
const SPEED_POINTS = 500;     // …plus up to 500 more for answering fast
const LEADERBOARD_SIZE = 5;   // how many players the TV leaderboard shows

// The whole game lives in this one object, in the server's memory.
//
// The phases, in order (a "state machine"):
//   lobby → roundTitle → (Next) → reading → answering → reveal → (Next) → leaderboard → (Next) → …
//   The next step after the leaderboard is "reading" (next question in the same
//   round) or "roundTitle" (a new round starts).
//   After the last question: reveal → (Next) → finished
const game = {
  phase: 'lobby',
  settings: { ...DEFAULT_SETTINGS }, // a copy, so the defaults stay untouched
  teams: [],          // team mode: [{ name, captainId, photo, photoId }] once "Make teams" was pressed
  quiz: null,         // { name, rounds } sent by the admin's "Launch game" (null = test quiz)
  players: [],        // { id, name, emoji, photo, photoId, connected, socketId,
                      //   score, lastPoints, previousRank }
  questions: [],      // the quiz being played, as ONE list (see startGame)
  rounds: [],         // { title, double, questionCount } per round
  questionIndex: -1,  // which question we're on (0 = the first)
  answers: new Map(), // playerId → { choice, remainingMs } for the current question
                      // (choice = 0–3 for a quiz, the chosen player's photoId for a vote)
  voteCounts: new Map(), // photoId → number of votes (after a vote question closed)
  winners: [],           // photoIds of the player(s) with the most votes
  gameId: null,          // random id per game, so a backup's two parts match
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

// Check a picture sent by a browser and turn it into raw image bytes.
// Browsers send it as a "data URL": text like "data:image/jpeg;base64,/9j/4AAQ…".
// Returns the bytes (a Buffer), or null if it isn't a valid JPEG of at most maxBytes.
// Used for selfies and for question pictures.
function decodeJpeg(dataUrl, maxBytes) {
  const prefix = 'data:image/jpeg;base64,';
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith(prefix)) return null;
  const bytes = Buffer.from(dataUrl.slice(prefix.length), 'base64');
  if (bytes.length === 0 || bytes.length > maxBytes) return null;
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
  const photo = decodeJpeg(photoDataUrl, MAX_PHOTO_BYTES);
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
    teamIndex: null,    // team mode: which team (0, 1, …), null = none yet
    claimed: true,      // false = restored from a backup, waiting for its phone
  };
  game.players.push(player);
  if (game.teams.length > 0) addToSmallestTeam(player);
  return { player: player };
}

// The admin's "Launch game": check the settings and use them for the next game.
// Returns { error } or {}.
function applySettings(newSettings) {
  if (game.phase !== 'lobby') {
    return { error: 'A game is running. Press "New game" on the host screen first.' };
  }
  if (!newSettings || typeof newSettings !== 'object') return { error: 'No settings received.' };
  const checked = {};
  for (const name in SETTING_LIMITS) {
    const value = newSettings[name];
    const { min, max, label, unit } = SETTING_LIMITS[name];
    // Number.isInteger: a whole number, so not "abc", 2.5 or missing.
    if (!Number.isInteger(value) || value < min || value > max) {
      return { error: `${label} must be a whole number from ${min} to ${max}${unit}.` };
    }
    checked[name] = value;
  }
  for (const name in SETTING_CHOICES) {
    if (!SETTING_CHOICES[name].includes(newSettings[name])) {
      return { error: `Unknown value for ${name}.` };
    }
    checked[name] = newSettings[name];
  }
  // Different team settings make the old teams useless: start over.
  const old = game.settings;
  if (checked.mode !== old.mode || checked.teamCount !== old.teamCount || checked.teamNames !== old.teamNames) {
    clearTeams();
  }
  game.settings = checked;
  return {};
}

// ---------- Teams (team mode only) ----------
// game.teams = [{ name, captainId, photo, photoId }, …]; every player has a
// teamIndex (0, 1, … = which team, null = no team yet).
// photo = the team photo's bytes (null until the captain took one).

function clearTeams() {
  game.teams = [];
  for (const player of game.players) player.teamIndex = null;
}

// Pick a random item from a list.
function randomItem(list) {
  return list[Math.floor(Math.random() * list.length)];
}

// "Make teams" / "Reshuffle": deal the shuffled players out like cards,
// one to each team in turn, so team sizes differ by at most 1.
function makeTeams() {
  if (game.phase !== 'lobby') return { error: 'The game has already started.' };
  if (game.settings.mode !== 'teams') return { error: 'The game is set to solo (change it on the admin page).' };
  const count = game.settings.teamCount;
  if (game.players.length < count) return { error: `You need at least ${count} players for ${count} teams.` };

  game.teams = [];
  for (let i = 0; i < count; i++) {
    game.teams.push({
      name: game.settings.teamNames === 'auto' ? CHRISTMAS_TEAM_NAMES[i] : null, // null = the team picks one (12b)
      captainId: null,
      photo: null,
      photoId: null,
      score: 0,           // team mode: the TEAM collects the points
      lastPoints: 0,
      previousRank: null, // for the ↑↓ arrows
      lastResult: null,   // the team's result for the latest quiz question
    });
  }
  shuffle(game.players).forEach((player, i) => {
    player.teamIndex = i % count;
  });
  // Every team gets a random captain from its members.
  game.teams.forEach((team, teamIndex) => {
    team.captainId = randomItem(teamMembers(teamIndex)).id;
  });
  return {};
}

function teamMembers(teamIndex) {
  return game.players.filter((player) => player.teamIndex === teamIndex);
}

// Someone joins after the teams were made: put them in the smallest team
// (so nobody has to reshuffle and no team photo is lost).
function addToSmallestTeam(player) {
  let smallest = 0;
  for (let i = 1; i < game.teams.length; i++) {
    if (teamMembers(i).length < teamMembers(smallest).length) smallest = i;
  }
  player.teamIndex = smallest;
}

// The host removes a player who left for good (by name: names are unique and
// the host screen never knows player ids). Returns { error } or { player }.
function removePlayer(name) {
  const player = game.players.find((p) => p.name === name);
  if (!player) return { error: 'That player is not in the game.' };
  game.players = game.players.filter((p) => p !== player);

  // Their answer no longer counts. In a vote, votes FOR them are taken back
  // too, so those players can vote again for someone who is still here.
  game.answers.delete(player.id);
  if (game.phase === 'answering' && isVote(currentQuestion())) {
    for (const [voterId, answer] of game.answers) {
      if (answer.choice === player.photoId) game.answers.delete(voterId);
    }
  }

  // Team mode: the team is one smaller from now on; a new captain if needed.
  if (player.teamIndex !== null) {
    const team = game.teams[player.teamIndex];
    const left = teamMembers(player.teamIndex);
    if (left.length === 0 && game.phase === 'lobby') {
      clearTeams(); // an empty team in the lobby: the host makes teams again
    } else if (team.captainId === player.id) {
      team.captainId = left.length > 0 ? randomItem(left).id : null;
    }
  }
  return { player: player };
}

// The captain sends the team photo (and, if teams choose their own names, the name).
// Can be sent again to retake it. Returns { error } or {}.
function setTeamPhoto(playerId, photoDataUrl, name) {
  if (game.phase !== 'lobby') return { error: 'The game has already started.' };
  const player = findPlayerById(playerId);
  const team = player && player.teamIndex !== null ? game.teams[player.teamIndex] : null;
  // Only the captain may do this (the server checks, not just the phone).
  if (!team || team.captainId !== player.id) return { error: 'Only your team captain can do that.' };

  // No new photo sent? Then keep the one we have (e.g. only the name changed).
  let photo = null;
  if (photoDataUrl) {
    photo = decodeJpeg(photoDataUrl, MAX_TEAM_PHOTO_BYTES);
    if (!photo) return { error: 'That photo could not be used – please take it again.' };
  } else if (!team.photo) {
    return { error: 'Please take a team photo first.' };
  }

  if (game.settings.teamNames === 'own') {
    const cleanName = cleanText(name, MAX_NAME_LENGTH);
    if (!cleanName) return { error: `Please type a team name (at most ${MAX_NAME_LENGTH} characters).` };
    // No two teams with the same name (ignoring capitals: "elves" = "Elves").
    const taken = game.teams.some((other) => other !== team && other.name && other.name.toLowerCase() === cleanName.toLowerCase());
    if (taken) return { error: `"${cleanName}" is already taken by another team.` };
    team.name = cleanName;
  }
  if (photo) {
    team.photo = photo;
    // A NEW id for every (re)take: a new web address, so browsers don't
    // keep showing the old photo from their cache.
    team.photoId = crypto.randomUUID();
  }
  return {};
}

// A team is ready when it has a photo and a name.
function teamIsReady(team) {
  return team.photo !== null && team.name !== null;
}

function findTeamPhoto(photoId) {
  const team = game.teams.find((t) => t.photoId === photoId);
  return team ? team.photo : null;
}

// What every screen may see about the teams (no ids).
function publicTeams() {
  return game.teams.map((team, teamIndex) => ({
    name: team.name,
    photoUrl: team.photoId ? '/team-photos/' + team.photoId : null,
    ready: teamIsReady(team),
    captainName: findPlayerById(team.captainId) ? findPlayerById(team.captainId).name : null,
    members: teamMembers(teamIndex).map((player) => player.name),
  }));
}

function startGame() {
  if (game.phase !== 'lobby') {
    return { error: 'The game has already started.' };
  }
  if (game.players.length === 0) {
    return { error: 'Wait until at least one player has joined.' };
  }
  if (game.settings.mode === 'teams' && game.teams.length === 0) {
    return { error: 'Press "Make teams" first.' };
  }
  const notReady = game.teams.filter((team) => !teamIsReady(team)).length;
  if (notReady > 0) {
    return { error: `Waiting for ${notReady} team(s) to send their team photo.` };
  }
  loadQuiz(game.quiz ? game.quiz.rounds : TEST_QUIZ);
  game.gameId = crypto.randomUUID();
  return {};
}

// ---------- Backup & restore ----------
// If the server restarts mid-game, everything in its memory is gone. So the
// host laptop keeps a backup in its browser, in two parts:
//   base     – sent once at Start: quiz (with pictures), question order,
//              settings, selfies, team photos. Big, but it never changes.
//   progress – sent after every question: scores, ranks, teams. Small.

function toDataUrl(bytes) {
  return 'data:image/jpeg;base64,' + bytes.toString('base64');
}

function makeBackupBase() {
  return {
    gameId: game.gameId,
    savedAt: Date.now(),
    settings: game.settings,
    // null = the built-in test quiz
    quiz: game.quiz && {
      name: game.quiz.name,
      rounds: game.quiz.rounds.map((round) => ({
        title: round.title,
        double: round.double,
        questions: round.questions.map((question) => ({
          type: question.type,
          question: question.question,
          answers: question.answers,
          correct: question.correct,
          image: question.image ? toDataUrl(question.image) : null,
        })),
      })),
    },
    order: game.questions.map((question) => [question.roundIndex, question.originalIndex]),
    players: game.players.map((player) => ({ name: player.name, emoji: player.emoji, photo: toDataUrl(player.photo) })),
    teams: game.teams.map((team) => ({ name: team.name, photo: team.photo ? toDataUrl(team.photo) : null })),
  };
}

function makeBackupProgress() {
  return {
    gameId: game.gameId,
    savedAt: Date.now(),
    questionIndex: game.phase === 'reveal' || game.phase === 'leaderboard' || game.phase === 'finished'
      ? game.questionIndex : game.questionIndex - 1, // only count FINISHED questions
    totalQuestions: game.questions.length,
    players: game.players.map((player) => ({
      name: player.name, score: player.score, previousRank: player.previousRank, teamIndex: player.teamIndex,
    })),
    teams: game.teams.map((team) => {
      const captain = findPlayerById(team.captainId);
      return { score: team.score, previousRank: team.previousRank, captainName: captain ? captain.name : null };
    }),
  };
}

// Rebuild a game from a backup. Returns { error } or {}.
// The backup comes from the admin's own browser, but we still check it so a
// broken file can't crash the server.
function restoreGame(base, progress) {
  if (game.phase !== 'lobby') return { error: 'A game is running. Press "New game" on the host screen first.' };
  if (!base || !progress || base.gameId !== progress.gameId) return { error: 'The backup is incomplete.' };

  let quizRounds = TEST_QUIZ;
  let quiz = null;
  if (base.quiz) {
    const checked = checkQuiz(base.quiz);
    if (checked.error) return { error: 'Backup quiz: ' + checked.error };
    quiz = checked.quiz;
    quizRounds = quiz.rounds;
  }
  // The shuffled order: a list of [round, place] pairs.
  if (!Array.isArray(base.order) || base.order.length === 0) return { error: 'The backup has no questions.' };
  for (const pair of base.order) {
    if (!Array.isArray(pair) || !quizRounds[pair[0]] || !quizRounds[pair[0]].questions[pair[1]]) {
      return { error: 'The backup question order is broken.' };
    }
  }
  if (!Array.isArray(base.players) || !Array.isArray(progress.players)) return { error: 'The backup has no players.' };
  const teamsInBackup = Array.isArray(base.teams) ? base.teams : [];

  // Players: the ones still in the game (progress) + their selfie (base).
  const players = [];
  for (const saved of progress.players) {
    const fromBase = base.players.find((p) => p && saved && p.name === saved.name);
    const photo = fromBase && decodeJpeg(fromBase.photo, MAX_PHOTO_BYTES);
    if (!photo || !EMOJIS.includes(fromBase.emoji) || !Number.isInteger(saved.score)) {
      return { error: 'A player in the backup is broken.' };
    }
    const teamIndex = Number.isInteger(saved.teamIndex) && teamsInBackup[saved.teamIndex] ? saved.teamIndex : null;
    players.push({
      id: crypto.randomUUID(), name: saved.name, emoji: fromBase.emoji, photo: photo, photoId: crypto.randomUUID(),
      connected: false, socketId: null, score: saved.score, lastPoints: 0,
      previousRank: Number.isInteger(saved.previousRank) ? saved.previousRank : null,
      teamIndex: teamIndex,
      claimed: false, // waits until its phone taps "that's me"
    });
  }
  const teams = teamsInBackup.map((team, i) => {
    const saved = (Array.isArray(progress.teams) && progress.teams[i]) || {};
    const photo = team && team.photo ? decodeJpeg(team.photo, MAX_TEAM_PHOTO_BYTES) : null;
    const captain = players.find((p) => p.name === saved.captainName);
    return {
      name: team && typeof team.name === 'string' ? team.name.slice(0, MAX_NAME_LENGTH) : CHRISTMAS_TEAM_NAMES[i] || 'Team',
      captainId: captain ? captain.id : null,
      photo: photo, photoId: photo ? crypto.randomUUID() : null,
      score: Number.isInteger(saved.score) ? saved.score : 0, lastPoints: 0,
      previousRank: Number.isInteger(saved.previousRank) ? saved.previousRank : null,
      lastResult: null,
    };
  });

  // Settings (checked like the admin's "Launch game").
  const settingsResult = applySettings(base.settings);
  if (settingsResult.error) return { error: 'Backup settings: ' + settingsResult.error };

  // Everything checked: now replace the game.
  if (quiz) setQuiz(quiz);
  else game.quiz = null;
  game.players = players;
  game.teams = teams;
  game.rounds = quizRounds.map((round) => ({ title: round.title, double: round.double, questionCount: round.questions.length }));
  const seenRounds = new Set();
  game.questions = base.order.map(([roundIndex, originalIndex]) => {
    const firstOfRound = !seenRounds.has(roundIndex);
    seenRounds.add(roundIndex);
    return { ...quizRounds[roundIndex].questions[originalIndex], roundIndex, originalIndex, firstOfRound };
  });
  game.gameId = base.gameId;
  game.answers = new Map();
  game.voteCounts = new Map();
  game.winners = [];
  game.paused = false;
  const done = Number.isInteger(progress.questionIndex) ? progress.questionIndex : -1;
  game.questionIndex = Math.min(done, game.questions.length - 1);
  // After at least one question: continue on its leaderboard (Next = next question).
  // Before the first question: back in the lobby with everyone, ready to Start.
  game.phase = game.questionIndex >= 0 ? 'leaderboard' : 'lobby';
  return {};
}

// A phone says "I'm Anna" after a restore. Returns { error } or { player }.
function claimPlayer(name) {
  const player = game.players.find((p) => p.name === name);
  if (!player || player.claimed) return { error: 'That name is already taken – tap your own name.' };
  player.claimed = true;
  return { player: player };
}

// ---------- Checking a quiz from the admin page ----------
// The admin page checks too (for friendly messages), but the server checks
// again: it never trusts what a browser sends.
const QUIZ_LIMITS = { name: 60, roundTitle: 50, question: 200, answer: 80, rounds: 20, questionsPerRound: 50 };

// A trimmed string of 1…max characters, or null if it isn't one.
function cleanText(value, max) {
  if (typeof value !== 'string') return null;
  const text = value.trim();
  return text.length >= 1 && text.length <= max ? text : null;
}

// Returns { quiz } (a cleaned copy) or { error }.
function checkQuiz(quiz) {
  if (!quiz || typeof quiz !== 'object') return { error: 'No quiz received.' };
  const name = cleanText(quiz.name, QUIZ_LIMITS.name);
  if (!name) return { error: 'The quiz needs a name.' };
  if (!Array.isArray(quiz.rounds) || quiz.rounds.length === 0) return { error: 'The quiz needs at least one round.' };
  if (quiz.rounds.length > QUIZ_LIMITS.rounds) return { error: `At most ${QUIZ_LIMITS.rounds} rounds.` };

  const rounds = [];
  for (let r = 0; r < quiz.rounds.length; r++) {
    const round = quiz.rounds[r] || {};
    const where = `Round ${r + 1}`;
    const title = cleanText(round.title, QUIZ_LIMITS.roundTitle);
    if (!title) return { error: `${where}: the title is empty or too long.` };
    if (!Array.isArray(round.questions) || round.questions.length === 0) return { error: `${where}: add at least one question.` };
    if (round.questions.length > QUIZ_LIMITS.questionsPerRound) return { error: `${where}: too many questions.` };

    const questions = [];
    for (let q = 0; q < round.questions.length; q++) {
      const question = round.questions[q] || {};
      const at = `${where}, question ${q + 1}`;
      const text = cleanText(question.question, QUIZ_LIMITS.question);
      if (!text) return { error: `${at}: the question is empty or too long.` };
      // An optional picture: null/missing = none, otherwise it must be a small JPEG.
      let image = null;
      if (question.image !== null && question.image !== undefined) {
        image = decodeJpeg(question.image, MAX_IMAGE_BYTES);
        if (!image) return { error: `${at}: the picture can't be used (too big or not a JPEG).` };
      }
      if (question.type === 'vote') {
        questions.push({ type: 'vote', question: text, image: image });
        continue;
      }
      if (question.type !== 'quiz') return { error: `${at}: unknown question type.` };
      if (!Array.isArray(question.answers) || question.answers.length !== 4) return { error: `${at}: needs 4 answers.` };
      const answers = question.answers.map((answer) => cleanText(answer, QUIZ_LIMITS.answer));
      if (answers.includes(null)) return { error: `${at}: an answer is empty or too long.` };
      if (![0, 1, 2, 3].includes(question.correct)) return { error: `${at}: pick the correct answer.` };
      questions.push({ type: 'quiz', question: text, answers: answers, correct: question.correct, image: image });
    }
    rounds.push({ title: title, double: round.double === true, questions: questions });
  }
  return { quiz: { name: name, rounds: rounds } };
}

// Use a checked quiz for the next games (until another one is launched).
// Each picture gets a random id for its web address (/question-images/<id>).
function setQuiz(quiz) {
  for (const round of quiz.rounds) {
    for (const question of round.questions) {
      question.imageId = question.image ? crypto.randomUUID() : null;
    }
  }
  game.quiz = quiz;
}

// Find a picture's bytes by its id (for the /question-images/<id> address).
function findQuestionImage(imageId) {
  if (!game.quiz) return null;
  for (const round of game.quiz.rounds) {
    for (const question of round.questions) {
      if (question.imageId && question.imageId === imageId) return question.image;
    }
  }
  return null;
}

function questionCount(rounds) {
  return rounds.reduce((total, round) => total + round.questions.length, 0);
}

// Turn the list of rounds into one long list of questions, shuffling the
// questions WITHIN each round. Every question remembers which round it's in,
// so the rest of the code can simply walk through the list one by one.
function loadQuiz(rounds) {
  game.questions = [];
  game.rounds = [];
  rounds.forEach((round, roundIndex) => {
    game.rounds.push({ title: round.title, double: round.double, questionCount: round.questions.length });
    // Remember each question's place in the round BEFORE shuffling, so a
    // backup can store the shuffled order as [round, place] pairs.
    const numbered = round.questions.map((question, originalIndex) => ({ ...question, originalIndex }));
    const shuffled = shuffle(numbered);
    shuffled.forEach((question, indexInRound) => {
      game.questions.push({
        ...question,                        // question, answers, correct
        roundIndex: roundIndex,
        firstOfRound: indexInRound === 0,   // a title card comes before this one
      });
    });
  });
  game.questionIndex = -1;
}

// Return a shuffled COPY of a list (the "Fisher–Yates" shuffle).
// Walk from the back to the front; swap each item with a random item at or
// before it. Every order is equally likely.
function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1)); // random number 0 … i
    [copy[i], copy[j]] = [copy[j], copy[i]];       // swap the two
  }
  return copy;
}

// ---------- The question loop ----------
// "now" is passed in (instead of reading the clock here) so the rules stay
// simple and testable; server.js owns the clock and the timers.

// Move on to whatever comes next and return the new phase:
//   'roundTitle' – the next question starts a new round, so show its title card first
//   'reading'    – show the next question without answers (reading time)
//   'finished'   – no questions left
function goToNextQuestion() {
  // We were on a title card: now show the round's first question.
  if (game.phase === 'roundTitle') {
    game.phase = 'reading';
    return game.phase;
  }
  if (game.questionIndex + 1 >= game.questions.length) {
    game.phase = 'finished';
    return game.phase;
  }
  game.questionIndex += 1;
  game.answers = new Map();
  game.paused = false;
  game.phase = game.questions[game.questionIndex].firstOfRound ? 'roundTitle' : 'reading';
  return game.phase;
}

function currentQuestion() {
  return game.questions[game.questionIndex];
}

function isVote(question) {
  return question.type === 'vote';
}

// How long players get for this question, depending on its type.
function answerTimeFor(question) {
  const seconds = isVote(question) ? game.settings.voteTime : game.settings.quizTime;
  return seconds * 1000; // the timers work in milliseconds
}

function readingTimeMs() {
  return game.settings.readingTime * 1000;
}

// Reading time is over: show the answers and start the clock.
function openAnswers(now) {
  game.phase = 'answering';
  game.deadline = now + answerTimeFor(currentQuestion());
}

// ---------- Scoring and ranking ----------

// Points for one answer: 500 for being right + up to 500 for speed.
// Example: right with 15 of 20 seconds left → 500 + 500 × 15/20 = 875.
// In a double-points round everything counts twice (875 → 1750).
// Most Likely To: 100 for voting for a winner, no speed bonus.
function pointsFor(answer, question) {
  const multiplier = game.rounds[question.roundIndex].double ? 2 : 1;
  if (isVote(question)) {
    if (!answer || !game.winners.includes(answer.choice)) return 0;
    return VOTE_POINTS * multiplier;
  }
  if (!answer || answer.choice !== question.correct) return 0;
  const speed = answer.remainingMs / answerTimeFor(question); // 1 = instant, 0 = last moment
  const points = BASE_POINTS + SPEED_POINTS * speed;
  return Math.round(points * multiplier);
}

// Count the votes. The winner(s) = everyone with the most votes, so a tie
// gives several joint winners. Nobody wins if nobody voted.
function countVotes() {
  game.voteCounts = new Map();
  for (const answer of game.answers.values()) {
    game.voteCounts.set(answer.choice, (game.voteCounts.get(answer.choice) || 0) + 1);
  }
  const most = Math.max(0, ...game.voteCounts.values());
  game.winners = [];
  for (const [photoId, votes] of game.voteCounts) {
    if (votes === most && most > 0) game.winners.push(photoId);
  }
}

// Rank = 1 + how many players have MORE points. Equal scores share a rank
// (e.g. two players on 1000 are both 1st, the next one is 3rd).
function rankOf(player) {
  return 1 + game.players.filter((other) => other.score > player.score).length;
}

// ---------- Team scoring ----------

function isTeamGame() {
  return game.settings.mode === 'teams' && game.teams.length > 0;
}

// One team's result for a quiz question:
//   1. the team's answer = what MOST members picked;
//   2. a tie for most (2×A vs 2×B) → 0 points;
//   3. wrong answer → 0 points;
//   4. right answer → questionPoints × (members who picked it / team size).
// Speed bonus: the team's time is when its LAST member answered; if anyone
// didn't answer at all, there's no speed bonus (questionPoints = 500).
// Example: team of 5, 4 pick the right B, last one answered with half the
// time left → (500 + 250) × 4/5 = 600.
function teamResultFor(teamIndex, question) {
  const members = teamMembers(teamIndex);
  const size = members.length;
  const picks = [0, 0, 0, 0]; // how many members picked A, B, C, D
  let slowestRemaining = Infinity; // time left when the LAST member answered
  let answeredCount = 0;
  for (const member of members) {
    const answer = game.answers.get(member.id);
    if (!answer) continue;
    answeredCount += 1;
    picks[answer.choice] += 1;
    slowestRemaining = Math.min(slowestRemaining, answer.remainingMs);
  }
  const most = Math.max(...picks);
  const topAnswers = [0, 1, 2, 3].filter((choice) => picks[choice] === most);
  const result = { answer: null, agreed: most, size: size, points: 0, tie: false, allAnswered: answeredCount === size };

  if (most === 0) return result;                          // nobody answered
  if (topAnswers.length > 1) {                            // a tie
    result.tie = true;
    return result;
  }
  result.answer = topAnswers[0];
  if (result.answer !== question.correct) return result;  // majority was wrong

  const speed = result.allAnswered ? slowestRemaining / answerTimeFor(question) : 0;
  const questionPoints = BASE_POINTS + SPEED_POINTS * speed;
  const multiplier = game.rounds[question.roundIndex].double ? 2 : 1;
  result.points = Math.round(questionPoints * (most / size) * multiplier);
  return result;
}

// Same rule as for players: 1 + how many teams have MORE points.
function teamRankOf(team) {
  return 1 + game.teams.filter((other) => other.score > team.score).length;
}

// Team mode: the teams score, players don't. Most Likely To is just for fun.
function scoreTeams(question, isFirstQuestion) {
  for (const team of game.teams) {
    team.previousRank = isFirstQuestion ? null : teamRankOf(team);
  }
  game.teams.forEach((team, teamIndex) => {
    team.lastResult = isVote(question) ? null : teamResultFor(teamIndex, question);
    team.lastPoints = team.lastResult ? team.lastResult.points : 0;
    team.score += team.lastPoints;
  });
  for (const player of game.players) player.lastPoints = 0;
}

// The question is over: hand out points and go to the reveal.
function closeQuestion() {
  const question = currentQuestion();
  const isFirstQuestion = game.questionIndex === 0;
  if (isVote(question)) countVotes();
  if (isTeamGame()) {
    scoreTeams(question, isFirstQuestion);
    game.phase = 'reveal';
    game.paused = false;
    return;
  }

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

// Does the question after this one start a new round? (For the button label.)
function nextStartsNewRound() {
  const next = game.questions[game.questionIndex + 1];
  return Boolean(next && next.firstOfRound);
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

// All teams, best first (team mode leaderboard and final ranking).
function teamRanking() {
  return game.teams
    .map((team) => {
      const rank = teamRankOf(team);
      return {
        name: team.name,
        photoUrl: team.photoId ? '/team-photos/' + team.photoId : null,
        score: team.score,
        rank: rank,
        change: team.previousRank === null ? null : team.previousRank - rank,
        isTeam: true,
      };
    })
    .sort((a, b) => a.rank - b.rank);
}

// Every team's result for the reveal on the TV.
function teamResults() {
  return game.teams.map((team) => ({
    name: team.name,
    photoUrl: team.photoId ? '/team-photos/' + team.photoId : null,
    ...team.lastResult, // answer, agreed, size, points, tie, allAnswered
  }));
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
  if (isVote(currentQuestion())) {
    // A vote must be for a player who is in the game (self-votes are allowed).
    if (!findPlayerByPhotoId(choice)) return { error: 'Invalid vote.' };
  } else if (![0, 1, 2, 3].includes(choice)) {
    return { error: 'Invalid answer.' };
  }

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
    remainingMs: game.phase === 'answering' ? remainingMs(now) : 0,
    answeredCount: game.answers.size,
    playerCount: game.players.length,
    mode: isTeamGame() ? 'teams' : 'solo',
  };
  if (question && game.phase !== 'finished') {
    const round = game.rounds[question.roundIndex];
    state.round = {
      number: question.roundIndex + 1,
      totalRounds: game.rounds.length,
      title: round.title,
      double: round.double,
      questionCount: round.questionCount,
    };
    state.isLastQuestion = isLastQuestion();
    state.nextStartsNewRound = nextStartsNewRound();
    state.type = isVote(question) ? 'vote' : 'quiz';
    state.answerTimeMs = answerTimeFor(question);
    state.readingTimeMs = readingTimeMs();
  }
  // On the title card nobody sees the question yet.
  if (question && game.phase !== 'finished' && game.phase !== 'roundTitle') {
    state.question = question.question;
    // The picture's address is only sent once its question is shown, so
    // nobody can look at the pictures of later questions.
    if (question.imageId) state.imageUrl = '/question-images/' + question.imageId;
    // During reading time the answers are still hidden.
    if (game.phase !== 'reading') {
      if (isVote(question)) state.choices = voteChoices();
      else state.answers = question.answers;
    }
  }
  // Only AFTER answering is over do the screens learn the result.
  if (game.phase === 'reveal' || game.phase === 'leaderboard') {
    if (isVote(question)) {
      state.voteResults = voteResults();
    } else {
      state.correct = question.correct;
      state.counts = answerCounts();
      if (isTeamGame()) state.teamResults = teamResults();
    }
  }
  // Team mode: ALL teams instead of the top 5 players.
  if (game.phase === 'leaderboard') {
    state.leaderboard = isTeamGame() ? teamRanking() : ranking().slice(0, LEADERBOARD_SIZE);
  }
  if (game.phase === 'finished') {
    state.ranking = isTeamGame() ? teamRanking() : ranking();
  }
  return state;
}

// Everyone you can vote for, A–Z. photoId is the public id used as the vote.
function voteChoices() {
  return game.players
    .map((player) => ({ photoId: player.photoId, name: player.name, emoji: player.emoji, photoUrl: photoUrl(player) }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

// Everyone who got at least one vote, most votes first. Only totals: who voted
// for whom is never sent anywhere.
function voteResults() {
  return game.players
    .filter((player) => game.voteCounts.has(player.photoId))
    .map((player) => ({
      photoId: player.photoId,
      name: player.name,
      emoji: player.emoji,
      photoUrl: photoUrl(player),
      votes: game.voteCounts.get(player.photoId),
      winner: game.winners.includes(player.photoId),
    }))
    .sort((a, b) => b.votes - a.votes);
}

// A player's own result, shown on their phone after a question.
function resultOf(playerId) {
  const player = findPlayerById(playerId);
  if (!player || !['reveal', 'leaderboard', 'finished'].includes(game.phase)) return null;
  const answer = game.answers.get(playerId);
  const question = game.phase !== 'finished' ? currentQuestion() : null;
  const result = {
    answered: Boolean(answer),
    // Quiz: was MY answer right? (In team mode I don't get points myself.)
    correct: Boolean(answer && question && !isVote(question) && answer.choice === question.correct),
    points: player.lastPoints,
    score: player.score,
    rank: rankOf(player),
    playerCount: game.players.length,
  };
  if (game.phase !== 'finished' && isVote(currentQuestion())) {
    const votedFor = answer ? findPlayerByPhotoId(answer.choice) : null;
    result.votedFor = votedFor ? votedFor.name : null;
    result.pickedWinner = Boolean(answer && game.winners.includes(answer.choice));
    // (A winner may have been removed meanwhile: skip them.)
    result.winnerNames = game.winners.map(findPlayerByPhotoId).filter(Boolean).map((winner) => winner.name);
    result.votesReceived = game.voteCounts.get(player.photoId) || 0;
  }
  // Team mode: my team's result and place.
  if (isTeamGame() && player.teamIndex !== null) {
    const team = game.teams[player.teamIndex];
    result.team = {
      name: team.name,
      score: team.score,
      rank: teamRankOf(team),
      teamCount: game.teams.length,
      ...(game.phase !== 'finished' ? team.lastResult : null), // answer, agreed, size, points, tie
    };
  }
  return result;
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
  game.teams = [];
  game.questions = [];
  game.rounds = [];
  game.questionIndex = -1;
  game.answers = new Map();
  game.voteCounts = new Map();
  game.winners = [];
  game.paused = false;
}

function photoUrl(player) {
  return '/photos/' + player.photoId;
}

// What everyone may see about the players: no ids, no socket details.
function publicLobby() {
  const rounds = game.quiz ? game.quiz.rounds : TEST_QUIZ;
  return {
    phase: game.phase,
    // Which quiz will be played (shown small on the host lobby). Only the name
    // and size, never the questions themselves.
    quizName: game.quiz ? game.quiz.name : 'Built-in test quiz',
    quizQuestionCount: questionCount(rounds),
    mode: game.settings.mode,
    teamCount: game.settings.teamCount,
    teamNames: game.settings.teamNames, // 'own' = captains type a name
    teams: publicTeams(), // [] until "Make teams" (and always in solo)
    // After a restore: players whose phone hasn't come back yet ("tap your name").
    unclaimed: game.players.filter((p) => !p.claimed)
      .map((p) => ({ name: p.name, emoji: p.emoji, photoUrl: photoUrl(p) }))
      .sort((a, b) => a.name.localeCompare(b.name)),
    players: game.players.map((player) => ({
      name: player.name,
      emoji: player.emoji,
      photoUrl: photoUrl(player),
      connected: player.connected,
      team: player.teamIndex, // null in solo / before "Make teams"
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
  readingTimeMs,
  applySettings,
  checkQuiz,
  setQuiz,
  findQuestionImage,
  DEFAULT_SETTINGS,
  SETTING_LIMITS,
  SETTING_CHOICES,
  makeTeams,
  removePlayer,
  makeBackupBase,
  makeBackupProgress,
  restoreGame,
  claimPlayer,
  setTeamPhoto,
  findTeamPhoto,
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
