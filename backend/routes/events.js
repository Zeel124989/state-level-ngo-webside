const express = require('express');
const router = express.Router();
const upload = require('../config/storage');
const { protect, adminOnly } = require('../middleware/auth');
const {
  getPublicEvents,
  getAllEvents,
  getMyEvents,
  getEvent,
  createEvent,
  updateEvent,
  reviewEvent,
  toggleHighlight,
  deleteEvent,
  getDashboardStats,
} = require('../controllers/eventController');

// Public
router.get('/public', getPublicEvents);

// Private
router.use(protect);

router.get('/my-events', getMyEvents);
router.get('/stats', adminOnly, getDashboardStats);
router.get('/', adminOnly, getAllEvents);
router.get('/:id', getEvent);

router.post('/', upload.array('media', 5), createEvent);
router.put('/:id', upload.array('media', 5), updateEvent);

router.patch('/:id/review', adminOnly, reviewEvent);
router.patch('/:id/highlight', adminOnly, toggleHighlight);
router.delete('/:id', adminOnly, deleteEvent);

module.exports = router;
