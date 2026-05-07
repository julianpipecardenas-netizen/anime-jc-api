const express = require('express');
const router  = express.Router();
const pool    = require('./db');

/**
 * @swagger
 * /api/{anime}:
 *   get:
 *     summary: Obtener todos los personajes de un anime
 *     tags: [Personajes]
 *     parameters:
 *       - in: path
 *         name: anime
 *         required: true
 *         schema:
 *           type: string
 *           enum: [saint_seiya, hunter_x_hunter, one_piece]
 *     responses:
 *       200:
 *         description: Lista de personajes con imágenes
 *       404:
 *         description: Anime no encontrado
 *       500:
 *         description: Error interno
 */
router.get('/:anime', async (req, res) => {
  const { anime } = req.params;
  const animesValidos = ['saint_seiya', 'hunter_x_hunter', 'one_piece'];
  if (!animesValidos.includes(anime)) {
    return res.status(404).json({ message: 'Anime no válido. Usa: saint_seiya, hunter_x_hunter, one_piece' });
  }
  try {
    const result = await pool.query(
      'SELECT * FROM personajes WHERE anime = $1 ORDER BY id', [anime]
    );
    const personajes = await Promise.all(result.rows.map(async p => {
      const imgs = await pool.query(
        'SELECT tipo, url FROM imagenes WHERE personaje_id = $1 ORDER BY tipo', [p.id]
      );
      return { ...p, imagenes: imgs.rows };
    }));
    res.json(personajes);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error al obtener personajes' });
  }
});

/**
 * @swagger
 * /api/{anime}/nombre/{nombre}:
 *   get:
 *     summary: Buscar personaje por nombre en un anime
 *     tags: [Personajes]
 *     parameters:
 *       - in: path
 *         name: anime
 *         required: true
 *         schema:
 *           type: string
 *           enum: [saint_seiya, hunter_x_hunter, one_piece]
 *       - in: path
 *         name: nombre
 *         required: true
 *         schema:
 *           type: string
 *         example: Luffy
 *     responses:
 *       200:
 *         description: Personaje encontrado con sus imágenes
 *       404:
 *         description: Personaje no encontrado
 *       500:
 *         description: Error interno
 */
router.get('/:anime/nombre/:nombre', async (req, res) => {
  const { anime, nombre } = req.params;
  const animesValidos = ['saint_seiya', 'hunter_x_hunter', 'one_piece'];
  if (!animesValidos.includes(anime)) {
    return res.status(404).json({ message: 'Anime no válido' });
  }
  try {
    const result = await pool.query(
      `SELECT * FROM personajes 
       WHERE anime = $1 AND LOWER(nombre) = LOWER($2)`,
      [anime, nombre]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: `Personaje "${nombre}" no encontrado en ${anime}` });
    }
    const personaje = result.rows[0];
    const imgs = await pool.query(
      'SELECT tipo, url FROM imagenes WHERE personaje_id = $1 ORDER BY tipo', [personaje.id]
    );
    res.json({ ...personaje, imagenes: imgs.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error al buscar personaje' });
  }
});

/**
 * @swagger
 * /api/{anime}/id/{id}:
 *   get:
 *     summary: Buscar personaje por ID
 *     tags: [Personajes]
 *     parameters:
 *       - in: path
 *         name: anime
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Personaje encontrado
 *       404:
 *         description: No encontrado
 *       500:
 *         description: Error interno
 */
router.get('/:anime/id/:id', async (req, res) => {
  const { anime, id } = req.params;
  try {
    const result = await pool.query(
      'SELECT * FROM personajes WHERE anime = $1 AND id = $2', [anime, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Personaje no encontrado' });
    }
    const personaje = result.rows[0];
    const imgs = await pool.query(
      'SELECT tipo, url FROM imagenes WHERE personaje_id = $1 ORDER BY tipo', [personaje.id]
    );
    res.json({ ...personaje, imagenes: imgs.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error al buscar personaje' });
  }
});

module.exports = router;
