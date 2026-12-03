// game.js – the game's state and rules.
// No Socket.IO code in here: this file only knows about players and phases.
// server.js calls these functions and sends the results to the browsers.

const crypto = require('crypto');

// The emoji a player can choose from when joining.
const EMOJIS = ['🎅', '🤶', '🦌', '⛄', '🎄', '🎁', '🍪', '🔔', '⭐', '❄️', '🧦', '🍷'];
const MAX_NAME_LENGTH = 20;
// A shrunk 200×200 selfie is ~15 KB. Anything far bigger isn't from our join page.
const MAX_PHOTO_BYTES = 100 * 1024;

// The whole game lives in this one object, in the server's memory.
const game = {
  phase: 'lobby', // 'lobby' = people can join, 'started' = lobby closed
  players: [],    // { id, name, emoji, photo, photoId, connected, socketId }
};

function findPlayerById(id) {
  return game.players.find((player) => player.id === id);
}

// "Tom" and "tom " count as the same name.
function isNameTaken(name) {
  const wanted = name.toLowerCase();
  return game.players.some((player) => player.name.toLowerCase() === wanted);
}

// Check the selfie sent by the phone and turn it into raw image bytes.
// The phone sends it as a "data URL": text like "data:image/jpeg;base64,/9j/4AAQ…".
// Returns the bytes (a Buffer), or null if it isn't a valid small JPEG.
function decodePhoto(dataUrl) {
  const prefix = 'data:image/jpeg;base64,';
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith(prefix)) return null;
  const bytes = Buffer.from(dataUrl.slice(prefix.length), 'base64');
  if (bytes.length === 0 || bytes.length > MAX_PHOTO_BYTES) return null;
  // Every JPEG file starts with the bytes FF D8 FF.
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) return null;
  return bytes;
}

function findPlayerByPhotoId(photoId) {
  return game.players.find((player) => player.photoId === photoId);
}

// Try to add a new player. Returns { player } on success or { error } if not allowed.
function addPlayer(name, emoji, photoDataUrl) {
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
  const photo = decodePhoto(photoDataUrl);
  if (!photo) {
    return { error: 'Please take a selfie first.' };
  }

  const player = {
    // A long random id. It works like a secret key: whoever has it IS this player,
    // so we never send ids to other people's screens.
    id: crypto.randomUUID(),
    name: name,
    emoji: emoji,
    photo: photo,                   // the selfie's bytes, kept in memory
    // A SEPARATE random id for the photo's web address (/photos/<photoId>).
    // It's safe to share, unlike the player id.
    photoId: crypto.randomUUID(),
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

function photoUrl(player) {
  return '/photos/' + player.photoId;
}

// What everyone may see about the players: no ids, no socket details.
function publicLobby() {
  return {
    phase: game.phase,
    players: game.players.map((player) => ({
      name: player.name,
      emoji: player.emoji,
      photoUrl: photoUrl(player),
      connected: player.connected,
    })),
  };
}

module.exports = {
  EMOJIS,
  MAX_NAME_LENGTH,
  game,
  findPlayerById,
  findPlayerByPhotoId,
  photoUrl,
  addPlayer,
  startGame,
  resetGame,
  publicLobby,
};
