const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', analyticsController.getAnalytics);
router.get('/dashboard', analyticsController.getDashboard);

module.exports = router;
