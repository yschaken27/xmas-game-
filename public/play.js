// play.js – runs in each phone's browser.

const socket = io();

// Must match the list in game.js (the server checks it again anyway).
const EMOJIS = ['🎅', '🤶', '🦌', '⛄', '🎄', '🎁', '🍪', '🔔', '⭐', '❄️', '🧦', '🍷'];

const screens = {
  join: document.getElementById('joinScreen'),
  waiting: document.getElementById('waitingScreen'),
  started: document.getElementById('startedScreen'),
  closed: document.getElementById('closedScreen'),
};

let me = null;              // { name, emoji } once joined
let phase = 'lobby';        // latest phase from the server
let chosenEmoji = null;
let selfieDataUrl = null;   // the shrunk selfie, ready to send
let ready = false;          // true once we know whether we're a returning player

function showScreen(name) {
  for (const key in screens) {
    screens[key].classList.toggle('hidden', key !== name);
  }
}

// Decide which screen fits the current situation.
function render() {
  if (!ready) return; // avoid flashing the join form while we check our saved id
  if (me) {
    document.getElementById('myEmoji').textContent = me.emoji;
    document.getElementById('mySelfie').src = me.photoUrl;
    document.getElementById('myName').textContent = me.name;
    showScreen(phase === 'started' ? 'started' : 'waiting');
  } else {
    showScreen(phase === 'started' ? 'closed' : 'join');
  }
}

// ---------- Emoji picker ----------

const grid = document.getElementById('emojiGrid');
for (const emoji of EMOJIS) {
  const button = document.createElement('button');
  button.type = 'button'; // a normal button, not "submit the form"
  button.textContent = emoji;
  button.addEventListener('click', () => {
    chosenEmoji = emoji;
    for (const b of grid.children) b.classList.remove('selected');
    button.classList.add('selected');
  });
  grid.appendChild(button);
}

// ---------- Selfie ----------

const SELFIE_SIZE = 200; // pixels (width and height)
const selfieInput = document.getElementById('selfieInput');
const selfieButton = document.getElementById('selfieButton');
const selfiePreview = document.getElementById('selfiePreview');

// Our nice button "clicks" the hidden, ugly file input.
selfieButton.addEventListener('click', () => selfieInput.click());

// A photo was taken (or picked): shrink it and show a preview.
selfieInput.addEventListener('change', () => {
  const file = selfieInput.files[0];
  if (!file) return;

  const image = new Image();
  image.onload = () => {
    // Cut the biggest possible square out of the middle of the photo…
    const side = Math.min(image.width, image.height);
    const left = (image.width - side) / 2;
    const top = (image.height - side) / 2;

    // …and draw it onto a small 200×200 canvas (a drawing surface).
    const canvas = document.createElement('canvas');
    canvas.width = SELFIE_SIZE;
    canvas.height = SELFIE_SIZE;
    canvas.getContext('2d').drawImage(image, left, top, side, side, 0, 0, SELFIE_SIZE, SELFIE_SIZE);

    // Turn the canvas into a small JPEG (quality 0.8): ~15 KB instead of ~4 MB.
    selfieDataUrl = canvas.toDataURL('image/jpeg', 0.8);
    selfiePreview.src = selfieDataUrl;
    selfiePreview.classList.remove('hidden');
    selfieButton.textContent = '🔄 Retake';
    selfieButton.classList.add('secondary');
    URL.revokeObjectURL(image.src); // free the big original from memory
  };
  image.onerror = () => {
    document.getElementById('joinError').textContent = 'That photo could not be read – please try again.';
  };
  // A temporary local address for the photo, so the <img> can load it.
  image.src = URL.createObjectURL(file);
  selfieInput.value = ''; // allows choosing the same photo again after "Retake"
});

// ---------- Joining ----------

document.getElementById('joinForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const name = document.getElementById('name').value;
  const errorEl = document.getElementById('joinError');

  if (!selfieDataUrl) {
    errorEl.textContent = 'Please take a selfie first.';
    return;
  }
  if (!chosenEmoji) {
    errorEl.textContent = 'Please pick an emoji.';
    return;
  }

  socket.emit('join', { name: name, emoji: chosenEmoji, photo: selfieDataUrl }, (result) => {
    if (!result.ok) {
      errorEl.textContent = result.error;
      return;
    }
    errorEl.textContent = '';
    // localStorage: stays on this phone even after closing the browser.
    // With this id the phone can prove "I'm the same player" after a refresh.
    localStorage.setItem('playerId', result.playerId);
    me = { name: result.name, emoji: result.emoji, photoUrl: result.photoUrl };
    render();
  });
});

// ---------- Connection ----------

socket.on('connect', () => {
  document.getElementById('status').textContent = '✅ Connected';
  const savedId = localStorage.getItem('playerId');
  if (!savedId) {
    ready = true;
    render();
    return;
  }
  // We joined before: ask the server to recognise us again.
  socket.emit('rejoin', savedId, (result) => {
    if (result.ok) {
      me = { name: result.name, emoji: result.emoji, photoUrl: result.photoUrl };
    } else {
      // The server doesn't know this id (e.g. a new game started).
      localStorage.removeItem('playerId');
      me = null;
    }
    ready = true;
    render();
  });
});

socket.on('disconnect', () => {
  document.getElementById('status').textContent = '⚠️ Connection lost, reconnecting…';
});

socket.on('lobbyUpdate', (lobby) => {
  phase = lobby.phase;
  render();
});

// The host started a new game: forget who we were and show the join form.
socket.on('gameReset', () => {
  localStorage.removeItem('playerId');
  me = null;
  render();
});
