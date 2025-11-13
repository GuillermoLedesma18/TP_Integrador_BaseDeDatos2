const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { protect } = require('../middleware/auth');

router.get('/', productController.getAllProducts);
router.get('/top', productController.getTopProducts);
router.get('/:id', productController.getProductById);
router.post('/', protect, productController.createProduct);
router.put('/:id', protect, productController.updateProduct);
router.delete('/:id', protect, productController.deleteProduct);
router.patch('/:id/stock', protect, productController.updateStock);

module.exports = router;
