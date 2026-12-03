// host.js – runs in the laptop's browser.

// Open the live connection to the server.
const socket = io();

const countEl = document.getElementById('count');
const textEl = document.getElementById('text');
const sendButton = document.getElementById('send');

// When the button is clicked, send the typed text to the server.
sendButton.addEventListener('click', () => {
  socket.emit('hostMessage', textEl.value);
});

// The server tells us how many phones are connected.
socket.on('playerCount', (count) => {
  countEl.textContent = count;
});
