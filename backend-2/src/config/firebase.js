const admin = require('firebase-admin');
const path = require('path');
const fs = require('fs');

let initialized = false;
let storageEnabled = false;

function initFirebase() {
  if (initialized) return admin;

  const keyPath = path.resolve(
    process.cwd(),
    process.env.FIREBASE_SERVICE_ACCOUNT_PATH || './serviceAccountKey.json'
  );

  if (!fs.existsSync(keyPath)) {
    throw new Error(`Firebase service account key not found at: ${keyPath}`);
  }

  const serviceAccount = require(keyPath);
  const bucket = (process.env.FIREBASE_STORAGE_BUCKET || '').trim();

  const config = { credential: admin.credential.cert(serviceAccount) };
  if (bucket) {
    config.storageBucket = bucket;
    storageEnabled = true;
  }

  admin.initializeApp(config);
  initialized = true;
  return admin;
}

function getFirestore() {
  return initFirebase().firestore();
}

function getBucket() {
  initFirebase();
  if (!storageEnabled) return null;
  return admin.storage().bucket();
}

function isStorageEnabled() {
  initFirebase();
  return storageEnabled;
}

module.exports = { initFirebase, getFirestore, getBucket, isStorageEnabled };
