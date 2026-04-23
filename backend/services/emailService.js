const nodemailer = require('nodemailer');
const dotenv     = require('dotenv');
dotenv.config();

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Send admin alert email
const sendAdminAlert = async (subject, message) => {
  try {
    await transporter.sendMail({
      from:    `"ForgeFit Security" <${process.env.EMAIL_USER}>`,
      to:      process.env.ADMIN_EMAIL,
      subject: `🚨 ForgeFit Alert: ${subject}`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
          <div style="background:#ff6b35;padding:20px;border-radius:10px 10px 0 0;">
            <h2 style="color:white;margin:0;">🚨 ForgeFit Security Alert</h2>
          </div>
          <div style="background:#1a1a1a;padding:25px;border-radius:0 0 10px 10px;">
            <p style="color:#ccc;font-size:16px;">${message}</p>
            <p style="color:#888;font-size:13px;margin-top:20px;">
              Time: ${new Date().toLocaleString()}<br>
              System: ForgeFit Security System
            </p>
          </div>
        </div>
      `
    });
    console.log('Alert email sent!');
  } catch (err) {
    console.error('Email error:', err.message);
  }
};

// Send welcome email to new client
const sendWelcomeClient = async (name, email, uniqueId, trialEnd) => {
  try {
    await transporter.sendMail({
      from:    `"ForgeFit" <${process.env.EMAIL_USER}>`,
      to:      email,
      subject: '🎉 Welcome to ForgeFit! Your account is ready',
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
          <div style="background:#ff6b35;padding:20px;border-radius:10px 10px 0 0;text-align:center;">
            <h1 style="color:white;margin:0;">🏋️ ForgeFit</h1>
          </div>
          <div style="background:#1a1a1a;padding:30px;border-radius:0 0 10px 10px;">
            <h2 style="color:#ff6b35;">Welcome ${name}! 💪</h2>
            <p style="color:#ccc;">Your ForgeFit account has been created successfully!</p>
            <div style="background:#222;padding:20px;border-radius:10px;margin:20px 0;">
              <p style="color:#fff;margin:5px 0;"><strong>Your Client ID:</strong> <span style="color:#ff6b35;">${uniqueId}</span></p>
              <p style="color:#fff;margin:5px 0;"><strong>Free Trial Ends:</strong> <span style="color:#ff6b35;">${trialEnd}</span></p>
            </div>
            <p style="color:#888;font-size:13px;">Your 7-day free trial has started. Enjoy full access to all features!</p>
          </div>
        </div>
      `
    });
    console.log('Welcome email sent to client!');
  } catch (err) {
    console.error('Email error:', err.message);
  }
};

// Send welcome email to new trainer
const sendWelcomeTrainer = async (name, email, uniqueId) => {
  try {
    await transporter.sendMail({
      from:    `"ForgeFit" <${process.env.EMAIL_USER}>`,
      to:      email,
      subject: '🏋️ Welcome to ForgeFit Trainer Program!',
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
          <div style="background:#3b82f6;padding:20px;border-radius:10px 10px 0 0;text-align:center;">
            <h1 style="color:white;margin:0;">🏋️ ForgeFit Trainer</h1>
          </div>
          <div style="background:#1a1a1a;padding:30px;border-radius:0 0 10px 10px;">
            <h2 style="color:#3b82f6;">Welcome Trainer ${name}! 🏆</h2>
            <p style="color:#ccc;">Your ForgeFit trainer account has been created successfully!</p>
            <div style="background:#222;padding:20px;border-radius:10px;margin:20px 0;">
              <p style="color:#fff;margin:5px 0;"><strong>Your Trainer ID:</strong> <span style="color:#3b82f6;">${uniqueId}</span></p>
            </div>
            <p style="color:#888;font-size:13px;">You can now login and start managing your clients!</p>
          </div>
        </div>
      `
    });
    console.log('Welcome email sent to trainer!');
  } catch (err) {
    console.error('Email error:', err.message);
  }
};

// Send new registration alert to admin
const sendNewRegistrationAlert = async (name, email, role, uniqueId) => {
  try {
    await transporter.sendMail({
      from:    `"ForgeFit System" <${process.env.EMAIL_USER}>`,
      to:      process.env.ADMIN_EMAIL,
      subject: `📝 New ${role} registered on ForgeFit`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
          <div style="background:#10b981;padding:20px;border-radius:10px 10px 0 0;">
            <h2 style="color:white;margin:0;">📝 New Registration Alert</h2>
          </div>
          <div style="background:#1a1a1a;padding:25px;border-radius:0 0 10px 10px;">
            <p style="color:#ccc;font-size:16px;">A new ${role} has registered on ForgeFit!</p>
            <div style="background:#222;padding:20px;border-radius:10px;margin:15px 0;">
              <p style="color:#fff;margin:5px 0;"><strong>Name:</strong> ${name}</p>
              <p style="color:#fff;margin:5px 0;"><strong>Email:</strong> ${email}</p>
              <p style="color:#fff;margin:5px 0;"><strong>Role:</strong> <span style="color:#ff6b35;">${role}</span></p>
              <p style="color:#fff;margin:5px 0;"><strong>ID:</strong> <span style="color:#ff6b35;">${uniqueId}</span></p>
              <p style="color:#fff;margin:5px 0;"><strong>Time:</strong> ${new Date().toLocaleString()}</p>
            </div>
          </div>
        </div>
      `
    });
  } catch (err) {
    console.error('Email error:', err.message);
  }
};

module.exports = {
  sendAdminAlert,
  sendWelcomeClient,
  sendWelcomeTrainer,
  sendNewRegistrationAlert
};