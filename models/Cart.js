const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Products' },
  quantity: { type: Number, default: 1 },
});

// Virtuals para usar nombres en español
itemSchema.virtual('Producto')
  .get(function () {
    return this.product;
  })
  .set(function (value) {
    this.product = value;
  });

itemSchema.virtual('Cantidad')
  .get(function () {
    return this.quantity;
  })
  .set(function (value) {
    this.quantity = value;
  });

itemSchema.set('toJSON', { virtuals: true });
itemSchema.set('toObject', { virtuals: true });

const cartSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
  items: [itemSchema],
});

cartSchema.set('toJSON', { virtuals: true });
cartSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Cart', cartSchema);
