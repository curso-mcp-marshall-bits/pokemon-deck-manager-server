# Pokémon Deck Manager Server

Un servidor Node.js con TypeScript que gestiona decks de Pokémon y sus Pokémons asociados. Utiliza una base de datos H2 en memoria y se integra con la API de PokéAPI para obtener información de Pokémons.

## Características

- ✅ CRUD completo para Decks
- ✅ CRUD completo para Pokémons
- ✅ Relación Deck-Pokémon (máximo 5 Pokémons por Deck)
- ✅ Integración con PokéAPI para obtener datos de Pokémons
- ✅ Base de datos H2 en memoria
- ✅ TypeScript 
- ✅ Hot reload con Nodemon en desarrollo

## Requisitos

- **Node.js** 

## Instalación

Usa tu gestor de paquetes preferido para instalar las dependencias:

Ejemplo con npm:
```bash
npm install
```

## Scripts disponibles

```bash
# Iniciar servidor en modo desarrollo con hot reload (nodemon)
npm run dev

# Compilar TypeScript a JavaScript
npm run build

# Iniciar servidor compilado en producción
npm start
```

## Estructura del proyecto

```
src/
├── index.ts                 # Punto de entrada de la aplicación
├── models/
│   └── types.ts            # Interfaces TypeScript (Pokemon, Deck)
├── services/
│   ├── database.service.ts # Servicio de base de datos H2
│   └── pokeapi.service.ts  # Servicio para consultar PokéAPI
├── controllers/
│   ├── pokemon.controller.ts # Lógica de Pokémons
│   └── deck.controller.ts    # Lógica de Decks
└── routes/
    ├── pokemons.routes.ts   # Rutas para Pokémons
    └── decks.routes.ts      # Rutas para Decks
```

## API Endpoints

### Pokémons

#### 1. Crear un Pokémon desde PokéAPI
```http
POST /pokemons
Content-Type: application/json

{
  "nameOrId": "pikachu"
}
```

**Respuesta (201):**
```json
{
  "id": 25,
  "name": "pikachu",
  "moves": ["static", "lightning-rod", "volt-absorb", "surge-surfer", "electric-surge"],
  "sprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/pokemon/25.png",
  "deckId": null
}
```

#### 2. Obtener todos los Pokémons
```http
GET /pokemons
```

**Respuesta (200):**
```json
[
  {
    "id": 25,
    "name": "pikachu",
    "moves": ["static", "lightning-rod", "volt-absorb", "surge-surfer", "electric-surge"],
    "sprite": "https://...",
    "deckId": null
  },
  ...
]
```

#### 3. Obtener Pokémon por ID
```http
GET /pokemons/:id
```

#### 4. Actualizar Pokémon (nombre)
```http
PUT /pokemons/:id
Content-Type: application/json

{
  "name": "pikachu-custom"
}
```

#### 5. Eliminar Pokémon
```http
DELETE /pokemons/:id
```

---

### Decks

#### 1. Crear un Deck
```http
POST /decks
Content-Type: application/json

{
  "name": "Mi Deck de Fuego"
}
```

**Respuesta (201):**
```json
{
  "id": 1,
  "name": "Mi Deck de Fuego"
}
```

#### 2. Obtener todos los Decks con sus Pokémons
```http
GET /decks
```

**Respuesta (200):**
```json
[
  {
    "id": 1,
    "name": "Mi Deck de Fuego",
    "pokemons": [
      {
        "id": 4,
        "name": "charmander",
        "moves": [...],
        "sprite": "https://...",
        "deckId": 1
      }
    ]
  }
]
```

#### 3. Obtener Deck específico con sus Pokémons
```http
GET /decks/:id
```

#### 4. Actualizar nombre del Deck
```http
PUT /decks/:id
Content-Type: application/json

{
  "name": "Mi Deck de Fuego Mejorado"
}
```

#### 5. Eliminar Deck
```http
DELETE /decks/:id
```

---

### Relación Deck-Pokémon

#### 1. Añadir Pokémon a un Deck
```http
POST /decks/:deckId/pokemons/:pokemonId
```

**Validaciones:**
- El Deck debe existir
- El Pokémon debe existir
- El Pokémon no puede estar en otro Deck
- El Deck no puede tener más de 5 Pokémons

**Respuesta (200):**
```json
{
  "id": 25,
  "name": "pikachu",
  "moves": [...],
  "sprite": "https://...",
  "deckId": 1
}
```

#### 2. Remover Pokémon de un Deck
```http
DELETE /decks/:deckId/pokemons/:pokemonId
```

---

### Health Check

```http
GET /health
```

**Respuesta (200):**
```json
{
  "status": "ok"
}
```

## Códigos de respuesta HTTP

| Código | Descripción |
|--------|------------|
| 200 | OK - Solicitud exitosa |
| 201 | Created - Recurso creado |
| 204 | No Content - Eliminación exitosa |
| 400 | Bad Request - Solicitud inválida |
| 404 | Not Found - Recurso no encontrado |
| 409 | Conflict - Conflicto (nombre duplicado, límite alcanzado) |
| 500 | Internal Server Error - Error del servidor |

## Ejemplos de uso con cURL

### Crear un Pokémon
```bash
curl -X POST http://localhost:3000/pokemons \
  -H "Content-Type: application/json" \
  -d '{"nameOrId": "pikachu"}'
```

### Crear un Deck
```bash
curl -X POST http://localhost:3000/decks \
  -H "Content-Type: application/json" \
  -d '{"name": "Mi Deck"}'
```

### Obtener todos los Decks
```bash
curl http://localhost:3000/decks
```

### Añadir Pokémon a Deck
```bash
curl -X POST http://localhost:3000/decks/1/pokemons/25
```

### Remover Pokémon de Deck
```bash
curl -X DELETE http://localhost:3000/decks/1/pokemons/25
```

## Logging

El servidor registra automáticamente todas las requests con el siguiente formato:

```
[2025-12-15T10:30:45.123Z] POST /pokemons - 201 (156ms)
[2025-12-15T10:30:46.234Z] GET /decks/1 - 200 (45ms)
```

## Base de datos

La base de datos H2 se ejecuta **en memoria**, lo que significa:
- ✅ No requiere instalación externa ni configuración adicional
- ❌ Los datos se pierden al reiniciar el servidor

### Esquema

**Tabla: decks**
```sql
CREATE TABLE decks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE
);
```

**Tabla: pokemons**
```sql
CREATE TABLE pokemons (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  moves TEXT NOT NULL,          -- JSON array de strings
  sprite TEXT NOT NULL,
  deckId INTEGER,
  FOREIGN KEY (deckId) REFERENCES decks(id) ON DELETE SET NULL
);
```

## Notas
Este servidor es un proyecto con propósitos educativos para realizar pruebas conectando un MCP server a la base de datos. 