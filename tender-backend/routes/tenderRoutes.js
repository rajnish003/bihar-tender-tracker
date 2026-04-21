const express = require('express');
const router = express.Router();
const tenderController = require('../controllers/tenderController');

// GET /api/tenders
router.get('/', tenderController.getTenders);

module.exports = router;
