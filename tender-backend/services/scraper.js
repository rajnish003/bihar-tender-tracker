const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

const scrapeTenders = async () => {
    console.log('Starting Advanced Bihar eProc2 Scraper with SECURE PDF DOWNLOAD PIPELINE...');
    const targetUrl = 'https://eproc2.bihar.gov.in/EPSV2Web/openarea/tenderListingPage.action';

    // Create physical directory for PDF storage if it doesn't exist
    const downloadPath = path.resolve(__dirname, '..', 'public', 'pdfs');
    if (!fs.existsSync(downloadPath)) {
        fs.mkdirSync(downloadPath, { recursive: true });
    }

    // Launching headless browser
    const browser = await puppeteer.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1920,1080']
    });

    const page = await browser.newPage();

    // OVERRIDE Chromium Security: Tell headless browser to automatically download files to our server folder instead of prompting!
    const client = await page.target().createCDPSession();
    await client.send('Page.setDownloadBehavior', {
        behavior: 'allow',
        downloadPath: downloadPath
    });

    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

    try {
        console.log(`Navigating to ${targetUrl}...`);
        await page.goto(targetUrl, { waitUntil: 'networkidle2', timeout: 60000 });

        console.log('Waiting for the Tenders table to load...');
        const rowSelector = 'div.tab-pane.active table tbody tr';
        await page.waitForSelector(rowSelector, { timeout: 15000 });

        // Count rows. Scan top 20 tenders to find IT ones
        const rowCount = await page.$$eval(rowSelector, rows => rows.length);
        const limitCount = Math.min(rowCount, 20);

        let scrapedData = [];
        const itKeywords = [
            'IT', 'Information Technology', 'Computer', 'Software', 'Hardware',
            'Networking', 'CCTV', 'Laptop', 'Desktop', 'Server', 'Data',
            'Digital', 'BELTRON', 'NIC', 'UPS', 'Printer', 'Digitization',
            'ERP', 'Internet', 'Broadband', 'Wi-Fi', 'System Integrator'
        ];

        console.log(`Scanning top ${limitCount} tenders for IT-related opportunities...`);

        for (let i = 0; i < limitCount; i++) {
            const rows = await page.$$(rowSelector);
            const row = rows[i];

            const columns = await row.$$('td');
            if (columns.length < 6) continue;

            const tender_id = await page.evaluate(el => el.innerText.trim(), columns[1]);
            if (tender_id === 'Tender/RFQ ID') continue;

            const title = await page.evaluate(el => el.innerText.trim(), columns[2]);
            const department = await page.evaluate(el => el.innerText.trim(), columns[4]);
            const closing_date = await page.evaluate(el => el.innerText.trim(), columns[5]);

            // Check if it's IT related using word boundaries to avoid false positives (e.g. HOSPITAL matching IT)
            const itKeywordsRegex = new RegExp(`\\b(${itKeywords.join('|')})\\b`, 'i');
            const isIT = itKeywordsRegex.test(title) || itKeywordsRegex.test(department);

            if (!isIT) {
                // console.log(`Skipping non-IT tender: ${tender_id}`);
                continue;
            }

            console.log(`Found IT Tender: ${tender_id} - ${title.substring(0, 50)}...`);

            // Find the Blue 'Eye' Action Button at the end of the row natively
            // Find the Blue 'Eye' Action Button at the end of the row natively
            let pdf_url = 'https://eproc2.bihar.gov.in';
            const actionBtn = await columns[columns.length - 1].$('button');

            if (actionBtn) {
                const filesBefore = fs.readdirSync(downloadPath);

                await actionBtn.click();

                try {
                    // Wait for the modal pop-up
                    await page.waitForSelector('#myModalprev', { visible: true, timeout: 5000 });
                    await delay(1000); // UI stabilization

                    // Click the 'document download' icon inside the attachments table
                    const downloadBtn = await page.$('#myModalprev .modal-body table i.fa-download');
                    if (downloadBtn) {
                        await downloadBtn.click();

                        // Wait passively for the server to finish writing the .pdf file
                        let newFileDetails = null;
                        for (let t = 0; t < 20; t++) {
                            await delay(1000); // wait 1 sec per loop
                            const filesAfter = fs.readdirSync(downloadPath);

                            // Check if a new file exists that isn't actively downloading (.crdownload)
                            const newFiles = filesAfter.filter(x => !filesBefore.includes(x) && !x.endsWith('.crdownload'));
                            if (newFiles.length > 0) {
                                newFileDetails = newFiles[0];
                                break;
                            }
                        }

                        // Construct direct URL that our Express server will serve statically
                        if (newFileDetails) {
                            pdf_url = `http://localhost:3000/pdfs/${newFileDetails}`;
                            console.log(`Document physically downloaded for ${tender_id}: /pdfs/${newFileDetails}`);
                        }
                    }

                    // Close the modal cleanly
                    const closeBtn = await page.$('#myModalprev button.close');
                    if (closeBtn) await closeBtn.click();
                    await delay(1000);

                } catch (err) {
                    console.log(`Failed to download for ${tender_id}:`, err.message);
                    await page.reload({ waitUntil: 'networkidle2' }); // recover if modal hangs
                }
            }

            scrapedData.push({
                tender_id,
                title,
                department,
                publish_date: new Date().toISOString().split('T')[0],
                closing_date,
                pdf_url
            });
        }

        console.log(`Successfully completed hardcore extraction of ${scrapedData.length} tenders!`);
        return scrapedData;

    } catch (error) {
        console.error('Error during scraping:', error.message);
        return [];
    } finally {
        await browser.close();
    }
};

module.exports = { scrapeTenders };
