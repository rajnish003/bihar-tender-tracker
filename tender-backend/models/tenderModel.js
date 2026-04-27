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

    static async getAllTenders(category = null) {
        let query = 'SELECT * FROM tenders';
        let params = [];

        if (category === 'IT') {
            query += ` WHERE 
                title LIKE '%Information Technology%' OR 
                title LIKE '%Computer%' OR 
                title LIKE '%Software%' OR 
                title LIKE '%Hardware%' OR 
                title LIKE '%Networking%' OR 
                title LIKE '%CCTV%' OR 
                title LIKE '%Laptop%' OR 
                title LIKE '%Desktop%' OR 
                title LIKE '%Server%' OR 
                title LIKE '%Printer%' OR 
                title LIKE '%Digitization%' OR 
                title LIKE '%Broadband%' OR 
                title LIKE '%Wi-Fi%' OR 
                title LIKE '% IT %' OR title LIKE 'IT %' OR title LIKE '% IT' OR 
                title LIKE '% NIC %' OR title LIKE 'NIC %' OR title LIKE '% NIC' OR 
                title LIKE '% ERP %' OR title LIKE 'ERP %' OR title LIKE '% ERP' OR 
                department LIKE '%BELTRON%' OR 
                department LIKE '%Information Technology%' OR 
                department LIKE '% IT %' OR department LIKE 'IT %' OR department LIKE '% IT'`;
        }

        query += ' ORDER BY publish_date DESC LIMIT 50';
        
        const [rows] = await db.execute(query, params);
        return rows;
    }
}

module.exports = TenderModel;
