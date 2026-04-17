const multer = require('multer');
const ApiError = require('../utils/ApiError');

const ALLOWED_MIME = new Set([
  'application/pdf',
  'text/csv',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
]);

const ALLOWED_EXT = /\.(pdf|csv|xls|xlsx)$/i;

const maxSizeMb = Number(process.env.MAX_FILE_SIZE_MB || 20);

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const mimeOk = ALLOWED_MIME.has(file.mimetype);
  const extOk = ALLOWED_EXT.test(file.originalname);
  if (!mimeOk && !extOk) {
    return cb(new ApiError(400, 'Only PDF, CSV, XLS, or XLSX files are allowed'));
  }
  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: maxSizeMb * 1024 * 1024 },
});

module.exports = upload;
