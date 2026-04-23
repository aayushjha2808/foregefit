const db = require('../config/db');

// GET all users with FULL details
const getAllUsers = (req, res) => {
  db.query(
    `SELECT id, name, email, role, unique_id, created_at,
     subscription_plan, subscription_start, trial_end, is_subscribed,
     trainer_specialty, trainer_experience, trainer_certifications,
     age, weight, height, fitness_goal, my_trainer_id
     FROM users ORDER BY created_at DESC`,
    (err, results) => {
      if (err) return res.status(500).json({ message: 'Database error' });
      res.json(results);
    }
  );
};

// DELETE user
const deleteUser = (req, res) => {
  const userId = req.params.id;
  db.query(
    'DELETE FROM users WHERE id = ?',
    [userId],
    (err, result) => {
      if (err) return res.status(500).json({ message: 'Error deleting user' });
      res.json({ message: 'User deleted successfully!' });
    }
  );
};

// GET all sessions
const getAllSessions = (req, res) => {
  db.query(
    `SELECT s.*, u.name as client_name
     FROM sessions s
     LEFT JOIN users u ON s.client_id = u.id
     ORDER BY s.session_date DESC`,
    (err, results) => {
      if (err) return res.status(500).json({ message: 'Database error' });
      res.json(results);
    }
  );
};

// GET all stats
const getStats = (req, res) => {
  db.query('SELECT COUNT(*) as total FROM users', (err, users) => {
    if (err) return res.status(500).json({ message: 'Database error' });

    db.query(
      "SELECT COUNT(*) as total FROM users WHERE role = 'trainer'",
      (err, trainers) => {
        if (err) return res.status(500).json({ message: 'Database error' });

        db.query(
          'SELECT COUNT(*) as total FROM sessions',
          (err, sessions) => {
            if (err) return res.status(500).json({ message: 'Database error' });

            res.json({
              users:    users[0].total,
              trainers: trainers[0].total,
              sessions: sessions[0].total
            });
          }
        );
      }
    );
  });
};

module.exports = { getAllUsers, deleteUser, getAllSessions, getStats };