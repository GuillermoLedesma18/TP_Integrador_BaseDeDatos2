const Order = require('../models/Order');
const Product = require('../models/Product');

// ✅ Crear una orden
exports.crearOrden = async (req, res) => {
  try {
    const { usuario, items, total, metodoPago } = req.body;

    // Verificar productos
    let totalCalculado = 0;
    for (const item of items) {
      const producto = await Product.findById(item.producto);
      if (!producto) {
        return res.status(404).json({ success: false, error: 'Producto no encontrado' });
      }
      totalCalculado += producto.precio * item.cantidad;
    }

    const nuevaOrden = await Order.create({
      usuario,
      items,
      total: totalCalculado,
      metodoPago
    });

    res.status(201).json({ success: true, data: nuevaOrden });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// ✅ Listar todas las órdenes
exports.listOrders = async (req, res, next) => {
  try {
    const orders = await Order.find().populate('usuario', 'nombre email');
    res.json({ success: true, data: orders });
  } catch (err) {
    next(err);
  }
};


// ✅ Obtener orden por ID
exports.getOrden = async (req, res) => {
  try {
    const orden = await Order.findById(req.params.id)
      .populate('usuario', 'nombre email')
      .populate('items.producto', 'nombre precio');

    if (!orden) {
      return res.status(404).json({ success: false, error: 'Orden no encontrada' });
    }

    res.status(200).json({ success: true, data: orden });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};


// ✅ Pedidos por usuario
exports.ordersByUser = async (req, res, next) => {
  try {
    const userId = req.params.userId;
    const orders = await Order.find({ usuario: userId })
      .populate('usuario', 'nombre email')
      .populate('items.producto', 'nombre precio');
    
    res.json({ success: true, data: orders });
  } catch (err) {
    next(err);
  }
};


// ✅ Estadísticas
exports.statsByState = async (req, res) => {
  try {
    const agg = await Order.aggregate([
      { $group: { _id: '$estado', totalOrders: { $sum: 1 }, totalAmount: { $sum: '$total' } } },
      { $sort: { totalOrders: -1 } }
    ]);
    res.json({ success: true, data: agg });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// ✅ Actualizar estado
exports.updateStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;

    const orden = await Order.findByIdAndUpdate(
      id,
      { $set: { estado } },
      { new: true }
    );

    if (!orden) {
      return res.status(404).json({ success: false, error: 'Orden no encontrada' });
    }

    res.json({ success: true, data: orden });
  } catch (err) {
    next(err);
  }
};
