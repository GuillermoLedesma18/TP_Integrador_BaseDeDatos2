const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  usuario: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  items: [
    {
      producto: { type: mongoose.Schema.Types.ObjectId, ref: 'Products', required: true },
      cantidad: { type: Number, required: true },
      subtotal: { type: Number }
    }
  ],
  total: { type: Number, required: true },
  metodoPago: { type: String, required: true },
  estado: { type: String, default: 'pendiente' },
  fecha: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Order', orderSchema);
