const express = require('express');
const router = express.Router();
const historyController = require('../controllers/history');

// API ENDPOINT
router.get('/history', historyController.candleHistory);

module.exports = router;





