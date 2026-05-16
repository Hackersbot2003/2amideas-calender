// routes/ai.js
const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.post('/parse-command', aiController.parseCommand);
router.get('/history', aiController.getHistory);
router.get('/insights', aiController.getInsights);

module.exports = router;
