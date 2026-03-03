const router  = require('express').Router();
const { body } = require('express-validator');
const ctrl    = require('../controllers/reviewController');
const { authenticate, requireRole } = require('../middleware/auth');

const reviewRules = [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
];

/**
 * @route  GET /api/reviews
 * @desc   Get all reviews
 * @access Public
 */
router.get('/', ctrl.getReviews);

/**
 * @route  GET /api/reviews/shop/:shopId
 * @desc   Get all reviews for a repair shop
 * @access Public
 */
router.get('/shop/:shopId', ctrl.getShopReviews);

/**
 * @route  POST /api/reviews
 * @desc   Submit a review for a shop
 * @access Private
 * @body   { shopId, rating (1-5), comment? }
 */
router.post('/', authenticate, reviewRules, ctrl.createReview);

/**
 * @route  PUT /api/reviews/:id
 * @desc   Update a review
 * @access Private
 */
router.put('/:id', authenticate, ctrl.updateReview);

/**
 * @route  DELETE /api/reviews/:id
 * @desc   Delete a review
 * @access Private
 */
router.delete('/:id', authenticate, ctrl.deleteReview);

module.exports = router;
