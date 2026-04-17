const asyncHandler = require('../utils/asyncHandler');
const fileService = require('../services/file.service');
const ApiError = require('../utils/ApiError');

const uploadFile = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'File is required (field name: "file")');
  const result = await fileService.processUpload(req.file);
  res.status(201).json({ success: true, data: result });
});

const listFiles = asyncHandler(async (req, res) => {
  const items = await fileService.listAll();
  res.json({ success: true, count: items.length, data: items });
});

const getFile = asyncHandler(async (req, res) => {
  const item = await fileService.getById(req.params.id);
  res.json({ success: true, data: item });
});

module.exports = { uploadFile, listFiles, getFile };
