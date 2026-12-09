export function requireAuth(req, res, next) {
  if (!req.session.userId || !req.session.ownerId) {
    return res.status(401).json({ error: 'Sign in to continue.' });
  }
  next();
}
