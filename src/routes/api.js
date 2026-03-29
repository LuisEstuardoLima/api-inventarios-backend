const express = require('express');
const router = express.Router();
const historialController = require('../controllers/historialController');

// RUTAS PARA HISTORIAL DE PRODUCTOS
router.get('/historial/producto/:id', historialController.getHistorialProducto);
router.post('/historial/producto', historialController.crearHistorialProducto);

// RUTAS PARA COMENTARIOS
router.get('/comentarios/producto/:id', historialController.getComentariosProducto);
router.post('/comentarios', historialController.crearComentario);

// RUTA DE PRUEBA
router.get('/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        message: 'API funcionando correctamente',
        timestamp: new Date()
    });
});

module.exports = router;