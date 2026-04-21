require('dotenv').config();
const nodemailer = require('nodemailer');

const sendTelegramAlert = async (message) => {
    const token = process.env.TELEGRAM_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (!token || !chatId) {
        console.log('Telegram credentials not set. Skipping alert.');
        return;
    }

    try {
        const url = `https://api.telegram.org/bot${token}/sendMessage`;
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: chatId,
                text: message,
                parse_mode: 'HTML'
            })
        });
        
        if (response.ok) {
            console.log('Telegram alert sent successfully.');
        } else {
            console.error('Error sending Telegram alert:', await response.text());
        }
    } catch (error) {
        console.error('Error sending Telegram alert:', error.message);
    }
};

const sendEmailAlert = async (subject, htmlBody) => {
    const { EMAIL_USER, EMAIL_PASS, EMAIL_RECEIVER } = process.env;

    if (!EMAIL_USER || !EMAIL_PASS) {
        console.log('Email credentials not set. Skipping email alert.');
        return;
    }

    try {
        const transporter = nodemailer.createTransport({
            service: 'gmail', // Change if you use Outlook, Yahoo, etc.
            auth: {
                user: EMAIL_USER,
                pass: EMAIL_PASS
            }
        });

        const mailOptions = {
            from: `"Tender Tracker" <${EMAIL_USER}>`,
            to: EMAIL_RECEIVER || EMAIL_USER,
            subject: subject,
            html: htmlBody
        };

        const info = await transporter.sendMail(mailOptions);
        console.log('Email alert sent successfully:', info.messageId);
    } catch (error) {
        console.error('Error sending Email alert:', error.message);
    }
};

module.exports = { sendTelegramAlert, sendEmailAlert };
