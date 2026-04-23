const express = require('express');
const router = express.Router();
const { getLogs, createLog } = require('../controllers/progressController');

router.get('/:userId', getLogs);
router.post('/log', createLog);

module.exports = router;