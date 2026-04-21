const express = require('express');
const app = express();
const tenderRoutes = require('./routes/tenderRoutes');

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const path = require('path');
// Serve harvested PDF documents statically
app.use('/pdfs', express.static(path.join(__dirname, 'public/pdfs')));

// Enable CORS for frontend
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
    }
    next();
});

// Routes
app.use('/api/tenders', tenderRoutes);

// Health check endpoint
app.get('/', (req, res) => {
    res.send('Tender Tracker API is running!');
});

module.exports = app;
