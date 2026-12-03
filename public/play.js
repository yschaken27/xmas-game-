// play.js – runs in each phone's browser.

const socket = io();

const statusEl = document.getElementById('status');
const messageEl = document.getElementById('message');

// "connect" also fires again after a reconnect (e.g. phone was locked),
// so the phone always re-joins the players room.
socket.on('connect', () => {
  statusEl.textContent = '✅ Connected';
  socket.emit('iAmPlayer');
});

socket.on('disconnect', () => {
  statusEl.textContent = '⚠️ Connection lost, reconnecting…';
});

// A message from the host arrived: show it.
socket.on('message', (text) => {
  messageEl.textContent = text;
});
