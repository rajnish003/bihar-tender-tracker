const cron = require('node-cron');
const { scrapeTenders } = require('../services/scraper');
const { sendTelegramAlert, sendEmailAlert } = require('../services/notifier');
const TenderModel = require('../models/tenderModel');
const fs = require('fs');
const path = require('path');

const cleanOldPdfs = () => {
    console.log('Running Auto-Cleanup for old PDFs...');
    const pdfDir = path.resolve(__dirname, '..', 'public', 'pdfs');

    if (!fs.existsSync(pdfDir)) {
        console.log('PDF directory does not exist. Skipping cleanup.');
        return;
    }

    const MAX_DAYS = 5; // deleted files if older than 5 days
    const now = Date.now();
    let deletedCount = 0;

    fs.readdirSync(pdfDir).forEach(file => {
        const filePath = path.join(pdfDir, file);
        const stats = fs.statSync(filePath);

        // calculate file age in days
        const daysOld = (now - stats.mtimeMs) / (1000 * 60 * 60 * 24);

        if (daysOld > MAX_DAYS && file.endsWith('.pdf')) {
            try {
                fs.unlinkSync(filePath);
                deletedCount++;
                console.log(`Deleted old PDF: ${file} (${Math.round(daysOld)} days old)`);
            } catch (err) {
                console.error(`Failed to delete ${file}:`, err.message);
            }
        }
    });
    console.log(`Cleanup finished. Deleted ${deletedCount} old PDF files.`);
};

const startCronJobs = () => {
    // TEMPORARILY set to run every 1 minute for testing! 
    // Remember to change this back to '0 10 * * *' (10 AM daily) after you verify it works.
    cron.schedule('* * * * *', async () => {
        console.log('\n--- Running scheduled tender scraping job ---');
        try {
            const tenders = await scrapeTenders();
            let newTendersCount = 0;

            for (const tender of tenders) {
                const result = await TenderModel.saveTender(tender);
                // affectedRows > 0 means it was inserted (not ignored)
                if (result.affectedRows > 0) {
                    newTendersCount++;

                    // 1. Telegram
                    const msg = `<b>New Tender Found!</b>\n\n<b>Title:</b> ${tender.title}\n<b>Dept:</b> ${tender.department}\n<b>ID:</b> ${tender.tender_id}`;
                    await sendTelegramAlert(msg);

                    // 2. Email
                    const emailSubject = `New Tender: ${tender.title}`;
                    const emailBody = `
                        <h2>New Tender Alert</h2>
                        <p><b>Title:</b> ${tender.title}</p>
                        <p><b>Department:</b> ${tender.department}</p>
                        <p><b>Tender ID:</b> ${tender.tender_id}</p>
                        <p><b>Publish Date:</b> ${tender.publish_date}</p>
                        <p><b>Closing Date:</b> ${tender.closing_date}</p>
                        <br/>
                        <p><small>Automated by Bihar Tender Tracker</small></p>
                    `;
                    await sendEmailAlert(emailSubject, emailBody);
                }
            }
            console.log(`Job completed. Inserted ${newTendersCount} new tenders.`);
        } catch (error) {
            console.error('Error in cron job:', error);
        }
    });
    console.log('Scraper cron job scheduled.');

    // Auto-Cleanup Job: auto cleanup every night at 12:00 AM
    cron.schedule('0 0 * * *', () => {
        cleanOldPdfs();
    });
    console.log('Auto-Cleanup cron job scheduled (Every night at midnight).');
};

module.exports = { startCronJobs };
