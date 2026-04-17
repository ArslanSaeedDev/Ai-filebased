const path = require('path');
const XLSX = require('xlsx');
const ApiError = require('../utils/ApiError');
const aiService = require('./ai.service');
const firebaseService = require('./firebase.service');
const FileRecord = require('../models/file.model');

function detectKind(file) {
  const ext = path.extname(file.originalname).toLowerCase();
  if (ext === '.pdf' || file.mimetype === 'application/pdf') return 'pdf';
  if (ext === '.csv' || file.mimetype === 'text/csv') return 'csv';
  if (
    ext === '.xlsx' ||
    ext === '.xls' ||
    file.mimetype === 'application/vnd.ms-excel' ||
    file.mimetype ===
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  ) {
    return 'excel';
  }
  return null;
}

function excelToText(buffer) {
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  const parts = [];
  for (const sheetName of workbook.SheetNames) {
    const sheet = workbook.Sheets[sheetName];
    const csv = XLSX.utils.sheet_to_csv(sheet);
    parts.push(`--- Sheet: ${sheetName} ---\n${csv}`);
  }
  return parts.join('\n\n');
}

async function processUpload(file) {
  if (!file) throw new ApiError(400, 'No file uploaded');

  const kind = detectKind(file);
  if (!kind) throw new ApiError(400, 'Unsupported file type');

  let extraction;
  if (kind === 'pdf') {
    extraction = await aiService.extractFromPdf(file.buffer);
  } else if (kind === 'csv') {
    const text = file.buffer.toString('utf8');
    extraction = await aiService.extractFromText(text, 'csv');
  } else {
    const text = excelToText(file.buffer);
    extraction = await aiService.extractFromText(text, 'excel');
  }

  const stored = await firebaseService.uploadFileToStorage(
    file.buffer,
    file.originalname,
    file.mimetype
  );
  const storageMeta = stored && !stored.skipped ? stored : null;

  const record = FileRecord.build({
    fileName: file.originalname,
    mimeType: file.mimetype,
    sizeBytes: file.size,
    kind,
    storage: storageMeta,
    extraction,
  });

  const { id } = await firebaseService.saveExtractionRecord(record);

  return { id, ...record };
}

async function listAll() {
  return firebaseService.listExtractions();
}

async function getById(id) {
  return firebaseService.getExtraction(id);
}

module.exports = { processUpload, listAll, getById };
