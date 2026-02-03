// src/services/database.js
import { openDB } from 'idb';

const DB_NAME = 'tourismFormDB';
const DB_VERSION = 1;
const STORE_NAME = 'placeSubmissions';

export async function initDB() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'place_uid' });
        store.createIndex('submissionDate', 'metadata.submissionDate');
        store.createIndex('placeType', 'basicInfo.placeType');
      }
    }
  });
}

export async function saveToIndexedDB(uid, data) {
  const db = await initDB();
  await db.put(STORE_NAME, {
    ...data,
    savedAt: new Date().toISOString()
  });
  return uid;
}

export async function getAllSubmissions() {
  const db = await initDB();
  return db.getAll(STORE_NAME);
}

export async function deleteSubmission(uid) {
  const db = await initDB();
  await db.delete(STORE_NAME, uid);
}