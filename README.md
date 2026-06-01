# 🎬 API de Películas

API REST construida con Node.js, Express, Prisma y JWT. Permite gestionar películas y reseñas con autenticación de usuarios.

---

## 🚀 Tecnologías

| Tecnología | Descripción |
|------------|-------------|
| **Node.js** | Entorno de ejecución de JavaScript en el servidor |
| **Express** | Framework para construir el servidor y los endpoints |
| **Prisma** | ORM para interactuar con la base de datos sin escribir SQL |
| **SQLite** | Base de datos liviana guardada en un archivo local |
| **JWT** | Autenticación basada en tokens |
| **bcrypt** | Encriptación de contraseñas |

---

## 📁 Estructura del proyecto

```
api-peliculas/
├── middleware/
│   └── auth.js         ← Verifica tokens JWT en endpoints protegidos
├── routes/
│   ├── auth.js         ← Endpoints de registro y login
│   └── peliculas.js    ← Endpoints de películas y reseñas
├── prisma/
│   └── schema.prisma   ← Definición de tablas de la base de datos
├── index.js            ← Punto de entrada, arranca el servidor
├── package.json
└── .env
```

---

## ⚙️ Instalación

### 1. Clona el repositorio

```bash
git clone https://github.com/tu-usuario/api-peliculas.git
cd api-peliculas
```

### 2. Instala las dependencias

```bash
npm install
```

### 3. Configura las variables de entorno

Crea un archivo `.env` en la raíz del proyecto con esto:

```
DATABASE_URL="file:./dev.db"
```

### 4. Crea la base de datos

```bash
npx prisma migrate dev --name init
```

### 5. Arranca el servidor

```bash
node index.js
```

El servidor corre en `http://localhost:3000`

---

## 🔐 Autenticación

Los endpoints de escritura (POST, DELETE) requieren un token JWT. Para obtenerlo:

1. Regístrate en `POST /auth/registro`
2. Haz login en `POST /auth/login` y copia el token
3. En cada request protegido agrega el header:

```
Authorization: Bearer tu_token_aqui
```

---

## 📡 Endpoints

### Autenticación

#### Registrar usuario
```
POST /auth/registro
```
Body:
```json
{
  "email": "usuario@ejemplo.com",
  "password": "123456"
}
```
Respuesta `201`:
```json
{
  "id": 1,
  "email": "usuario@ejemplo.com"
}
```

---

#### Login
```
POST /auth/login
```
Body:
```json
{
  "email": "usuario@ejemplo.com",
  "password": "123456"
}
```
Respuesta `200`:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

### Películas

#### Listar todas las películas
```
GET /peliculas
```
Respuesta `200`:
```json
[
  {
    "id": 1,
    "titulo": "Inception",
    "anio": 2010,
    "resenas": []
  }
]
```

---

#### Obtener una película por ID
```
GET /peliculas/:id
```
Respuesta `200`:
```json
{
  "id": 1,
  "titulo": "Inception",
  "anio": 2010,
  "resenas": [
    {
      "id": 1,
      "autor": "Santiago",
      "comentario": "Una obra maestra",
      "puntaje": 9
    }
  ]
}
```

---

#### Top 3 películas mejor puntuadas
```
GET /peliculas/top/mejores
```
Respuesta `200`:
```json
[
  {
    "id": 1,
    "titulo": "Inception",
    "anio": 2010,
    "resenas": [...],
    "promedio": 9.2
  }
]
```

---

#### Crear película 🔒
```
POST /peliculas
```
Body:
```json
{
  "titulo": "Dune",
  "anio": 2021
}
```
Respuesta `201`:
```json
{
  "id": 4,
  "titulo": "Dune",
  "anio": 2021
}
```

---

#### Crear película con reseñas 🔒
```
POST /peliculas/completa
```
Body:
```json
{
  "titulo": "Dune",
  "anio": 2021,
  "resenas": [
    {
      "autor": "Santiago",
      "comentario": "Épica",
      "puntaje": 9
    }
  ]
}
```
Respuesta `201`:
```json
{
  "id": 4,
  "titulo": "Dune",
  "anio": 2021,
  "resenas": [
    {
      "id": 1,
      "autor": "Santiago",
      "comentario": "Épica",
      "puntaje": 9,
      "peliculaId": 4
    }
  ]
}
```

---

#### Agregar reseña a una película 🔒
```
POST /peliculas/:id/resenas
```
Body:
```json
{
  "autor": "Santiago",
  "comentario": "Increíble",
  "puntaje": 9
}
```
Respuesta `201`:
```json
{
  "id": 1,
  "autor": "Santiago",
  "comentario": "Increíble",
  "puntaje": 9,
  "peliculaId": 1
}
```

---

#### Eliminar película 🔒
```
DELETE /peliculas/:id
```
Respuesta `204`: Sin contenido

---

## 🗄️ Modelos de base de datos

```prisma
model Pelicula {
  id      Int      @id @default(autoincrement())
  titulo  String
  anio    Int
  resenas Resena[]
}

model Resena {
  id         Int      @id @default(autoincrement())
  autor      String
  comentario String
  puntaje    Int
  peliculaId Int
  pelicula   Pelicula @relation(fields: [peliculaId], references: [id])
}

model Usuario {
  id       Int    @id @default(autoincrement())
  email    String @unique
  password String
}
```

---

## 🔒 Endpoints protegidos

Los endpoints marcados con 🔒 requieren token JWT. Sin token devuelven:

```json
{
  "error": "Token requerido"
}
```

Con token inválido devuelven:

```json
{
  "error": "Token inválido"
}
```

---

## 📋 Códigos de respuesta

| Código | Significado |
|--------|-------------|
| `200` | Éxito |
| `201` | Recurso creado |
| `204` | Éxito sin contenido |
| `400` | Faltan campos obligatorios |
| `401` | No autenticado o token inválido |
| `404` | Recurso no encontrado |
| `422` | Datos con formato inválido |
| `500` | Error interno del servidor |
