const jwt = require('jsonwebtoken');

// This middleware protects routes that require a logged-in user.
// How it works:
//   1. The client sends a request with an "Authorization: Bearer <token>" header
//   2. We extract the token, verify it with our secret, and decode the user info
//   3. We attach that user info to req.user so any downstream route can use it
//   4. If the token is missing or invalid, we return 401 Unauthorized immediately
//
// Usage: add `auth` as a parameter before your route handler:
//   router.post('/listings', auth, listingsController.createListing)

module.exports = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided. Please log in.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, email, role }
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token. Please log in again.' });
  }
};
