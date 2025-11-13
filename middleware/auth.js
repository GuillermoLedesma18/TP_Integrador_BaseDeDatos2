const jwt = require('jsonwebtoken');
const User = require('../models/User');

// 🔒 Middleware para proteger rutas (requiere token)
exports.protect = async (req, res, next) => {
  let token;

  // 🔍 Obtener token del encabezado Authorization
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    token = auth.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, error: 'No token provided' });
  }

  try {
    // ✅ Verificar el token y obtener el payload decodificado
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // ✅ Buscar usuario en base al ID del token
    req.user = await User.findById(decoded.id).select('-password');

    if (!req.user) {
      return res.status(401).json({ success: false, error: 'User not found' });
    }

    console.log('🔍 Usuario autenticado:', req.user.email);
    next();
  } catch (err) {
    console.error('❌ Error en protect:', err.message);
    return res.status(401).json({ success: false, error: 'Token inválido o expirado' });
  }
};

// 👑 Middleware para restringir por rol
exports.authorize = (...roles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, error: 'Not authenticated' });
  }

  if (!roles.includes(req.user.rol)) {
    return res.status(403).json({ success: false, error: 'No autorizado' });
  }

  next();
};
