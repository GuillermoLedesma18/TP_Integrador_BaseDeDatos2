const express = require('express');
const router = express.Router();
const ordenController = require('../controllers/orderController');
const { protect } = require('../middleware/auth');

router.post('/', protect, ordenController.crearOrden);
router.get('/', protect, ordenController.listOrders);
router.get('/:id', protect, ordenController.getOrden);
router.get('/user/:userId', protect, ordenController.ordersByUser);
router.get('/stats', protect, ordenController.statsByState);
router.patch('/:id/status', protect, ordenController.updateStatus);

module.exports = router;

