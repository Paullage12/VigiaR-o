# VigíaRío

Sistema web para coordinar alertas de creciente y reportes de vecinos en Iquitos.
Los vecinos comunican incidencias; brigadistas registran lecturas y atienden
reportes; administradores supervisan la operación.

## Equipo

> Completar con los integrantes y sus funciones antes de publicar la entrega.

| Integrante | Rol en el proyecto |
|---|---|
| [Nombre completo] | [Rol / responsabilidad] |

## Arquitectura

```mermaid
flowchart LR
  navegador[Navegador<br/>vecino · brigadista · admin] --> web[web<br/>React + Nginx<br/>localhost:8080]
  web -->|/api por HTTP/JSON| api[api<br/>Node + Express :3000]
  api --> db[(db<br/>MySQL 8)]
  db --- volumen[(volumen db_data)]
  web --- red((red Docker vigiario_net))
  api --- red
  db --- red
```

El navegador solo accede a Nginx. Nginx reenvía `/api` a la API; el puerto de
la API y MySQL no se publican en el host. La API es el único servicio que usa
MySQL. Los scripts de `db/` crean el esquema, datos de prueba y vistas en el
primer arranque con un volumen vacío.

### Diagrama entidad-relación

```mermaid
erDiagram
  usuarios ||--o{ lecturas_nivel : registra
  usuarios ||--o{ reportes : crea
  usuarios ||--o{ atenciones : ejecuta
  sectores ||--o{ reportes : tiene
  sectores ||--o{ alertas : genera
  lecturas_nivel ||--o{ alertas : origina
  reportes ||--o{ atenciones : recibe

  usuarios {
    int id PK
    string nombres
    string email UK
    string password_hash
    enum rol
    bool activo
  }
  sectores {
    int id PK
    string nombre
    string distrito
    enum rio
    decimal cota_m
    decimal latitud
    decimal longitud
  }
  lecturas_nivel {
    int id PK
    enum rio
    decimal nivel_m
    datetime fecha_hora
    int registrado_por FK
  }
  alertas {
    int id PK
    int sector_id FK
    int lectura_id FK
    enum nivel
    bool activa
    datetime creada_en
  }
  reportes {
    int id PK
    int vecino_id FK
    int sector_id FK
    enum tipo
    text descripcion
    string foto_url
    enum estado
    datetime creado_en
  }
  atenciones {
    int id PK
    int reporte_id FK
    int brigadista_id FK
    string accion
    datetime fecha_hora
  }
```

## Inicio con Docker

Requiere Docker Desktop (o Docker Engine) con Docker Compose v2.

```sh
cp .env.example .env
docker compose up --build
```

En PowerShell, usa `Copy-Item .env.example .env` para el primer comando.
Abre <http://localhost:8080>. Para detener sin borrar la base de datos:

```sh
docker compose down
```

La base persiste en `db_data`; los SQL de inicialización solo se ejecutan la
primera vez. Para reinicializarla se puede eliminar el volumen con
`docker compose down -v` (esto borra sus datos). El archivo `.env` no se debe
publicar; cambia sus credenciales antes de cualquier despliegue no local.

Para desarrollo sin Docker, sigue [api/README.md](api/README.md) y
[web/README.md](web/README.md).

## Usuarios de prueba

Todos usan la contraseña `Vigia2026!` (solo para la base semilla local).

| Rol | Cuentas |
|---|---|
| Admin | `admin1@vigiario.pe`, `admin2@vigiario.pe`, `admin3@vigiario.pe` |
| Brigadista | `brigadista1@vigiario.pe`, `brigadista2@vigiario.pe`, `brigadista3@vigiario.pe` |
| Vecino | `vecino1@vigiario.pe`, `vecino2@vigiario.pe`, `vecino3@vigiario.pe` |

## API

En Docker, la base es `http://localhost:8080`; en desarrollo local, si la API se
ejecuta directamente, es `http://localhost:3000`.

| Método | Endpoint | Acceso |
|---|---|---|
| `POST` | `/api/auth/registro` | Público |
| `POST` | `/api/auth/login` | Público |
| `GET` | `/api/auth/perfil` | Autenticado |
| `GET` | `/api/sectores`, `/api/sectores/:id` | Público |
| `POST`, `PUT`, `DELETE` | `/api/sectores`, `/api/sectores/:id` | Admin |
| `GET` | `/api/lecturas` | Autenticado |
| `POST` | `/api/lecturas` | Brigadista, admin |
| `GET` | `/api/alertas?activa=true` | Público |
| `GET` | `/api/reportes` | Admin/brigadista: todos; vecino: propios |
| `GET` | `/api/reportes/:id` | Admin/brigadista; vecino: propio |
| `POST` | `/api/reportes` | Vecino |
| `PATCH` | `/api/reportes/:id/estado` | Brigadista |
| `GET` | `/api/reportes/:id/atenciones` | Autenticado; vecino: propio |
| `GET` | `/api/estadisticas` | Admin |
| `GET`, `PATCH` | `/api/usuarios`, `/api/usuarios/:id` | Admin |

La colección está en
[api/docs/VigiaRio.postman_collection.json](api/docs/VigiaRio.postman_collection.json);
su `baseUrl` predeterminada es `http://localhost:8080`. Instrucciones de uso:
[api/docs/README.md](api/docs/README.md).

## Pruebas y sustentación

```sh
cd api
npm test
```

La guía con el guion de 10 minutos y respuestas técnicas está en
[PRESENTACION.md](PRESENTACION.md).

## Publicación y versión

Repositorio GitHub: <https://github.com/Paullage12/VigiaR-o>.

Versión de entrega: `v1.0.0`. Completar primero los datos del equipo y verificar
el estado del tag publicado antes de presentar la entrega.
