import crypto from 'node:crypto';
import RateLimit from '../models/RateLimit.js';

export function createRateLimiter({
  model = RateLimit,
  maxAttempts,
  windowMs,
  now = Date.now
}) {
  return async function rateLimit(req, res, next) {
    const timestamp = now();
    const windowStart = Math.floor(timestamp / windowMs) * windowMs;
    const windowEnd = windowStart + windowMs;
    const ipHash = crypto.createHash('sha256').update(req.ip || req.socket.remoteAddress || 'unknown').digest('hex');
    const key = `${ipHash}:${windowStart}`;

    try {
      const record = await model.findOneAndUpdate(
        { _id: key },
        { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(windowEnd) } },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      const remaining = Math.max(0, maxAttempts - record.count);
      res.setHeader('RateLimit-Limit', String(maxAttempts));
      res.setHeader('RateLimit-Remaining', String(remaining));
      res.setHeader('RateLimit-Reset', String(Math.ceil((windowEnd - timestamp) / 1000)));
      if (record.count > maxAttempts) {
        res.setHeader('Retry-After', String(Math.max(1, Math.ceil((windowEnd - timestamp) / 1000))));
        return res.status(429).json({ error: 'Too many attempts. Please wait before trying again.' });
      }
      next();
    } catch (error) {
      next(error);
    }
  };
}

export const loginRateLimit = createRateLimiter({ maxAttempts: 10, windowMs: 15 * 60 * 1000 });
export const registrationRateLimit = createRateLimiter({ maxAttempts: 5, windowMs: 60 * 60 * 1000 });
