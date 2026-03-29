const { getMongoDB, getMySQL } = require('../config/database');
const { ObjectId } = require('mongodb');

// Obtener historial de un producto
async function getHistorialProducto(req, res) {
    try {
        const idProducto = parseInt(req.params.id);
        const { limite = 50, desde = 0 } = req.query;
        
        const dbMongo = getMongoDB();
        
        const historial = await dbMongo.collection('historial_productos')
            .find({ id_producto_mysql: idProducto })
            .sort({ fecha_cambio: -1 })
            .skip(parseInt(desde))
            .limit(parseInt(limite))
            .toArray();
        
        res.json({
            success: true,
            data: historial,
            total: historial.length
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
}

// Crear historial de producto
async function crearHistorialProducto(req, res) {
    try {
        const { id_producto_mysql, tipo_cambio, datos_previos, datos_nuevos, usuario_cambio } = req.body;
        
        const dbMongo = getMongoDB();
        const mysql = getMySQL();
        
        // Obtener información adicional de MySQL
        const [productos] = await mysql.query(
            'SELECT codigo_producto FROM Productos WHERE id_producto = ?',
            [id_producto_mysql]
        );
        
        if (productos.length === 0) {
            return res.status(404).json({ 
                success: false, 
                error: 'Producto no encontrado' 
            });
        }
        
        const historialEntry = {
            id_historial: new ObjectId().toString(),
            id_producto_mysql: id_producto_mysql,
            codigo_producto: productos[0].codigo_producto,
            fecha_cambio: new Date(),
            usuario_cambio: usuario_cambio || 'sistema',
            tipo_cambio: tipo_cambio,
            datos_previos: datos_previos || {},
            datos_nuevos: datos_nuevos || {}
        };
        
        const result = await dbMongo.collection('historial_productos')
            .insertOne(historialEntry);
        
        res.json({
            success: true,
            message: 'Historial registrado correctamente',
            id: result.insertedId
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
}

// Obtener comentarios de un producto
async function getComentariosProducto(req, res) {
    try {
        const idProducto = parseInt(req.params.id);
        
        const dbMongo = getMongoDB();
        
        const comentarios = await dbMongo.collection('comentarios_operadores')
            .find({ id_producto_mysql: idProducto })
            .sort({ fecha_comentario: -1 })
            .toArray();
        
        res.json({ 
            success: true, 
            data: comentarios 
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
}

// Crear comentario
async function crearComentario(req, res) {
    try {
        const { id_producto_mysql, id_usuario_mysql, comentario, tipo_comentario } = req.body;
        
        const dbMongo = getMongoDB();
        const mysql = getMySQL();
        
        // Obtener nombre del usuario desde MySQL
        const [usuarios] = await mysql.query(
            'SELECT nombre_usuario FROM Usuarios WHERE id_usuario = ?',
            [id_usuario_mysql]
        );
        
        const nuevoComentario = {
            id_comentario: new ObjectId().toString(),
            id_producto_mysql: id_producto_mysql,
            id_usuario_mysql: id_usuario_mysql,
            nombre_operador: usuarios[0]?.nombre_usuario || 'Desconocido',
            fecha_comentario: new Date(),
            comentario: comentario,
            tipo_comentario: tipo_comentario || 'OBSERVACION'
        };
        
        const result = await dbMongo.collection('comentarios_operadores')
            .insertOne(nuevoComentario);
        
        res.json({
            success: true,
            message: 'Comentario agregado correctamente',
            id: result.insertedId
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
}

module.exports = {
    getHistorialProducto,
    crearHistorialProducto,
    getComentariosProducto,
    crearComentario
};