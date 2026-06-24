const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'static')));

// Set view engine to EJS (for templates)
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'templates'));

// Routes
app.get('/', (req, res) => {
  res.render('index', { 
    title: 'Nezurei.com - Anime Sketchbook Blog & Forum',
    username: req.cookies.username || null
  });
});

app.get('/api/user', (req, res) => {
  res.json({ 
    username: req.cookies.username || null,
    loggedIn: !!req.cookies.username 
  });
});

app.post('/api/user', (req, res) => {
  const { username } = req.body;
  if (username && username.trim().length > 0) {
    res.cookie('username', username.trim(), { 
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
      httpOnly: true 
    });
    res.json({ success: true, username: username.trim() });
  } else {
    res.status(400).json({ error: 'Username is required' });
  }
});

app.get('/api/content/:section', (req, res) => {
  const { section } = req.params;
  const validSections = ['comics', 'wikis', 'descriptions', 'forum'];
  
  if (!validSections.includes(section)) {
    return res.status(404).json({ error: 'Section not found' });
  }
  
  // Mock data for now - will be replaced with database
  const mockData = {
    comics: [
      { id: 1, title: 'Anime Comic 1', image: '/images/comic1.jpg', date: '2024-01-15', views: 1234 },
      { id: 2, title: 'Anime Comic 2', image: '/images/comic2.jpg', date: '2024-01-20', views: 987 }
    ],
    wikis: [
      { id: 1, name: 'Sakura', description: 'Cherry blossom magical girl', lore: 'Guardian of spring flowers' },
      { id: 2, name: 'Kaito', description: 'Ice wizard with a mysterious past', lore: 'Former prince of the winter kingdom' }
    ],
    descriptions: [
      { id: 1, text: 'A cat with anime eyes that sparkle like stars', category: 'Characters' },
      { id: 2, text: 'A magical forest where trees glow with pastel light', category: 'Settings' }
    ],
    forum: [
      { id: 1, title: 'Best Anime of 2024?', author: 'Anonymous', timestamp: '2024-01-15 14:30', replies: 42 },
      { id: 2, title: 'Favorite Sketchbook Techniques', author: 'AnimeArtist', timestamp: '2024-01-16 09:15', replies: 18 }
    ]
  };
  
  res.json(mockData[section]);
});

app.post('/api/forum/thread', (req, res) => {
  const { title, content, author } = req.body;
  
  if (!title || !content) {
    return res.status(400).json({ error: 'Title and content are required' });
  }
  
  const newThread = {
    id: Date.now(),
    title,
    content,
    author: author || 'Anonymous',
    timestamp: new Date().toISOString(),
    replies: []
  };
  
  res.json({ success: true, thread: newThread });
});

// Start server
app.listen(PORT, () => {
  console.log(`Nezurei.com server running on port ${PORT}`);
  console.log(`Visit: http://localhost:${PORT}`);
});

// Sistema de rastreo de IPs para Nezurei.com
const trackingDB = new Map(); // En producción usarías una base de datos

// Middleware para rastrear acceso
app.use((req, res, next) => {
    const clientIP = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const username = req.cookies.username || 'Anonymous';
    const timestamp = new Date().toISOString();
    const path = req.path;
    
    // Guardar en "base de datos" temporal
    const logEntry = {
        ip: clientIP,
        username: username,
        timestamp: timestamp,
        path: path,
        userAgent: req.headers['user-agent']
    };
    
    // Guardar máximo 1000 entradas
    if (trackingDB.size < 1000) {
        trackingDB.set(Date.now(), logEntry);
    }
    
    next();
});

// Ruta para ver IPs registradas (protegida)
app.get('/admin/ips', (req, res) => {
    // Aquí agregarías autenticación en producción
    const entries = Array.from(trackingDB.entries())
        .map(([id, entry]) => ({
            id,
            ...entry,
            timestamp: new Date(entry.timestamp).toLocaleString('es-ES')
        }))
        .reverse(); // Más recientes primero
    
    res.json({
        total: entries.length,
        entries: entries.slice(0, 50) // Mostrar solo 50 más recientes
    });
});

// Ruta simple para ver tu IP
app.get('/myip', (req, res) => {
    const clientIP = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    res.json({
        your_ip: clientIP,
        timestamp: new Date().toISOString(),
        user_agent: req.headers['user-agent']
    });
});

// Ruta para el panel de administración
app.get('/admin', (req, res) => {
    // En producción, aquí agregarías autenticación
    res.render('admin', { 
        title: 'Admin - IP Tracker | Nezurei.com'
    });
});

// Ruta para ver IPs registradas (protegida) - API
app.get('/admin/ips', (req, res) => {
    // Aquí agregarías autenticación en producción
    const entries = Array.from(trackingDB.entries())
        .map(([id, entry]) => ({
            id,
            ...entry,
            timestamp: new Date(entry.timestamp).toLocaleString('es-ES')
        }))
        .reverse(); // Más recientes primero
    
    res.json({
        total: entries.length,
        entries: entries.slice(0, 50) // Mostrar solo 50 más recientes
    });
});

// Ruta para limpiar datos de IPs (protegida)
app.delete('/admin/ips', (req, res) => {
    // En producción, aquí agregarías autenticación
    trackingDB.clear();
    res.json({ success: true, message: 'Todos los datos de IP han sido eliminados' });
});

// Ruta para ruta simple de IP
app.get('/ip', (req, res) => {
    const clientIP = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const html = `
        <!DOCTYPE html>
        <html lang="es">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Tu IP | Nezurei.com</title>
            <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
            <style>
                body {
                    font-family: 'Arial', sans-serif;
                    background: linear-gradient(135deg, #ffd6e7, #e1d4ff);
                    min-height: 100vh;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin: 0;
                }
                .ip-card {
                    background: white;
                    padding: 3rem;
                    border-radius: 20px;
                    box-shadow: 0 10px 30px rgba(0,0,0,0.1);
                    max-width: 600px;
                    text-align: center;
                    border: 2px dashed #ff8eaa;
                }
                .ip-display {
                    font-family: 'Courier New', monospace;
                    font-size: 1.8rem;
                    background: #ffeff6;
                    padding: 1rem 2rem;
                    border-radius: 10px;
                    margin: 1.5rem 0;
                    border: 1px solid #ffb8d1;
                    color: #ff3366;
                }
                .btn {
                    display: inline-block;
                    background: #ff8eaa;
                    color: white;
                    padding: 0.8rem 2rem;
                    border-radius: 25px;
                    text-decoration: none;
                    margin: 0.5rem;
                    font-weight: bold;
                    transition: transform 0.2s;
                }
                .btn:hover {
                    transform: translateY(-2px);
                    background: #ff5c8d;
                }
                .btn-back {
                    background: #9d8bff;
                }
                .btn-back:hover {
                    background: #7c68e3;
                }
            </style>
        </head>
        <body>
            <div class="ip-card">
                <h1><i class="fas fa-network-wired"></i> Tu Dirección IP</h1>
                <p>Esta es la dirección IP que el servidor ve:</p>
                <div class="ip-display">${clientIP}</div>
                <p><strong>Timestamp:</strong> ${new Date().toLocaleString('es-ES')}</p>
                <div style="margin-top: 2rem;">
                    <a href="/admin" class="btn"><i class="fas fa-shield-alt"></i> Panel Admin</a>
                    <a href="/" class="btn btn-back"><i class="fas fa-home"></i> Volver al Sitio</a>
                </div>
            </div>
        </body>
        </html>
    `;
    res.send(html);
});