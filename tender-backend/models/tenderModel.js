const db = require('../config/db');

class TenderModel {
    static async createTable() {
        // Create table if it doesn't exist
        const query = `
            CREATE TABLE IF NOT EXISTS tenders (
                id INT AUTO_INCREMENT PRIMARY KEY,
                tender_id VARCHAR(255) UNIQUE NOT NULL,
                title TEXT,
                department VARCHAR(255),
                publish_date DATE,
                closing_date DATE,
                pdf_url TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `;
        await db.execute(query);
        
        try {
            await db.execute('ALTER TABLE tenders ADD COLUMN pdf_url TEXT');
        } catch (e) {
            // Ignored if column already exists
        }
    }

    static async saveTender(tenderData) {
        const { tender_id, title, department, publish_date, closing_date, pdf_url } = tenderData;
        const finalPdfUrl = pdf_url || 'https://eproc2.bihar.gov.in';
        const query = `INSERT IGNORE INTO tenders (tender_id, title, department, publish_date, closing_date, pdf_url) VALUES (?, ?, ?, ?, ?, ?)`;
        const [result] = await db.execute(query, [tender_id, title, department, publish_date, closing_date, finalPdfUrl]);
        return result;
    }

    static async getAllTenders() {
        const [rows] = await db.execute('SELECT * FROM tenders ORDER BY publish_date DESC LIMIT 50');
        return rows;
    }
}

module.exports = TenderModel;
