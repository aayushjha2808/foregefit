const express = require('express');
const router  = express.Router();
const {
  getClients, getClient, getClientProgress,
  createClientWorkout, getClientWorkouts,
  createClientDiet, getClientDiet,
  createSession, getTrainerSessions,
  updateSession, acceptClient,
  getAllTrainers, selectTrainer,
  getMyTrainer, getMyClients
} = require('../controllers/trainerController');
router.post('/accept-client',          acceptClient);
router.get('/all-trainers',            getAllTrainers);
router.post('/select-trainer',         selectTrainer);
router.get('/my-trainer/:id',          getMyTrainer);
router.get('/my-clients/:id',          getMyClients);
router.get('/clients',                 getClients);
router.get('/clients/:id',             getClient);
router.get('/clients/:id/progress',    getClientProgress);
router.get('/clients/:id/workouts',    getClientWorkouts);
router.post('/clients/workout',        createClientWorkout);
router.get('/clients/:id/diet',        getClientDiet);
router.post('/clients/diet',           createClientDiet);
router.post('/sessions',               createSession);
router.get('/sessions/:id',            getTrainerSessions);
router.put('/sessions/:id/status',     updateSession);


module.exports = router;