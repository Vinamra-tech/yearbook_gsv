const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const LinkedInStrategy = require('passport-linkedin-oauth2').Strategy;
const User = require('../models/User');

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser((id, done) => {
  User.findById(id).then(user => done(null, user));
});

// GOOGLE STRATEGY (For Students)
passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: '/api/auth/google/callback'
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        // Check if user exists
        let user = await User.findOne({ email: profile.emails[0].value });

        if (user) {
          // If user exists but has no googleId, link it
          if (!user.googleId) {
            user.googleId = profile.id;
            await user.save();
          }
          return done(null, user);
        }

        // AUTO-VERIFICATION LOGIC FOR STUDENTS
        const email = profile.emails[0].value;
        const isGsvEmail = email.endsWith('@gsv.ac.in') || email.endsWith('@gsv.edu.in');
        
        // Create new user
        user = new User({
          googleId: profile.id,
          email: email,
          fullName: profile.displayName,
          avatarUrl: profile.photos[0].value,
          role: isGsvEmail ? 'student' : 'guest', // Default to guest if not official email
          isVerified: isGsvEmail, // Auto-verify if GSV email
          password: 'oauth-login-no-pass' // Dummy password or handle in schema
        });
        
        await user.save();
        done(null, user);
      } catch (err) {
        done(err, null);
      }
    }
  )
);

// LINKEDIN STRATEGY (For Alumni)
passport.use(
  new LinkedInStrategy(
    {
      clientID: process.env.LINKEDIN_CLIENT_ID,
      clientSecret: process.env.LINKEDIN_CLIENT_SECRET,
      callbackURL: '/api/auth/linkedin/callback',
      scope: ['r_emailaddress', 'r_liteprofile'],
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        let user = await User.findOne({ email: profile.emails[0].value });

        if (user) {
          if (!user.linkedinId) {
            user.linkedinId = profile.id;
            await user.save();
          }
          return done(null, user);
        }

        // Create new user (Role defaults to alumni for LinkedIn logins)
        user = new User({
          linkedinId: profile.id,
          email: profile.emails[0].value,
          fullName: profile.displayName,
          avatarUrl: profile.photos[0].value,
          role: 'alumni',
          isVerified: true, // Assuming LinkedIn login implies valid professional identity
          linkedinUrl: `https://www.linkedin.com/in/${profile.id}`, // Approximate
          password: 'oauth-login-no-pass'
        });

        await user.save();
        done(null, user);
      } catch (err) {
        done(err, null);
      }
    }
  )
);