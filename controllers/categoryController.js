const Category = require('../models/Category');

// Obtener todas las categorías
exports.getAllCategories = async (req, res, next) => {
  try {
    const categories = await Category.find();
    res.status(200).json({ success: true, data: categories });
  } catch (error) {
    next(error);
  }
};

// Crear categoría
exports.createCategory = async (req, res, next) => {
  try {
    const category = await Category.create(req.body);
    res.status(201).json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

// Obtener categoría por ID
exports.getCategoryById = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ success: false, error: 'Categoría no encontrada' });
    res.status(200).json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

// Actualizar categoría
exports.updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.status(200).json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

// Eliminar categoría
exports.deleteCategory = async (req, res, next) => {
  try {
    await Category.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};

const Categoria = require('../models/Category');

exports.getStats = async (req, res) => {
  try {
    const stats = await Categoria.aggregate([
      {
        $lookup: {
          from: 'products', 
          localField: '_id',
          foreignField: 'categoria',
          as: 'productos'
        }
      },
      {
        $project: {
          nombre: 1,
          cantidadProductos: { $size: '$productos' },
          precioPromedio: { $avg: '$productos.precio' }
        }
      }
    ]);

    res.status(200).json({ success: true, data: stats });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
