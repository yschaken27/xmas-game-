// storage.js – saving quizzes in this browser (IndexedDB).
//
// IndexedDB is a small database built into every browser. Unlike the server's
// memory it survives restarts, so quizzes made days before the party are safe.
// Its own way of working is clunky (lots of "onsuccess" callbacks), so these
// helpers wrap it in Promises: you can simply write `await getAllQuizzes()`.
//
// Each quiz is stored as one object: { id, name, rounds: [...], updatedAt }.

const DB_NAME = 'xmas-quiz';
const DB_VERSION = 1;
const STORE = 'quizzes';

// Open (or the very first time: create) the database.
function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    // Runs only when the database is new (or DB_VERSION goes up):
    // create a "store" (like a table) where each quiz is found by its id.
    request.onupgradeneeded = () => {
      request.result.createObjectStore(STORE, { keyPath: 'id' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// Run one action on the quiz store and wait for it to finish.
async function useStore(mode, action) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE, mode);
    const request = action(transaction.objectStore(STORE));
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
