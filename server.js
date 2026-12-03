// server.js – the heart of the Christmas Quiz.
// Step 2: serves the /host and /play pages and passes live messages between
// them with Socket.IO.

const path = require('path');
const http = require('http');
const express = require('express');
const { Server } = require('socket.io');

const app = express();

// Socket.IO needs the "raw" web server that sits underneath Express,
// so we create it ourselves and give it to both Express and Socket.IO.
const server = http.createServer(app);
// pingInterval/pingTimeout: how often the server checks "are you still there?"
// and how long it waits for an answer. Defaults are 25 s + 20 s, so a phone that
// vanished (locked, Wi-Fi gone) was only noticed after ~45 s. Now ~15 s.
const io = new Server(server, { pingInterval: 10000, pingTimeout: 5000 });

const PORT = process.env.PORT || 3000;

// Every file in the "public" folder (our .js files, later CSS, images, sounds)
// can be downloaded by the browsers.
app.use(express.static(path.join(__dirname, 'public')));

// Friendly addresses for the pages.
app.get('/', (request, response) => {
  response.send(`
    <h1>🎄 Christmas Quiz – the server is running!</h1>
    <p><a href="/host">/host</a> (laptop) · <a href="/play">/play</a> (phones)</p>
  `);
});

app.get('/host', (request, response) => {
  response.sendFile(path.join(__dirname, 'public', 'host.html'));
});

app.get('/play', (request, response) => {
  response.sendFile(path.join(__dirname, 'public', 'play.html'));
});

// Tell the host how many phones are connected right now.
// "players" is a room: a group of connections we can count or message at once.
function sendPlayerCount() {
  const room = io.sockets.adapter.rooms.get('players');
  const count = room ? room.size : 0;
  io.emit('playerCount', count);
}

// This runs every time a browser opens a live connection ("socket").
io.on('connection', (socket) => {
  // Send the current count straight away, so a host page that opens AFTER
  // the phones joined doesn't show 0 until something changes.
  sendPlayerCount();

  // A phone says: "I am a player" → put it in the "players" room.
  socket.on('iAmPlayer', () => {
    socket.join('players');
    sendPlayerCount();
  });

  // The laptop sends a message → pass it on to every phone in the room.
  socket.on('hostMessage', (text) => {
    io.to('players').emit('message', text);
  });

  // A connection closed (page closed, phone locked, Wi-Fi gone).
  socket.on('disconnect', () => {
    sendPlayerCount();
  });
});

// Note: we start "server" (not "app"), because Socket.IO is attached to it.
server.listen(PORT, () => {
  console.log(`Christmas Quiz server is running on port ${PORT}`);
});
