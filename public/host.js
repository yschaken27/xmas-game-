// host.js – runs in the laptop's browser (the TV screen + host buttons).

const socket = io();

const loginScreen = document.getElementById('loginScreen');
const lobbyScreen = document.getElementById('lobbyScreen');
const startedScreen = document.getElementById('startedScreen');

let loggedIn = false;
let latestLobby = { phase: 'lobby', players: [] };

// Show exactly one of the three screens.
function showScreen(screen) {
  for (const s of [loginScreen, lobbyScreen, startedScreen]) {
    s.classList.toggle('hidden', s !== screen);
  }
}

// ---------- Login ----------

function logIn(password) {
  socket.emit('hostLogin', password, (result) => {
    if (!result.ok) {
      document.getElementById('loginError').textContent = result.error;
      sessionStorage.removeItem('hostPassword');
      showScreen(loginScreen);
      return;
    }
    loggedIn = true;
    // sessionStorage: remembered in this browser tab only, forgotten when the
    // tab is closed. Used to log in again automatically after a reconnect.
    sessionStorage.setItem('hostPassword', password);
    render();
  });
}

document.getElementById('loginForm').addEventListener('submit', (event) => {
  event.preventDefault(); // don't reload the page
  logIn(document.getElementById('password').value);
});

// On every (re)connect, log in again if we know the password.
// The server forgets who the host is when a connection drops.
socket.on('connect', () => {
  const saved = sessionStorage.getItem('hostPassword');
  if (saved) logIn(saved);
});

// ---------- QR code ----------

// The join link is this website's own address + /play.
const joinUrl = window.location.origin + '/play';
document.getElementById('joinUrl').textContent = joinUrl.replace(/^https?:\/\//, '');
document.getElementById('qr').src = '/qr.svg?url=' + encodeURIComponent(joinUrl);

// ---------- Lobby ----------

socket.on('lobbyUpdate', (lobby) => {
  latestLobby = lobby;
  render();
});

function render() {
  if (!loggedIn) return;
  const players = latestLobby.players;

  if (latestLobby.phase === 'started') {
    document.getElementById('startedCount').textContent = players.length;
    showScreen(startedScreen);
    return;
  }

  showScreen(lobbyScreen);
  document.getElementById('playerCount').textContent = players.length;
  document.getElementById('startButton').disabled = players.length === 0;

  const list = document.getElementById('playerList');
  list.innerHTML = ''; // empty the list, then rebuild it
  for (const player of players) {
    const item = document.createElement('li');

    // Selfie with the emoji as a small badge on top.
    const avatar = document.createElement('span');
    avatar.className = 'avatar';
    const photo = document.createElement('img');
    photo.src = player.photoUrl; // the browser downloads each photo once, then caches it
    photo.alt = '';
    const badge = document.createElement('span');
    badge.className = 'badge';
    badge.textContent = player.emoji;
    avatar.append(photo, badge);

    // textContent (not innerHTML): a name like "<b>hi</b>" is shown as plain
    // text instead of being run as HTML. Never trust what players type.
    const name = document.createElement('span');
    name.textContent = player.name;

    item.append(avatar, name);
    if (!player.connected) {
      item.classList.add('offline');
      item.title = 'Offline';
    }
    list.appendChild(item);
  }
}

// ---------- Buttons ----------

document.getElementById('startButton').addEventListener('click', () => {
  socket.emit('startGame', (result) => {
    document.getElementById('startError').textContent = result.ok ? '' : result.error;
  });
});

document.getElementById('resetButton').addEventListener('click', () => {
  if (confirm('Start a new game? All players will have to join again.')) {
    socket.emit('resetGame', () => {});
  }
});
