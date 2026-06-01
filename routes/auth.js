const express = require('express')
const router = express.Router()
const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')

const prisma = new PrismaClient()
const SECRET = 'mi_clave_secreta_123'

// POST - registrar usuario
router.post('/registro', async (req, res) => {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ error: 'email y password son obligatorios' })
  }

  const passwordEncriptada = await bcrypt.hash(password, 10)

  const usuario = await prisma.usuario.create({
    data: { email, password: passwordEncriptada }
  })

  res.status(201).json({ id: usuario.id, email: usuario.email })
})

// POST - login
router.post('/login', async (req, res) => {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ error: 'email y password son obligatorios' })
  }

  const usuario = await prisma.usuario.findUnique({ where: { email } })

  if (!usuario) {
    return res.status(401).json({ error: 'Credenciales inválidas' })
  }

  const passwordValida = await bcrypt.compare(password, usuario.password)

  if (!passwordValida) {
    return res.status(401).json({ error: 'Credenciales inválidas' })
  }

  const token = jwt.sign({ id: usuario.id, email: usuario.email }, SECRET)

  res.json({ token })
})

module.exports = router