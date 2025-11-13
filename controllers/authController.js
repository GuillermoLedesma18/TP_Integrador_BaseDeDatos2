const User = require('../models/User');
const jwt = require('jsonwebtoken');
const generarToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, {
expiresIn: process.env.JWT_EXPIRES_IN });
exports.register = async (req, res, next) => {
try {
const { nombre, email, password } = req.body;
const user = await User.create({ nombre, email, password });
res.status(201).json({ success:true, data: { token:
generarToken(user._id) } });
} catch (err) { next(err); }
};
exports.login = async (req, res, next) => {
try {
const { email, password } = req.body;
const user = await User.findOne({ email });
if (!user) return res.status(401).json({ success:false, error:
'Credenciales inválidas' });
const match = await user.matchPassword(password);
if (!match) return res.status(401).json({ success:false, error:
'Credenciales inválidas' });
res.json({ success:true, data: { token: generarToken(user._id) } });
} catch (err) { next(err); }
};
