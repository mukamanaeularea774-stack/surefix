const router = require('express').Router();
const ctrl   = require('../controllers/profileController');
const { authenticate, requireRole } = require('../middleware/auth');

router.use(authenticate);

/**
 * @route  GET /api/profile
 * @desc   Get current user profile
 * @access Private
 */
router.get('/', ctrl.getProfile);

/**
 * @route  PUT /api/profile
 * @desc   Update current user profile
 * @access Private
 * @body   { fullName?, phone? }
 */
router.put('/', ctrl.updateProfile);

/**
 * @route  PUT /api/profile/password
 * @desc   Change account password
 * @access Private
 * @body   { currentPassword, newPassword }
 */
router.put('/password', ctrl.updatePassword);

/**
 * @route  PUT /api/profile/customer
 * @desc   Update customer profile
 * @access Private (customer)
 */
router.put('/customer', requireRole('customer'), ctrl.updateCustomerProfile);

/**
 * @route  PUT /api/profile/shop
 * @desc   Update shop owner profile
 * @access Private (shop)
 */
router.put('/shop', requireRole('shop'), ctrl.updateShopProfile);

module.exports = router;
