const express = require('express');
const router  = express.Router();
const {
  register,
  registerClient,
  registerTrainer,
  login,
  updateSubscription
} = require('../controllers/authController');

router.post('/register',          register);
router.post('/register-client',   registerClient);
router.post('/register-trainer',  registerTrainer);
router.post('/login',             login);
router.post('/subscribe',         updateSubscription);

module.exports = router;