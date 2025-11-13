const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const { protect } = require('../middleware/auth');

router.get('/', categoryController.getAllCategories);
router.get('/stats', categoryController.getStats);
router.post('/', protect, categoryController.createCategory);
router.patch('/:id', protect, categoryController.updateCategory);
router.get('/:id', categoryController.getCategoryById);
router.put('/:id', protect, categoryController.updateCategory);
router.delete('/:id', protect, categoryController.deleteCategory);

module.exports = router;
