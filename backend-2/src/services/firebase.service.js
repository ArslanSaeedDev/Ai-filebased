const { v4: uuidv4 } = require('uuid');
const { getBucket, getFirestore, isStorageEnabled } = require('../config/firebase');
const ApiError = require('../utils/ApiError');

const COLLECTION = process.env.FIRESTORE_COLLECTION || 'extracted_files';

async function uploadFileToStorage(buffer, originalName, mimeType) {
  if (!isStorageEnabled()) {
    return { skipped: true, reason: 'Firebase Storage not configured' };
  }
  try {
    const bucket = getBucket();
    const token = uuidv4();
    const objectName = `uploads/${Date.now()}-${uuidv4()}-${originalName}`;
    const file = bucket.file(objectName);

    await file.save(buffer, {
      resumable: false,
      metadata: {
        contentType: mimeType,
        metadata: { firebaseStorageDownloadTokens: token },
      },
    });

    const encoded = encodeURIComponent(objectName);
    const downloadUrl = `https://firebasestorage.googleapis.com/v0/b/${bucket.name}/o/${encoded}?alt=media&token=${token}`;

    return { objectName, downloadUrl, bucket: bucket.name };
  } catch (err) {
    throw new ApiError(502, `Failed to upload file to Firebase Storage: ${err.message}`);
  }
}

async function saveExtractionRecord(record) {
  try {
    const db = getFirestore();
    const docRef = await db.collection(COLLECTION).add({
      ...record,
      createdAt: new Date().toISOString(),
    });
    return { id: docRef.id };
  } catch (err) {
    throw new ApiError(502, `Failed to save extraction record: ${err.message}`);
  }
}

async function listExtractions(limit = 50) {
  try {
    const db = getFirestore();
    const snap = await db
      .collection(COLLECTION)
      .orderBy('createdAt', 'desc')
      .limit(limit)
      .get();
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (err) {
    throw new ApiError(502, `Failed to list extractions: ${err.message}`);
  }
}

async function getExtraction(id) {
  try {
    const db = getFirestore();
    const doc = await db.collection(COLLECTION).doc(id).get();
    if (!doc.exists) throw new ApiError(404, `Extraction ${id} not found`);
    return { id: doc.id, ...doc.data() };
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(502, `Failed to fetch extraction: ${err.message}`);
  }
}

module.exports = {
  uploadFileToStorage,
  saveExtractionRecord,
  listExtractions,
  getExtraction,
};
