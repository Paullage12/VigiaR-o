# VigíaRío Web

Aplicación React con Vite, React Router, Axios y Recharts.

## Desarrollo

1. Inicia la API desde `api/` y configura la base de datos siguiendo su README.
2. Desde esta carpeta ejecuta `npm install` y `npm run dev`.
3. Abre `http://localhost:5173`. Si la API está en otra dirección, copia
   `.env.example` a `.env.local` y define `VITE_API_URL`.

La portada pública muestra alertas activas sin información personal. El panel
disponible depende del rol de la cuenta autenticada: vecino, brigadista o admin.
