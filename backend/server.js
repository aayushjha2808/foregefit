const express = require('express');
const cors    = require('cors');
const dotenv  = require('dotenv');

dotenv.config();

const db             = require('./config/db');
const authRoutes     = require('./routes/authRoutes');
const workoutRoutes  = require('./routes/workoutRoutes');
const dietRoutes     = require('./routes/dietRoutes');
const progressRoutes = require('./routes/progressRoutes');
const trainerRoutes  = require('./routes/trainerRoutes');
const adminRoutes    = require('./routes/adminRoutes');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth',     authRoutes);
app.use('/api/workouts', workoutRoutes);
app.use('/api/diet',     dietRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/trainer',  trainerRoutes);
app.use('/api/admin',    adminRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'ForgeFit Server is Running!' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});
