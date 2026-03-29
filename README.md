# API de Gestión de Inventarios

API REST para gestión de inventarios con integración MySQL y MongoDB.

## 🚀 Tecnologías

- **Node.js** - Entorno de ejecución
- **Express** - Framework web
- **MySQL** - Base de datos relacional (datos transaccionales)
- **MongoDB** - Base de datos NoSQL (historial y logs)
- **dotenv** - Variables de entorno

## 📋 Endpoints

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/health` | Verificar estado de la API |
| GET | `/api/historial/producto/:id` | Obtener historial de un producto |
| POST | `/api/historial/producto` | Registrar cambio en producto |
| GET | `/api/comentarios/producto/:id` | Obtener comentarios de un producto |
| POST | `/api/comentarios` | Agregar comentario |

## 🛠️ Instalación

1. Clonar el repositorio:
```bash
git clone https://github.com/tu-usuario/api-inventarios-backend.git
cd api-inventarios-backend