require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const conectarDB = require('./config/db');
const errorHandler = require('./middleware/error');


// routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/usuarios');
const categoryRoutes = require('./routes/categorias');
const productRoutes = require('./routes/productos');
const cartRoutes = require('./routes/carrito');
const orderRoutes = require('./routes/ordenes');
const reviewRoutes = require('./routes/resenas');


const app = express();
app.use(express.json());
app.use(cors());
app.use(morgan('dev'));


// conectar DB
conectarDB();


// mounts
app.use('/api/auth', authRoutes);
app.use('/api/usuarios', userRoutes);
app.use('/api/categorias', categoryRoutes);
app.use('/api/productos', productRoutes);
app.use('/api/carrito', cartRoutes);
app.use('/api/ordenes', orderRoutes);
app.use('/api/resenas', reviewRoutes);


// error handler (al final)
app.use(errorHandler);


const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Servidor corriendo en http://localhost:${PORT}`));