const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');
router.get('/', reviewController.listAll);
router.get('/product/:productId', reviewController.byProduct);
router.get('/top', reviewController.topAvg);
router.post('/', protect, reviewController.createReview);
module.exports = router;