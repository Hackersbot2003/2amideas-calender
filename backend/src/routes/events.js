const express = require('express');
const router = express.Router();
const eventsController = require('../controllers/eventsController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/', eventsController.getEvents);
router.get('/today', eventsController.getTodayEvents);
router.get('/upcoming', eventsController.getUpcoming);
router.get('/:id', eventsController.getEvent);
router.post('/', eventsController.createEvent);
router.put('/:id', eventsController.updateEvent);
router.delete('/:id', eventsController.deleteEvent);
router.patch('/:id/complete', eventsController.markComplete);

module.exports = router;
