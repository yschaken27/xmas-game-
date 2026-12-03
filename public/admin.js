// admin.js – the admin page: settings and "Launch game" (later also the quiz editor).
// Used BEFORE the game on the laptop; never shown on the TV.

const socket = io();

// After a deploy, reload to get the new code (same as the other pages).
let knownServerVersion = null;
socket.on('serverVersion', (version) => {
  if (knownServerVersion === null) knownServerVersion = version;
  else if (version !== knownServerVersion) location.reload();
});

const settingInputs = document.querySelectorAll('[data-setting]');
let limits = null; // allowed min/max per setting, sent by the server after login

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
    showSettings(result.settings);
    document.getElementById('loginScreen').classList.add('hidden');
    document.getElementById('adminScreen').classList.remove('hidden');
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
  const settings = saved || serverSettings;
  for (const input of settingInputs) {
    const name = input.dataset.setting;
    input.value = settings[name];
    input.min = limits[name].min;
    input.max = limits[name].max;
  }
}

// Read the form into an object like { quizTime: 20, voteTime: 30, readingTime: 5 }.
function readSettings() {
  const settings = {};
  for (const input of settingInputs) {
    settings[input.dataset.setting] = Number(input.value);
  }
  return settings;
}

// Save every time a number changes.
for (const input of settingInputs) {
  input.addEventListener('change', () => {
    localStorage.setItem('settings', JSON.stringify(readSettings()));
    const message = document.getElementById('savedMessage');
    message.textContent = '✓ Saved';
    setTimeout(() => { message.textContent = ''; }, 1500);
  });
}

// ---------- Launch ----------

document.getElementById('launchButton').addEventListener('click', () => {
  const errorEl = document.getElementById('launchError');
  // The browser checks min/max/whole numbers first (quick feedback);
  // the server checks again, because it never trusts a browser.
  const form = document.getElementById('settingsForm');
  if (!form.reportValidity()) return;

  socket.emit('launchGame', { settings: readSettings() }, (result) => {
    if (!result.ok) {
      errorEl.textContent = result.error;
      return;
    }
    // Go to the host screen in this same tab: sessionStorage (with the password)
    // stays, so the host screen logs in automatically.
    location.href = '/host';
  });
});
