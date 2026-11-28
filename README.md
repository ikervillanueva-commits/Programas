# ProgramIA — Revisión y Coordinación de Programas de Asignatura

Herramienta piloto para el profesorado del **Grado en Fisioterapia de la Universidad de Deusto**.
Permite revisar si cada guía docente se ajusta a la Memoria Verifica 2025 y coordinar progresivamente
las asignaturas de una misma materia.

> [!IMPORTANT]
> Este repositorio **no debe contener** guías docentes reales, documentos internos de la universidad ni claves de API. Revise `.gitignore` y los datos de demostración antes de hacer público el repositorio.

---

## Características principales

| Módulo | Qué hace |
|--------|----------|
| **Validador Formal** | Comprueba estructura de 8 secciones, suma de evaluación = 100 %, rangos MV, mención de IA — sin IA externa |
| **Análisis de IA (OpenRouter)** | Coherencia pedagógica competencias-contenidos-evaluación; reintentos con validación de esquema JSON |
| **Coordinación progresiva** | Cobertura de RAT/RAE, metodologías y evaluación por materia; actualiza al incorporar cada guía |
| **Repositorio de guías** | Almacenamiento en Cloudflare D1 (SQLite), con fallback en memoria para desarrollo local |
| **Autenticación piloto** | HMAC-SHA-256; acceso restringido; roles docente / coordinador |
| **Informe exportable** | Markdown descargable, solo de la asignatura seleccionada; sin datos de otras asignaturas |

---

## Requisitos previos

- [Node.js](https://nodejs.org/) ≥ 20
- [npm](https://www.npmjs.com/) ≥ 10
- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/) ≥ 4 (`npm install -g wrangler`)
- Cuenta gratuita en [Cloudflare](https://dash.cloudflare.com/) (plan Workers Free)
- Cuenta gratuita en [OpenRouter](https://openrouter.ai/) para el análisis semántico de IA

---

## Instalación local

```bash
git clone https://github.com/TU_ORG/programia.git
cd programia
npm install
```

Copie el archivo de variables de ejemplo y rellene sus claves:

```bash
cp .dev.vars.example .dev.vars
# Edite .dev.vars con su editor preferido
```

---

## Configuración de variables de entorno

Nunca suba `.dev.vars` ni ningún archivo con claves reales a Git.

### Desarrollo local (`.dev.vars`)

```ini
OPENROUTER_API_KEY=sk-or-v1-XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
OPENROUTER_MODEL=google/gemini-2.5-flash
AUTH_SECRET=clave_secreta_local_minimo_32_caracteres
ENVIRONMENT=development
```

### Producción (Cloudflare Workers secrets)

```bash
wrangler secret put OPENROUTER_API_KEY
wrangler secret put AUTH_SECRET
```

La variable `OPENROUTER_MODEL` puede configurarse como var pública en `wrangler.jsonc`
porque no es un secreto; el modelo por defecto es `google/gemini-2.5-flash`.

---

## Desarrollo local sin Cloudflare

La aplicación puede arrancar en modo desarrollo **sin D1 vinculado**: las guías se guardan en
memoria durante la sesión del servidor y los datos de demostración se cargan automáticamente.

**Terminal 1 — servidor Workers:**

```bash
npx wrangler dev
# Escucha en http://localhost:8787
```

**Terminal 2 — cliente React (Vite):**

```bash
npm run dev
# Escucha en http://localhost:5173
# El proxy /api → :8787 está preconfigurado en vite.config.ts
```

Abra `http://localhost:5173` en el navegador.
Credenciales del piloto: `docente@deusto.es` / `DeustoFisio2025!`

---

## Tests

```bash
npm test
# Ejecuta los 10 tests unitarios (parser, validador formal, motor de coordinación)
```

Los tests son completamente deterministas y no requieren red ni D1.

---

## Despliegue en Cloudflare (paso a paso)

### 1. Crear la base de datos D1

```bash
npx wrangler d1 create programia-d1
```

Copie el `database_id` que muestra el comando y péguelo en `wrangler.jsonc`:

```jsonc
"database_id": "XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX"
```

### 2. Ejecutar las migraciones

```bash
# Producción
npx wrangler d1 migrations apply programia-d1 --remote

# Desarrollo local (opcional, solo si quiere persistencia local)
npx wrangler d1 migrations apply programia-d1 --local
```

Las migraciones se encuentran en [`migrations/`](./migrations/):

- `0001_initial_schema.sql` — esquema completo (tablas, índices)
- `0002_seed_academic_data.sql` — datos académicos oficiales (materias, asignaturas, RAT, RAE)

### 3. Configurar secretos

```bash
npx wrangler secret put OPENROUTER_API_KEY
npx wrangler secret put AUTH_SECRET
```

### 4. Compilar el cliente

```bash
npm run build
```

### 5. Desplegar

```bash
npx wrangler deploy
```

Cloudflare publicará la URL `https://programia.<tu-subdominio>.workers.dev`.

### 6. Conectar GitHub para CI/CD (opcional)

1. En [Cloudflare Dashboard](https://dash.cloudflare.com/) → Workers & Pages → su Worker → Settings → Git Integration.
2. Conecte el repositorio de GitHub.
3. Configure `Build command: npm run build` y `Build output: dist`.
4. Los secretos se gestionan en la interfaz de Cloudflare, **no en el repositorio**.

---

## Gestión de accesos (piloto)

Los usuarios piloto están precargados en `migrations/0002_seed_academic_data.sql`.
Contraseña inicial: `DeustoFisio2025!`

**Añadir un nuevo usuario:**

```sql
-- Genera el hash en Node: require('crypto').createHash('sha256').update('PASS:programia_deusto_salt').digest('hex')
INSERT INTO usuarios (id, username, password_hash, salt, nombre, rol)
VALUES ('usr_nuevo_1', 'nuevo@deusto.es', '<SHA256_HASH>', 'programia_deusto_salt', 'Nombre Docente', 'docente');
```

**Revocar acceso:**

```sql
DELETE FROM usuarios WHERE username = 'revocado@deusto.es';
```

Ejecute estos comandos con `wrangler d1 execute programia-d1 --remote --command "..."`.

---

## Estructura del proyecto

```
programia/
├── src/
│   ├── client/               # React + TailwindCSS (Vite)
│   │   ├── App.tsx           # Lógica principal de la SPA
│   │   ├── components/       # Componentes UI (AuditReport, CoordinationView, etc.)
│   │   └── index.html
│   ├── server/               # Cloudflare Workers (Hono)
│   │   ├── index.ts          # Rutas API y middlewares de autenticación
│   │   ├── auth.ts           # HMAC-SHA-256, tokens de sesión
│   │   └── repository.ts     # Capa D1 + fallback en memoria
│   ├── engine/               # Lógica de revisión (sin dependencia de IA obligatoria)
│   │   ├── parser.ts         # Segmentación de secciones, extracción de porcentajes
│   │   ├── formal_validator.ts  # Reglas deterministas (formato, suma 100%, rangos MV)
│   │   ├── ai_service.ts     # OpenRouter: prompts, reintentos, validación JSON
│   │   └── coordination_engine.ts  # Coordinación progresiva de materias
│   └── db/
│       ├── academic_reference.ts  # Datos académicos oficiales (Memoria Verifica 2025)
│       └── mock_demo_data.ts      # Guías de demostración FICTICIAS (identificadas)
├── migrations/               # SQL de esquema y datos académicos iniciales
├── tests/                    # Tests unitarios (Vitest)
├── dist/                     # Build de cliente (generado; en .gitignore)
├── wrangler.jsonc            # Configuración de Cloudflare Workers
├── vite.config.ts            # Configuración de Vite (cliente)
├── .dev.vars.example         # Plantilla de variables locales (SIN secretos reales)
└── README.md
```

---

## Datos académicos y política de actualización

Los datos oficiales (materias, asignaturas, RAT, RAE, rangos de evaluación, metodologías)
se encuentran en dos ficheros independientes del código de interfaz:

| Fichero | Contenido | Cómo actualizar |
|---------|-----------|-----------------|
| `src/db/academic_reference.ts` | Catálogo en memoria (TS) para el cliente y el motor de reglas | Editar el archivo y hacer `npm run build` |
| `migrations/0002_seed_academic_data.sql` | Datos SQL para Cloudflare D1 | Crear una nueva migración `0003_...sql` y aplicar con `wrangler d1 migrations apply` |

> [!NOTE]
> Los datos de demostración ficticios están en `src/db/mock_demo_data.ts` y están
> claramente etiquetados con `[DATOS DE DEMOSTRACIÓN FICTICIOS - PILOTO PROGRAMIA]`.
> No los mezcle con datos académicos oficiales.

---

## Comprobaciones automáticas vs. análisis de IA

| Tipo | Origen | Funciona sin IA |
|------|--------|-----------------|
| Estructura de 8 secciones | Regla automática | ✅ Siempre |
| Suma de evaluación = 100 % | Regla matemática | ✅ Siempre |
| Ajuste a rangos Memoria Verifica | Regla automática | ✅ Siempre |
| Mención de IA en guía | Regla automática | ✅ Siempre |
| RAT/RAE de materia en Justificación | Similitud léxica | ✅ Siempre |
| Coherencia competencias-contenidos | IA semántica (OpenRouter) | ⚠️ Requiere API key |
| Adaptación resultados de materia | IA semántica (OpenRouter) | ⚠️ Requiere API key |

> [!WARNING]
> Los modelos gratuitos de OpenRouter pueden tener límites de velocidad y disponibilidad
> variable. Para un uso institucional permanente, considere un plan de pago o migrar a
> la API de Gemini directamente.

---

## Límites del plan gratuito de Cloudflare Workers

| Recurso | Límite gratuito |
|---------|-----------------|
| Solicitudes/día | 100.000 |
| Duración CPU por solicitud | 10 ms (Workers Free) / 30 s (Workers Paid) |
| D1 lecturas/día | 5.000.000 |
| D1 escrituras/día | 100.000 |
| D1 almacenamiento | 5 GB |

> [!CAUTION]
> El plan gratuito **no es adecuado para un uso institucional permanente de alta demanda**.
> Para un despliegue estable con múltiples docentes activos simultáneamente, evalúe el
> plan Workers Paid (~5 $/mes). Consulte https://developers.cloudflare.com/workers/platform/pricing/

---

## Privacidad y seguridad

- Las guías docentes se almacenan en Cloudflare D1 (región UE por defecto).
- El texto de las guías **solo se envía a OpenRouter para el análisis semántico** y únicamente cuando el docente activa esa opción.
- El docente es informado de esta transferencia antes de ejecutar el análisis de IA.
- La clave de OpenRouter reside exclusivamente en el entorno de servidor (Cloudflare Workers secret).
- No incluya claves, guías reales ni documentos internos en el repositorio de GitHub.

---

## Licencia

`UNLICENSED` — Uso interno piloto de la Universidad de Deusto.
Revise el régimen de propiedad intelectual institucional antes de publicar este repositorio.

---

## Pendiente de configuración manual

- [ ] Sustituir `REPLACE_WITH_YOUR_D1_DATABASE_ID` en `wrangler.jsonc` por el ID real de D1
- [ ] Cargar los documentos de referencia reales (Memoria Verifica 2025, Estructura Curricular,
      Elaboración y revisión de programas) y verificar que los datos en `academic_reference.ts`
      y `0002_seed_academic_data.sql` coinciden con los textos oficiales
- [ ] Verificar los RAT y RAE específicos de materia que figuran en la Hoja Síntesis del Profesorado
- [ ] Ajustar la frase literal institucional sobre IA cuando esté disponible en los documentos de referencia
- [ ] Crear cuentas docentes reales en la tabla `usuarios` antes del despliegue real
- [ ] Revisar y adaptar la licencia antes de publicar el repositorio
