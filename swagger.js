const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API Animes JC',
      version: '1.0.0',
      description: 'Microservicio para consultar personajes de Saint Seiya, Hunter x Hunter y One Piece.',
    },
    servers: [{ url: process.env.API_BASE_URL || 'http://localhost:3000', description: 'Servidor activo' }],
    components: {
      schemas: {
        Personaje: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
            nombre: { type: 'string' },
            edad: { type: 'integer' },
            poder_tecnica: { type: 'string' },
            anime: { type: 'string' },
            imagenes: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  tipo: { type: 'string' },
                  url: { type: 'string' },
                },
              },
            },
          },
        },
      },
    },
  },
  apis: ['./*.js'],
};

module.exports = swaggerJsdoc(options);
