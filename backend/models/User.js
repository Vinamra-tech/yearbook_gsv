const mongoose = require('mongoose');
const { link } = require('../routes/jobs');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: false,
  },
  googleId: String,
  linkedInId: String,
  fullName: {
    type: String,
    required: true,
  },
  batchYear: Number,
  department: String,
  company: String,
  jobTitle: String,
  location: String,
  country: {
    type: String,
    default: 'India',
  },
  bio: String,
  avatarUrl: String,
  linkedinUrl: String,
  rollNumber: String, 
  
  // --- ADD THIS FIELD FOR VERIFICATION LOGIC ---
  isVerified: {
    type: Boolean,
    default: false, 
  },
  // ---------------------------------------------

  isMentor: {
    type: Boolean,
    default: false,
  },
  skills: {
    type: [String],
    default: [],
  },
  role: {
    type: String,
    enum: ['guest', 'student', 'alumni'], // 'admin' can be added if needed
    default: 'alumni',
    required: true,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('User', userSchema);