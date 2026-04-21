require('dotenv').config();
const mysql = require('mysql2/promise');
const app = require('./app');
const TenderModel = require('./models/tenderModel');
const { startCronJobs } = require('./jobs/cronJobs');

const PORT = process.env.PORT || 3000;

const startServer = async () => {
    try {
        // Ensure Database Exists Before Initializing Tables
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || ''
        });
        await connection.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME || 'tenders_db'}\`;`);
        await connection.end();
        // Initialize Database Table
        await TenderModel.createTable();
        console.log('Database tables verified.');

        // Start Scheduled Jobs
        startCronJobs();

        // Start Express Server
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
};

startServer();
