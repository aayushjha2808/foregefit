const db   = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt    = require('jsonwebtoken');
const {
  sendAdminAlert,
  sendWelcomeClient,
  sendWelcomeTrainer,
  sendNewRegistrationAlert
} = require('../services/emailService');

// Generate unique ID
const generateUniqueId = (role, count) => {
  const prefix = role === 'trainer' ? 'TRN' : 'CLT';
  const number = String(count + 1).padStart(3, '0');
  return `${prefix}-${number}`;
};

// REGISTER CLIENT
const registerClient = (req, res) => {
  const { name, email, password, age, weight, height, fitness_goal, subscription_plan } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  db.query('SELECT * FROM users WHERE email = ?', [email], (err, results) => {
    if (err) return res.status(500).json({ message: 'Database error' });
    if (results.length > 0) return res.status(400).json({ message: 'Email already registered!' });

    db.query(
      "SELECT COUNT(*) as count FROM users WHERE role = 'client'",
      (err, countResults) => {
        if (err) return res.status(500).json({ message: 'Database error' });

        const uniqueId       = generateUniqueId('client', countResults[0].count);
        const hashedPassword = bcrypt.hashSync(password, 10);

        const trialEnd = new Date();
        trialEnd.setDate(trialEnd.getDate() + 7);
        const trialEndStr = trialEnd.toISOString().split('T')[0];

        db.query(
          `INSERT INTO users
           (name, email, password, role, unique_id, subscription_plan, subscription_start, trial_end, is_subscribed, age, weight, height, fitness_goal)
           VALUES (?, ?, ?, 'client', ?, ?, CURDATE(), ?, 0, ?, ?, ?, ?)`,
          [name, email, hashedPassword, uniqueId, subscription_plan || 'monthly', trialEndStr, age, weight, height, fitness_goal],
          (err, result) => {
            if (err) return res.status(500).json({ message: 'Error creating account' });

            // Send emails
            sendWelcomeClient(name, email, uniqueId, trialEndStr);
            sendNewRegistrationAlert(name, email, 'Client', uniqueId);

            res.status(201).json({
              message:   'Account created successfully!',
              unique_id: uniqueId,
              trial_end: trialEndStr
            });
          }
        );
      }
    );
  });
};

// REGISTER TRAINER
const registerTrainer = (req, res) => {
  const { name, email, password, trainer_specialty, trainer_experience, trainer_certifications } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  db.query('SELECT * FROM users WHERE email = ?', [email], (err, results) => {
    if (err) return res.status(500).json({ message: 'Database error' });
    if (results.length > 0) return res.status(400).json({ message: 'Email already registered!' });

    db.query(
      "SELECT COUNT(*) as count FROM users WHERE role = 'trainer'",
      (err, countResults) => {
        if (err) return res.status(500).json({ message: 'Database error' });

        const uniqueId       = generateUniqueId('trainer', countResults[0].count);
        const hashedPassword = bcrypt.hashSync(password, 10);

        db.query(
          `INSERT INTO users
           (name, email, password, role, unique_id, trainer_specialty, trainer_experience, trainer_certifications)
           VALUES (?, ?, ?, 'trainer', ?, ?, ?, ?)`,
          [name, email, hashedPassword, uniqueId, trainer_specialty, trainer_experience, trainer_certifications],
          (err, result) => {
            if (err) return res.status(500).json({ message: 'Error creating account' });

            // Send emails
            sendWelcomeTrainer(name, email, uniqueId);
            sendNewRegistrationAlert(name, email, 'Trainer', uniqueId);

            res.status(201).json({
              message:   'Trainer account created!',
              unique_id: uniqueId
            });
          }
        );
      }
    );
  });
};

// LOGIN
const login = (req, res) => {
  const { email, password, expected_role } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  db.query('SELECT * FROM users WHERE email = ?', [email], (err, results) => {
    if (err) return res.status(500).json({ message: 'Database error' });
    if (results.length === 0) {
      // Alert admin if someone tries admin login with wrong email
      if (expected_role === 'admin') {
        sendAdminAlert(
          'Failed Admin Login Attempt',
          `Someone tried to login as admin with email: <strong>${email}</strong> but this email is not registered!`
        );
      }
      return res.status(400).json({ message: 'Email not found!' });
    }

    const user    = results[0];
    const isMatch = bcrypt.compareSync(password, user.password);

    if (!isMatch) {
      // Alert admin if someone tries wrong password on admin account
      if (user.role === 'admin') {
        sendAdminAlert(
          'Wrong Password on Admin Account!',
          `Someone tried to login to admin account with email: <strong>${email}</strong> but entered wrong password! Time: ${new Date().toLocaleString()}`
        );
      }
      return res.status(400).json({ message: 'Wrong password!' });
    }

    // Check role mismatch
    if (expected_role && expected_role !== 'any' && user.role !== expected_role && user.role !== 'admin') {
      const msg = expected_role === 'client'
        ? 'This is a trainer account! Please use trainer login.'
        : 'This is a client account! Please use client login.';
      return res.status(400).json({ message: msg });
    }

    // Alert if non-admin tries to access admin
    if (expected_role === 'admin' && user.role !== 'admin') {
      sendAdminAlert(
        'Unauthorized Admin Access Attempt!',
        `Someone tried to login as admin with email: <strong>${email}</strong> but they are a ${user.role}! This could be a security threat!`
      );
      return res.status(403).json({ message: 'Access denied! You are not an admin!' });
    }

    // Check subscription for clients
    let subscriptionStatus = 'active';
    if (user.role === 'client') {
      const today    = new Date();
      const trialEnd = new Date(user.trial_end);

      if (!user.is_subscribed && today > trialEnd) {
        subscriptionStatus = 'expired';
      } else if (!user.is_subscribed) {
        const daysLeft = Math.ceil((trialEnd - today) / (1000 * 60 * 60 * 24));
        subscriptionStatus = `trial:${daysLeft}`;
      }
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
    token,
    subscriptionStatus,
    user: {
      id:                      user.id,
      name:                    user.name,
      email:                   user.email,
      role:                    user.role,
      unique_id:               user.unique_id,
      trial_end:               user.trial_end,
      is_subscribed:           user.is_subscribed,
      subscription_plan:       user.subscription_plan,
      age:                     user.age,
      weight:                  user.weight,
      height:                  user.height,
      fitness_goal:            user.fitness_goal,
      trainer_specialty:       user.trainer_specialty,
      trainer_experience:      user.trainer_experience,
      trainer_certifications:  user.trainer_certifications,
      my_trainer_id:           user.my_trainer_id
    }
  });
  });
};

// UPDATE SUBSCRIPTION
const updateSubscription = (req, res) => {
  const { user_id, plan, payment_id } = req.body;

  db.query(
    `UPDATE users SET is_subscribed = 1, subscription_plan = ?, subscription_start = CURDATE() WHERE id = ?`,
    [plan, user_id],
    (err, result) => {
      if (err) return res.status(500).json({ message: 'Error updating subscription' });
      res.json({ message: 'Subscription activated!' });
    }
  );
};

const register = registerClient;

module.exports = { register, registerClient, registerTrainer, login, updateSubscription };
