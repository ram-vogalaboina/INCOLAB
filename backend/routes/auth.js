import crypto from 'node:crypto';
import { Router } from 'express';
import User from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';
import { requireCsrf } from '../middleware/workspace.js';
import { hashPassword, normalizeEmail, validateRegistration, verifyPassword } from '../auth/password.js';
import { validateProfilePhoto } from '../auth/profile-photo.js';
import { developerProfileInput } from '../validators/developer-profile.js';
import { loginRateLimit, registrationRateLimit } from '../middleware/rate-limit.js';

const router = Router();

function publicUser(user) {
  return {
    id: user.ownerId,
    displayName: user.displayName,
    email: user.email
  };
}

function establishSession(req, res, user, status, next) {
  req.session.regenerate(error => {
    if (error) return next(error);
    req.session.userId = String(user._id);
    req.session.ownerId = user.ownerId;
    req.session.displayName = user.displayName;
    req.session.email = user.email;
    req.session.csrf = crypto.randomBytes(32).toString('base64url');
    req.session.save(saveError => {
      if (saveError) return next(saveError);
      res.status(status).json({ user: publicUser(user), csrf: req.session.csrf });
    });
  });
}

router.post('/register', registrationRateLimit, requireCsrf, async (req, res, next) => {
  try {
    const details = validateRegistration(req.body || {});
    const profilePhoto = validateProfilePhoto(req.body?.profilePhoto);
    const existing = await User.exists({ email: details.email });
    if (existing) return res.status(409).json({ error: 'An account with this email already exists. Sign in instead.' });

    const { salt, hash } = await hashPassword(details.password);
    const user = await User.create({
      ownerId: req.session.ownerId || crypto.randomUUID(),
      displayName: details.displayName,
      email: details.email,
      profilePhoto: profilePhoto || '',
      passwordHash: hash,
      passwordSalt: salt
    });
    establishSession(req, res, user, 201, next);
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.email) {
      return res.status(409).json({ error: 'An account with this email already exists. Sign in instead.' });
    }
    next(error);
  }
});

router.post('/login', loginRateLimit, requireCsrf, async (req, res, next) => {
  try {
    const email = normalizeEmail(req.body?.email);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!email || email.length > 254 || !password || password.length > 128) {
      return res.status(400).json({ error: 'Enter your email and password.' });
    }

    const user = await User.findOne({ email });
    if (!user || !(await verifyPassword(password, user.passwordSalt, user.passwordHash))) {
      return res.status(401).json({ error: 'Email or password is incorrect.' });
    }
    establishSession(req, res, user, 200, next);
  } catch (error) {
    next(error);
  }
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.session.userId).select('profilePhoto role bio skills availability githubUrl portfolioUrl');
    res.json({
      user: {
        id: req.session.ownerId,
        displayName: req.session.displayName,
        email: req.session.email,
        profilePhoto: user?.profilePhoto || '',
        role: user?.role || 'Software developer',
        bio: user?.bio || '',
        skills: user?.skills || [],
        availability: user?.availability || 'available',
        githubUrl: user?.githubUrl || '',
        portfolioUrl: user?.portfolioUrl || ''
      }
    });
  } catch (error) {
    next(error);
  }
});

router.patch('/profile', requireAuth, requireCsrf, async (req, res, next) => {
  try {
    const updates = developerProfileInput(req.body || {});
    if (Object.prototype.hasOwnProperty.call(req.body || {}, 'profilePhoto')) {
      updates.profilePhoto = validateProfilePhoto(req.body.profilePhoto) || '';
    }
    const user = await User.findByIdAndUpdate(
      req.session.userId,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('profilePhoto role bio skills availability githubUrl portfolioUrl');

    if (!user) return res.status(404).json({ error: 'Your account could not be found. Sign in again.' });
    res.json({
      profilePhoto: user.profilePhoto || '',
      role: user.role || 'Software developer',
      bio: user.bio || '',
      skills: user.skills || [],
      availability: user.availability || 'available',
      githubUrl: user.githubUrl || '',
      portfolioUrl: user.portfolioUrl || ''
    });
  } catch (error) {
    next(error);
  }
});

router.post('/logout', requireAuth, requireCsrf, (req, res, next) => {
  req.session.destroy(error => {
    if (error) return next(error);
    res.clearCookie('incolab.sid', {
      httpOnly: true,
      secure: req.secure,
      sameSite: 'lax'
    });
    res.status(204).end();
  });
});

export default router;
