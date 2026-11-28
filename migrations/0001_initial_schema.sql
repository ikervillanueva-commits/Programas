-- Migración 0001: Esquema inicial de ProgramIA para Cloudflare D1 (SQLite)

CREATE TABLE IF NOT EXISTS materias (
    id TEXT PRIMARY KEY,
    codigo_numero INTEGER NOT NULL,
    nombre TEXT NOT NULL,
    modulo TEXT NOT NULL,
    creditos_totales INTEGER NOT NULL,
    caracter TEXT NOT NULL,
    eval_examen_min REAL,
    eval_examen_max REAL,
    eval_trabajos_min REAL,
    eval_trabajos_max REAL,
    eval_autoeval_min REAL,
    eval_autoeval_max REAL,
    eval_tutor_centro_min REAL,
    eval_tutor_centro_max REAL,
    eval_tutor_empresa_min REAL,
    eval_tutor_empresa_max REAL,
    metodologias_permitidas TEXT NOT NULL, -- JSON array de códigos MD
    contenidos_referencia TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS asignaturas (
    id TEXT PRIMARY KEY,
    materia_id TEXT NOT NULL,
    nombre TEXT NOT NULL,
    curso INTEGER NOT NULL, -- 1, 2 o 3
    semestre INTEGER NOT NULL, -- 1 a 6
    creditos INTEGER NOT NULL,
    caracter TEXT NOT NULL, -- FB, OB, PE, OP
    docente_responsable TEXT DEFAULT 'Docente Responsable Asignado',
    FOREIGN KEY (materia_id) REFERENCES materias(id)
);

CREATE TABLE IF NOT EXISTS competencias_referencia (
    id TEXT PRIMARY KEY,
    tipo TEXT NOT NULL, -- 'RAT_TITULO', 'RAE_TITULO', 'RAT_MATERIA', 'RAE_MATERIA'
    codigo TEXT NOT NULL, -- 'RAT 1', 'RAT.2.3', 'RAE 3.1', etc.
    nombre_corto TEXT,
    descripcion_oficial TEXT NOT NULL,
    materia_id TEXT, -- NULL si es del título, o ID de materia
    FOREIGN KEY (materia_id) REFERENCES materias(id)
);

CREATE TABLE IF NOT EXISTS usuarios (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    salt TEXT NOT NULL,
    nombre TEXT NOT NULL,
    rol TEXT NOT NULL DEFAULT 'docente', -- 'docente', 'coordinador'
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS guias_docentes (
    id TEXT PRIMARY KEY, -- e.g. "anat_fisio_1_2025_2026"
    asignatura_id TEXT NOT NULL,
    curso_academico TEXT NOT NULL, -- e.g. "2025-2026"
    docente_usuario_id TEXT,
    texto_original TEXT NOT NULL,
    secciones_detectadas TEXT NOT NULL, -- JSON con { justificacion, competencias, contenidos, metodologia, evaluacion, bibliografia, uso_ia }
    estado TEXT NOT NULL DEFAULT 'guardada', -- 'borrador', 'guardada'
    version INTEGER NOT NULL DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(asignatura_id, curso_academico),
    FOREIGN KEY (asignatura_id) REFERENCES asignaturas(id)
);

CREATE TABLE IF NOT EXISTS analisis_guias (
    id TEXT PRIMARY KEY,
    guia_id TEXT NOT NULL,
    resultado_formal TEXT NOT NULL, -- JSON con análisis automático y numérico
    resultado_ia TEXT, -- JSON con análisis semántico IA
    ia_disponible INTEGER NOT NULL DEFAULT 0, -- 1 si se usó OpenRouter, 0 si fue solo formal/offline
    modelo_ia_usado TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (guia_id) REFERENCES guias_docentes(id)
);

CREATE INDEX IF NOT EXISTS idx_asignaturas_materia ON asignaturas(materia_id);
CREATE INDEX IF NOT EXISTS idx_asignaturas_curso ON asignaturas(curso);
CREATE INDEX IF NOT EXISTS idx_guias_asignatura ON guias_docentes(asignatura_id);
CREATE INDEX IF NOT EXISTS idx_competencias_materia ON competencias_referencia(materia_id);
