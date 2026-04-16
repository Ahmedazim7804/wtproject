const ipHits = new Map();

const getClientIp = (req) =>
  req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.ip || 'unknown';

const createRateLimiter = ({ windowMs, max, keyGenerator, message }) => {
  return (req, res, next) => {
    const now = Date.now();
    const key = keyGenerator ? keyGenerator(req) : getClientIp(req);
    const bucket = ipHits.get(key);

    if (!bucket || now > bucket.resetAt) {
      ipHits.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (bucket.count >= max) {
      return res.status(429).json({ message: message || 'Too many requests. Please try again later.' });
    }

    bucket.count += 1;
    next();
  };
};

const apiLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 120
});

const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  keyGenerator: (req) => `${getClientIp(req)}:auth`,
  message: 'Too many auth attempts. Try again in 15 minutes.'
});

module.exports = {
  apiLimiter,
  authLimiter
};
