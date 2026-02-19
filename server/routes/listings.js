const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const auth = require('../middleware/auth');
const listingsController = require('../controllers/listingsController');

// Public — anyone can browse listings without being logged in
router.get('/', listingsController.getListings);
router.get('/:id', listingsController.getListingById);

// Protected — must be logged in to post, edit, or delete
router.post(
  '/',
  auth,
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('category_id').isInt().withMessage('Category is required'),
    body('listing_type').isIn(['request', 'offer']).withMessage('Type must be request or offer'),
  ],
  listingsController.createListing
);

router.put('/:id', auth, listingsController.updateListing);
router.delete('/:id', auth, listingsController.deleteListing);

module.exports = router;
