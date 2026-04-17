const express = require('express');
const upload = require('../middlewares/upload.middleware');
const controller = require('../controllers/file.controller');

const router = express.Router();

router.post('/upload', upload.single('file'), controller.uploadFile);
router.get('/', controller.listFiles);
router.get('/:id', controller.getFile);

module.exports = router;
