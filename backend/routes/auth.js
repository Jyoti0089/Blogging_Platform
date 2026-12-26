const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const router = express.Router();

const sendUser = (res, user, message) => {
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
  const { password, ...data } = user.toObject();
  res.json({ success: true, message, data, token });
};

router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    const user = await User.create({ username, email, password });
    sendUser(res, user, 'User registered successfully');
  } catch (error) {
    const status = error.code === 11000 || error.name === 'ValidationError' ? 400 : 500;
    const message = error.code === 11000 ? 'Username ya email pehle se hai' : error.message;
    res.status(status).json({ success: false, message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: String(email).trim().toLowerCase() });
    if (!user || !(await user.comparePassword(String(password)))) {
      return res.status(401).json({ success: false, message: 'Email ya password galat hai' });
    }
    sendUser(res, user, 'Login successful');
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/', (req, res) => res.json({ message: 'Auth route working' }));

module.exports = router;