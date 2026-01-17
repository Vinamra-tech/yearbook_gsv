const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const { auth } = require('../middleware/auth').default; // Adjust import path if needed

// GET all upcoming events (Public)
router.get('/', async (req, res) => {
  try {
    // Sort by date (nearest first)
    const events = await Event.find({ date: { $gte: new Date() } })
      .populate('organizer', 'fullName avatarUrl batchYear')
      .sort({ date: 1 });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST create a new event (Restricted to Alumni)
router.post('/', auth, uploadEventImage.single('image'), async (req, res) => {
  try {
    if (req.user.role !== 'alumni') {
      return res.status(403).json({ message: 'Only alumni can create events.' });
    }

    // When using multer, text fields are in req.body, file is in req.file
    const { title, description, date, time, location, type, registrationLink } = req.body;

    const newEvent = new Event({
      title,
      description,
      date,
      time,
      location,
      type,
      registrationLink,
      organizer: req.user._id,
      image: req.file ? req.file.path : null // Save Cloudinary URL if file exists
    });

    const savedEvent = await newEvent.save();
    await savedEvent.populate('organizer', 'fullName avatarUrl');
    
    res.status(201).json(savedEvent);
  } catch (error) {
    console.error('Error creating event:', error);
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;