const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const auth = require('../middleware/auth');
const reviewsController = require('../controllers/reviewsController');

// Public — anyone can read a user's reviews (builds trust for new visitors)
router.get('/user/:userId', reviewsController.getReviewsForUser);

// Protected — must be logged in to leave a review
router.post(
  '/',
  auth,
  [
    body('reviewee_id').isInt().withMessage('Reviewee ID is required'),
    body('listing_id').isInt().withMessage('Listing ID is required'),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('comment').optional().trim(),
  ],
  reviewsController.createReview
);

module.exports = router;
