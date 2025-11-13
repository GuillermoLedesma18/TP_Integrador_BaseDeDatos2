const Review = require('../models/Review');
const Orden = require('../models/Order'); // o 'Orden', según tu modelo real

exports.createReview = async (req, res, next) => {
  try {
    const userId = req.user ? req.user._id : req.body.usuario; // soporte para token o body
    const { producto, calificacion, comentario } = req.body;

    // Validar que el usuario haya comprado el producto y la orden esté enviada o entregada
    const orden = await Orden.findOne({
      usuario: userId,
      'items.producto': producto,
      estado: { $in: ['enviado', 'entregado'] }
    });

    if (!orden) {
      return res.status(403).json({
        success: false,
        error: 'Solo puedes reseñar productos comprados'
      });
    }

    // Crear la reseña
    const review = await Review.create({
      usuario: userId,
      producto,
      calificacion,
      comentario
    });

    res.status(201).json({ success: true, data: review });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.listAll = async (req, res, next) => {
  try {
    const rev = await Review.find()
      .populate('usuario', 'nombre')
      .populate('producto', 'nombre');

    res.json({ success: true, data: rev });
  } catch (err) {
    next(err);
  }
};

exports.byProduct = async (req, res, next) => {
  try {
    const pid = req.params.productId;
    const rev = await Review.find({ producto: pid }).populate('usuario', 'nombre');
    res.json({ success: true, data: rev });
  } catch (err) {
    next(err);
  }
};

exports.topAvg = async (req, res, next) => {
  try {
    const agg = await Review.aggregate([
      {
        $group: {
          _id: '$producto', // el campo del modelo
          avgRating: { $avg: '$calificacion' },
          totalReviews: { $sum: 1 }
        }
      },
      { $sort: { avgRating: -1 } },
      {
        $lookup: {
          from: 'products', // nombre real de la colección en Mongo
          localField: '_id',
          foreignField: '_id',
          as: 'producto'
        }
      },
      { $unwind: '$producto' },
      {
        $project: {
          _id: 0,
          nombreProducto: '$producto.nombre',
          promedio: '$avgRating',
          cantidadResenas: '$totalReviews'
        }
      }
    ]);

    res.json({ success: true, data: agg });
  } catch (err) {
    next(err);
  }
};

