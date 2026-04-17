require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const fileRoutes = require('./routes/file.routes');
const { errorHandler, notFoundHandler } = require('./middlewares/error.middleware');
const { initFirebase } = require('./config/firebase');

initFirebase();

const app = express();

app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

// Static demo frontend
app.use('/', express.static(path.join(__dirname, '..', 'public')));

app.get('/api/health', (req, res) => {
  res.json({ success: true, status: 'ok', time: new Date().toISOString() });
});

app.use('/api/files', fileRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
