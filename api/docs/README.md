# Colección Postman

Importa `VigiaRio.postman_collection.json` en Postman. La variable `baseUrl`
apunta a `http://localhost:8080`, que funciona con Docker Compose a través de
Nginx. Si ejecutas la API directamente en desarrollo local, cámbiala a
`http://localhost:3000`.

Ejecuta los inicios de sesión de admin, brigadista y vecino antes de las
solicitudes protegidas; cada una guarda su JWT en una variable de colección.
Las solicitudes de reportes deben ejecutarse en orden: crear, probar el salto
inválido (422), pasar a `en_atencion`, consultar atenciones y finalmente pasar a
`atendido`.

Las cuentas seed usan la contraseña `Vigia2026!`. La colección incluye una
solicitud de alta de vecino y CRUD de un sector temporal; elimínalo al terminar
la prueba. Las solicitudes que escriben en la base modifican sus datos.
