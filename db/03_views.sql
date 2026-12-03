-- =====================================================================
-- 03_views.sql  ·  Vistas de VigíaRío
-- =====================================================================
SET NAMES utf8mb4;

-- Resumen por sector: total de reportes, pendientes, atendidos y alerta activa.
-- LEFT JOIN para que aparezcan también los sectores sin reportes ni alertas.
-- COUNT(DISTINCT ...) evita duplicar filas al cruzar reportes con alertas.
CREATE OR REPLACE VIEW v_resumen_sector AS
SELECT
  s.id                                                              AS sector_id,
  s.nombre                                                          AS sector,
  s.distrito,
  s.rio,
  COUNT(DISTINCT r.id)                                              AS total_reportes,
  COUNT(DISTINCT CASE WHEN r.estado = 'pendiente'   THEN r.id END)  AS pendientes,
  COUNT(DISTINCT CASE WHEN r.estado = 'en_atencion' THEN r.id END)  AS en_atencion,
  COUNT(DISTINCT CASE WHEN r.estado = 'atendido'    THEN r.id END)  AS atendidos,
  MAX(a.nivel)                                                      AS alerta_activa  -- NULL = sin alerta
FROM sectores s
LEFT JOIN reportes r ON r.sector_id = s.id
LEFT JOIN alertas  a ON a.sector_id = s.id AND a.activa = 1
GROUP BY s.id, s.nombre, s.distrito, s.rio;

-- Tiempo promedio de atención por tipo de reporte:
-- diferencia entre reportes.creado_en y la PRIMERA atención (MIN(fecha_hora)).
CREATE OR REPLACE VIEW v_tiempo_promedio_atencion AS
SELECT
  r.tipo,
  COUNT(*)                                                       AS reportes_con_atencion,
  ROUND(AVG(TIMESTAMPDIFF(MINUTE, r.creado_en, p.primera_atencion)), 1) AS minutos_promedio,
  ROUND(AVG(TIMESTAMPDIFF(MINUTE, r.creado_en, p.primera_atencion)) / 60, 2) AS horas_promedio
FROM reportes r
JOIN (
  SELECT reporte_id, MIN(fecha_hora) AS primera_atencion
  FROM atenciones
  GROUP BY reporte_id
) p ON p.reporte_id = r.id
GROUP BY r.tipo;

-- Uso:  SELECT * FROM v_resumen_sector ORDER BY pendientes DESC;
--       SELECT * FROM v_tiempo_promedio_atencion;
