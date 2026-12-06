// play.js – runs in each phone's browser.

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

// Must match the list in game.js (the server checks it again anyway).
const EMOJIS = ['🎅', '🤶', '🦌', '⛄', '🎄', '🎁', '🍪', '🔔', '⭐', '❄️', '🧦', '🍷'];

const screens = {
  join: document.getElementById('joinScreen'),
  waiting: document.getElementById('waitingScreen'),
  round: document.getElementById('roundScreen'),
  question: document.getElementById('questionScreen'),
  leaderboard: document.getElementById('leaderboardScreen'),
  finished: document.getElementById('finishedScreen'),
  closed: document.getElementById('closedScreen'),
  rejoin: document.getElementById('rejoinScreen'),
};

let me = null;              // { name, emoji } once joined
let phase = 'lobby';        // latest phase from the server
let chosenEmoji = null;
let selfieDataUrl = null;   // the shrunk selfie, ready to send
let ready = false;          // true once we know whether we're a returning player
let latestState = null;     // the latest gameState from the server
let latestLobby = null;     // the latest lobbyUpdate (players, teams)
let localDeadline = 0;      // when answering ends, in THIS phone's clock

const LETTERS = ['A ▲', 'B ◆', 'C ●', 'D ■'];

function showScreen(name) {
  for (const key in screens) {
    screens[key].classList.toggle('hidden', key !== name);
  }
}

// Decide which screen fits the current situation.
// How long the TV's podium show takes until the winner appears (host.js).
const PODIUM_SHOW_MS = 11500;
let finishedSeenAt = null; // when this phone first saw the final ranking

function render() {
  if (!ready) return; // avoid flashing the join form while we check our saved id
  // After a restore: players who haven't come back yet can tap their name.
  if (!me && latestLobby && latestLobby.unclaimed.length > 0 && !joiningAsNew) {
    renderRejoin();
    return;
  }
  if (!me) {
    document.getElementById('closedText').textContent = wasRemoved
      ? 'The host removed you from this game. 👋 Ask the host if that was a mistake.'
      : 'Joining is closed for this game. 🎄';
    showScreen(phase === 'lobby' ? 'join' : 'closed');
    return;
  }
  if (phase === 'lobby') {
    document.getElementById('myEmoji').textContent = me.emoji;
    document.getElementById('mySelfie').src = me.photoUrl;
    document.getElementById('myName').textContent = me.name;
    renderMyTeam();
    showScreen('waiting');
    return;
  }
  if (latestState && latestState.phase === 'finished') {
    showScreen('finished');
    // The TV first shows the podium (3rd → 2nd → 1st). Wait until the winner
    // is on the TV before showing your place, so the phone doesn't spoil it.
    if (!finishedSeenAt) {
      finishedSeenAt = Date.now();
      setTimeout(render, PODIUM_SHOW_MS);
    }
    if (Date.now() - finishedSeenAt < PODIUM_SHOW_MS) {
      document.getElementById('finalRank').textContent = '🥁';
      document.getElementById('finalScore').textContent = 'Look at the TV…';
      return;
    }
    const result = latestState.myResult;
    const team = result && result.team;
    document.getElementById('finalRank').textContent = result ? place(team ? team.rank : result.rank) : '';
    if (!result) document.getElementById('finalScore').textContent = '';
    else if (team) document.getElementById('finalScore').textContent =
      `${team.name}: ${team.score.toLocaleString('en')} points – out of ${team.teamCount} teams`;
    else document.getElementById('finalScore').textContent =
      `${result.score.toLocaleString('en')} points – out of ${result.playerCount} players`;
    return;
  }
  if (latestState && latestState.phase === 'roundTitle') {
    const round = latestState.round;
    showScreen('round');
    document.getElementById('roundLabel').textContent = `ROUND ${round.number} OF ${round.totalRounds}`;
    document.getElementById('roundTitle').textContent = '🎄 ' + round.title;
    document.getElementById('roundInfo').textContent =
      `${round.questionCount} ${round.questionCount === 1 ? 'question' : 'questions'} – get ready!`;
    document.getElementById('roundDouble').classList.toggle('hidden', !round.double);
    return;
  }
  if (latestState && latestState.phase === 'leaderboard') {
    showScreen('leaderboard');
    const result = latestState.myResult;
    const team = result && result.team;
    // Team mode: the TEAM's place and points.
    document.getElementById('lbTitle').textContent = team ? `🏆 ${team.name}` : '🏆 Your place';
    document.getElementById('lbRank').textContent = result ? place(team ? team.rank : result.rank) : '';
    document.getElementById('lbScore').textContent = result
      ? `${(team ? team.score : result.score).toLocaleString('en')} points` : '';
    return;
  }
  if (latestState && latestState.question) {
    renderQuestion(latestState);
  }
}

// ---------- Question screen ----------

let shownQuestionNumber = 0;

function renderQuestion(state) {
  showScreen('question');
  document.getElementById('qNumber').textContent = `Question ${state.questionNumber} / ${state.totalQuestions}`;
  document.getElementById('qText').textContent = state.question;
  showQuestionImage(document.getElementById('qImage'), state.imageUrl);
  document.getElementById('qRound').textContent = `Round ${state.round.number}: ${state.round.title}`;
  document.getElementById('qDouble').classList.toggle('hidden', !state.round.double);

  const readingBar = document.getElementById('qReadingBar');
  readingBar.classList.toggle('hidden', state.phase !== 'reading');
  if (state.phase === 'reading' && shownQuestionNumber !== state.questionNumber) {
    readingBar.classList.remove('reading-bar');
    void readingBar.offsetWidth; // restart the animation
    readingBar.classList.add('reading-bar');
    readingBar.style.animationDuration = state.readingTimeMs + 'ms'; // follows the admin setting
  }
  shownQuestionNumber = state.questionNumber;

  const buttonsEl = document.getElementById('answerButtons');
  buttonsEl.innerHTML = '';
  const isVote = state.type === 'vote';
  // The same box holds 4 answer buttons (quiz) or a grid of faces (vote).
  buttonsEl.className = isVote ? 'vote-grid' : 'answer-buttons';
  const alreadyAnswered = state.myAnswer !== null && state.myAnswer !== undefined;
  const canAnswer = state.phase === 'answering' && !state.paused && !alreadyAnswered;
  if (isVote && state.choices) {
    // In the reveal, the winner(s) get a gold background.
    const winners = (state.voteResults || []).filter((r) => r.winner).map((r) => r.photoId);
    for (const choice of state.choices) {
      const button = document.createElement('button');
      const photo = document.createElement('img');
      photo.src = choice.photoUrl;
      photo.alt = '';
      const name = document.createElement('span');
      const isMe = me && choice.photoUrl === me.photoUrl;
      name.textContent = choice.emoji + ' ' + choice.name + (isMe ? ' (you)' : '');
      button.append(photo, name);
      button.disabled = !canAnswer;
      if (state.myAnswer === choice.photoId) button.classList.add('chosen');
      if (state.phase === 'reveal' && winners.includes(choice.photoId)) button.classList.add('right');
      button.addEventListener('click', () => sendAnswer(choice.photoId));
      buttonsEl.appendChild(button);
    }
  }
  if (!isVote && state.answers) {
    state.answers.forEach((text, index) => {
      const button = document.createElement('button');
      button.className = `answer-${index}`;
      const letter = document.createElement('b');
      letter.textContent = LETTERS[index];
      const label = document.createElement('span');
      label.textContent = text;
      button.append(letter, label);

      // Buttons only work while answering, not paused, and if we haven't answered yet.
      button.disabled = !canAnswer;
      if (state.myAnswer === index) button.classList.add('chosen');
      // In the reveal, the right answer is outlined too (the server only sends
      // "correct" after the question has ended).
      if (state.phase === 'reveal' && index === state.correct) button.classList.add('right');

      button.addEventListener('click', () => sendAnswer(index));
      buttonsEl.appendChild(button);
    });
  }

  let message = '';
  const answered = state.myAnswer !== null && state.myAnswer !== undefined;
  if (state.phase === 'reading') message = 'Get ready…';
  if (state.phase === 'answering') {
    if (answered) message = isVote ? '✅ Vote locked in!' : '✅ Answer locked in!';
    else if (state.paused) message = '⏸ Paused – wait a moment';
  }
  const messageEl = document.getElementById('qMessage');
  messageEl.classList.toggle('result', state.phase === 'reveal');
  let extra = '';
  if (state.phase === 'reveal' && state.myResult && state.myResult.team) {
    [message, extra] = teamRevealText(state.myResult, isVote);
  } else if (state.phase === 'reveal' && state.myResult) {
    const r = state.myResult;
    const rank = `you're ${place(r.rank)}`;
    if (isVote) {
      if (!r.answered) message = `⏰ You didn't vote – ${rank}`;
      else if (r.pickedWinner) message = `🏆 You picked the winner! +${r.points} – ${rank}`;
      else message = `You voted for ${r.votedFor}, the winner was ${r.winnerNames.join(' & ')} – ${rank}`;
      // Only how MANY votes you got, never who gave them.
      if (r.votesReceived === 0) extra = 'You got no votes';
      else if (r.votesReceived === 1) extra = 'You got 1 vote 👀';
      else extra = `You got ${r.votesReceived} votes 😳`;
    } else {
      if (!r.answered) message = `⏰ No answer – ${rank}`;
      else if (r.correct) message = `✅ Correct! +${r.points} – ${rank}`;
      else message = `❌ Wrong – ${rank}`;
    }
  }
  messageEl.textContent = message;
  document.getElementById('qExtra').textContent = extra;
  updateTimer();
}

// Team mode reveal: my own answer, then my team's result.
// e.g. "✅ You were right" + "The Elves: 3/4 agreed, +600 – team is 2nd"
function teamRevealText(r, isVote) {
  const team = r.team;
  const teamPlace = `team is ${place(team.rank)}`;
  if (isVote) {
    // Most Likely To is just for fun in team mode: no points.
    let message;
    if (!r.answered) message = "⏰ You didn't vote";
    else if (r.pickedWinner) message = '🏆 You picked the winner!';
    else message = `You voted for ${r.votedFor}, the winner was ${r.winnerNames.join(' & ')}`;
    const votes = r.votesReceived === 1 ? '1 vote 👀' : `${r.votesReceived} votes${r.votesReceived > 1 ? ' 😳' : ''}`;
    return [message, `You got ${votes} · just for fun, no points`];
  }
  let message;
  if (!r.answered) message = '⏰ You didn\'t answer';
  else if (r.correct) message = '✅ You were right';
  else message = '❌ You were wrong';
  let extra;
  if (team.tie) extra = `${team.name}: tie ${team.agreed}–${team.agreed}, no points – ${teamPlace}`;
  else if (team.answer === null) extra = `${team.name}: nobody answered – ${teamPlace}`;
  else if (team.points === 0) extra = `${team.name} went for ${LETTERS[team.answer]} ✗, no points – ${teamPlace}`;
  else extra = `${team.name}: ${team.agreed}/${team.size} agreed, +${team.points} – ${teamPlace}`;
  return [message, extra];
}

// 1 → "1st", 2 → "2nd", 3 → "3rd", 4 → "4th", 11 → "11th", 22 → "22nd" …
function place(rank) {
  const lastTwo = rank % 100;
  if (lastTwo >= 11 && lastTwo <= 13) return rank + 'th';
  const last = rank % 10;
  if (last === 1) return rank + 'st';
  if (last === 2) return rank + 'nd';
  if (last === 3) return rank + 'rd';
  return rank + 'th';
}

function sendAnswer(index) {
  socket.emit('answer', index, (result) => {
    if (!result.ok) {
      document.getElementById('qMessage').textContent = result.error;
      return;
    }
    // Show "locked in" straight away, without waiting for the next update.
    latestState.myAnswer = index;
    render();
  });
}

function updateTimer() {
  const timerEl = document.getElementById('qTimer');
  const state = latestState;
  if (!state || state.phase !== 'answering') {
    timerEl.textContent = '';
    return;
  }
  const msLeft = state.paused ? state.remainingMs : Math.max(0, localDeadline - Date.now());
  timerEl.textContent = '⏱ ' + Math.ceil(msLeft / 1000);
}
setInterval(updateTimer, 200);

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

// ---------- Team mode: my team + the captain's team photo ----------

const TEAM_PHOTO_WIDTH = 480;  // 4:3, like a normal camera photo
const TEAM_PHOTO_HEIGHT = 360;
let pendingTeamPhoto = null; // a team photo taken but not yet sent (captain only)
let myTeamKey = null;        // changes when a reshuffle gives me another team/captain

// Show my team, my captain, my teammates and the team photo on the waiting screen.
function renderMyTeam() {
  const box = document.getElementById('myTeam');
  const team = latestLobby && latestLobby.teams.find((t) => t.members.includes(me.name));
  box.classList.toggle('hidden', !team);
  if (!team) return;

  // After a reshuffle, forget an unsent photo and a half-typed name.
  const key = team.captainName + '|' + team.members.join(',');
  if (key !== myTeamKey) {
    myTeamKey = key;
    pendingTeamPhoto = null;
    document.getElementById('teamNameInput').value = '';
    document.getElementById('teamError').textContent = '';
  }

  const ownNames = latestLobby.teamNames === 'own';
  document.getElementById('myTeamName').textContent = `👥 ${team.name || 'Your team'}`;
  const isCaptain = team.captainName === me.name;
  document.getElementById('myCaptain').textContent = isCaptain ? "⭐ You're the captain!" : `Captain: ⭐ ${team.captainName}`;
  const others = team.members.filter((name) => name !== me.name);
  document.getElementById('myTeammates').textContent = others.length ? 'With: ' + others.join(', ') : '';

  // The photo: the one just taken (not sent yet) or the one on the server.
  const photo = document.getElementById('myTeamPhoto');
  const photoSrc = (isCaptain && pendingTeamPhoto) || team.photoUrl;
  photo.classList.toggle('hidden', !photoSrc);
  if (photoSrc && photo.getAttribute('src') !== photoSrc) photo.src = photoSrc;

  // What to do next, in words.
  let status = '';
  if (isCaptain && !team.ready) {
    status = ownNames ? 'Gather your team, take a group photo and choose a team name!' : 'Gather your team and take a group photo!';
  } else if (isCaptain) {
    status = '✅ Your team is ready! You can still change it until the quiz starts.';
  } else if (!team.ready) {
    status = `Waiting for ⭐ ${team.captainName} to take the team photo… 📸`;
  }
  document.getElementById('teamStatus').textContent = status;

  // The captain's buttons.
  document.getElementById('captainBox').classList.toggle('hidden', !isCaptain);
  if (!isCaptain) return;
  const nameInput = document.getElementById('teamNameInput');
  document.getElementById('teamNameRow').classList.toggle('hidden', !ownNames);
  // Fill in the saved name once (not while the captain is typing).
  if (ownNames && team.name && nameInput.value === '' && document.activeElement !== nameInput) {
    nameInput.value = team.name;
  }
  document.getElementById('teamPhotoButton').textContent = photoSrc ? '🔄 Retake photo' : '📸 Take team photo';
  // "Send" appears once there is something new to send.
  const nameChanged = ownNames && nameInput.value.trim() !== (team.name || '');
  document.getElementById('sendTeamButton').classList.toggle('hidden', !pendingTeamPhoto && !nameChanged);
}

document.getElementById('teamPhotoButton').addEventListener('click', () => {
  document.getElementById('teamPhotoInput').click();
});

// Same idea as the selfie, but a 4:3 rectangle instead of a square.
document.getElementById('teamPhotoInput').addEventListener('change', (event) => {
  const input = event.target;
  const file = input.files[0];
  if (!file) return;
  const image = new Image();
  image.onload = () => {
    // Cut the biggest 4:3 rectangle out of the middle of the photo.
    let width = image.width;
    let height = width * 3 / 4;
    if (height > image.height) {
      height = image.height;
      width = height * 4 / 3;
    }
    const left = (image.width - width) / 2;
    const top = (image.height - height) / 2;
    const canvas = document.createElement('canvas');
    canvas.width = TEAM_PHOTO_WIDTH;
    canvas.height = TEAM_PHOTO_HEIGHT;
    canvas.getContext('2d').drawImage(image, left, top, width, height, 0, 0, TEAM_PHOTO_WIDTH, TEAM_PHOTO_HEIGHT);
    pendingTeamPhoto = canvas.toDataURL('image/jpeg', 0.8);
    URL.revokeObjectURL(image.src);
    document.getElementById('teamError').textContent = '';
    renderMyTeam();
  };
  image.onerror = () => {
    document.getElementById('teamError').textContent = 'That photo could not be read – please try again.';
  };
  image.src = URL.createObjectURL(file);
  input.value = '';
});

// Typing a name may make the "Send" button appear.
document.getElementById('teamNameInput').addEventListener('input', () => renderMyTeam());

document.getElementById('sendTeamButton').addEventListener('click', () => {
  const button = document.getElementById('sendTeamButton');
  const errorEl = document.getElementById('teamError');
  const name = document.getElementById('teamNameInput').value;
  button.disabled = true; // no double sends while the photo uploads
  socket.emit('teamPhoto', { photo: pendingTeamPhoto, name: name }, (result) => {
    button.disabled = false;
    if (!result.ok) {
      errorEl.textContent = result.error;
      return;
    }
    errorEl.textContent = '';
    pendingTeamPhoto = null; // sent: from now on we show the server's copy
    document.activeElement.blur();
    renderMyTeam();
  });
});


socket.on('lobbyUpdate', (lobby) => {
  latestLobby = lobby;
  phase = lobby.phase;
  render();
});

socket.on('gameState', (state) => {
  latestState = state;
  if (state.phase !== 'finished') finishedSeenAt = null; // a new game later
  playPhoneSounds(state);
  localDeadline = Date.now() + state.remainingMs;
  render();
});

// ---------- After a restore: "tap your name" ----------

let joiningAsNew = false; // pressed "I'm new" (only possible in the lobby)

function renderRejoin() {
  showScreen('rejoin');
  document.getElementById('newPlayerButton').classList.toggle('hidden', phase !== 'lobby');
  const grid = document.getElementById('rejoinGrid');
  grid.innerHTML = '';
  for (const player of latestLobby.unclaimed) {
    const button = document.createElement('button');
    const photo = document.createElement('img');
    photo.src = player.photoUrl;
    photo.alt = '';
    const name = document.createElement('span');
    name.textContent = player.emoji + ' ' + player.name;
    button.append(photo, name);
    button.addEventListener('click', () => claim(player.name));
    grid.appendChild(button);
  }
}

function claim(name) {
  if (!confirm(`Are you ${name}?`)) return;
  socket.emit('claimPlayer', name, (result) => {
    if (!result.ok) {
      document.getElementById('rejoinError').textContent = result.error;
      return;
    }
    document.getElementById('rejoinError').textContent = '';
    localStorage.setItem('playerId', result.playerId); // automatic reconnects work again
    me = { name: result.name, emoji: result.emoji, photoUrl: result.photoUrl };
    wasRemoved = false;
    render();
  });
}

document.getElementById('newPlayerButton').addEventListener('click', () => {
  joiningAsNew = true;
  render();
});

// The host removed us: forget who we were.
let wasRemoved = false;
socket.on('removed', () => {
  localStorage.removeItem('playerId');
  me = null;
  wasRemoved = true;
  render();
});

// The host started a new game: forget who we were and show the join form.
socket.on('gameReset', () => {
  localStorage.removeItem('playerId');
  me = null;
  latestState = null;
  render();
});

// Show the question's picture, or hide the <img> when the question has none.
function showQuestionImage(img, url) {
  img.classList.toggle('hidden', !url);
  // Only change src when it's a new picture, so it doesn't flicker on every update.
  if (url && img.getAttribute('src') !== url) img.src = url;
}

// ---------- Sounds (step 17) ----------
// The sounds themselves are in sounds.js. Here we decide WHEN: once per
// question, so a reconnect or a second update doesn't play them twice.
let newQuestionSoundFor = null;
let resultSoundFor = null;

function playPhoneSounds(state) {
  if (!state.questionNumber) return;
  if (['reading', 'answering'].includes(state.phase) && newQuestionSoundFor !== state.questionNumber) {
    newQuestionSoundFor = state.questionNumber;
    playNewQuestion();
  }
  if (state.phase === 'reveal' && resultSoundFor !== state.questionNumber) {
    resultSoundFor = state.questionNumber;
    const result = state.myResult;
    if (!result) return;
    if (state.type === 'vote') {
      // Most Likely To has no right answer: only a happy sound for picking the winner.
      if (result.pickedWinner) playCorrect();
    } else if (result.correct) {
      playCorrect();
    } else {
      playWrong(); // wrong, or too late
    }
  }
}
