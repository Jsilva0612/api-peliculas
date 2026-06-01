const express = require('express')
const app = express()

const authRoutes = require('./routes/auth')
const peliculasRoutes = require('./routes/peliculas')

app.use(express.json())

app.use('/auth', authRoutes)
app.use('/peliculas', peliculasRoutes)

app.listen(3000, () => {
  console.log('API corriendo en http://localhost:3000')
})