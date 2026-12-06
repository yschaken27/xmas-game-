// storage.js – saving quizzes in this browser (IndexedDB).
//
// IndexedDB is a small database built into every browser. Unlike the server's
// memory it survives restarts, so quizzes made days before the party are safe.
// Its own way of working is clunky (lots of "onsuccess" callbacks), so these
// helpers wrap it in Promises: you can simply write `await getAllQuizzes()`.
//
// Each quiz is stored as one object: { id, name, rounds: [...], updatedAt }.
// The game backup (step 15) lives in a second store, as two objects:
// { id: 'base', … } and { id: 'progress', … }.

const DB_NAME = 'xmas-quiz';
const DB_VERSION = 3; // 2 = the "backups" store was added, 3 = the "media" store
const STORE = 'quizzes';
const BACKUP_STORE = 'backups';
const MEDIA_STORE = 'media'; // lobby picture { id: 'lobbyPicture', dataUrl, name } and music { id: 'lobbyMusic' / 'questionMusic', blob, name }

// Open (or the very first time: create) the database.
function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    // Runs only when the database is new (or DB_VERSION goes up):
    // create a "store" (like a table) where each quiz is found by its id.
    // An existing database from version 1 only gets the new store.
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'id' });
      if (!db.objectStoreNames.contains(BACKUP_STORE)) db.createObjectStore(BACKUP_STORE, { keyPath: 'id' });
      if (!db.objectStoreNames.contains(MEDIA_STORE)) db.createObjectStore(MEDIA_STORE, { keyPath: 'id' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// Run one action on a store (default: the quizzes) and wait for it to finish.
async function useStore(mode, action, storeName = STORE) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, mode);
    const request = action(transaction.objectStore(storeName));
    transaction.oncomplete = () => resolve(request.result);
    transaction.onerror = () => reject(transaction.error);
  });
}

function getAllQuizzes() {
  return useStore('readonly', (store) => store.getAll());
}

function saveQuizToBrowser(quiz) {
  return useStore('readwrite', (store) => store.put(quiz)); // put = add or replace
}

function deleteQuizFromBrowser(id) {
  return useStore('readwrite', (store) => store.delete(id));
}

// ---------- Game backup ----------

function saveBackupPart(part) {
  return useStore('readwrite', (store) => store.put(part), BACKUP_STORE);
}

// Returns { base, progress } (either may be undefined if never saved).
async function getBackup() {
  const base = await useStore('readonly', (store) => store.get('base'), BACKUP_STORE);
  const progress = await useStore('readonly', (store) => store.get('progress'), BACKUP_STORE);
  return { base, progress };
}

// ---------- Media: lobby picture, music ----------

function saveMedia(item) {
  return useStore('readwrite', (store) => store.put(item), MEDIA_STORE);
}

function getMedia(id) {
  return useStore('readonly', (store) => store.get(id), MEDIA_STORE);
}

function deleteMedia(id) {
  return useStore('readwrite', (store) => store.delete(id), MEDIA_STORE);
}
