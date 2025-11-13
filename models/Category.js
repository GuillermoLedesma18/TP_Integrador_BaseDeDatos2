const mongoose = require('mongoose');

const CategorySchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: true,
    trim: true
  },
  descripcion: {
    type: String
  }
}, { timestamps: true });

module.exports = mongoose.model('Category', CategorySchema);
