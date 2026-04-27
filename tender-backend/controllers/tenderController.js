const TenderModel = require('../models/tenderModel');

exports.getTenders = async (req, res) => {
    try {
        const { category } = req.query;
        const tenders = await TenderModel.getAllTenders(category);
        res.status(200).json({ success: true, data: tenders });
    } catch (error) {
        console.error('Error fetching tenders:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};
