const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

//router
const clientRouter = require('./routes/client.route');
const adminRouter = require('./routes/admin.route');
const app = express();

app.use(cors());
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));
app.get('/api/health', (_req, res) => {
    const databaseReady = mongoose.connection.readyState === 1;
    res.status(databaseReady ? 200 : 503).json({ success: databaseReady, api: 'up', database: databaseReady ? 'connected' : 'disconnected' });
});
app.use('/api', clientRouter);
app.use('/api/admin', adminRouter);

app.use((error, _req, res, _next) => {
    const status = error.status || error.statusCode || 500;
    res.status(status).json({ success: false, message: status >= 500 ? 'Unexpected backend error.' : error.message });
});

module.exports = app;
