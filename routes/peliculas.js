const express = require('express')
const router = express.Router()
const { PrismaClient } = require('@prisma/client')
const verificarToken = require('../middleware/auth')

const prisma = new PrismaClient()

// GET - listar todas las películas
router.get('/', async (req, res) => {
  const peliculas = await prisma.pelicula.findMany({
    include: { resenas: true }
  })
  res.json(peliculas)
})

// GET - obtener una película por ID
router.get('/:id', async (req, res) => {
  const pelicula = await prisma.pelicula.findUnique({
    where: { id: Number(req.params.id) },
    include: { resenas: true }
  })

  if (!pelicula) {
    return res.status(404).json({ error: 'Película no encontrada' })
  }

  res.json(pelicula)
})

// GET - top 3 mejores
router.get('/top/mejores', async (req, res) => {
  const peliculas = await prisma.pelicula.findMany({
    include: { resenas: true }
  })

  const top = peliculas
    .map(p => ({
      ...p,
      promedio: p.resenas.length
        ? p.resenas.reduce((suma, r) => suma + r.puntaje, 0) / p.resenas.length
        : 0
    }))
    .sort((a, b) => b.promedio - a.promedio)
    .slice(0, 3)

  res.json(top)
})

// POST - crear película
router.post('/', verificarToken, async (req, res) => {
  const { titulo, anio } = req.body

  if (!titulo || !anio) {
    return res.status(400).json({ error: 'titulo y anio son obligatorios' })
  }

  const nueva = await prisma.pelicula.create({
    data: { titulo, anio }
  })

  res.status(201).json(nueva)
})

// POST - crear película con reseña
router.post('/completa', verificarToken, async (req, res) => {
  const { titulo, anio, resenas } = req.body

  if (!titulo || !anio || !resenas) {
    return res.status(400).json({ error: 'titulo, anio y resenas son obligatorios' })
  }

  const nueva = await prisma.pelicula.create({
    data: {
      titulo,
      anio,
      resenas: { create: resenas }
    },
    include: { resenas: true }
  })

  res.status(201).json(nueva)
})

// POST - agregar reseña
router.post('/:id/resenas', verificarToken, async (req, res) => {
  const peliculaId = Number(req.params.id)
  const { autor, comentario, puntaje } = req.body

  const pelicula = await prisma.pelicula.findUnique({ where: { id: peliculaId } })
  if (!pelicula) {
    return res.status(404).json({ error: 'Película no encontrada' })
  }

  if (!autor || !comentario || puntaje === undefined) {
    return res.status(400).json({ error: 'autor, comentario y puntaje son obligatorios' })
  }

  if (puntaje < 1 || puntaje > 10) {
    return res.status(422).json({ error: 'puntaje debe estar entre 1 y 10' })
  }

  const resena = await prisma.resena.create({
    data: { autor, comentario, puntaje, peliculaId }
  })

  res.status(201).json(resena)
})

// DELETE - eliminar película
router.delete('/:id', verificarToken, async (req, res) => {
  const id = Number(req.params.id)

  const pelicula = await prisma.pelicula.findUnique({ where: { id } })
  if (!pelicula) {
    return res.status(404).json({ error: 'Película no encontrada' })
  }

  await prisma.resena.deleteMany({ where: { peliculaId: id } })
  await prisma.pelicula.delete({ where: { id } })

  res.status(204).send()
})

module.exports = router