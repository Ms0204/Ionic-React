const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Base de datos SQLite
const dbPath = path.join(__dirname, 'database.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error al conectar a la base de datos:', err.message);
  } else {
    console.log('Conectado a SQLite');
    initializeDatabase();
  }
});

// Inicializar tabla de productos
function initializeDatabase() {
  db.run(`
    CREATE TABLE IF NOT EXISTS productos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      descripcion TEXT,
      precio REAL NOT NULL,
      cantidad INTEGER NOT NULL DEFAULT 0,
      categoria TEXT,
      activo INTEGER DEFAULT 1,
      fechaCreacion DATETIME DEFAULT CURRENT_TIMESTAMP,
      fechaActualizacion DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) {
      console.error('Error al crear tabla:', err.message);
    } else {
      console.log('Tabla de productos lista');
    }
  });
}

// CRUD - CREATE (POST)
app.post('/api/productos', (req, res) => {
  const { nombre, descripcion, precio, cantidad, categoria } = req.body;

  if (!nombre || !precio) {
    return res.status(400).json({ 
      success: false, 
      message: 'El nombre y precio son requeridos' 
    });
  }

  const query = `
    INSERT INTO productos (nombre, descripcion, precio, cantidad, categoria)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.run(query, [nombre, descripcion, precio, cantidad, categoria], function(err) {
    if (err) {
      return res.status(500).json({ 
        success: false, 
        message: 'Error al crear producto', 
        error: err.message 
      });
    }
    
    res.status(201).json({
      success: true,
      message: 'Producto creado exitosamente',
      id: this.lastID
    });
  });
});

// CRUD - READ (GET todos)
app.get('/api/productos', (req, res) => {
  const query = 'SELECT * FROM productos WHERE activo = 1 ORDER BY id DESC';

  db.all(query, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ 
        success: false, 
        message: 'Error al obtener productos', 
        error: err.message 
      });
    }

    res.json({
      success: true,
      data: rows,
      total: rows.length
    });
  });
});

// CRUD - READ (GET por ID)
app.get('/api/productos/:id', (req, res) => {
  const { id } = req.params;
  const query = 'SELECT * FROM productos WHERE id = ? AND activo = 1';

  db.get(query, [id], (err, row) => {
    if (err) {
      return res.status(500).json({ 
        success: false, 
        message: 'Error al obtener producto', 
        error: err.message 
      });
    }

    if (!row) {
      return res.status(404).json({ 
        success: false, 
        message: 'Producto no encontrado' 
      });
    }

    res.json({
      success: true,
      data: row
    });
  });
});

// CRUD - UPDATE (PUT)
app.put('/api/productos/:id', (req, res) => {
  const { id } = req.params;
  const { nombre, descripcion, precio, cantidad, categoria } = req.body;

  if (!nombre || !precio) {
    return res.status(400).json({ 
      success: false, 
      message: 'El nombre y precio son requeridos' 
    });
  }

  const query = `
    UPDATE productos 
    SET nombre = ?, descripcion = ?, precio = ?, cantidad = ?, categoria = ?, fechaActualizacion = CURRENT_TIMESTAMP
    WHERE id = ?
  `;

  db.run(query, [nombre, descripcion, precio, cantidad, categoria, id], function(err) {
    if (err) {
      return res.status(500).json({ 
        success: false, 
        message: 'Error al actualizar producto', 
        error: err.message 
      });
    }

    if (this.changes === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Producto no encontrado' 
      });
    }

    res.json({
      success: true,
      message: 'Producto actualizado exitosamente'
    });
  });
});

// CRUD - DELETE (DELETE)
app.delete('/api/productos/:id', (req, res) => {
  const { id } = req.params;
  
  // Eliminación lógica (soft delete)
  const query = 'UPDATE productos SET activo = 0, fechaActualizacion = CURRENT_TIMESTAMP WHERE id = ?';

  db.run(query, [id], function(err) {
    if (err) {
      return res.status(500).json({ 
        success: false, 
        message: 'Error al eliminar producto', 
        error: err.message 
      });
    }

    if (this.changes === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Producto no encontrado' 
      });
    }

    res.json({
      success: true,
      message: 'Producto eliminado exitosamente'
    });
  });
});

// Manejo de errores global
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Error interno del servidor',
    error: err.message
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});
