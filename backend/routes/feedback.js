const express = require('express');
const router = express.Router();
const Feedback = require('../models/FeedBack');
const { auth } = require('../middleware/auth').default;

// POST: Submit feedback
router.post('/', auth, async (req, res) => {
  try {
    const { type, subject, message, rating } = req.body;

    const feedback = new Feedback({
      user: req.user._id,
      type,
      subject,
      message,
      rating
    });

    await feedback.save();
    res.status(201).json({ message: 'Feedback submitted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET: Admin only (You can implement admin check middleware later)
router.get('/', auth, async (req, res) => {
  try {
    // Ideally check if req.user.role === 'admin'
    const feedbacks = await Feedback.find()
      .populate('user', 'fullName email role')
      .sort({ createdAt: -1 });
    res.json(feedbacks);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;