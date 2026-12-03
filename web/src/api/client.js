import axios from 'axios';

export const TOKEN_KEY = 'vigiario_token';
export const USER_KEY = 'vigiario_user';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  timeout: 12000,
  headers: { 'Content-Type': 'application/json' }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    if (status === 401 && localStorage.getItem(TOKEN_KEY)) {
      window.dispatchEvent(new Event('vigiario:session-expired'));
    }
    const message = error.response?.data?.mensaje
      || (status ? `Error ${status}: no se pudo completar la solicitud` : 'No se pudo conectar con VigíaRío');
    const normalized = new Error(message);
    normalized.status = status;
    normalized.detalles = error.response?.data?.detalles || [];
    normalized.cause = error;
    return Promise.reject(normalized);
  }
);

export default api;
