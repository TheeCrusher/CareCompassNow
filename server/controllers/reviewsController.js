const { validationResult } = require('express-validator');
const db = require('../db');

exports.getReviewsForUser = async (req, res, next) => {
  try {
    const result = await db.query(
      `SELECT r.*, u.full_name AS reviewer_name, u.avatar_url AS reviewer_avatar
       FROM reviews r
       JOIN users u ON r.reviewer_id = u.id
       WHERE r.reviewee_id = $1
       ORDER BY r.created_at DESC`,
      [req.params.userId]
    );

    // Calculate average rating on the server so the client doesn't have to
    const average_rating =
      result.rows.length > 0
        ? parseFloat(
            (result.rows.reduce((sum, r) => sum + r.rating, 0) / result.rows.length).toFixed(1)
          )
        : null;

    res.json({
      reviews: result.rows,
      average_rating,
      total_reviews: result.rows.length,
    });
  } catch (err) {
    next(err);
  }
};

exports.createReview = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { reviewee_id, listing_id, rating, comment } = req.body;

    // You shouldn't be able to review yourself
    if (req.user.id === parseInt(reviewee_id)) {
      return res.status(400).json({ error: 'You cannot leave a review for yourself.' });
    }

    const result = await db.query(
      `INSERT INTO reviews (reviewer_id, reviewee_id, listing_id, rating, comment)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [req.user.id, reviewee_id, listing_id, rating, comment || null]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    // PostgreSQL error code 23505 = unique constraint violation.
    // This means the user already reviewed this listing.
    if (err.code === '23505') {
      return res.status(409).json({ error: 'You have already reviewed this listing.' });
    }
    next(err);
  }
};
