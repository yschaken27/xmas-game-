// server.js – the heart of the Christmas Quiz.
// Serves the pages and passes live messages between the host, the phones and
// the game rules in game.js.

const path = require('path');
const http = require('http');
const express = require('express');
const { Server } = require('socket.io');
const QRCode = require('qrcode');
const game = require('./game');

const app = express();
const server = http.createServer(app);

// pingInterval/pingTimeout: how often the server checks "are you still there?"
// and how long it waits for an answer, so a vanished phone is noticed in ~15 s.
const io = new Server(server, { pingInterval: 10000, pingTimeout: 5000 });

const PORT = process.env.PORT || 3000;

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

// ---------- Helpers ----------

// Send the current lobby (player list + phase) to every connected screen.
function sendLobbyToEveryone() {
  io.emit('lobbyUpdate', game.publicLobby());
}

// Link a connection (socket) to a player, e.g. after joining or rejoining.
function linkSocketToPlayer(socket, player) {
  socket.data.playerId = player.id;
  player.socketId = socket.id;
  player.connected = true;
  socket.join('players');
}

// Messages from the browser can contain anything, so we check that a reply
// function really is a function before calling it.
function safeReply(reply) {
  return typeof reply === 'function' ? reply : () => {};
}

// ---------- Live connections ----------

io.on('connection', (socket) => {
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
    reply({ ok: true, emojis: game.EMOJIS });
  });

  socket.on('startGame', (reply) => {
    reply = safeReply(reply);
    if (!socket.data.isHost) return reply({ ok: false, error: 'Only the host can do that.' });
    const result = game.startGame();
    if (result.error) return reply({ ok: false, error: result.error });
    reply({ ok: true });
    sendLobbyToEveryone();
  });

  socket.on('resetGame', (reply) => {
    reply = safeReply(reply);
    if (!socket.data.isHost) return reply({ ok: false, error: 'Only the host can do that.' });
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

  // A phone that joined before comes back (refresh, locked phone, lost Wi-Fi).
  socket.on('rejoin', (playerId, reply) => {
    reply = safeReply(reply);
    const player = game.findPlayerById(playerId);
    if (!player) return reply({ ok: false }); // unknown id, e.g. after a new game
    linkSocketToPlayer(socket, player);
    reply({ ok: true, name: player.name, emoji: player.emoji, photoUrl: game.photoUrl(player) });
    sendLobbyToEveryone();
  });

  socket.on('disconnect', () => {
    const player = game.findPlayerById(socket.data.playerId);
    // Only mark offline if this was the player's newest connection
    // (after a refresh, the old connection closes after the new one opened).
    if (player && player.socketId === socket.id) {
      player.connected = false;
      sendLobbyToEveryone();
    }
  });
});

server.listen(PORT, () => {
  console.log(`Christmas Quiz server is running on port ${PORT}`);
});
