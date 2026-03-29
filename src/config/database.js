const mysql = require('mysql2/promise');
const { MongoClient } = require('mongodb');
require('dotenv').config();

// Configuración de MySQL
const mysqlPool = mysql.createPool({
    host: process.env.MYSQL_HOST || 'localhost',
    port: process.env.MYSQL_PORT || 3306,
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || 'trinity',
    database: process.env.MYSQL_DATABASE || 'SistemaInventarios',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Configuración de MongoDB
let mongoClient;
let dbMongo;

async function connectMongoDB() {
    try {
        mongoClient = new MongoClient(process.env.MONGO_URI || 'mongodb://localhost:27017');
        await mongoClient.connect();
        dbMongo = mongoClient.db('SistemaInventarioLogs');
        console.log('✅ Conectado a MongoDB');
        return dbMongo;
    } catch (error) {
        console.error('❌ Error conectando a MongoDB:', error);
        throw error;
    }
}

function getMongoDB() {
    return dbMongo;
}

function getMySQL() {
    return mysqlPool;
}

module.exports = {
    connectMongoDB,
    getMongoDB,
    getMySQL,
    mysqlPool
};