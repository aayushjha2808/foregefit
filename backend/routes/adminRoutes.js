const express = require('express');
const router  = express.Router();
const {
  getAllUsers,
  deleteUser,
  getAllSessions,
  getStats
} = require('../controllers/adminController');

router.get('/users',        getAllUsers);
router.delete('/users/:id', deleteUser);
router.get('/sessions',     getAllSessions);
router.get('/stats',        getStats);

module.exports = router;