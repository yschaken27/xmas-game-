// server.js – the heart of the Christmas Quiz.
// Serves the pages and passes live messages between the host, the phones and
// the game rules in game.js.

const path = require('path');
const http = require('http');
const express = require('express');
const { Server } = require('socket.io');
const QRCode = require('qrcode');
const game = require('./game');
const questionBank = require('./question-bank');
const RANDOM_QUIZ_SIZES = [8, 12, 16, 20, 24, 28, 32, 36, 40];

const app = express();
const server = http.createServer(app);

// pingInterval/pingTimeout: how often the server checks "are you still there?"
// and how long it waits for an answer, so a vanished phone is noticed in ~15 s.
// maxHttpBufferSize: the biggest message accepted. The default (1 MB) is too
// small for "Launch game" with a quiz full of pictures, so we allow 12 MB.
// (20 MB: a restore sends the quiz pictures AND everyone's selfies at once.)
const io = new Server(server, { pingInterval: 10000, pingTimeout: 5000, maxHttpBufferSize: 20e6 });

const PORT = process.env.PORT || 3000;

// A version number for this run of the server: the moment it started.
// Pages compare it on every (re)connect; if it changed, new code was deployed
// and they reload themselves to get it.
const SERVER_VERSION = String(Date.now());

// The admin password is a secret setting on Render (an "environment variable"),
// so it never appears in the code on GitHub.
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
if (!ADMIN_PASSWORD) {
  console.warn('⚠️  ADMIN_PASSWORD is not set – nobody can log in as host.');
}

// ---------- Web pages ----------

app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (request, response) => {
  response.redirect('/play');
});

app.get('/host', (request, response) => {
  response.sendFile(path.join(__dirname, 'public', 'host.html'));
});

app.get('/admin', (request, response) => {
  response.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

app.get('/play', (request, response) => {
  response.sendFile(path.join(__dirname, 'public', 'play.html'));
});

// The QR code as an image. The host page asks for /qr.svg?url=<join link>.
app.get('/qr.svg', async (request, response) => {
  const url = String(request.query.url || '').slice(0, 200);
  const svg = await QRCode.toString(url, { type: 'svg', margin: 1 });
  response.type('image/svg+xml').send(svg);
});

// A player's selfie. The address contains the photo id, not the secret player id.
app.get('/photos/:photoId', (request, response) => {
  const player = game.findPlayerByPhotoId(request.params.photoId);
  if (!player) return response.status(404).send('No such photo');
  // Photos never change, so browsers may keep (cache) them for a day
  // instead of downloading them again on every lobby update.
  response.set('Cache-Control', 'private, max-age=86400');
  response.type('image/jpeg').send(player.photo);
});

// A question picture, by its random id (only known once its question is shown).
app.get('/question-images/:imageId', (request, response) => {
  const image = game.findQuestionImage(request.params.imageId);
  if (!image) return response.status(404).send('No such picture');
  response.set('Cache-Control', 'private, max-age=86400');
  response.type('image/jpeg').send(image);
});

// A team photo, by its random id (a new id for every retake).
app.get('/team-photos/:photoId', (request, response) => {
  const photo = game.findTeamPhoto(request.params.photoId);
  if (!photo) return response.status(404).send('No such photo');
  response.set('Cache-Control', 'private, max-age=86400');
  response.type('image/jpeg').send(photo);
});

// ---------- Helpers ----------

// Send the current lobby (player list + phase) to every connected screen.
function sendLobbyToEveryone() {
  io.emit('lobbyUpdate', game.publicLobby());
}

// Backups go to the host laptop, which stores them in its browser.
// target = the host room, or one host socket (after a login).
function sendBackupBase(target) {
  target.emit('backupBase', game.makeBackupBase());
}
function sendBackupProgress(target) {
  target.emit('backupProgress', game.makeBackupProgress());
}

// Link a connection (socket) to a player, e.g. after joining or rejoining.
function linkSocketToPlayer(socket, player) {
  socket.data.playerId = player.id;
  player.socketId = socket.id;
  player.connected = true;
  socket.join('players');
}

// ---------- The question loop (timers) ----------
// game.js knows the rules; server.js owns the clock. Only ONE timer runs at a
// time: either "reading time is over" or "answer time is over".
let phaseTimer = null;

function stopTimer() {
  clearTimeout(phaseTimer);
  phaseTimer = null;
}

// Send the current question state to every screen. Each player also gets
// their own answer (so a refreshed phone still shows "locked in").
function sendGameState() {
  const now = Date.now();
  const state = game.publicState(now);
  io.to('host').emit('gameState', state);
  for (const player of game.game.players) {
    if (player.socketId) {
      io.to(player.socketId).emit('gameState', playerState(state, player.id));
    }
  }
}

// The shared state plus this player's own answer and result.
function playerState(state, playerId) {
  return { ...state, myAnswer: game.answerOf(playerId), myResult: game.resultOf(playerId) };
}

// Move on: a round's title card, the next question (reading time), or the end.
function startNextQuestion() {
  stopTimer();
  const phase = game.goToNextQuestion();
  sendLobbyToEveryone(); // the phase changed
  sendGameState();
  // Only a question has a timer; a title card waits for the host's Next.
  if (phase === 'reading') {
    phaseTimer = setTimeout(openAnswers, game.readingTimeMs());
  }
}

function openAnswers() {
  game.openAnswers(Date.now());
  sendGameState();
  phaseTimer = setTimeout(closeQuestion, game.remainingMs(Date.now()));
}

function closeQuestion() {
  stopTimer();
  game.closeQuestion();
  sendGameState();
  sendBackupProgress(io.to('host')); // the new scores are safe on the laptop
}

// Messages from the browser can contain anything, so we check that a reply
// function really is a function before calling it.
function safeReply(reply) {
  return typeof reply === 'function' ? reply : () => {};
}

// ---------- Live connections ----------

// Only the logged-in host may use the game controls.
function hostOnly(socket, reply) {
  if (socket.data.isHost) return true;
  reply({ ok: false, error: 'Only the host can do that.' });
  return false;
}

io.on('connection', (socket) => {
  socket.emit('serverVersion', SERVER_VERSION);

  // Every new screen gets the current lobby straight away.
  socket.emit('lobbyUpdate', game.publicLobby());

  // --- Host ---

  socket.on('hostLogin', (password, reply) => {
    reply = safeReply(reply);
    if (!ADMIN_PASSWORD) {
      return reply({ ok: false, error: 'No admin password is set on the server yet.' });
    }
    if (password !== ADMIN_PASSWORD) {
      return reply({ ok: false, error: 'Wrong password.' });
    }
    socket.data.isHost = true; // remembered for this connection only
    socket.join('host');
    reply({ ok: true, emojis: game.EMOJIS, settings: game.game.settings, limits: game.SETTING_LIMITS, choices: game.SETTING_CHOICES });
    socket.emit('gameState', game.publicState(Date.now()));
    // A game is running (e.g. the laptop's page was refreshed): send a fresh backup.
    if (game.game.phase !== 'lobby') {
      sendBackupBase(socket);
      sendBackupProgress(socket);
    }
  });

  // The admin page's "🎲 Random quiz": pick questions from the question bank
  // (question-bank.js, which browsers can't download). The admin gets a normal
  // quiz back that it saves and can still edit.
  socket.on('randomQuiz', (data, reply) => {
    reply = safeReply(reply);
    if (!hostOnly(socket, reply)) return;
    const count = data && data.count;
    if (!RANDOM_QUIZ_SIZES.includes(count)) return reply({ ok: false, error: 'Choose 8, 12, 16 … 40 questions.' });
    // Questions already played (sent by the admin's browser): plain texts only.
    const avoid = Array.isArray(data.avoid) ? data.avoid.filter((t) => typeof t === 'string').slice(0, 5000) : [];
    const quiz = questionBank.makeRandomQuiz(count, avoid);
    reply({ ok: true, rounds: quiz.rounds, freshLeft: Math.max(0, quiz.freshLeft) });
  });

  // The admin page's "Launch game": use this quiz and these settings for the next game.
  socket.on('launchGame', (data, reply) => {
    reply = safeReply(reply);
    if (!hostOnly(socket, reply)) return;
    // Check the quiz first, then the settings; only use the quiz if both are fine.
    const checked = game.checkQuiz(data && data.quiz);
    if (checked.error) return reply({ ok: false, error: checked.error });
    const result = game.applySettings(data && data.settings);
    if (result.error) return reply({ ok: false, error: result.error });
    game.setQuiz(checked.quiz);
    reply({ ok: true });
    sendLobbyToEveryone(); // the host lobby shows the quiz name
  });

  // Team mode: shuffle the players into teams (also used for "Reshuffle").
  socket.on('makeTeams', (reply) => {
    reply = safeReply(reply);
    if (!hostOnly(socket, reply)) return;
    const result = game.makeTeams();
    if (result.error) return reply({ ok: false, error: result.error });
    reply({ ok: true });
    sendLobbyToEveryone();
  });

  // Remove a player who left for good. Their phone is told, and forgets its id.
  socket.on('removePlayer', (name, reply) => {
    reply = safeReply(reply);
    if (!hostOnly(socket, reply)) return;
    const result = game.removePlayer(name);
    if (result.error) return reply({ ok: false, error: result.error });
    const playerSocket = result.player.socketId && io.sockets.sockets.get(result.player.socketId);
    if (playerSocket) {
      playerSocket.data.playerId = null; // this connection is no longer that player
      playerSocket.leave('players');
      playerSocket.emit('removed');
    }
    reply({ ok: true });
    sendLobbyToEveryone();
    if (game.game.phase === 'lobby') return;
    sendBackupProgress(io.to('host')); // the removed player is gone from the backup too
    // Maybe everyone who is left has answered now.
    if (game.game.phase === 'answering' && !game.game.paused && game.everyoneAnswered()) {
      closeQuestion();
    } else {
      sendGameState(); // new "answered" count and leaderboard
    }
  });

  // The admin's "Restore game": rebuild the game from the laptop's backup.
  socket.on('restoreGame', (data, reply) => {
    reply = safeReply(reply);
    if (!hostOnly(socket, reply)) return;
    stopTimer();
    const result = game.restoreGame(data && data.base, data && data.progress);
    if (result.error) return reply({ ok: false, error: result.error });
    reply({ ok: true });
    sendLobbyToEveryone(); // phones now see "tap your name"
    sendGameState();
  });

  socket.on('startGame', (reply) => {
    reply = safeReply(reply);
    if (!socket.data.isHost) return reply({ ok: false, error: 'Only the host can do that.' });
    const result = game.startGame();
    if (result.error) return reply({ ok: false, error: result.error });
    reply({ ok: true });
    sendBackupBase(io.to('host'));     // the big part, once
    sendBackupProgress(io.to('host'));
    startNextQuestion(); // straight to the title card of round 1
  });

  // "Next" moves on: title card → question, reveal → leaderboard → next question.
  // After the last question's reveal it goes straight to the final ranking.
  socket.on('next', (reply) => {
    reply = safeReply(reply);
    if (!hostOnly(socket, reply)) return;
    const phase = game.game.phase;
    if (phase === 'reveal' && !game.isLastQuestion()) {
      game.showLeaderboard();
      sendGameState();
    } else if (phase === 'reveal' || phase === 'leaderboard' || phase === 'roundTitle') {
      startNextQuestion(); // finishes the game when there are no questions left
    } else {
      return reply({ ok: false, error: 'Wait until the question has ended.' });
    }
    reply({ ok: true });
  });

  socket.on('pause', (reply) => {
    reply = safeReply(reply);
    if (!hostOnly(socket, reply)) return;
    if (!game.pause(Date.now())) return reply({ ok: false, error: 'You can only pause while players are answering.' });
    stopTimer(); // the clock is frozen, so no "time's up" timer
    reply({ ok: true });
    sendGameState();
  });

  socket.on('resume', (reply) => {
    reply = safeReply(reply);
    if (!hostOnly(socket, reply)) return;
    if (!game.resume(Date.now())) return reply({ ok: false, error: 'The game is not paused.' });
    phaseTimer = setTimeout(closeQuestion, game.remainingMs(Date.now()));
    reply({ ok: true });
    sendGameState();
  });

  socket.on('resetGame', (reply) => {
    reply = safeReply(reply);
    if (!socket.data.isHost) return reply({ ok: false, error: 'Only the host can do that.' });
    stopTimer();
    game.resetGame();
    io.emit('gameReset'); // phones forget their player id and show the join form
    reply({ ok: true });
    sendLobbyToEveryone();
  });

  // --- Players ---

  // A new player fills in the join form.
  socket.on('join', (data, reply) => {
    reply = safeReply(reply);
    const name = data && data.name;
    const emoji = data && data.emoji;
    const photo = data && data.photo;
    const result = game.addPlayer(name, emoji, photo);
    if (result.error) return reply({ ok: false, error: result.error });

    linkSocketToPlayer(socket, result.player);
    const player = result.player;
    reply({ ok: true, playerId: player.id, name: player.name, emoji: player.emoji, photoUrl: game.photoUrl(player) });
    sendLobbyToEveryone();
  });

  // A team captain sends the team photo (+ team name). Who is sending is
  // known from the connection, so nobody can pretend to be a captain.
  socket.on('teamPhoto', (data, reply) => {
    reply = safeReply(reply);
    const result = game.setTeamPhoto(socket.data.playerId, data && data.photo, data && data.name);
    if (result.error) return reply({ ok: false, error: result.error });
    reply({ ok: true });
    sendLobbyToEveryone();
  });

  // After a restore: a phone taps its name to get its player back.
  socket.on('claimPlayer', (name, reply) => {
    reply = safeReply(reply);
    const result = game.claimPlayer(name);
    if (result.error) return reply({ ok: false, error: result.error });
    const player = result.player;
    linkSocketToPlayer(socket, player);
    reply({ ok: true, playerId: player.id, name: player.name, emoji: player.emoji, photoUrl: game.photoUrl(player) });
    sendLobbyToEveryone();
    if (game.game.phase !== 'lobby') socket.emit('gameState', playerState(game.publicState(Date.now()), player.id));
  });

  // A player taps an answer.
  socket.on('answer', (choice, reply) => {
    reply = safeReply(reply);
    const result = game.submitAnswer(socket.data.playerId, choice, Date.now());
    if (result.error) return reply({ ok: false, error: result.error });
    reply({ ok: true });
    if (game.everyoneAnswered()) {
      closeQuestion(); // no need to wait for the clock
    } else {
      sendGameState(); // updates "7 / 12 answered" on the TV
    }
  });

  // A phone that joined before comes back (refresh, locked phone, lost Wi-Fi).
  socket.on('rejoin', (playerId, reply) => {
    reply = safeReply(reply);
    const player = game.findPlayerById(playerId);
    if (!player) return reply({ ok: false }); // unknown id, e.g. after a new game
    linkSocketToPlayer(socket, player);
    reply({ ok: true, name: player.name, emoji: player.emoji, photoUrl: game.photoUrl(player) });
    sendLobbyToEveryone();
    socket.emit('gameState', playerState(game.publicState(Date.now()), player.id));
  });

  socket.on('disconnect', () => {
    const player = game.findPlayerById(socket.data.playerId);
    // Only mark offline if this was the player's newest connection
    // (after a refresh, the old connection closes after the new one opened).
    if (player && player.socketId === socket.id) {
      player.connected = false;
      sendLobbyToEveryone();
      // If everyone who is still online has answered, don't wait for the one who left.
      if (game.game.phase === 'answering' && !game.game.paused && game.everyoneAnswered()) {
        closeQuestion();
      }
    }
  });
});

server.listen(PORT, () => {
  console.log(`Christmas Quiz server is running on port ${PORT}`);
});
