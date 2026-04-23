const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const {
  getVolunteers,
  getVolunteer,
  createVolunteer,
  updateVolunteer,
  deleteVolunteer,
  updateProfile,
} = require('../controllers/userController');

router.use(protect);

router.get('/profile', (req, res) => res.json({ success: true, data: req.user }));
router.put('/profile', updateProfile);

// Admin only
router.get('/', adminOnly, getVolunteers);
router.post('/', adminOnly, createVolunteer);
router.get('/:id', adminOnly, getVolunteer);
router.put('/:id', adminOnly, updateVolunteer);
router.delete('/:id', adminOnly, deleteVolunteer);

module.exports = router;
