const Product = require('../models/Product');
const Review = require('../models/Review');

// Obtener todos los productos
exports.getAllProducts = async (req, res) => {
  try {
    const productos = await Product.find().populate('categoria');
    res.status(200).json({ success: true, data: productos });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Obtener un producto por ID
exports.getProductById = async (req, res) => {
  try {
    const producto = await Product.findById(req.params.id).populate('categoria');
    if (!producto) {
      return res.status(404).json({ success: false, error: 'Producto no encontrado' });
    }
    res.status(200).json({ success: true, data: producto });
  } catch (error) {
    res.status(400).json({ success: false, error: 'ID inválido' });
  }
};

// Crear producto
exports.createProduct = async (req, res) => {
  try {
    const producto = await Product.create(req.body);
    res.status(201).json({ success: true, data: producto });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Actualizar producto
exports.updateProduct = async (req, res) => {
  try {
    const producto = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!producto) {
      return res.status(404).json({ success: false, error: 'Producto no encontrado' });
    }
    res.status(200).json({ success: true, data: producto });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Eliminar producto
exports.deleteProduct = async (req, res) => {
  try {
    const producto = await Product.findByIdAndDelete(req.params.id);
    if (!producto) {
      return res.status(404).json({ success: false, error: 'Producto no encontrado' });
    }
    res.status(200).json({ success: true, message: 'Producto eliminado' });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

exports.updateStock = async (req, res) => {
  try {
    const { id } = req.params;
    const { stock } = req.body;

    const producto = await Product.findByIdAndUpdate(
      id,
      { $set: { stock } },
      { new: true }
    );

    if (!producto) {
      return res.status(404).json({ success: false, error: 'Producto no encontrado' });
    }

    res.status(200).json({ success: true, data: producto });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

exports.getTopProducts = async (req, res) => {
  try {
    const agg = await Review.aggregate([
      {
        $group: {
          _id: '$producto', // ✅ nombre correcto en tu modelo
          avgRating: { $avg: '$calificacion' }, // ✅ nombre correcto
          count: { $sum: 1 }
        }
      },
      { $sort: { avgRating: -1 } },
      {
        $lookup: {
          from: 'products', // ✅ nombre de colección (por el modelo 'Product')
          localField: '_id',
          foreignField: '_id',
          as: 'producto'
        }
      },
      { $unwind: '$producto' },
      {
        $project: {
          _id: 0,
          producto: {
            _id: '$producto._id',
            nombre: '$producto.nombre',
            precio: '$producto.precio'
          },
          avgRating: 1,
          count: 1
        }
      }
    ]);

    res.status(200).json({ success: true, data: agg });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

