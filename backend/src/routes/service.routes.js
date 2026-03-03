const router = require('express').Router();
const ctrl   = require('../controllers/serviceController');
const { authenticate } = require('../middleware/auth');

/**
 * @route  GET /api/services
 * @desc   List all repair services
 * @access Public
 */
router.get('/', ctrl.getServices);

/**
 * @route  GET /api/services/:id
 * @desc   Get a single service
 * @access Public
 */
router.get('/:id', ctrl.getService);

/**
 * @route  POST /api/services
 * @desc   Create a new service
 * @access Private
 */
router.post('/', authenticate, ctrl.createService);

/**
 * @route  PUT /api/services/:id
 * @desc   Update a service
 * @access Private
 */
router.put('/:id', authenticate, ctrl.updateService);

/**
 * @route  DELETE /api/services/:id
 * @desc   Delete a service
 * @access Private
 */
router.delete('/:id', authenticate, ctrl.deleteService);

module.exports = router;
