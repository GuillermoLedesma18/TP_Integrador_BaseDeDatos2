const User = require('../models/User');
const Cart = require('../models/Cart');
const Order = require('../models/Order');


exports.listUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password');
    res.json({ success: true, data: users });
  } catch (err) {
    next(err);
  }
};


exports.getUser = async (req, res, next) => {
  try {
    const id = req.params.id;
    // si no hay req.user (por ejemplo ruta pública), dejamos que la ruta la proteja
    if (!req.user) return res.status(401).json({ success: false, error: 'Not authenticated' });

    // solo admin o el propio usuario pueden ver el detalle completo
    if (String(req.user._id) !== String(id) && req.user.rol !== 'admin') {
      return res.status(403).json({ success: false, error: 'No autorizado' });
    }

    const user = await User.findById(id).select('-password');
    if (!user) return res.status(404).json({ success: false, error: 'Usuario no encontrado' });

    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};


exports.createUser = async (req, res, next) => {
  try {
    const { nombre, email, password, telefono, direcciones, rol } = req.body;
    // validación básica
    if (!nombre || !email || !password) {
      return res.status(400).json({ success: false, error: 'nombre, email y password son obligatorios' });
    }

    // evitar duplicados
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ success: false, error: 'Email ya registrado' });

    const user = await User.create({ nombre, email, password, telefono, direcciones, rol });
    // no devolvemos password
    const out = user.toObject();
    delete out.password;

    res.status(201).json({ success: true, data: out });
  } catch (err) {
    next(err);
  }
};

exports.updateUser = async (req, res, next) => {
  try {
    const id = req.params.id;

    if (!req.user) return res.status(401).json({ success: false, error: 'Not authenticated' });
    if (String(req.user._id) !== String(id) && req.user.rol !== 'admin') {
      return res.status(403).json({ success: false, error: 'No autorizado' });
    }

    const updates = { ...req.body };
    if (updates.rol && req.user.rol !== 'admin') delete updates.rol;

    if (updates.password) {
      const user = await User.findById(id);
      if (!user) return res.status(404).json({ success: false, error: 'Usuario no encontrado' });
      user.nombre = updates.nombre ?? user.nombre;
      user.telefono = updates.telefono ?? user.telefono;
      user.direcciones = updates.direcciones ?? user.direcciones;
      if (updates.email) user.email = updates.email;
      if (updates.password) user.password = updates.password; 
      if (req.user.rol === 'admin' && updates.rol) user.rol = updates.rol;
      await user.save();
      const out = user.toObject();
      delete out.password;
      return res.json({ success: true, data: out });
    }

    const userUpdated = await User.findByIdAndUpdate(id, { $set: updates }, { new: true, runValidators: true }).select('-password');
    if (!userUpdated) return res.status(404).json({ success: false, error: 'Usuario no encontrado' });

    res.json({ success: true, data: userUpdated });
  } catch (err) {
    next(err);
  }
};


exports.deleteUser = async (req, res, next) => {
  try {
    const id = req.params.id;

    if (!req.user) return res.status(401).json({ success: false, error: 'Not authenticated' });
    if (String(req.user._id) !== String(id) && req.user.rol !== 'admin') {
      return res.status(403).json({ success: false, error: 'No autorizado' });
    }

    const user = await User.findById(id);
    if (!user) return res.status(404).json({ success: false, error: 'Usuario no encontrado' });

    // eliminar carrito
    await Cart.deleteOne({ user: id });

    // eliminar órdenes (si decides mantener historial, no borrar órdenes)
    await Order.deleteMany({ user: id });

    // eliminar usuario
    await user.deleteOne();

    res.json({ success: true, data: {}, message: 'Usuario y datos asociados eliminados' });
  } catch (err) {
    next(err);
  }
};

