const db = require('../config/db');

// GET all clients
const getClients = (req, res) => {
  db.query(
    "SELECT id, name, email, created_at FROM users WHERE role = 'client'",
    (err, results) => {
      if (err) return res.status(500).json({ message: 'Database error' });
      res.json(results);
    }
  );
};

// GET single client
const getClient = (req, res) => {
  const clientId = req.params.id;
  db.query(
    "SELECT id, name, email, created_at FROM users WHERE id = ? AND role = 'client'",
    [clientId],
    (err, results) => {
      if (err) return res.status(500).json({ message: 'Database error' });
      if (results.length === 0) return res.status(404).json({ message: 'Client not found' });
      res.json(results[0]);
    }
  );
};

// GET client progress
const getClientProgress = (req, res) => {
  const clientId = req.params.id;
  db.query(
    'SELECT * FROM progress_logs WHERE user_id = ? ORDER BY log_date DESC',
    [clientId],
    (err, results) => {
      if (err) return res.status(500).json({ message: 'Database error' });
      res.json(results);
    }
  );
};

// CREATE workout for client
const createClientWorkout = (req, res) => {
  const { trainer_id, client_id, title, day, exercise_name, muscle_group, sets, reps, rest_seconds } = req.body;

  if (!client_id || !exercise_name) {
    return res.status(400).json({ message: 'Client and exercise name required' });
  }

  db.query(
    'INSERT INTO trainer_workouts (trainer_id, client_id, title, day, exercise_name, muscle_group, sets, reps, rest_seconds) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [trainer_id, client_id, title, day, exercise_name, muscle_group, sets, reps, rest_seconds],
    (err, result) => {
      if (err) return res.status(500).json({ message: 'Error creating workout' });
      res.status(201).json({ message: 'Workout created for client!', id: result.insertId });
    }
  );
};

// GET workouts for client
const getClientWorkouts = (req, res) => {
  const clientId = req.params.id;
  db.query(
    'SELECT * FROM trainer_workouts WHERE client_id = ? ORDER BY day',
    [clientId],
    (err, results) => {
      if (err) return res.status(500).json({ message: 'Database error' });
      res.json(results);
    }
  );
};

// CREATE diet for client
const createClientDiet = (req, res) => {
  const { trainer_id, client_id, meal_type, food_name, calories, day } = req.body;

  if (!client_id || !food_name) {
    return res.status(400).json({ message: 'Client and food name required' });
  }

  db.query(
    'INSERT INTO trainer_diet (trainer_id, client_id, meal_type, food_name, calories, day) VALUES (?, ?, ?, ?, ?, ?)',
    [trainer_id, client_id, meal_type, food_name, calories, day],
    (err, result) => {
      if (err) return res.status(500).json({ message: 'Error creating diet' });
      res.status(201).json({ message: 'Diet plan created for client!', id: result.insertId });
    }
  );
};

// GET diet for client
const getClientDiet = (req, res) => {
  const clientId = req.params.id;
  db.query(
    'SELECT * FROM trainer_diet WHERE client_id = ? ORDER BY day',
    [clientId],
    (err, results) => {
      if (err) return res.status(500).json({ message: 'Database error' });
      res.json(results);
    }
  );
};

// CREATE session
const createSession = (req, res) => {
  const { trainer_id, client_id, session_date, session_time, session_type, duration_mins } = req.body;

  if (!trainer_id || !client_id || !session_date) {
    return res.status(400).json({ message: 'All fields required' });
  }

  db.query(
    'INSERT INTO sessions (trainer_id, client_id, session_date, session_time, session_type, duration_mins) VALUES (?, ?, ?, ?, ?, ?)',
    [trainer_id, client_id, session_date, session_time, session_type, duration_mins],
    (err, result) => {
      if (err) return res.status(500).json({ message: 'Error booking session' });
      res.status(201).json({ message: 'Session booked!', id: result.insertId });
    }
  );
};

// GET all sessions for trainer
const getTrainerSessions = (req, res) => {
  const trainerId = req.params.id;
  db.query(
    `SELECT s.*, u.name as client_name, u.email as client_email
     FROM sessions s
     JOIN users u ON s.client_id = u.id
     WHERE s.trainer_id = ?
     ORDER BY s.session_date DESC`,
    [trainerId],
    (err, results) => {
      if (err) return res.status(500).json({ message: 'Database error' });
      res.json(results);
    }
  );
};

// UPDATE session status
const updateSession = (req, res) => {
  const { status } = req.body;
  const sessionId  = req.params.id;

  db.query(
    'UPDATE sessions SET status = ? WHERE id = ?',
    [status, sessionId],
    (err, result) => {
      if (err) return res.status(500).json({ message: 'Error updating session' });
      res.json({ message: 'Session updated!' });
    }
  );
};
// GET all trainers for clients to see
const getAllTrainers = (req, res) => {
  db.query(
    `SELECT id, name, email, unique_id, trainer_specialty, 
     trainer_experience, trainer_certifications 
     FROM users WHERE role = 'trainer'`,
    (err, results) => {
      if (err) return res.status(500).json({ message: 'Database error' });
      res.json(results);
    }
  );
};

// SELECT trainer — client picks their trainer
const selectTrainer = (req, res) => {
  const { client_id, trainer_id } = req.body;

  if (!client_id || !trainer_id) {
    return res.status(400).json({ message: 'Client and trainer ID required' });
  }

  db.query(
    'UPDATE users SET my_trainer_id = ? WHERE id = ?',
    [trainer_id, client_id],
    (err, result) => {
      if (err) return res.status(500).json({ message: 'Database error' });
      res.json({ message: 'Trainer selected successfully!' });
    }
  );
};

// GET my trainer details
const getMyTrainer = (req, res) => {
  const clientId = req.params.id;

  db.query(
    `SELECT u.id, u.name, u.email, u.unique_id,
     u.trainer_specialty, u.trainer_experience,
     u.trainer_certifications
     FROM users u
     JOIN users c ON c.my_trainer_id = u.id
     WHERE c.id = ?`,
    [clientId],
    (err, results) => {
      if (err) return res.status(500).json({ message: 'Database error' });
      if (results.length === 0) return res.json(null);
      res.json(results[0]);
    }
  );
};

// GET only assigned clients for trainer
const getMyClients = (req, res) => {
  const trainerId = req.params.id;

  db.query(
    `SELECT id, name, email, unique_id, created_at,
     fitness_goal, age, weight, height
     FROM users
     WHERE role = 'client' AND my_trainer_id = ?`,
    [trainerId],
    (err, results) => {
      if (err) return res.status(500).json({ message: 'Database error' });
      res.json(results);
    }
  );
};
// Trainer selects/accepts a client
const acceptClient = (req, res) => {
  const { trainer_id, client_id } = req.body;

  if (!trainer_id || !client_id) {
    return res.status(400).json({ message: 'Trainer and client ID required' });
  }

  db.query(
    'UPDATE users SET my_trainer_id = ? WHERE id = ? AND role = "client"',
    [trainer_id, client_id],
    (err, result) => {
      if (err) return res.status(500).json({ message: 'Database error' });
      res.json({ message: 'Client accepted successfully!' });
    }
  );
};
module.exports = {
  getClients, getClient, getClientProgress,
  createClientWorkout, getClientWorkouts,
  createClientDiet, getClientDiet,
  createSession, getTrainerSessions,
  updateSession, acceptClient,
  getAllTrainers, selectTrainer,
  getMyTrainer, getMyClients
};