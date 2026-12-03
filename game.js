// game.js – the game's state and rules.
// No Socket.IO code in here: this file only knows about players and phases.
// server.js calls these functions and sends the results to the browsers.

const crypto = require('crypto');

// The emoji a player can choose from when joining.
const EMOJIS = ['🎅', '🤶', '🦌', '⛄', '🎄', '🎁', '🍪', '🔔', '⭐', '❄️', '🧦', '🍷'];
const MAX_NAME_LENGTH = 20;

// The whole game lives in this one object, in the server's memory.
const game = {
  phase: 'lobby', // 'lobby' = people can join, 'started' = lobby closed
  players: [],    // { id, name, emoji, connected, socketId }
};

function findPlayerById(id) {
  return game.players.find((player) => player.id === id);
}

// "Tom" and "tom " count as the same name.
function isNameTaken(name) {
  const wanted = name.toLowerCase();
  return game.players.some((player) => player.name.toLowerCase() === wanted);
}

// Try to add a new player. Returns { player } on success or { error } if not allowed.
function addPlayer(name, emoji) {
  if (game.phase !== 'lobby') {
    return { error: 'The quiz has already started – joining is closed.' };
  }
  if (typeof name !== 'string' || name.trim() === '') {
    return { error: 'Please enter your name.' };
  }
  name = name.trim();
  if (name.length > MAX_NAME_LENGTH) {
    return { error: `Names can be at most ${MAX_NAME_LENGTH} characters.` };
  }
  if (!EMOJIS.includes(emoji)) {
    return { error: 'Please pick an emoji.' };
  }
  if (isNameTaken(name)) {
    return { error: `"${name}" is already taken – try another name.` };
  }

  const player = {
    // A long random id. It works like a secret key: whoever has it IS this player,
    // so we never send ids to other people's screens.
    id: crypto.randomUUID(),
    name: name,
    emoji: emoji,
    connected: true,
    socketId: null,
  };
  game.players.push(player);
  return { player: player };
}

function startGame() {
  if (game.phase !== 'lobby') {
    return { error: 'The game has already started.' };
  }
  if (game.players.length === 0) {
    return { error: 'Wait until at least one player has joined.' };
  }
  game.phase = 'started';
  return {};
}

// Back to an empty lobby (used for testing between games).
function resetGame() {
  game.phase = 'lobby';
  game.players = [];
}

// What everyone may see about the players: no ids, no socket details.
function publicLobby() {
  return {
    phase: game.phase,
    players: game.players.map((player) => ({
      name: player.name,
      emoji: player.emoji,
      connected: player.connected,
    })),
  };
}

module.exports = {
  EMOJIS,
  MAX_NAME_LENGTH,
  game,
  findPlayerById,
  addPlayer,
  startGame,
  resetGame,
  publicLobby,
};
