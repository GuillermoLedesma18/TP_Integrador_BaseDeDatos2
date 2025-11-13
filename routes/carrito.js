const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');
const { protect } = require('../middleware/auth');

router.post('/', protect, cartController.addItemDirect);
router.get('/:userId', protect, cartController.getCart);
router.get('/:userId/total', protect, cartController.getTotal);
router.post('/:userId/items', protect, cartController.addItem);

module.exports = router;
