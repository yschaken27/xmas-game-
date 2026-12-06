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

  // The admin's picture only in the lobby; the questions keep the plain green.
  document.body.classList.toggle('with-picture', lobbyPictureLoaded && latestLobby.phase === 'lobby');
  if (latestLobby.phase === 'lobby') {
    hostControls.classList.add('hidden');
    renderLobby();
    return;
  }

  hostControls.classList.remove('hidden');
  if (!latestState) return;
  const phase = latestState.phase;
  if (phase !== 'finished') finalShown = false; // a next game gets confetti again
  if (phase === 'finished') {
    showScreen('finished');
    const finalList = document.getElementById('finalList');
    renderRanking(finalList, latestState.ranking, true);
    // Many players → smaller rows so everyone fits on the TV.
    finalList.classList.toggle('compact', latestState.ranking.length > 8);
    if (!finalShown) {
      finalShown = true;
      revealFinalRanking(finalList);
    }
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
    const list = document.getElementById('leaderboardList');
    renderRanking(list, latestState.leaderboard);
    // Slide everyone from their old place to the new one, once per leaderboard.
    if (leaderboardAnimatedFor !== latestState.questionNumber) {
      leaderboardAnimatedFor = latestState.questionNumber;
      slideToNewPlaces(list, latestState.leaderboard);
    }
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
const MEDALS = { 1: '🥇', 2: '🥈', 3: '🥉' };

// withMedals: the final ranking shows 🥇🥈🥉 instead of 1, 2, 3.
function renderRanking(listEl, players, withMedals = false) {
  listEl.innerHTML = '';
  for (const player of players) {
    const row = document.createElement('li');

    const rank = document.createElement('span');
    rank.className = 'rank';
    rank.textContent = player.rank;
    if (withMedals && MEDALS[player.rank]) {
      rank.textContent = MEDALS[player.rank];
      rank.classList.add('medal');
    }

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

let voteResultsShownFor = 0;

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

  // Build the result bars only once per question, so they grow just once.
  if (state.phase === 'reveal' && voteResultsShownFor !== state.questionNumber) {
    voteResultsShownFor = state.questionNumber;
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
      bar.style.width = '0';
      // A moment later: the real width, so the CSS transition makes it grow.
      setTimeout(() => { bar.style.width = (result.votes / most) * 100 + '%'; }, 50);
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

// ---------- Animations (step 16) ----------

let leaderboardAnimatedFor = 0;
let finalShown = false;

// The leaderboard: every row starts at its OLD place and slides to its new one.
// Old rank = new rank + change. We sort the rows by old rank to find which ROW
// each one was on before (people who shared a rank get neighbouring rows, so
// nobody starts on top of someone else).
function slideToNewPlaces(list, rows) {
  const items = [...list.children];
  if (items.length < 2) return;
  const rowStep = items[1].offsetTop - items[0].offsetTop; // height of one row incl. gap
  const newIndexes = rows.map((row, i) => i);
  const oldOrder = [...newIndexes].sort((a, b) =>
    (rows[a].rank + (rows[a].change || 0)) - (rows[b].rank + (rows[b].change || 0)) || a - b);
  items.forEach((item, i) => {
    const oldRow = oldOrder.indexOf(i); // where this row was before
    item.style.transition = 'none';
    item.style.transform = `translateY(${(oldRow - i) * rowStep}px)`;
  });
  // Show the old order for a moment, then let everybody slide.
  setTimeout(() => {
    for (const item of items) {
      item.style.transition = 'transform 1.2s ease-in-out';
      item.style.transform = '';
    }
  }, 700);
}

// The final ranking: rows appear one by one from LAST place up to the winner,
// then confetti.
function revealFinalRanking(list) {
  const items = [...list.children];
  const step = Math.min(0.4, 4 / items.length); // ~4 s in total, at most 0.4 s per row
  items.forEach((item, i) => {
    item.classList.add('pop-in');
    item.style.animationDelay = (items.length - 1 - i) * step + 's';
  });
  setTimeout(launchConfetti, (items.length * step + 0.3) * 1000);
}

// 🎉 150 little paper rectangles falling and spinning. Plain HTML + CSS:
// each piece gets a random colour, position, speed, drift and spin.
const CONFETTI_COLOURS = ['#e8c252', '#c0392b', '#1e8449', '#fdf6e3', '#2471a3'];

function launchConfetti() {
  for (let i = 0; i < 150; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti';
    piece.style.left = Math.random() * 100 + 'vw';
    piece.style.background = CONFETTI_COLOURS[i % CONFETTI_COLOURS.length];
    piece.style.animationDuration = 3 + Math.random() * 3 + 's';
    piece.style.animationDelay = Math.random() * 1.5 + 's';
    piece.style.setProperty('--drift', (Math.random() * 200 - 100) + 'px');
    piece.style.setProperty('--spin', (Math.random() * 1440 - 720) + 'deg');
    document.body.appendChild(piece);
    // Remove it once it has fallen out of view, to keep the page light.
    setTimeout(() => piece.remove(), 8000);
  }
}

// ❄️ Falling snow on the TV: 40 flakes with random size, place, speed and drift.
function makeSnow() {
  const layer = document.createElement('div');
  layer.className = 'snow';
  for (let i = 0; i < 40; i++) {
    const flake = document.createElement('span');
    flake.className = 'flake';
    flake.textContent = '❄';
    flake.style.left = Math.random() * 100 + 'vw';
    flake.style.fontSize = 0.6 + Math.random() * 1.2 + 'rem';
    flake.style.animationDuration = 8 + Math.random() * 10 + 's';
    // A negative delay: the flake starts halfway through its fall, so the
    // screen is full of snow straight away instead of it all starting at the top.
    flake.style.animationDelay = -Math.random() * 18 + 's';
    flake.style.setProperty('--drift', (Math.random() * 120 - 60) + 'px');
    layer.appendChild(flake);
  }
  document.body.prepend(layer);
}
makeSnow();

// ---------- Lobby picture (chosen on the admin page) ----------
// Stored in this laptop's browser (IndexedDB), so it survives server restarts.
let lobbyPictureLoaded = false;

async function loadLobbyPicture() {
  const picture = await getMedia('lobbyPicture').catch(() => null);
  if (picture) document.body.style.setProperty('--lobby-picture', `url(${picture.dataUrl})`);
  lobbyPictureLoaded = Boolean(picture);
  render();
}
loadLobbyPicture();
