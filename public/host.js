// host.js – runs in the laptop's browser (the TV screen + host buttons).

const socket = io();

// ---------- New version? Reload. ----------
// After a deploy the server restarts with new code, but this open page still
// runs the OLD JavaScript. The server tells us its version on every connect;
// if it differs from the one we started with, we reload to get the new code.
let knownServerVersion = null;
socket.on('serverVersion', (version) => {
  if (knownServerVersion === null) {
    knownServerVersion = version;
  } else if (version !== knownServerVersion) {
    location.reload();
  }
});

const screens = {
  login: document.getElementById('loginScreen'),
  lobby: document.getElementById('lobbyScreen'),
  round: document.getElementById('roundScreen'),
  question: document.getElementById('questionScreen'),
  leaderboard: document.getElementById('leaderboardScreen'),
  finished: document.getElementById('finishedScreen'),
};
const hostControls = document.getElementById('hostControls');

const LETTERS = ['A ▲', 'B ◆', 'C ●', 'D ■'];

let loggedIn = false;
let latestLobby = { phase: 'lobby', players: [] };
let latestState = null;   // the latest gameState from the server
let localDeadline = 0;    // when answering ends, in THIS computer's clock

// Show exactly one screen.
function showScreen(name) {
  for (const key in screens) {
    screens[key].classList.toggle('hidden', key !== name);
  }
}

// ---------- Login ----------

function logIn(password) {
  socket.emit('hostLogin', password, (result) => {
    if (!result.ok) {
      document.getElementById('loginError').textContent = result.error;
      sessionStorage.removeItem('hostPassword');
      showScreen('login');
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

// ---------- Messages from the server ----------

socket.on('lobbyUpdate', (lobby) => {
  latestLobby = lobby;
  render();
});

// ---------- Backup ----------
// The server sends a backup of the game; we keep it in this browser so the
// admin page can "Restore game" if the server restarts mid-game.
// The base part is saved first; a progress part from a DIFFERENT game is
// simply overwritten by the next one.
socket.on('backupBase', (base) => {
  saveBackupPart({ id: 'base', ...base }).catch((error) => console.warn('Backup failed', error));
});
socket.on('backupProgress', (progress) => {
  saveBackupPart({ id: 'progress', ...progress }).catch((error) => console.warn('Backup failed', error));
});

socket.on('gameState', (state) => {
  latestState = state;
  // The server says "12 345 ms left". Clocks on different computers differ,
  // so we turn that into a deadline on OUR clock instead of copying its time.
  localDeadline = Date.now() + state.remainingMs;
  render();
});

// ---------- Drawing the screen ----------

function render() {
  if (!loggedIn) return;
  renderPlayersPanel();

  if (latestLobby.phase === 'lobby') {
    hostControls.classList.add('hidden');
    renderLobby();
    return;
  }

  hostControls.classList.remove('hidden');
  if (!latestState) return;
  const phase = latestState.phase;
  if (phase === 'finished') {
    showScreen('finished');
    renderRanking(document.getElementById('finalList'), latestState.ranking);
    // Many players → smaller rows so everyone fits on the TV.
    document.getElementById('finalList').classList.toggle('compact', latestState.ranking.length > 8);
    document.getElementById('pauseButton').classList.add('hidden');
    document.getElementById('nextButton').classList.add('hidden');
    return;
  }
  if (phase === 'roundTitle') {
    renderRoundTitle(latestState.round);
    updateButtons(latestState);
    return;
  }
  if (phase === 'leaderboard') {
    showScreen('leaderboard');
    renderRanking(document.getElementById('leaderboardList'), latestState.leaderboard);
    updateButtons(latestState);
    return;
  }
  if (latestState.question) {
    renderQuestion(latestState);
  }
}

// The title card at the start of a round.
function renderRoundTitle(round) {
  showScreen('round');
  document.getElementById('roundLabel').textContent = `ROUND ${round.number} OF ${round.totalRounds}`;
  document.getElementById('roundTitle').textContent = '🎄 ' + round.title;
  const plural = round.questionCount === 1 ? 'question' : 'questions';
  document.getElementById('roundInfo').textContent = `${round.questionCount} ${plural}`;
  document.getElementById('roundDouble').classList.toggle('hidden', !round.double);
}

// Build an avatar: the selfie with the emoji as a small badge.
function makeAvatar(player) {
  const avatar = document.createElement('span');
  avatar.className = 'avatar';
  const photo = document.createElement('img');
  photo.src = player.photoUrl;
  photo.alt = '';
  const badge = document.createElement('span');
  badge.className = 'badge';
  badge.textContent = player.emoji;
  avatar.append(photo, badge);
  return avatar;
}

// A team photo as a small rectangle (or 👥 if the team has none).
function makeTeamPicture(team) {
  if (!team.photoUrl) {
    const icon = document.createElement('span');
    icon.className = 'team-pic';
    icon.textContent = '👥';
    return icon;
  }
  const photo = document.createElement('img');
  photo.className = 'team-pic';
  photo.src = team.photoUrl;
  photo.alt = '';
  return photo;
}

// Fill a list with rows: rank · selfie (or team photo) · name · points · ↑↓
function renderRanking(listEl, players) {
  listEl.innerHTML = '';
  for (const player of players) {
    const row = document.createElement('li');

    const rank = document.createElement('span');
    rank.className = 'rank';
    rank.textContent = player.rank;

    const who = document.createElement('span');
    who.className = 'who';
    who.textContent = player.name;

    const score = document.createElement('span');
    score.className = 'score';
    score.textContent = player.score.toLocaleString('en');

    const change = document.createElement('span');
    change.className = 'change';
    if (player.change > 0) { change.textContent = '▲ ' + player.change; change.classList.add('up'); }
    if (player.change < 0) { change.textContent = '▼ ' + -player.change; change.classList.add('down'); }

    row.append(rank, player.isTeam ? makeTeamPicture(player) : makeAvatar(player), who, score, change);
    listEl.appendChild(row);
  }
}

// One column per team: team photo, name, then the members (⭐ = captain).
function renderTeams() {
  const grid = document.getElementById('teamGrid');
  grid.innerHTML = '';
  for (const team of latestLobby.teams) {
    const column = document.createElement('div');
    column.className = 'team-col' + (team.ready ? ' ready' : '');
    // The team photo, or a placeholder until the captain sends it.
    let photo;
    if (team.photoUrl) {
      photo = document.createElement('img');
      photo.src = team.photoUrl;
      photo.alt = '';
    } else {
      photo = document.createElement('div');
      photo.textContent = `📸 Waiting for ${team.captainName}…`;
    }
    photo.className = 'team-photo';
    const title = document.createElement('h3');
    title.textContent = team.name || 'Name coming…';
    const list = document.createElement('ul');
    for (const memberName of team.members) {
      const player = latestLobby.players.find((p) => p.name === memberName);
      const item = document.createElement('li');
      const name = document.createElement('span');
      name.textContent = memberName + (memberName === team.captainName ? ' ⭐' : '');
      item.append(makeAvatar(player), name);
      if (!player.connected) item.classList.add('offline');
      list.appendChild(item);
    }
    column.append(photo, title, list);
    grid.appendChild(column);
  }
}

function renderLobby() {
  showScreen('lobby');
  const players = latestLobby.players;
  const teamMode = latestLobby.mode === 'teams';
  const teamsMade = latestLobby.teams.length > 0;
  document.getElementById('playerCount').textContent = players.length;

  // Team mode: first "Make teams", then Start. After that the button reshuffles.
  const makeTeamsButton = document.getElementById('makeTeamsButton');
  makeTeamsButton.classList.toggle('hidden', !teamMode);
  makeTeamsButton.textContent = teamsMade ? '🔀 Reshuffle' : `🎲 Make ${latestLobby.teamCount} teams`;
  makeTeamsButton.disabled = players.length < latestLobby.teamCount;
  // In team mode every team needs its photo (and name) before Start.
  const readyCount = latestLobby.teams.filter((team) => team.ready).length;
  const allReady = readyCount === latestLobby.teams.length;
  document.getElementById('startButton').disabled = players.length === 0 || (teamMode && (!teamsMade || !allReady));
  const teamStatus = document.getElementById('teamStatus');
  teamStatus.classList.toggle('hidden', !teamsMade);
  teamStatus.textContent = allReady
    ? `✅ All ${latestLobby.teams.length} teams are ready!`
    : `📸 ${readyCount} / ${latestLobby.teams.length} teams ready – captains, take your team photo!`;

  // Show the teams in columns, or everyone in one list.
  document.getElementById('playerList').classList.toggle('hidden', teamsMade);
  document.getElementById('teamGrid').classList.toggle('hidden', !teamsMade);
  if (teamsMade) renderTeams();
  document.getElementById('quizInfo').textContent =
    `📝 ${latestLobby.quizName} · ${latestLobby.quizQuestionCount} questions`;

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

let shownQuestionNumber = 0; // to restart the reading-bar animation only once per question

function renderQuestion(state) {
  showScreen('question');
  document.getElementById('questionNumber').textContent =
    `Round ${state.round.number}: ${state.round.title} · Question ${state.questionNumber} / ${state.totalQuestions}`;
  document.getElementById('questionDouble').classList.toggle('hidden', !state.round.double);
  document.getElementById('questionText').textContent = state.question;
  showQuestionImage(document.getElementById('questionImage'), state.imageUrl);

  // Reading time: a shrinking bar, no answers yet.
  const readingBar = document.getElementById('readingBar');
  readingBar.classList.toggle('hidden', state.phase !== 'reading');
  if (state.phase === 'reading' && shownQuestionNumber !== state.questionNumber) {
    // Restart the CSS animation by removing and re-adding the element's class.
    readingBar.classList.remove('reading-bar');
    void readingBar.offsetWidth; // forces the browser to notice the change
    readingBar.classList.add('reading-bar');
    readingBar.style.animationDuration = state.readingTimeMs + 'ms'; // follows the admin setting
  }
  shownQuestionNumber = state.questionNumber;

  // The four answers. In the reveal, the right one is outlined and gets a ✓.
  const revealing = state.phase === 'reveal';
  const answersEl = document.getElementById('answers');
  answersEl.innerHTML = '';
  if (state.answers) {
    state.answers.forEach((text, index) => {
      const box = document.createElement('div');
      box.className = `answer answer-${index}`;
      if (revealing) box.classList.add(index === state.correct ? 'right' : 'wrong');
      const letter = document.createElement('span');
      letter.className = 'letter';
      letter.textContent = LETTERS[index];
      const label = document.createElement('span');
      label.textContent = text;
      box.append(letter, label);
      if (revealing && index === state.correct) {
        const tick = document.createElement('span');
        tick.className = 'tick';
        tick.textContent = '✓';
        box.appendChild(tick);
      }
      answersEl.appendChild(box);
    });
  }
  renderChart(state);
  renderTeamResults(state);
  renderVote(state);

  // Status line under the answers.
  const verb = state.type === 'vote' ? 'voted' : 'answered';
  const answered = `${state.answeredCount} / ${state.playerCount} ${verb}`;
  let status = '';
  if (state.phase === 'reading') status = 'Get ready…';
  if (state.phase === 'answering') status = state.paused ? `⏸ Paused – ${answered}` : answered;
  if (state.phase === 'reveal') status = '';
  document.getElementById('statusLine').textContent = status;

  updateButtons(state);
  updateTimer();
}

// The anonymous bar chart: empty bars first, then ~2 s later they grow.
let chartShownFor = 0; // question number the chart was last built for

function renderChart(state) {
  const chart = document.getElementById('chart');
  if (state.phase !== 'reveal' || state.type !== 'quiz') {
    chart.classList.add('hidden');
    return;
  }
  if (chartShownFor === state.questionNumber) return; // already built, keep the animation
  chartShownFor = state.questionNumber;

  chart.innerHTML = '';
  chart.classList.remove('hidden', 'grown');
  const most = Math.max(1, ...state.counts);
  const fills = [];
  state.counts.forEach((count, index) => {
    const bar = document.createElement('div');
    bar.className = 'bar';
    const label = document.createElement('span');
    label.className = 'bar-count';
    label.textContent = count;
    const fill = document.createElement('div');
    fill.className = `fill answer-${index}`;
    bar.append(label, fill);
    chart.appendChild(bar);
    fills.push({ fill, height: (count / most) * 75 + '%' });
  });
  // Wait 2 s so everyone first sees which answer is right, then grow the bars.
  setTimeout(() => {
    for (const { fill, height } of fills) fill.style.height = height;
    chart.classList.add('grown');
  }, 2000);
}

// Team mode reveal: one card per team with its answer, agreement and points.
let teamResultsShownFor = 0;

function renderTeamResults(state) {
  const box = document.getElementById('teamResults');
  if (state.phase !== 'reveal' || !state.teamResults) {
    box.classList.add('hidden');
    return;
  }
  if (teamResultsShownFor === state.questionNumber) return;
  teamResultsShownFor = state.questionNumber;

  box.innerHTML = '';
  box.classList.remove('hidden', 'shown');
  for (const team of state.teamResults) {
    const card = document.createElement('div');
    card.className = 'team-result ' + (team.points > 0 ? 'good' : 'bad');
    const name = document.createElement('div');
    name.className = 'team-result-name';
    name.textContent = team.name;
    const detail = document.createElement('div');
    if (team.tie) detail.textContent = `🤝 Tie ${team.agreed}–${team.agreed}`;
    else if (team.answer === null) detail.textContent = '⏰ No answer';
    else detail.textContent = `${LETTERS[team.answer]} ${team.answer === state.correct ? '✓' : '✗'} · ${team.agreed}/${team.size} agreed`;
    const points = document.createElement('div');
    points.className = 'team-result-points';
    points.textContent = team.points > 0 ? '+' + team.points.toLocaleString('en') : '0';
    card.append(makeTeamPicture(team), name, detail, points);
    box.appendChild(card);
  }
  // Appear together with the bar chart, 2 s after the right answer.
  setTimeout(() => box.classList.add('shown'), 2000);
}

// Most Likely To: a wall of faces while voting, a ranked bar chart in the reveal.
function renderVote(state) {
  const wall = document.getElementById('voteWall');
  const results = document.getElementById('voteResults');
  const isVote = state.type === 'vote';
  wall.classList.toggle('hidden', !(isVote && state.phase === 'answering'));
  results.classList.toggle('hidden', !(isVote && state.phase === 'reveal'));
  if (!isVote) return;

  if (state.phase === 'answering') {
    wall.innerHTML = '';
    for (const choice of state.choices) {
      const figure = document.createElement('figure');
      const name = document.createElement('figcaption');
      name.textContent = choice.name;
      figure.append(makeAvatar(choice), name);
      wall.appendChild(figure);
    }
  }

  if (state.phase === 'reveal') {
    results.innerHTML = '';
    if (state.voteResults.length === 0) {
      const empty = document.createElement('li');
      empty.textContent = 'Nobody voted 🤷';
      results.appendChild(empty);
    }
    const most = Math.max(1, ...state.voteResults.map((r) => r.votes));
    for (const result of state.voteResults) {
      const row = document.createElement('li');
      if (result.winner) row.classList.add('winner');

      const who = document.createElement('span');
      who.className = 'who';
      who.textContent = (result.winner ? '🏆 ' : '') + result.name;

      const track = document.createElement('div');
      track.className = 'track';
      const bar = document.createElement('div');
      bar.className = 'bar';
      bar.style.width = (result.votes / most) * 100 + '%';
      track.appendChild(bar);

      const votes = document.createElement('span');
      votes.className = 'votes';
      votes.textContent = result.votes + (result.votes === 1 ? ' vote' : ' votes');

      row.append(makeAvatar(result), who, track, votes);
      results.appendChild(row);
    }
  }
}

function updateButtons(state) {
  const pauseButton = document.getElementById('pauseButton');
  pauseButton.classList.toggle('hidden', state.phase === 'leaderboard' || state.phase === 'roundTitle');
  pauseButton.disabled = state.phase !== 'answering';
  pauseButton.textContent = state.paused ? '▶ Resume' : '⏸ Pause';

  const nextButton = document.getElementById('nextButton');
  nextButton.classList.remove('hidden');
  nextButton.disabled = !['reveal', 'leaderboard', 'roundTitle'].includes(state.phase);
  if (state.phase === 'roundTitle') nextButton.textContent = 'Start round ▶';
  else if (state.phase === 'leaderboard') nextButton.textContent = state.nextStartsNewRound ? 'Next round ▶' : 'Next question ▶';
  else if (state.isLastQuestion) nextButton.textContent = 'Final ranking 🏁';
  else nextButton.textContent = 'Leaderboard ▶';
}

// The countdown is redrawn 5 times per second from our local deadline.
function updateTimer() {
  const timerEl = document.getElementById('timer');
  const state = latestState;
  if (!state || state.phase !== 'answering') {
    timerEl.textContent = '';
    return;
  }
  const msLeft = state.paused ? state.remainingMs : Math.max(0, localDeadline - Date.now());
  timerEl.textContent = Math.ceil(msLeft / 1000);
}
setInterval(updateTimer, 200);

// ---------- Buttons ----------

function showControlError(result) {
  document.getElementById('controlError').textContent = result.ok ? '' : result.error;
}

document.getElementById('startButton').addEventListener('click', () => {
  socket.emit('startGame', (result) => {
    document.getElementById('startError').textContent = result.ok ? '' : result.error;
  });
});

document.getElementById('makeTeamsButton').addEventListener('click', () => {
  socket.emit('makeTeams', (result) => {
    document.getElementById('startError').textContent = result.ok ? '' : result.error;
  });
});

document.getElementById('nextButton').addEventListener('click', () => {
  socket.emit('next', showControlError);
});

document.getElementById('pauseButton').addEventListener('click', () => {
  const action = latestState && latestState.paused ? 'resume' : 'pause';
  socket.emit(action, showControlError);
});

document.getElementById('resetButton').addEventListener('click', () => {
  if (confirm('Start a new game? All players will have to join again.')) {
    socket.emit('resetGame', () => {});
  }
});

// ---------- Players panel (remove a player) ----------

let playersPanelOpen = false;

for (const button of document.querySelectorAll('.players-button')) {
  button.addEventListener('click', () => {
    playersPanelOpen = !playersPanelOpen;
    render();
  });
}
document.getElementById('closePlayersButton').addEventListener('click', () => {
  playersPanelOpen = false;
  render();
});

// Everyone A–Z: online/offline, their team, and a Remove button.
function renderPlayersPanel() {
  const panel = document.getElementById('playersPanel');
  panel.classList.toggle('hidden', !playersPanelOpen);
  if (!playersPanelOpen) return;
  const list = document.getElementById('playersPanelList');
  list.innerHTML = '';
  const players = [...latestLobby.players].sort((a, b) => a.name.localeCompare(b.name));
  if (players.length === 0) list.textContent = 'Nobody has joined yet.';
  for (const player of players) {
    const item = document.createElement('li');
    const who = document.createElement('span');
    who.className = 'who';
    who.textContent = player.name;
    const details = document.createElement('small');
    const team = player.team !== null && latestLobby.teams[player.team];
    details.textContent = (player.connected ? '🟢 online' : '⚪ offline') + (team ? ' · ' + (team.name || `team ${player.team + 1}`) : '');
    who.appendChild(details);
    const remove = document.createElement('button');
    remove.className = 'remove';
    remove.textContent = 'Remove';
    remove.addEventListener('click', () => removePlayer(player.name));
    item.append(makeAvatar(player), who, remove);
    list.appendChild(item);
  }
}

function removePlayer(name) {
  if (!confirm(`Remove ${name} from the game? Their points are gone and their phone is sent out.`)) return;
  socket.emit('removePlayer', name, (result) => {
    document.getElementById('removeError').textContent = result.ok ? '' : result.error;
  });
}

// Show the question's picture, or hide the <img> when the question has none.
function showQuestionImage(img, url) {
  img.classList.toggle('hidden', !url);
  // Only change src when it's a new picture, so it doesn't flicker on every update.
  if (url && img.getAttribute('src') !== url) img.src = url;
}
