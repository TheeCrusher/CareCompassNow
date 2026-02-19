const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const db = require('../db');

// Creates a signed JWT containing the user's id, email, and role.
// The client stores this token and sends it with every protected request.
const createToken = (user) =>
  jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

exports.register = async (req, res, next) => {
  try {
    // Check validation results from express-validator rules in the route file
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password, full_name, role, city, state, zip_code } = req.body;

    // Prevent duplicate accounts
    const existing = await db.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    // bcrypt "salts and hashes" the password. The 12 is the cost factor —
    // higher = slower to hash (harder to brute-force), 12 is a good balance.
    const password_hash = await bcrypt.hash(password, 12);

    const result = await db.query(
      `INSERT INTO users (email, password_hash, full_name, role, city, state, zip_code)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, email, full_name, role, city, state, created_at`,
      [email, password_hash, full_name, role, city || null, state || null, zip_code || null]
    );

    const user = result.rows[0];
    const token = createToken(user);

    res.status(201).json({ token, user });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];

    // We give the same generic error whether the email OR password is wrong.
    // Giving different errors would let an attacker know which emails are registered.
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    // Never send the password hash back to the client
    const { password_hash, ...safeUser } = user;
    const token = createToken(safeUser);

    res.json({ token, user: safeUser });
  } catch (err) {
    next(err);
  }
};
