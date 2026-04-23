const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const { getReports, getReport, triggerReport } = require('../controllers/reportController');

router.use(protect, adminOnly);

router.get('/', getReports);
router.post('/generate', triggerReport);
router.get('/:year/:month', getReport);

module.exports = router;
