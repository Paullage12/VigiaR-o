import { useMemo } from 'react';
import useResource from './useResource';

export default function useReportes(filters = {}) {
  const query = useMemo(() => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== '' && value !== undefined && value !== null) params.set(key, value);
    });
    return params.toString();
  }, [filters.estado, filters.tipo, filters.sector, filters.page, filters.limit]);

  return useResource(`/reportes${query ? `?${query}` : ''}`);
}
