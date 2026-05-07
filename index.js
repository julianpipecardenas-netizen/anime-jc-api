require('dotenv').config();
const express     = require('express');
const cors        = require('cors');
const swaggerUi   = require('swagger-ui-express');
const swaggerSpec = require('./swagger');
const personajes  = require('./personajes');

const app  = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customSiteTitle: 'API Animes JC',
  customCss: '.swagger-ui .topbar { background-color: #0d0d1a; }',
}));

app.get('/api-docs.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});

app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    service: 'API Animes JC',
    version: '1.0.0',
    animes: ['saint_seiya', 'hunter_x_hunter', 'one_piece'],
    docs: '/api-docs',
    endpoints: {
      todos: 'GET /api/:anime',
      porNombre: 'GET /api/:anime/nombre/:nombre',
      porId: 'GET /api/:anime/id/:id',
    }
  });
});

app.use('/api', personajes);

app.use((req, res) => {
  res.status(404).json({ message: 'Ruta no encontrada' });
});

app.listen(PORT, () => {
  console.log(`🎌 API Animes JC corriendo en puerto ${PORT}`);
  console.log(`📖 Swagger: http://localhost:${PORT}/api-docs`);
});
