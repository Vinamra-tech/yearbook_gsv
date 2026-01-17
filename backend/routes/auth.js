const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { auth } = require('../middleware/auth').default; 
const { validateRegistration } = require('../middleware/validation');

const router = express.Router();

// Register
router.post('/register', validateRegistration, async (req, res) => {
  try {
    const { email, password, fullName, role, linkedinUrl, ...otherFields } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Determine Verification Status
    // If it's a student with a valid GSV email (checked in middleware), we can auto-verify 
    // OR set to false if you want them to click an email link first.
    let isVerified = false;
    
    if (role === 'student') {
        // Option A: Auto-verify if they used the correct .gsv.ac.in email
        isVerified = true; 
    } else if (role === 'alumni') {
        // Alumni need manual check or external verification logic
        isVerified = false; 
    }

    // Create user
    const user = new User({
      email,
      password: hashedPassword,
      fullName,
      role, // 'student' or 'alumni'
      linkedinUrl: role === 'alumni' ? linkedinUrl : undefined,
      isVerified, // New field to track status
      ...otherFields,
    });

    await user.save();

    // Generate token
    const token = jwt.sign(
      { id: user._id, role: user.role }, 
      process.env.JWT_SECRET || 'fallback_secret', 
      { expiresIn: '7d' }
    );

    res.status(201).json({
      token,
      user: {
        id: user._id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        isVerified: user.isVerified
      },
      message: isVerified 
        ? 'Registration successful!' 
        : 'Registration successful. Please wait for verification or check your email.'
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // GSV REQUIREMENT: Check Verification Status
    // If you want to block login for unverified alumni:
     if (!user.isVerified) {
        return res.status(403).json({ 
            message: 'Your account is pending verification. Alumni profiles must be verified via LinkedIn.' 
        });
    }
    

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role }, 
      process.env.JWT_SECRET || 'fallback_secret', 
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: user._id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        isVerified: user.isVerified,
        avatarUrl: user.avatarUrl
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get current user
router.get('/me', auth, async (req, res) => {
  // Return fresh user data
  res.json({ user: req.user });
});

router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

router.get('/google/callback', 
  passport.authenticate('google', { session: false, failureRedirect: '/login' }),
  (req, res) => {
    // Generate JWT
    const token = jwt.sign({ id: req.user._id, role: req.user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
    // Redirect to frontend with token
    res.redirect(`https://sampleyearbook-backends.vercel.app/auth/google/callback?token=${token}`);
  }
);

// 2. LinkedIn Auth Routes
router.get('/linkedin', passport.authenticate('linkedin'));

router.get('/linkedin/callback', 
  passport.authenticate('linkedin', { session: false, failureRedirect: '/login' }),
  (req, res) => {
    const token = jwt.sign({ id: req.user._id, role: req.user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.redirect(`https://sampleyearbook-backends.vercel.app/auth/google/callback?token=${token}`);
  }
);

module.exports = router;