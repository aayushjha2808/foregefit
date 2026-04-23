const db = require('../config/db');

// GET all workout plans
const getWorkouts = (req, res) => {
  db.query('SELECT * FROM workout_plans', (err, results) => {
    if (err) return res.status(500).json({ message: 'Database error' });
    res.json(results);
  });
};

// CREATE workout plan
const createWorkout = (req, res) => {
  const { title, description, difficulty } = req.body;
  if (!title) return res.status(400).json({ message: 'Title is required' });

  db.query(
    'INSERT INTO workout_plans (title, description, difficulty) VALUES (?, ?, ?)',
    [title, description, difficulty],
    (err, result) => {
      if (err) return res.status(500).json({ message: 'Error creating workout' });
      res.status(201).json({ message: 'Workout created!', id: result.insertId });
    }
  );
};

module.exports = { getWorkouts, createWorkout };