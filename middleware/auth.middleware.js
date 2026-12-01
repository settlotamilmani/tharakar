const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {

  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ message: 'No token provided' });
  }

  const token = authHeader.split(' ')[1]; // Bearer <token>

  try {
    console.log('Token:', token); // Log the token for debugging
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('Decoded token:', decoded); // Log the decoded token for debugging
    req.user = decoded;

    next();
  } catch (err) {
        if (err.name === 'TokenExpiredError') {
            return res.status(401).json({
            code: 'TOKEN_EXPIRED',
            message: 'Token expired'
            });
        }

        if (err.name === 'JsonWebTokenError') {
            return res.status(401).json({
                code: 'INVALID_TOKEN',
                message: 'Invalid token'
            });
        }

  }
};

module.exports = authMiddleware;