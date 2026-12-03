# API VigíaRío

API REST de Node.js y Express organizada en `routes`, `controllers`, `services`,
`repositories`, `middlewares` y `config`. Todos los valores enviados a SQL se
usan como parámetros de `mysql2/promise`.

## Inicio local

1. Copia `.env.example` de la raíz del proyecto a `.env` y configura MySQL y un
   `JWT_SECRET` aleatorio de al menos 32 caracteres.
2. Crea la base de datos y ejecuta, en orden, `db/01_schema.sql`,
   `db/02_seed.sql` y `db/03_views.sql`.
3. Desde esta carpeta ejecuta `npm install`, luego `npm test` y `npm start`.

La API comprueba conexión a MySQL al arrancar. La cuenta de registro público
siempre recibe el rol `vecino`; los roles administrativos se cambian solo desde
la ruta de usuarios protegida.

## Inicio con Docker Compose

Desde la raíz del proyecto, copia `.env.example` a `.env` y ejecuta:

```sh
docker compose up --build
```

Abre `http://localhost:8080`. Nginx sirve la aplicación y reenvía `/api` a la
API; solo el puerto web se publica en el host. La API y MySQL permanecen en la
red `vigiario_net`, y MySQL no publica ningún puerto. En el primer inicio, MySQL
crea el esquema, las vistas y los datos de prueba desde `db/`; el volumen
`db_data` conserva la base al detener o recrear los contenedores. Los scripts de
inicialización solo se ejecutan cuando el volumen está vacío.

Para detener los servicios sin borrar los datos, ejecuta `docker compose down`.

## Rutas

| Método y ruta | Acceso |
|---|---|
| `POST /api/auth/registro`, `POST /api/auth/login` | Público |
| `GET /api/auth/perfil` | Autenticado |
| `GET /api/sectores`, `GET /api/sectores/:id` | Público |
| `POST /api/sectores`, `PUT /api/sectores/:id`, `DELETE /api/sectores/:id` | Admin |
| `GET /api/lecturas` | Autenticado |
| `POST /api/lecturas` | Brigadista, admin |
| `GET /api/alertas?activa=true` | Público; solo información de riesgo sin datos personales |
| `GET /api/reportes` | Admin/brigadista: todos; vecino: propios |
| `GET /api/reportes/:id` | Admin/brigadista; vecino: solo propio |
| `POST /api/reportes` | Vecino |
| `PATCH /api/reportes/:id/estado` | Brigadista |
| `GET /api/reportes/:id/atenciones` | Autenticado; vecino solo sus reportes |
| `GET /api/estadisticas` | Admin |
| `GET /api/usuarios`, `PATCH /api/usuarios/:id` | Admin |

Las respuestas de error usan `{ "error": true, "mensaje": "...", "detalles": [] }`.
Los tokens JWT vencen en dos horas y se envían como
`Authorization: Bearer <token>`.

La colección Postman exportada está en `api/docs/VigiaRio.postman_collection.json`.
Los reportes solo avanzan `pendiente → en_atencion → atendido`; cualquier otro
salto devuelve HTTP 422.
