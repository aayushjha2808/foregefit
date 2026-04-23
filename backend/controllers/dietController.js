const db = require('../config/db');

const getDietPlans = (req, res) => {
  db.query('SELECT * FROM diet_plans', (err, results) => {
    if (err) return res.status(500).json({ message: 'Database error' });
    res.json(results);
  });
};

const createDietPlan = (req, res) => {
  const { title, total_calories, protein_g, carbs_g, fat_g } = req.body;
  if (!title) return res.status(400).json({ message: 'Title is required' });

  db.query(
    'INSERT INTO diet_plans (title, total_calories, protein_g, carbs_g, fat_g) VALUES (?, ?, ?, ?, ?)',
    [title, total_calories, protein_g, carbs_g, fat_g],
    (err, result) => {
      if (err) return res.status(500).json({ message: 'Error creating diet plan' });
      res.status(201).json({ message: 'Diet plan created!', id: result.insertId });
    }
  );
};
module.exports = { getDietPlans, createDietPlan };
