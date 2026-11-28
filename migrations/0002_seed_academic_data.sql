-- Migración 0002: Inserción de datos académicos oficiales (Memoria Verifica Grado en Fisioterapia 2025)

-- Inserción de Materias
INSERT OR REPLACE INTO materias (
    id, codigo_numero, nombre, modulo, creditos_totales, caracter,
    eval_examen_min, eval_examen_max, eval_trabajos_min, eval_trabajos_max, eval_autoeval_min, eval_autoeval_max,
    eval_tutor_centro_min, eval_tutor_centro_max, eval_tutor_empresa_min, eval_tutor_empresa_max,
    metodologias_permitidas, contenidos_referencia
) VALUES
(
    'materia_1', 1, 'Anatomía Humana', 'Formación Básica', 18, 'Formación Básica',
    70, 90, 10, 30, NULL, NULL, NULL, NULL, NULL, NULL,
    '["MD2", "MD3", "MD5", "MD7", "MD9", "MD10"]',
    'Organización básica del organismo humano y la homeóstasis. Introducción a la histología, a los tipos de tejidos y la embriología. Anatomía, fisiología y fisiopatología humana del sistema nervioso, muscular, esquelético, cardiovascular y respiratorio aplicada a la Fisioterapia. Introducción al sistema tegumentario, endocrino, linfático, inmunológico, digestivo, renal y reproductor y anatomía de sistemas sensoriales.'
),
(
    'materia_2', 2, 'Biología', 'Formación Básica', 6, 'Formación Básica',
    50, 80, 20, 50, NULL, NULL, NULL, NULL, NULL, NULL,
    '["MD2", "MD3", "MD7", "MD9", "MD10"]',
    'Biomoléculas y bioelementos. Metabolismo y biología molecular, celular, tisular y sistémica. Glúcidos, lípidos, proteínas, enzimas y cinética enzimática. Principios farmacodinámicos, ciclo de fármacos (ADME), interacciones y aspectos legales del uso de medicamentos en fisioterapia.'
),
(
    'materia_3', 3, 'Estadística', 'Formación Básica', 12, 'Formación Básica',
    40, 70, 30, 60, NULL, NULL, NULL, NULL, NULL, NULL,
    '["MD2", "MD3", "MD7", "MD9", "MD10"]',
    'Bioestadística descriptiva (medidas de tendencia central y dispersión). Probabilidad normal. Inferencia estadística, intervalos de confianza, contraste de hipótesis. Software estadístico. Metodología de investigación científica biosanitaria, formulación de hipótesis, búsqueda bibliográfica y gestores bibliográficos.'
),
(
    'materia_4', 4, 'Física', 'Formación Básica', 6, 'Formación Básica',
    35, 60, 35, 60, 10, 20, NULL, NULL, NULL, NULL,
    '["MD2", "MD3", "MD5", "MD7", "MD9", "MD10"]',
    'Principios y teorías físicas aplicadas a la Fisioterapia. Propiedades mecánicas de tejidos biológicos. Estática, cinemática y cinética articular; marcha normal y patológica. Biomecánica del sistema músculo-esquelético, leyes mecánicas y registro biomecánico.'
),
(
    'materia_5', 5, 'Psicología', 'Formación Básica', 18, 'Formación Básica',
    20, 40, 20, 40, 20, 40, NULL, NULL, NULL, NULL,
    '["MD1", "MD2", "MD3", "MD4", "MD7", "MD8", "MD9", "MD10"]',
    'Teorías y modelos psicológicos, desarrollo humano y modelo biopsicosocial. Teoría de la comunicación y habilidades interpersonales. Factores psicosociales en salud/enfermedad. Relación fisioterapeuta-paciente, duelo y discapacidad. Prevención y asistencia ante la violencia de género.'
),
(
    'materia_6', 6, 'Fundamentos de Fisioterapia', 'Formación Específica en Fisioterapia', 6, 'Obligatoria',
    40, 70, 30, 60, NULL, NULL, NULL, NULL, NULL, NULL,
    '["MD2", "MD3", "MD7", "MD8", "MD9", "MD10"]',
    'Desarrollo histórico de la Fisioterapia. Fundamentos epistemológicos y profesionales. Modelos de salud, discapacidad (CIF) e intervención fisioterápica. Fundamentos del diagnóstico en fisioterapia.'
),
(
    'materia_7', 7, 'Valoración en Fisioterapia', 'Formación Específica en Fisioterapia', 6, 'Obligatoria',
    30, 90, 10, 70, NULL, NULL, NULL, NULL, NULL, NULL,
    '["MD2", "MD3", "MD4", "MD7", "MD9", "MD10"]',
    'Bases teóricas y procedimientos manuales e instrumentales de valoración. Evaluación física, funcional y psicosocial. Exploración articular estática y dinámica. Test diagnósticos específicos y escalas de dolor y calidad de vida.'
),
(
    'materia_8', 8, 'Cinesiterapia', 'Formación Específica en Fisioterapia', 6, 'Obligatoria',
    40, 60, 40, 60, NULL, NULL, NULL, NULL, NULL, NULL,
    '["MD2", "MD3", "MD7", "MD9", "MD10"]',
    'Ergonomía y antropometría. Cinesiterapia pasiva y activa; isocinéticos, mecanoterapia y estiramientos. Ejercicio físico terapéutico, fisiología del ejercicio, prevención de enfermedades crónicas, evaluación del sedentarismo y prescripción de ejercicio terapéutico.'
),
(
    'materia_9', 9, 'Afecciones Médicas y Quirúrgicas y sus tratamientos', 'Formación Específica en Fisioterapia', 18, 'Obligatoria',
    50, 80, 30, 60, NULL, NULL, NULL, NULL, NULL, NULL,
    '["MD1", "MD2", "MD5", "MD7", "MD9", "MD10"]',
    'Fisiopatología, semiología y clínica de afecciones músculo-esqueléticas (traumatología y reumatología), respiratorias, cardíacas y neurológicas. Tratamientos médico-quirúrgicos y ortopédicos. Farmacología clínica aplicada.'
),
(
    'materia_10', 10, 'Procedimientos Generales de Intervención en Fisioterapia', 'Formación Específica en Fisioterapia', 12, 'Obligatoria',
    40, 100, 0, 40, NULL, NULL, NULL, NULL, NULL, NULL,
    '["MD1", "MD2", "MD3", "MD5", "MD7", "MD9", "MD10"]',
    'Masoterapia, electroterapia, magnetoterapia, hidroterapia, balneoterapia, climatoterapia, termoterapia, crioterapia, fototerapia, presoterapia. Primeros auxilios y soporte vital RCP. Vendajes funcionales y compresivos.'
),
(
    'materia_11', 11, 'Métodos Específicos de Intervención en Fisioterapia', 'Formación Específica en Fisioterapia', 18, 'Obligatoria',
    80, 100, NULL, NULL, 10, 20, NULL, NULL, NULL, NULL,
    '["MD1", "MD2", "MD3", "MD4", "MD7", "MD9", "MD10"]',
    'Exploración diagnóstica específica y razonamiento clínico en aparato locomotor, sistemas pulmonar, cardíaco y neurológico. Técnicas manuales específicas, manipulativas articulares, osteopatía, quiropraxia y neurorrehabilitación.'
),
(
    'materia_12', 12, 'Fisioterapia en Especialidades Clínicas', 'Formación Específica en Fisioterapia', 18, 'Obligatoria',
    40, 80, 30, 60, 10, 20, NULL, NULL, NULL, NULL,
    '["MD2", "MD3", "MD7", "MD9", "MD10"]',
    'Fisioterapia clínica aplicada en aparato locomotor, aparato respiratorio, sistema cardiovascular y neurología. Prescripción de ejercicio adaptado en patologías complejas y práctica clínica basada en evidencia.'
),
(
    'materia_13', 13, 'Salud Pública y Legislación', 'Formación Específica en Fisioterapia', 6, 'Obligatoria',
    40, 80, 30, 60, 10, 20, NULL, NULL, NULL, NULL,
    '["MD2", "MD3", "MD7", "MD9", "MD10"]',
    'Salud Pública y comunitaria. Modelos sanitarios estatal y autonómico. Legislación sanitaria, derechos de pacientes y bioética en la gestión de servicios de salud.'
),
(
    'materia_14', 14, 'Formación Humana en Valores y Opciones de la Persona', 'Formación Específica en Fisioterapia', 18, 'Obligatoria',
    40, 60, 40, 60, NULL, NULL, NULL, NULL, NULL, NULL,
    '["MD2", "MD3", "MD7", "MD8", "MD11"]',
    'Ética y humanismo, bioética fundamental, deontología en Fisioterapia. Derechos humanos, justicia social, consentimiento informado y resolución de conflictos éticos.'
),
(
    'materia_15', 15, 'Prácticas Externas', 'Prácticas externas y Trabajo Fin de Grado', 42, 'Prácticas Externas',
    NULL, NULL, 20, 40, NULL, NULL, 30, 50, 40, 70,
    '["MD6"]',
    'Rotatorio clínico asistencial tutorizado en centros sanitarios, sociosanitarios y hospitalarios. Integración holística de competencias técnicas, asistenciales y relacionales.'
),
(
    'materia_16', 16, 'Trabajo Fin de Grado', 'Prácticas externas y Trabajo Fin de Grado', 6, 'Trabajo Fin de Grado',
    NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL,
    '["MD2", "MD3", "MD7", "MD9", "MD10"]',
    'Proyecto de investigación o intervención profesional en fisioterapia, tutorizado y defendido ante tribunal universitario.'
),
(
    'materia_17', 17, 'Formación Optativa', 'Formación Optativa', 24, 'Optativa',
    30, 70, 30, 70, NULL, NULL, NULL, NULL, NULL, NULL,
    '["MD2", "MD3", "MD4", "MD5", "MD7", "MD9", "MD10"]',
    'Especialidades avanzadas: deporte, uroginecología, pediatría, geriatría, diagnóstico por imagen y paciente crítico.'
);

-- Inserción de Asignaturas (Cursos 1, 2 y 3)
INSERT OR REPLACE INTO asignaturas (id, materia_id, nombre, curso, semestre, creditos, caracter, docente_responsable) VALUES
-- Curso 1
('anat_hum_1', 'materia_1', 'Anatomía y Fisiología Humana I', 1, 1, 6, 'FB', 'Docente Responsable Asignado'),
('anat_hum_2', 'materia_1', 'Anatomía y Fisiología Humana II', 1, 1, 6, 'FB', 'Docente Responsable Asignado'),
('fund_fisio', 'materia_6', 'Fundamentos de Fisioterapia', 1, 1, 6, 'FB', 'Docente Responsable Asignado'),
('psico_gral', 'materia_5', 'Psicología', 1, 1, 6, 'FB', 'Docente Responsable Asignado'),
('bioest_inf', 'materia_3', 'Bioestadística e Informática', 1, 1, 6, 'FB', 'Docente Responsable Asignado'),
('bio_bioq_farm', 'materia_2', 'Fundamentos de Biología, Bioquímica y Farmacología', 1, 2, 6, 'FB', 'Docente Responsable Asignado'),
('com_hab_sim', 'materia_5', 'Comunicación, habilidades interpersonales y simulación', 1, 2, 6, 'FB', 'Docente Responsable Asignado'),
('atenc_biopsico', 'materia_5', 'Atención Biopsicosocial en Fisioterapia', 1, 2, 6, 'FB', 'Docente Responsable Asignado'),
('intro_metod_inv', 'materia_3', 'Introducción a la Metodología de la Investigación', 1, 2, 6, 'FB', 'Docente Responsable Asignado'),
('valor_clin_sim', 'materia_7', 'Valoración Clínica y Simulación', 1, 2, 6, 'OB', 'Docente Responsable Asignado'),

-- Curso 2
('anat_hum_3', 'materia_1', 'Anatomía y Fisiología Humana III', 2, 3, 6, 'FB', 'Docente Responsable Asignado'),
('fis_biomec', 'materia_4', 'Física y Biomecánica Aplicada a la Fisioterapia', 2, 3, 6, 'FB', 'Docente Responsable Asignado'),
('afecc_med_quir_1', 'materia_9', 'Afecciones Médicas y Quirúrgicas y sus tratamientos I', 2, 3, 6, 'OB', 'Docente Responsable Asignado'),
('fisio_esp_clin_1', 'materia_12', 'Fisioterapia en Especialidades Clínicas I', 2, 3, 6, 'OB', 'Docente Responsable Asignado'),
('proc_gen_interv_1', 'materia_10', 'Procedimientos generales de Intervención en Fisioterapia I', 2, 3, 6, 'OB', 'Docente Responsable Asignado'),
('cinesiterapia', 'materia_8', 'Cinesiterapia. Principios de la actividad física y el ejercicio terapéutico', 2, 4, 6, 'OB', 'Docente Responsable Asignado'),
('form_hum_val', 'materia_14', 'Formación Humana y en Valores', 2, 4, 6, 'OB', 'Docente Responsable Asignado'),
('met_esp_interv_1', 'materia_11', 'Métodos específicos en Fisioterapia I y Simulación', 2, 4, 6, 'OB', 'Docente Responsable Asignado'),
('proc_gen_interv_2', 'materia_10', 'Procedimientos generales de Intervención en Fisioterapia II', 2, 4, 6, 'OB', 'Docente Responsable Asignado'),
('practicum_1', 'materia_15', 'Practicum I', 2, 4, 6, 'PE', 'Coordinador/a Prácticas I'),

-- Curso 3
('afecc_med_quir_2', 'materia_9', 'Afecciones Médicas y Quirúrgicas y sus tratamientos II', 3, 5, 6, 'OB', 'Docente Responsable Asignado'),
('fisio_esp_clin_2', 'materia_12', 'Fisioterapia en Especialidades Clínicas II', 3, 5, 6, 'OB', 'Docente Responsable Asignado'),
('met_esp_interv_2', 'materia_11', 'Métodos específicos en Fisioterapia II y Simulación', 3, 5, 6, 'OB', 'Docente Responsable Asignado'),
('practicum_2', 'materia_15', 'Practicum II', 3, 6, 12, 'PE', 'Coordinador/a Prácticas II'),
('fisio_transf_soc', 'materia_14', 'Fisioterapia para la transformación social', 3, 6, 6, 'OB', 'Docente Responsable Asignado'),
('optativa_1', 'materia_17', 'Optativa 1 (Fisioterapia en el Deporte / Uroginecología)', 3, 6, 6, 'OP', 'Docente Responsable Asignado'),
('optativa_2', 'materia_17', 'Optativa 2 (Diagnóstico por Imagen en Fisioterapia)', 3, 6, 6, 'OP', 'Docente Responsable Asignado'),
('optativa_3', 'materia_17', 'Optativa 3 (Fisioterapia Pediátrica y Geriátrica)', 3, 6, 6, 'OP', 'Docente Responsable Asignado'),
('optativa_4', 'materia_17', 'Optativa 4 (Paciente Complejo en Cuidados Críticos)', 3, 6, 6, 'OP', 'Docente Responsable Asignado');

-- Inserción de RATs del Título
INSERT OR REPLACE INTO competencias_referencia (id, tipo, codigo, nombre_corto, descripcion_oficial, materia_id) VALUES
('RAT_1', 'RAT_TITULO', 'RAT 1', 'Autoconocimiento, ética, responsabilidad social y medioambiental', 'Actuar de manera ética, igualitaria, inclusiva, responsable y sostenible, con uno mismo, con los otros (hombres y mujeres para los demás), con la sociedad (justicia social) y con el planeta en su conjunto (medio ambiente), planteándose las grandes preguntas de la vida.', NULL),
('RAT_2', 'RAT_TITULO', 'RAT 2', 'Trabajo en equipo y liderazgo', 'Trabajar de manera colaborativa en la consecución de objetivos comunes mediante el intercambio de aportaciones constructivas, la mediación en los conflictos, compartiendo conocimientos, y asumiendo compromisos y responsabilidades al servicio del equipo, llevando a cabo el rol de líder del equipo cuando la ocasión o contexto lo requieran.', NULL),
('RAT_3', 'RAT_TITULO', 'RAT 3', 'Emprendimiento, innovación y creatividad', 'Desarrollar nuevas ideas, acciones y proyectos con impacto positivo en el entorno, convirtiendo las ideas en acciones, tomando decisiones y asumiendo riesgos.', NULL),
('RAT_4', 'RAT_TITULO', 'RAT 4', 'Comunicación oral y escrita en entornos multiculturales', 'Comunicar de manera oral y escrita para interactuar efectivamente con los demás; escuchando, expresando y transmitiendo sentimientos, conocimientos, ideas y argumentos de manera clara, rigurosa y convincente; utilizando diversos recursos expresivos; tanto de forma oral como escrita; utilizando los recursos lingüísticos y formatos apropiados y adaptándose a las circunstancias, tipos de audiencia y diversos contextos culturales, utilizando para ello diversas lenguas.', NULL),
('RAT_5', 'RAT_TITULO', 'RAT 5', 'Aprendizaje profundo, autónomo y crítico', 'Actualizar los propios aprendizajes, cuestionando las formas habituales de actuación e interrogándose sobre las cuestiones con una perspectiva crítica, reflexionando sobre el propio conocimiento y la propia manera de aprender.', NULL),
('RAT_6', 'RAT_TITULO', 'RAT 6', 'Competencia digital', 'Trabajar eficaz y eficientemente con la tecnología para tratar la información, así como comunicarse en el mundo digital de manera crítica y responsable.', NULL);

-- Inserción de RAEs del Título
INSERT OR REPLACE INTO competencias_referencia (id, tipo, codigo, nombre_corto, descripcion_oficial, materia_id) VALUES
('RAE_1', 'RAE_TITULO', 'RAE 1', 'Principios de agentes físicos, biomecánica y electrofisiología', 'Conocer los principios y teorías de los agentes físicos y sus aplicaciones en fisioterapia. Comprender los principios de la biomecánica y la electrofisiología, y sus principales aplicaciones en el ámbito de la fisioterapia.', NULL),
('RAE_2', 'RAE_TITULO', 'RAE 2', 'Factores psicosociales, comunicación y relación fisioterapeuta-paciente', 'Identificar los factores psicológicos y sociales que influyen en el estado de salud o enfermedad de las personas, familias y comunidad. Conocer y desarrollar la teoría de la comunicación y las habilidades interpersonales. Comprender las teorías del aprendizaje a aplicar en la educación para la salud y en el propio proceso de aprendizaje a lo largo de toda la vida. Comprender los aspectos psicológicos en la relación fisioterapeuta-paciente. Identificar los factores que intervienen en el trabajo en equipo y en situaciones de liderazgo.', NULL),
('RAE_3', 'RAE_TITULO', 'RAE 3', 'Estructuras anatómicas y cambios fisiológicos funcionales', 'Identificar las estructuras anatómicas como base de conocimiento para establecer relaciones dinámicamente con la organización funcional. Conocer los cambios fisiológicos y estructurales que se pueden producir como consecuencia de la aplicación de la fisioterapia.', NULL),
('RAE_4', 'RAE_TITULO', 'RAE 4', 'Riesgo vital y maniobras de soporte', 'Reconocer las situaciones de riesgo vital y saber ejecutar maniobras de soporte básico y avanzado.', NULL),
('RAE_5', 'RAE_TITULO', 'RAE 5', 'Fisiopatología y tratamientos médico-quirúrgicos y ortopédicos', 'Conocer la fisiopatología de las enfermedades identificando las manifestaciones que aparecen a lo largo del proceso, así como los tratamientos médico-quirúrgicos, fundamentalmente en sus aspectos fisioterapéuticos y ortopédicos. Identificar los cambios producidos como consecuencia de la intervención de la fisioterapia. Fomentar la participación del usuario y familia en su proceso de recuperación.', NULL),
('RAE_6', 'RAE_TITULO', 'RAE 6', 'Violencia de género: prevención, detección y rehabilitación', 'Conocer e identificar los problemas psicológicos y físicos derivados de la violencia de género para capacitar a los estudiantes en la prevención, la detección precoz, la asistencia, y la rehabilitación de las víctimas de esta forma de violencia.', NULL),
('RAE_7', 'RAE_TITULO', 'RAE 7', 'Fundamentos, CIF y modelos de intervención en fisioterapia', 'Identificar el concepto, evolución y fundamentos de la fisioterapia en sus aspectos científicos y profesionales. Comprender la teoría general del funcionamiento, la discapacidad y la salud y su clasificación internacional, así como los modelos de intervención en fisioterapia y su práctica asistencial. Conocer y aplicar las bases teóricas y el desarrollo de los métodos y procedimientos fisioterapéuticos.', NULL),
('RAE_8', 'RAE_TITULO', 'RAE 8', 'Valoración funcional integral manual e instrumental', 'Tener la capacidad de valorar desde la perspectiva de la fisioterapia, el estado funcional del paciente/usuario, considerando los aspectos físicos, psicológicos y sociales del mismo. Comprender y aplicar los métodos y procedimientos manuales e instrumentales de valoración en Fisioterapia y Rehabilitación Física, así como la evaluación científica de su utilidad y efectividad.', NULL),
('RAE_9', 'RAE_TITULO', 'RAE 9', 'Modalidades y procedimientos generales de intervención', 'Conocer, diseñar y aplicar las distintas modalidades y procedimientos generales de intervención en Fisioterapia: Masoterapia, Electroterapia, Magnetoterapia, Hidroterapia, Balneoterapia, Climatoterapia, Talasoterapia, Termoterapia, Crioterapia, Vibroterapia, Fototerapia, Presoterapia, terapias derivadas de otros agentes físicos, así como aspectos fundamentales de la Ergoterapia y otras terapias afines al ámbito de competencia de la fisioterapia. Fomentar la participación del usuario y familia en su proceso de recuperación.', NULL),
('RAE_10', 'RAE_TITULO', 'RAE 10', 'Diagnóstico de cuidados, planificación clínica y guías clínicas', 'Identificar el tratamiento fisioterapéutico más apropiado en los diferentes procesos de alteración, prevención y promoción de la salud, así como en los procesos de crecimiento y desarrollo. Identificar la situación del paciente/usuario a través de un diagnóstico de cuidados de fisioterapia, planificando las intervenciones, y evaluando su efectividad en un entorno de trabajo cooperativo con otros profesionales en ciencias de la salud. Conocer y aplicar las guías de buena práctica clínica.', NULL),
('RAE_11', 'RAE_TITULO', 'RAE 11', 'Métodos específicos locomotores, neurológicos y cardiorrespiratorios', 'Comprender y realizar los métodos y técnicas específicos referidos al aparato locomotor (incluyendo terapias manuales, terapias manipulativas articulares, osteopatía y quiropraxia), a los procesos neurológicos, al aparato respiratorio, al sistema cardiocirculatorio y a las alteraciones de la estática y la dinámica. Métodos y técnicas específicas que tengan en cuenta las implicaciones de la ortopedia en la fisioterapia, técnicas terapéuticas reflejas, así como otros métodos y técnicas alternativas y/o complementarias cuya seguridad y eficacia esté demostrada según el estado de desarrollo de la ciencia.', NULL),
('RAE_12', 'RAE_TITULO', 'RAE 12', 'Ergonomía, antropometría y movimiento terapéutico', 'Comprender los principios ergonómicos y antropométricos. Analizar, programar y aplicar el movimiento como medida terapéutica, promoviendo la participación del paciente/usuario en su proceso.', NULL),
('RAE_13', 'RAE_TITULO', 'RAE 13', 'Salud pública, gestión asistencial, calidad y deontología', 'Comprender los conceptos fundamentales de la salud y la función que realiza el fisioterapeuta en el sistema sanitario. Promover hábitos de vida saludables a través de la educación para la salud. Comprender los factores relacionados con la salud y los problemas relacionados con la fisioterapia en los ámbitos de la Atención Primaria, Especializada y de la Salud Laboral. Conocer el Sistema Sanitario Español y los aspectos relacionados con la gestión de los servicios de salud, fundamentalmente aquellos en los que intervenga la fisioterapia. Conocer y analizar los procesos de gestión de un servicio o unidad de Fisioterapia. Conocer y aplicar los mecanismos de calidad en la práctica de fisioterapia, ajustándose a los criterios, indicadores y estándares de calidad reconocidos y validados para el adecuado ejercicio profesional. Conocer las bases éticas y jurídicas de la profesión en un contexto social cambiante. Conocer los códigos éticos y deontológicos profesionales.', NULL),
('RAE_14', 'RAE_TITULO', 'RAE 14', 'Prácticas preprofesionales y Trabajo Fin de Grado', 'Realizar prácticas preprofesionales en forma de rotatorio clínico independiente y con una evaluación final de competencias en los centros de salud, hospitales y otros centros asistenciales y que permita integrar todos los conocimientos, habilidades, destrezas, actitudes y valores, adquiridos en todas las materias; y se desarrollarán todas las competencias profesionales, capacitando para una atención de fisioterapia eficaz. Presentar y defender ante el Tribunal universitario un proyecto de fin de grado, consistente en un ejercicio de integración de los contenidos formativos recibidos y las competencias adquiridas.', NULL),
('RAE_15', 'RAE_TITULO', 'RAE 15', 'Método científico e investigación biosanitaria', 'Conocer los principios del método científico y la investigación biosanitaria, valorar críticamente y saber utilizar las tecnologías y fuentes de información, para obtener, organizar, interpretar y comunicar información clínica, científica y sanitaria. Ser capaz de diseñar y realizar estudios estadísticos sencillos utilizando programas informáticos e interpretar los resultados. Entender e interpretar los datos estadísticos en la literatura.', NULL);

-- Usuario inicial para piloto (contraseña: "DeustoFisio2025!" hasheada con SHA-256)
-- Hash de 'DeustoFisio2025!:programia_deusto_salt':
INSERT OR REPLACE INTO usuarios (id, username, password_hash, salt, nombre, rol) VALUES
('usr_pilot_coord', 'coordinador@deusto.es', '5f5cfcf44334d30b8867a3ec0cf13c11f3cd3e953454a465a03365bebf4313fb', 'programia_deusto_salt', 'Coordinador Fisioterapia Deusto', 'coordinador'),
('usr_pilot_docente', 'docente@deusto.es', '5f5cfcf44334d30b8867a3ec0cf13c11f3cd3e953454a465a03365bebf4313fb', 'programia_deusto_salt', 'Profesor Responsable Deusto', 'docente');
