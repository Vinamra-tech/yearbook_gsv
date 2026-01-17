const validateRegistration = (req, res, next) => {
  const { email, password, fullName, role, linkedinUrl } = req.body;

  // 1. Basic Fields Check
  if (!email || !password || !fullName || !role) {
    return res.status(400).json({ message: 'Email, password, full name, and role are required' });
  }

  // 2. Password Strength
  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters long' });
  }

  // 3. Email Format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ message: 'Invalid email format' });
  }

  // 4. GSV SPECIFIC: Student Verification Logic
  if (role === 'student') {
    // List of allowed domains for GSV students
    const allowedDomains = ['gsv.ac.in']; 
    const emailDomain = email.split('@')[1];

    if (!allowedDomains.includes(emailDomain)) {
      return res.status(403).json({ 
        message: 'Student registration is restricted to official college email IDs (e.g., @gsv.ac.in)' 
      });
    }
  }

  // 5. GSV SPECIFIC: Alumni Verification Logic
  if (role === 'alumni') {
    if (!linkedinUrl) {
      return res.status(400).json({ 
        message: 'Alumni registration requires a LinkedIn profile URL for verification.' 
      });
    }
    // Basic URL check
    if (!linkedinUrl.includes('linkedin.com/')) {
        return res.status(400).json({ message: 'Please provide a valid LinkedIn profile URL.' });
    }
  }

  next();
};

const validateEvent = (req, res, next) => {
  const { title, description, eventDate, location, eventType } = req.body;

  if (!title || !description || !eventDate || !location || !eventType) {
    return res.status(400).json({ message: 'Title, description, event date, location, and event type are required' });
  }

  if (new Date(eventDate) < new Date()) {
    return res.status(400).json({ message: 'Event date cannot be in the past' });
  }

  next();
};

const validateJob = (req, res, next) => {
  const { title, company, description, location, jobType, domain, applyUrl } = req.body;

  if (!title || !company || !description || !location || !jobType || !domain || !applyUrl) {
    return res.status(400).json({ message: 'All job fields are required' });
  }

  const validJobTypes = ['full-time', 'part-time', 'internship', 'contract'];
  if (!validJobTypes.includes(jobType)) {
    return res.status(400).json({ message: 'Invalid job type' });
  }

  next();
};

const validateStory = (req, res, next) => {
  const { title, content, excerpt } = req.body;

  if (!title || !content || !excerpt) {
    return res.status(400).json({ message: 'Title, content, and excerpt are required' });
  }

  if (content.length < 100) {
    return res.status(400).json({ message: 'Content must be at least 100 characters long' });
  }

  next();
};

module.exports = {
  validateRegistration,
  validateEvent,
  validateJob,
  validateStory,
};