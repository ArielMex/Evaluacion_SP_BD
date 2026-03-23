const express = require('express');
const sql = require('mssql');

const app = express();
// Permite que nuestra API entienda los datos en formato JSON
app.use(express.json());

// 1. Configuración de la conexión a SQL Server
const dbConfig = {
    user: 'josueAdmin', // El usuario administrador que creamos en la Actividad 1
    password: 'password456',
    server: 'localhost', // O el nombre de tu servidor (ej. 'PC-ARIEL\\SQLEXPRESS')
    database: 'tienda_ejercicio',
    options: {
        encrypt: true, 
        trustServerCertificate: true // Importante para conexiones locales
    }
};

// 2. Rutas de la API (Endpoints)

// Consultar todos los productos (GET)
app.get('/productos', async (req, res) => {
    try {
        let pool = await sql.connect(dbConfig);
        let result = await pool.request().execute('sp_consultar_productos');
        res.json(result.recordset);
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// Insertar un nuevo producto (POST)
app.post('/productos', async (req, res) => {
    try {
        const { nombre, precio, stock } = req.body;
        let pool = await sql.connect(dbConfig);
        await pool.request()
            .input('nombre', sql.VarChar(100), nombre)
            .input('precio', sql.Decimal(10, 2), precio)
            .input('stock', sql.Int, stock)
            .execute('sp_insertar_producto');
        res.json({ mensaje: 'Producto insertado correctamente' });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// Actualizar un producto existente (PUT)
app.put('/productos/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, precio, stock } = req.body;
        let pool = await sql.connect(dbConfig);
        await pool.request()
            .input('id', sql.Int, id)
            .input('nombre', sql.VarChar(100), nombre)
            .input('precio', sql.Decimal(10, 2), precio)
            .input('stock', sql.Int, stock)
            .execute('sp_actualizar_producto');
        res.json({ mensaje: 'Producto actualizado correctamente' });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// Eliminar un producto (DELETE)
app.delete('/productos/:id', async (req, res) => {
    try {
        const { id } = req.params;
        let pool = await sql.connect(dbConfig);
        await pool.request()
            .input('id', sql.Int, id)
            .execute('sp_eliminar_producto');
        res.json({ mensaje: 'Producto eliminado correctamente' });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// 3. Iniciar el servidor
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`API de la tienda corriendo en http://localhost:${PORT}`);
});