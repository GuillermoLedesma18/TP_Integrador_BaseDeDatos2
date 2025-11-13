const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

// 🧩 Obtener el carrito de un usuario
exports.getCart = async (req, res) => {
  try {
    const userId = req.params.userId;
    const carrito = await Cart.findOne({ user: new mongoose.Types.ObjectId(userId) })
      .populate('items.product');

    if (!carrito) {
      return res.status(404).json({ success: false, error: 'Carrito no encontrado' });
    }

    res.status(200).json({ success: true, data: carrito });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// 🧮 Obtener el total del carrito
exports.getTotal = async (req, res) => {
  try {
    const userId = req.params.userId;

    const carrito = await Cart.findOne({ user: new mongoose.Types.ObjectId(userId) })
      .populate('items.product');

    if (!carrito) {
      return res.status(404).json({ success: false, error: 'Carrito no encontrado' });
    }

    let total = 0;
    const itemsValidos = carrito.items.filter(item => item.product && item.product.precio);

    if (itemsValidos.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'El carrito no tiene productos válidos o los productos fueron eliminados.'
      });
    }

    itemsValidos.forEach(item => {
      total += item.product.precio * item.quantity;
    });

    res.status(200).json({
      success: true,
      total,
      subtotal: (total * 0.79).toFixed(2)
    });

  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// ➕ Agregar producto al carrito
exports.addItem = async (req, res) => {
  try {
    const userId = req.params.userId;
    const { Producto, Cantidad } = req.body;

    if (!Producto || !Cantidad) {
      return res.status(400).json({ success: false, error: 'Faltan datos: Producto o Cantidad' });
    }

    const product = await Product.findById(Producto);
    if (!product) {
      return res.status(404).json({ success: false, error: 'Producto no encontrado' });
    }

    let carrito = await Cart.findOne({ user: new mongoose.Types.ObjectId(userId) });

    if (!carrito) {
      carrito = new Cart({
        user: new mongoose.Types.ObjectId(userId),
        items: [{ product: Producto, quantity: Cantidad }],
      });
    } else {
      const itemIndex = carrito.items.findIndex(
        item => item.product.toString() === Producto
      );

      if (itemIndex > -1) {
        carrito.items[itemIndex].quantity += Cantidad;
      } else {
        carrito.items.push({ product: Producto, quantity: Cantidad });
      }
    }

    await carrito.save();

    res.status(200).json({ success: true, message: 'Producto agregado al carrito', data: carrito });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// ➕ Agregar varios productos directamente 
exports.addItemDirect = async (req, res) => {
  try {
    const { usuario, items } = req.body;

    if (!usuario || !items || items.length === 0) {
      return res.status(400).json({ success: false, error: 'Faltan datos en el body' });
    }

    let carrito = await Cart.findOne({ user: usuario });

    if (!carrito) {
      carrito = new Cart({ user: usuario, items: [] });
    }

    for (const { Producto, Cantidad } of items) {
      const product = await Product.findById(Producto);
      if (!product) continue;

      const itemIndex = carrito.items.findIndex(
        item => item.product.toString() === Producto
      );

      if (itemIndex > -1) {
        carrito.items[itemIndex].quantity += Cantidad;
      } else {
        carrito.items.push({ product: Producto, quantity: Cantidad });
      }
    }

    await carrito.save();
    res.status(200).json({ success: true, message: 'Carrito actualizado', data: carrito });

  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};
