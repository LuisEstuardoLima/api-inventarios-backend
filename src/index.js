const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const { connectMongoDB } = require('./config/database');
const apiRoutes = require('./routes/api');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Rutas
app.use('/api', apiRoutes);

// Ruta de bienvenida
app.get('/', (req, res) => {
    res.json({
        nombre: 'API de Gestión de Inventarios',
        version: '1.0.0',
        endpoints: {
            historial: '/api/historial/producto/:id',
            comentarios: '/api/comentarios/producto/:id',
            health: '/api/health'
        }
    });
});

// Iniciar servidor
async function startServer() {
    try {
        await connectMongoDB();
        
        app.listen(PORT, () => {
            console.log(`\n🚀 Servidor corriendo en http://localhost:${PORT}`);
            console.log(`📝 Endpoints disponibles:`);
            console.log(`   GET  http://localhost:${PORT}/api/health`);
            console.log(`   GET  http://localhost:${PORT}/api/historial/producto/:id`);
            console.log(`   POST http://localhost:${PORT}/api/historial/producto`);
            console.log(`   GET  http://localhost:${PORT}/api/comentarios/producto/:id`);
            console.log(`   POST http://localhost:${PORT}/api/comentarios\n`);
        });
    } catch (error) {
        console.error('❌ Error al iniciar servidor:', error);
        process.exit(1);
    }
}

startServer();