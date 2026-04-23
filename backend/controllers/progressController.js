const db = require('../config/db');

const getLogs = (req, res) => {
  const userId = req.params.userId;
  db.query(
    'SELECT * FROM progress_logs WHERE user_id = ? ORDER BY log_date DESC',
    [userId],
    (err, results) => {
      if (err) return res.status(500).json({ message: 'Database error' });
      res.json(results);
    }
  );
};

const createLog = (req, res) => {
  const { user_id, weight, notes } = req.body;
  if (!user_id || !weight) return res.status(400).json({ message: 'User ID and weight required' });

  db.query(
    'INSERT INTO progress_logs (user_id, log_date, weight, notes) VALUES (?, CURDATE(), ?, ?)',
    [user_id, weight, notes],
    (err, result) => {
      if (err) return res.status(500).json({ message: 'Error saving progress' });
      res.status(201).json({ message: 'Progress logged!' });
    }
  );
};

module.exports = { getLogs, createLog };