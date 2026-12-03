# VigíaRío — guía de presentación (10 minutos)

Completar los campos de integrantes y la sección Git con los datos reales del
equipo antes de presentar. No afirmar que existe un PR o conflicto resuelto
hasta verificarlo en el repositorio.

## Guion por tiempo

| Tiempo | Contenido y demostración |
|---|---|
| 0:00–1:00 | **Problema y solución.** En Iquitos, vecinos y brigadas necesitan coordinar alertas de creciente y ayuda. VigíaRío centraliza lecturas, alertas por sector y reportes con atención trazable. |
| 1:00–2:00 | **Arranque.** En una base limpia: copiar `.env.example` a `.env` y ejecutar `docker compose up --build`. Mostrar `http://localhost:8080`; explicar que MySQL inicializa esquema/semillas y que `db_data` persiste. |
| 2:00–3:20 | **Vecino.** Iniciar sesión con una cuenta vecina, crear un reporte y mostrarlo en la bandeja. |
| 3:20–4:40 | **Brigadista.** Registrar una lectura alta del río para producir alerta roja; abrir el reporte creado y avanzar su estado por `en_atencion` hasta `atendido`, dejando una atención registrada. |
| 4:40–6:00 | **Admin.** Abrir el panel y revisar reportes, alertas y estadísticas. |
| 6:00–8:00 | **Código.** Recorrer la transacción de lectura/alertas y el middleware de autenticación/autorización. Explicar rollback ante error y la separación de roles en rutas. |
| 8:00–9:00 | **Git.** Mostrar ramas, commits y un PR revisado en el repositorio real: [completar URL, PR y evidencia]. |
| 9:00–10:00 | **Cierre.** Resumir limitaciones observadas y la siguiente mejora priorizada por el equipo. |

### Preparación de la demo

- Usa un volumen vacío si quieres mostrar la inicialización de semillas.
- Cuentas y contraseña semilla están en el README raíz.
- Las alertas se calculan con `nivel_m - cota_m`: roja si es `>= 0`; naranja si
  es `>= -0.5`; amarilla si es `>= -1`; de lo contrario no se genera alerta.
- Para no dejar el reporte a medio camino, realiza ambas transiciones de estado
  (`pendiente → en_atencion → atendido`).
- Importa la colección Postman en `api/docs/` como plan alternativo de demo.

## Preguntas de sustentación

1. **¿Qué pasa si falla la creación de una alerta después de guardar la lectura?**  
   La lectura, el cambio de alertas activas y las alertas nuevas ocurren dentro
   de la misma transacción. El `catch` ejecuta `ROLLBACK` y relanza el error;
   no queda guardada solo la lectura ni un estado parcial. Código:
   [api/src/repositories/readings.repository.js](api/src/repositories/readings.repository.js).

2. **¿Por qué no se guarda el JWT en la base? ¿Cómo invalidar una sesión?**  
   El JWT es autocontenido y se valida con la firma, por eso no hace falta una
   fila por token. En cada solicitud protegida el middleware vuelve a buscar al
   usuario y comprueba `activo`; desactivarlo invalida su acceso en la siguiente
   solicitud. Para revocar solo un token antes de su expiración, se podría añadir
   `token_version` o una lista de revocación por `jti`.

3. **¿Qué impide que un vecino cambie el estado desde Postman?**  
   La ruta requiere autenticación y `authorize('brigadista')`; la autorización
   se aplica en el servidor, no depende de la interfaz. Además, el servicio
   valida transiciones consecutivas y rechaza saltos con HTTP 422.

4. **¿Por qué el Dockerfile web tiene dos etapas? ¿Qué pesaría sin ellas?**  
   Node/Vite y dependencias de compilación solo se usan para producir `dist/`.
   La imagen final contiene Nginx y los archivos estáticos, no Node, `node_modules`
   ni herramientas de build. El tamaño exacto debe medirse con `docker images`;
   no se ha medido en un host sin Docker.

5. **¿Qué índice usa el filtro por estado y sector? ¿Cómo comprobarlo?**  
   El esquema define `idx_reportes_estado (estado)` e
   `idx_reportes_sector_id (sector_id)` por separado; no hay un índice compuesto
   en la versión actual. Ejecutar el `EXPLAIN` documentado en
   [db/README_db.md](db/README_db.md) muestra cuál elige el optimizador para los
   datos y versión de MySQL concretos. Si la consulta es frecuente y el plan lo
   justifica, evaluar un índice compuesto `(estado, sector_id)`.

6. **¿Qué hace el interceptor de Axios ante un 401?**  
   El interceptor de solicitudes adjunta el token como Bearer. Si una respuesta
   es 401 y hay token guardado, dispara `vigiario:session-expired`; el contexto
   de autenticación escucha el evento, borra token/usuario de `localStorage` y
   cierra la sesión. También normaliza y rechaza el error para el llamador.
   Código: [web/src/api/client.js](web/src/api/client.js) y
   [web/src/auth/AuthContext.jsx](web/src/auth/AuthContext.jsx).

7. **¿Cómo resolvieron el último conflicto de merge?**  
   Responder con un ejemplo real del historial del equipo: archivos en conflicto,
   cómo compararon las ramas, decisión acordada, pruebas ejecutadas y PR que lo
   documenta. Completar esta respuesta después de revisar el repositorio; no
   inventar un conflicto.
