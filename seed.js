const { MongoClient } = require('mongodb');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function generarDatosHistoricos() {
    // 1. Connection Configurations
    const mongoClient = new MongoClient(process.env.MONGO_URI || 'mongodb://localhost:27017');
    const mysqlPool = mysql.createPool({
        host: process.env.MYSQL_HOST || 'localhost',
        user: process.env.MYSQL_USER || 'root',
        password: process.env.MYSQL_PASSWORD || '',
        database: process.env.MYSQL_DB || 'SistemaInventarios'
    });

    try {
        await mongoClient.connect();
        const dbMongo = mongoClient.db('SistemaInventarioLogs');
        console.log("Connected to MongoDB and MySQL...");

        // 2. Data for simulation
        const productos = [
            { codigo: 'LAP001', nombre: 'Laptop HP', precio: 850.00 },
            { codigo: 'LAP002', nombre: 'Laptop Dell', precio: 920.00 },
            { codigo: 'MOUSE01', nombre: 'Mouse Inalámbrico', precio: 25.50 },
            { codigo: 'TEC01', nombre: 'Teclado Mecánico', precio: 89.90 },
            { codigo: 'MON01', nombre: 'Monitor 24"', precio: 245.00 }
        ];
        const usuarios = ['admin', 'juan.perez', 'maria.garcia', 'carlos.lopez'];
        const almacenes = ['Central', 'Norte', 'Sur'];

        const transaccionesSimuladas = [];
        const fechaFin = new Date();
        const fechaInicio = new Date();
        fechaInicio.setMonth(fechaInicio.getMonth() - 6); // 6 months of history

        console.log("Generating 1000 transactions...");

        for (let i = 0; i < 1000; i++) {
            const numProductos = Math.floor(Math.random() * 3) + 1;
            const productosVendidos = [];
            let total = 0;

            for (let j = 0; j < numProductos; j++) {
                const prod = productos[Math.floor(Math.random() * productos.length)];
                const cantidad = Math.floor(Math.random() * 3) + 1;
                const precioVenta = prod.precio * (1 + (Math.random() * 0.1 - 0.05));

                productosVendidos.push({
                    codigo: prod.codigo,
                    nombre: prod.nombre,
                    cantidad: cantidad,
                    precio: parseFloat(precioVenta.toFixed(2))
                });
                total += cantidad * precioVenta;
            }

            const fechaAleatoria = new Date(fechaInicio.getTime() + Math.random() * (fechaFin.getTime() - fechaInicio.getTime()));

            transaccionesSimuladas.push({
                id_transaccion_origen: 1000 + i,
                fecha: fechaAleatoria,
                productos: productosVendidos,
                total: parseFloat(total.toFixed(2)),
                usuario: usuarios[Math.floor(Math.random() * usuarios.length)],
                almacen: almacenes[Math.floor(Math.random() * almacenes.length)],
                tipo_pago: ['EFECTIVO', 'TARJETA', 'TRANSFERENCIA'][Math.floor(Math.random() * 3)]
            });
        }

        // 3. Insert into MongoDB
        const result = await dbMongo.collection('transacciones_historicas').insertMany(transaccionesSimuladas);
        console.log(`✅ Successfully inserted ${result.insertedCount} historical transactions.`);

        // 4. Generate Daily Metrics
        const metricasDiarias = [];
        const fechasUnicas = [...new Set(transaccionesSimuladas.map(t => t.fecha.toISOString().split('T')[0]))];

        for (const fechaStr of fechasUnicas) {
            const dia = transaccionesSimuladas.filter(t => t.fecha.toISOString().split('T')[0] === fechaStr);
            const ingresos = dia.reduce((sum, t) => sum + t.total, 0);
            metricasDiarias.push({
                fecha: new Date(fechaStr),
                metricas: {
                    total_ventas: dia.length,
                    ingresos_totales: ingresos,
                    productos_vendidos: dia.reduce((sum, t) => sum + t.productos.reduce((s, p) => s + p.cantidad, 0), 0),
                    ticket_promedio: ingresos / dia.length
                }
            });
        }

        await dbMongo.collection('metricas_diarias').insertMany(metricasDiarias);
        console.log(`✅ Successfully inserted ${metricasDiarias.length} daily metrics.`);

    } catch (error) {
        console.error("❌ Error seeding data:", error);
    } finally {
        await mongoClient.close();
        await mysqlPool.end();
        process.exit();
    }
}

generarDatosHistoricos();