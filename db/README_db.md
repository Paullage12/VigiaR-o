# Base de datos – VigíaRío

## Diagrama entidad-relación

```mermaid
erDiagram
  usuarios ||--o{ lecturas_nivel : registra
  usuarios ||--o{ reportes : crea
  usuarios ||--o{ atenciones : ejecuta
  sectores ||--o{ reportes : tiene
  sectores ||--o{ alertas : genera
  lecturas_nivel ||--o{ alertas : origina
  reportes ||--o{ atenciones : recibe

  usuarios { int id PK
    string nombres
    string email UK
    string password_hash
    enum rol
    bool activo }
  sectores { int id PK
    string nombre
    string distrito
    enum rio
    decimal cota_m
    decimal latitud
    decimal longitud }
  lecturas_nivel { int id PK
    enum rio
    decimal nivel_m
    datetime fecha_hora
    int registrado_por FK }
  alertas { int id PK
    int sector_id FK
    int lectura_id FK
    enum nivel
    bool activa
    datetime creada_en }
  reportes { int id PK
    int vecino_id FK
    int sector_id FK
    enum tipo
    text descripcion
    string foto_url
    enum estado
    datetime creado_en }
  atenciones { int id PK
    int reporte_id FK
    int brigadista_id FK
    string accion
    datetime fecha_hora }
```

## Justificación de ON DELETE

| FK | Acción | Por qué |
|---|---|---|
| lecturas_nivel.registrado_por → usuarios | RESTRICT | Es auditoría; los usuarios se desactivan, no se borran |
| alertas.sector_id → sectores | CASCADE | Dato derivado, no tiene sentido sin el sector |
| alertas.lectura_id → lecturas_nivel | CASCADE | Dato derivado de la lectura |
| reportes.vecino_id → usuarios | RESTRICT | Se conserva el historial de incidencias |
| reportes.sector_id → sectores | RESTRICT | No borrar sectores que tienen reportes |
| atenciones.reporte_id → reportes | CASCADE | Las atenciones son detalle del reporte |
| atenciones.brigadista_id → usuarios | RESTRICT | Se conserva quién hizo cada acción |

## Usuarios de prueba (contraseña de todos: `Vigia2026!`)

| Rol | Emails |
|---|---|
| admin | admin1@vigiario.pe, admin2@…, admin3@… |
| brigadista | brigadista1@vigiario.pe, brigadista2@…, brigadista3@… |
| vecino | vecino1@vigiario.pe, vecino2@…, vecino3@… |

## Consultas pedidas

```sql
-- Resumen por sector (ordenable por pendientes)
SELECT * FROM v_resumen_sector ORDER BY pendientes DESC;

-- Tiempo promedio de atención por tipo (creado_en → primera atención)
SELECT * FROM v_tiempo_promedio_atencion;

-- Comprobar el índice de reportes pendientes por sector (pregunta de sustentación)
EXPLAIN SELECT COUNT(*) FROM reportes WHERE estado = 'pendiente' AND sector_id = 1;
```

## Regla de alertas (para el servicio de la API)

`dif = nivel_m − cota_m`: `≥ 0` roja · `[-0.50, 0)` naranja · `[-1.00, -0.50)` amarilla · `< -1.00` sin alerta.
En una transacción: INSERT lectura → `UPDATE alertas SET activa=0` de los sectores de ese río → INSERT de alertas nuevas → COMMIT (ROLLBACK si algo falla).
