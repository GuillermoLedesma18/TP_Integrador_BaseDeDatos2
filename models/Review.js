const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  producto: { type: mongoose.Schema.Types.ObjectId, ref: 'Products', required: true },
  calificacion: { type: Number, min: 1, max: 5, required: true },
  comentario: { type: String, trim: true },
  fecha: { type: Date, default: Date.now }
});

reviewSchema.index({ usuario: 1, producto: 1 }, { unique: true });

module.exports = mongoose.model('Review', reviewSchema);
