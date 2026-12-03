-- =====================================================================
-- 01_schema.sql  ·  VigíaRío Iquitos
-- Se ejecuta automáticamente al primer arranque del contenedor MySQL
-- (la base la crea la variable MYSQL_DATABASE del docker-compose).
-- =====================================================================
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS atenciones;
DROP TABLE IF EXISTS reportes;
DROP TABLE IF EXISTS alertas;
DROP TABLE IF EXISTS lecturas_nivel;
DROP TABLE IF EXISTS sectores;
DROP TABLE IF EXISTS usuarios;

SET FOREIGN_KEY_CHECKS = 1;

-- ---------------------------------------------------------------------
-- usuarios
-- ---------------------------------------------------------------------
CREATE TABLE usuarios (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombres       VARCHAR(120) NOT NULL,
  email         VARCHAR(150) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  rol           ENUM('admin','brigadista','vecino') NOT NULL DEFAULT 'vecino',
  activo        TINYINT(1)   NOT NULL DEFAULT 1,
  creado_en     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_usuarios_email (email),
  KEY idx_usuarios_rol (rol)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- sectores
-- ---------------------------------------------------------------------
CREATE TABLE sectores (
  id        INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre    VARCHAR(100) NOT NULL,
  distrito  VARCHAR(60)  NOT NULL,
  rio       ENUM('Amazonas','Itaya','Nanay') NOT NULL,
  cota_m    DECIMAL(6,2) NOT NULL,          -- cota del terreno (m)
  latitud   DECIMAL(9,6) NULL,
  longitud  DECIMAL(9,6) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_sectores_nombre_distrito (nombre, distrito),
  KEY idx_sectores_rio (rio)                -- la regla de alertas filtra por río
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- lecturas_nivel
-- ON DELETE RESTRICT en registrado_por: una lectura es un registro de
-- auditoría; los usuarios se desactivan (activo=0), no se borran.
-- ---------------------------------------------------------------------
CREATE TABLE lecturas_nivel (
  id             INT UNSIGNED NOT NULL AUTO_INCREMENT,
  rio            ENUM('Amazonas','Itaya','Nanay') NOT NULL,
  nivel_m        DECIMAL(6,2) NOT NULL,
  fecha_hora     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  registrado_por INT UNSIGNED NOT NULL,
  PRIMARY KEY (id),
  KEY idx_lecturas_fecha_hora (fecha_hora),
  KEY idx_lecturas_rio_fecha (rio, fecha_hora),
  CONSTRAINT fk_lecturas_usuario FOREIGN KEY (registrado_por)
    REFERENCES usuarios (id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- alertas
-- ON DELETE CASCADE en ambas FK: una alerta no tiene sentido sin el
-- sector o la lectura que la originó (es un dato derivado).
-- ---------------------------------------------------------------------
CREATE TABLE alertas (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  sector_id  INT UNSIGNED NOT NULL,
  lectura_id INT UNSIGNED NOT NULL,
  nivel      ENUM('amarilla','naranja','roja') NOT NULL,
  activa     TINYINT(1)   NOT NULL DEFAULT 1,
  creada_en  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_alertas_sector_activa (sector_id, activa),
  KEY idx_alertas_lectura (lectura_id),
  CONSTRAINT fk_alertas_sector FOREIGN KEY (sector_id)
    REFERENCES sectores (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_alertas_lectura FOREIGN KEY (lectura_id)
    REFERENCES lecturas_nivel (id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- reportes
-- ON DELETE RESTRICT: no se puede borrar un vecino ni un sector que
-- tengan reportes (se conserva el historial de incidencias).
-- ---------------------------------------------------------------------
CREATE TABLE reportes (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  vecino_id   INT UNSIGNED NOT NULL,
  sector_id   INT UNSIGNED NOT NULL,
  tipo        ENUM('inundacion','vivienda_afectada','necesidad_agua',
                   'necesidad_viveres','evacuacion') NOT NULL,
  descripcion TEXT         NOT NULL,
  foto_url    VARCHAR(255) NULL,
  estado      ENUM('pendiente','en_atencion','atendido') NOT NULL DEFAULT 'pendiente',
  creado_en   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_reportes_estado (estado),
  KEY idx_reportes_sector_id (sector_id),
  KEY idx_reportes_vecino (vecino_id),
  CONSTRAINT fk_reportes_vecino FOREIGN KEY (vecino_id)
    REFERENCES usuarios (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_reportes_sector FOREIGN KEY (sector_id)
    REFERENCES sectores (id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- atenciones
-- reporte_id CASCADE: las atenciones son detalle del reporte.
-- brigadista_id RESTRICT: se conserva quién ejecutó cada acción.
-- ---------------------------------------------------------------------
CREATE TABLE atenciones (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  reporte_id    INT UNSIGNED NOT NULL,
  brigadista_id INT UNSIGNED NOT NULL,
  accion        VARCHAR(255) NOT NULL,
  fecha_hora    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_atenciones_reporte_fecha (reporte_id, fecha_hora),
  KEY idx_atenciones_brigadista (brigadista_id),
  CONSTRAINT fk_atenciones_reporte FOREIGN KEY (reporte_id)
    REFERENCES reportes (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_atenciones_brigadista FOREIGN KEY (brigadista_id)
    REFERENCES usuarios (id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
