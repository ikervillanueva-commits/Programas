// Catálogo Maestro y Estructura Curricular Oficial
// Fuente: Memoria de Verificación del Grado en Fisioterapia (Universidad de Deusto, 2025)
// y Hoja Síntesis de Apoyo al Profesorado para la Elaboración de Programas de Asignatura (UD)

export interface MetodologiaDocente {
  codigo: string;
  nombre: string;
  descripcion?: string;
}

export interface InstrumentoEvaluacion {
  codigo: string;
  nombre: string;
  descripcion: string;
}

export interface CompetenciaReferencia {
  id: string;
  tipo: 'RAT_TITULO' | 'RAE_TITULO' | 'RAT_MATERIA' | 'RAE_MATERIA';
  codigo: string;
  nombre_corto: string;
  descripcion_oficial: string;
  materia_id?: string;
}

export interface RangoEvaluacion {
  min: number;
  max: number;
}

export interface MateriaReferencia {
  id: string;
  codigo_numero: number;
  nombre: string;
  modulo: string;
  creditos_totales: number;
  caracter: 'Formación Básica' | 'Obligatoria' | 'Prácticas Externas' | 'Trabajo Fin de Grado' | 'Optativa';
  rats_materia: string[]; // Códigos de RAT (ej: ['RAT 2.3', 'RAT 5.1'])
  raes_materia: string[]; // Códigos de RAE (ej: ['RAE 3.1', 'RAE 3.2'])
  metodologias_permitidas: string[]; // Códigos MD (ej: ['MD2', 'MD3', 'MD5', 'MD7', 'MD9', 'MD10'])
  evaluacion_rangos: {
    examen?: RangoEvaluacion; // IE1
    trabajos_casos?: RangoEvaluacion; // IE2
    autoevaluacion?: RangoEvaluacion; // IE10
    tutor_centro?: RangoEvaluacion; // IE7
    tutor_empresa?: RangoEvaluacion; // IE6
    defensa_tribunal?: RangoEvaluacion; // IE9
    tutor_tfg?: RangoEvaluacion; // IE8
  };
  contenidos_referencia: string[];
}

export interface AsignaturaReferencia {
  id: string;
  materia_id: string;
  nombre: string;
  curso: 1 | 2 | 3;
  semestre: 1 | 2 | 3 | 4 | 5 | 6;
  creditos: number;
  caracter: 'FB' | 'OB' | 'PE' | 'OP';
  docente_responsable_defecto?: string;
}

export const METODOLOGIAS_DOCENTES: Record<string, MetodologiaDocente> = {
  MD1: { codigo: 'MD1', nombre: 'Aprendizaje basado en problemas (ABP)' },
  MD2: { codigo: 'MD2', nombre: 'Metodología expositiva' },
  MD3: { codigo: 'MD3', nombre: 'Prácticas de aula' },
  MD4: { codigo: 'MD4', nombre: 'Prácticas de simulación' },
  MD5: { codigo: 'MD5', nombre: 'Prácticas de laboratorio' },
  MD6: { codigo: 'MD6', nombre: 'Prácticas clínicas' },
  MD7: { codigo: 'MD7', nombre: 'Aprendizaje individual' },
  MD8: { codigo: 'MD8', nombre: 'Seminarios y/o grupos de trabajo' },
  MD9: { codigo: 'MD9', nombre: 'Tutorías individuales' },
  MD10: { codigo: 'MD10', nombre: 'Tutorías colectivas' },
  MD11: { codigo: 'MD11', nombre: 'Aprendizaje y servicio' },
};

export const INSTRUMENTOS_EVALUACION: Record<string, InstrumentoEvaluacion> = {
  IE1: {
    codigo: 'IE1',
    nombre: 'Examen o prueba objetiva',
    descripcion: 'Pruebas parciales o finales que permiten evaluar conocimientos, capacidades, destrezas, rendimiento, aptitudes, etc. Podrán ser escritas u orales.',
  },
  IE2: {
    codigo: 'IE2',
    nombre: 'Resolución de trabajos o casos prácticos durante el periodo lectivo',
    descripcion: 'Análisis escrito y oral de problema o caso práctico real, realización práctica de trabajos teóricos, teórico-prácticos y prácticos.',
  },
  IE3: {
    codigo: 'IE3',
    nombre: 'Entregables de las clases prácticas',
    descripcion: 'Realización de entregables y productos (trabajos, ejercicios y problemas, presentaciones) elaborados por el estudiante.',
  },
  IE4: {
    codigo: 'IE4',
    nombre: 'Participación en debates y exposición oral',
    descripcion: 'Reflexión o ensayo escrito u oral. Se valora si el alumno es capaz de buscar, organizar, analizar y sintetizar información.',
  },
  IE5: {
    codigo: 'IE5',
    nombre: 'Proyecto específico',
    descripcion: 'Memoria escrita, visual y/o audiovisual del desarrollo del proyecto según especificaciones y protocolo.',
  },
  IE6: {
    codigo: 'IE6',
    nombre: 'Evaluación de las prácticas por el tutor de la empresa / centro asistencial',
    descripcion: 'Desarrollo de tareas y actividades en el centro de trabajo de forma individual y/o grupal de acuerdo a los planes formativos.',
  },
  IE7: {
    codigo: 'IE7',
    nombre: 'Evaluación de las prácticas por el tutor del centro educativo',
    descripcion: 'Desarrollo de la memoria escrita según especificaciones y protocolo de presentación de memoria de prácticas externas.',
  },
  IE8: {
    codigo: 'IE8',
    nombre: 'Evaluación del Trabajo Fin de Grado por el tutor académico',
    descripcion: 'Memoria escrita según especificaciones de investigación y resultados que sirvan para evaluar diseño y planificación.',
  },
  IE9: {
    codigo: 'IE9',
    nombre: 'Defensa del Trabajo Fin de Grado ante un Tribunal',
    descripcion: 'Exposición oral para evaluar la capacidad de sintetizar y estructurar el contenido y responder a críticas constructivas.',
  },
  IE10: {
    codigo: 'IE10',
    nombre: 'Autoevaluación / Coevaluación',
    descripcion: 'Modalidad de evaluación en la que el alumnado realiza una valoración de sus propios progresos o los de sus compañeros.',
  },
};

export const RATS_TITULO: Record<string, CompetenciaReferencia> = {
  'RAT 1': {
    id: 'RAT_1',
    tipo: 'RAT_TITULO',
    codigo: 'RAT 1',
    nombre_corto: 'Autoconocimiento, ética, responsabilidad social y medioambiental y apertura a la trascendencia',
    descripcion_oficial: 'Actuar de manera ética, igualitaria, inclusiva, responsable y sostenible, con uno mismo, con los otros (hombres y mujeres para los demás), con la sociedad (justicia social) y con el planeta en su conjunto (medio ambiente), planteándose las grandes preguntas de la vida.',
  },
  'RAT 2': {
    id: 'RAT_2',
    tipo: 'RAT_TITULO',
    codigo: 'RAT 2',
    nombre_corto: 'Trabajo en equipo y liderazgo',
    descripcion_oficial: 'Trabajar de manera colaborativa en la consecución de objetivos comunes mediante el intercambio de aportaciones constructivas, la mediación en los conflictos, compartiendo conocimientos, y asumiendo compromisos y responsabilidades al servicio del equipo, llevando a cabo el rol de líder del equipo cuando la ocasión o contexto lo requieran.',
  },
  'RAT 3': {
    id: 'RAT_3',
    tipo: 'RAT_TITULO',
    codigo: 'RAT 3',
    nombre_corto: 'Emprendimiento, innovación y creatividad',
    descripcion_oficial: 'Desarrollar nuevas ideas, acciones y proyectos con impacto positivo en el entorno, convirtiendo las ideas en acciones, tomando decisiones y asumiendo riesgos.',
  },
  'RAT 4': {
    id: 'RAT_4',
    tipo: 'RAT_TITULO',
    codigo: 'RAT 4',
    nombre_corto: 'Comunicación oral y escrita en entornos multiculturales',
    descripcion_oficial: 'Comunicar de manera oral y escrita para interactuar efectivamente con los demás; escuchando, expresando y transmitiendo sentimientos, conocimientos, ideas y argumentos de manera clara, rigurosa y convincente; utilizando diversos recursos expresivos; tanto de forma oral como escrita; utilizando los recursos lingüísticos y formatos apropiados y adaptándose a las circunstancias, tipos de audiencia y diversos contextos culturales, utilizando para ello diversas lenguas.',
  },
  'RAT 5': {
    id: 'RAT_5',
    tipo: 'RAT_TITULO',
    codigo: 'RAT 5',
    nombre_corto: 'Aprendizaje profundo, autónomo y crítico',
    descripcion_oficial: 'Actualizar los propios aprendizajes, cuestionando las formas habituales de actuación e interrogándose sobre las cuestiones con una perspectiva crítica, reflexionando sobre el propio conocimiento y la propia manera de aprender.',
  },
  'RAT 6': {
    id: 'RAT_6',
    tipo: 'RAT_TITULO',
    codigo: 'RAT 6',
    nombre_corto: 'Competencia digital',
    descripcion_oficial: 'Trabajar eficaz y eficientemente con la tecnología para tratar la información, así como comunicarse en el mundo digital de manera crítica y responsable.',
  },
};

export const RAES_TITULO: Record<string, CompetenciaReferencia> = {
  'RAE 1': {
    id: 'RAE_1',
    tipo: 'RAE_TITULO',
    codigo: 'RAE 1',
    nombre_corto: 'Principios y teorías de agentes físicos, biomecánica y electrofisiología',
    descripcion_oficial: 'Conocer los principios y teorías de los agentes físicos y sus aplicaciones en fisioterapia. Comprender los principios de la biomecánica y la electrofisiología, y sus principales aplicaciones en el ámbito de la fisioterapia.',
  },
  'RAE 2': {
    id: 'RAE_2',
    tipo: 'RAE_TITULO',
    codigo: 'RAE 2',
    nombre_corto: 'Factores psicosociales, comunicación interpersonal y relación terapéutica',
    descripcion_oficial: 'Identificar los factores psicológicos y sociales que influyen en el estado de salud o enfermedad de las personas, familias y comunidad. Conocer y desarrollar la teoría de la comunicación y las habilidades interpersonales. Comprender las teorías del aprendizaje a aplicar en la educación para la salud y en el propio proceso de aprendizaje a lo largo de toda la vida. Comprender los aspectos psicológicos en la relación fisioterapeuta-paciente. Identificar los factores que intervienen en el trabajo en equipo y en situaciones de liderazgo.',
  },
  'RAE 3': {
    id: 'RAE_3',
    tipo: 'RAE_TITULO',
    codigo: 'RAE 3',
    nombre_corto: 'Estructuras anatómicas y cambios fisiológicos funcionales',
    descripcion_oficial: 'Identificar las estructuras anatómicas como base de conocimiento para establecer relaciones dinámicamente con la organización funcional. Conocer los cambios fisiológicos y estructurales que se pueden producir como consecuencia de la aplicación de la fisioterapia.',
  },
  'RAE 4': {
    id: 'RAE_4',
    tipo: 'RAE_TITULO',
    codigo: 'RAE 4',
    nombre_corto: 'Riesgo vital y soporte básico y avanzado',
    descripcion_oficial: 'Reconocer las situaciones de riesgo vital y saber ejecutar maniobras de soporte básico y avanzado.',
  },
  'RAE 5': {
    id: 'RAE_5',
    tipo: 'RAE_TITULO',
    codigo: 'RAE 5',
    nombre_corto: 'Fisiopatología, manifestaciones clínicas y tratamientos médico-quirúrgicos',
    descripcion_oficial: 'Conocer la fisiopatología de las enfermedades identificando las manifestaciones que aparecen a lo largo del proceso, así como los tratamientos médico-quirúrgicos, fundamentalmente en sus aspectos fisioterapéuticos y ortopédicos. Identificar los cambios producidos como consecuencia de la intervención de la fisioterapia. Fomentar la participación del usuario y familia en su proceso de recuperación.',
  },
  'RAE 6': {
    id: 'RAE_6',
    tipo: 'RAE_TITULO',
    codigo: 'RAE 6',
    nombre_corto: 'Prevención, detección y asistencia en violencia de género',
    descripcion_oficial: 'Conocer e identificar los problemas psicológicos y físicos derivados de la violencia de género para capacitar a los estudiantes en la prevención, la detección precoz, la asistencia, y la rehabilitación de las víctimas de esta forma de violencia.',
  },
  'RAE 7': {
    id: 'RAE_7',
    tipo: 'RAE_TITULO',
    codigo: 'RAE 7',
    nombre_corto: 'Concepto, evolución, fundamentos y modelos de intervención en fisioterapia',
    descripcion_oficial: 'Identificar el concepto, evolución y fundamentos de la fisioterapia en sus aspectos científicos y profesionales. Comprender la teoría general del funcionamiento, la discapacidad y la salud y su clasificación internacional, así como los modelos de intervención en fisioterapia y su práctica asistencial. Conocer y aplicar las bases teóricas y el desarrollo de los métodos y procedimientos fisioterapéuticos.',
  },
  'RAE 8': {
    id: 'RAE_8',
    tipo: 'RAE_TITULO',
    codigo: 'RAE 8',
    nombre_corto: 'Valoración funcional del paciente/usuario',
    descripcion_oficial: 'Tener la capacidad de valorar desde la perspectiva de la fisioterapia, el estado funcional del paciente/usuario, considerando los aspectos físicos, psicológicos y sociales del mismo. Comprender y aplicar los métodos y procedimientos manuales e instrumentales de valoración en Fisioterapia y Rehabilitación Física, así como la evaluación científica de su utilidad y efectividad.',
  },
  'RAE 9': {
    id: 'RAE_9',
    tipo: 'RAE_TITULO',
    codigo: 'RAE 9',
    nombre_corto: 'Modalidades generales de intervención en Fisioterapia',
    descripcion_oficial: 'Conocer, diseñar y aplicar las distintas modalidades y procedimientos generales de intervención en Fisioterapia: Masoterapia, Electroterapia, Magnetoterapia, Hidroterapia, Balneoterapia, Climatoterapia, Talasoterapia, Termoterapia, Crioterapia, Vibroterapia, Fototerapia, Presoterapia, terapias derivadas de otros agentes físicos, así como aspectos fundamentales de la Ergoterapia y otras terapias afines al ámbito de competencia de la fisioterapia. Fomentar la participación del usuario y familia en su proceso de recuperación.',
  },
  'RAE 10': {
    id: 'RAE_10',
    tipo: 'RAE_TITULO',
    codigo: 'RAE 10',
    nombre_corto: 'Diagnóstico de cuidados, planificación e intervención terapéutica',
    descripcion_oficial: 'Identificar el tratamiento fisioterapéutico más apropiado en los diferentes procesos de alteración, prevención y promoción de la salud, así como en los procesos de crecimiento y desarrollo. Identificar la situación del paciente/usuario a través de un diagnóstico de cuidados de fisioterapia, planificando las intervenciones, y evaluando su efectividad en un entorno de trabajo cooperativo con otros profesionales en ciencias de la salud. Conocer y aplicar las guías de buena práctica clínica.',
  },
  'RAE 11': {
    id: 'RAE_11',
    tipo: 'RAE_TITULO',
    codigo: 'RAE 11',
    nombre_corto: 'Métodos y técnicas específicos en sistemas corporales',
    descripcion_oficial: 'Comprender y realizar los métodos y técnicas específicos referidos al aparato locomotor (incluyendo terapias manuales, terapias manipulativas articulares, osteopatía y quiropraxia), a los procesos neurológicos, al aparato respiratorio, al sistema cardiocirculatorio y a las alteraciones de la estática y la dinámica. Métodos y técnicas específicas que tengan en cuenta las implicaciones de la ortopedia en la fisioterapia, técnicas terapéuticas reflejas, así como otros métodos y técnicas alternativas y/o complementarias cuya seguridad y eficacia esté demostrada según el estado de desarrollo de la ciencia.',
  },
  'RAE 12': {
    id: 'RAE_12',
    tipo: 'RAE_TITULO',
    codigo: 'RAE 12',
    nombre_corto: 'Ergonomía, antropometría y ejercicio terapéutico',
    descripcion_oficial: 'Comprender los principios ergonómicos y antropométricos. Analizar, programar y aplicar el movimiento como medida terapéutica, promoviendo la participación del paciente/usuario en su proceso.',
  },
  'RAE 13': {
    id: 'RAE_13',
    tipo: 'RAE_TITULO',
    codigo: 'RAE 13',
    nombre_corto: 'Salud pública, gestión de servicios sanitarios, calidad y deontología',
    descripcion_oficial: 'Comprender los conceptos fundamentales de la salud y la función que realiza el fisioterapeuta en el sistema sanitario. Promover hábitos de vida saludables a través de la educación para la salud. Comprender los factores relacionados con la salud y los problemas relacionados con la fisioterapia en los ámbitos de la Atención Primaria, Especializada y de la Salud Laboral. Conocer el Sistema Sanitario Español y los aspectos relacionados con la gestión de los servicios de salud, fundamentalmente aquellos en los que intervenga la fisioterapia. Conocer y analizar los procesos de gestión de un servicio o unidad de Fisioterapia. Conocer y aplicar los mecanismos de calidad en la práctica de fisioterapia, ajustándose a los criterios, indicadores y estándares de calidad reconocidos y validados para el adecuado ejercicio profesional. Conocer las bases éticas y jurídicas de la profesión en un contexto social cambiante. Conocer los códigos éticos y deontológicos profesionales.',
  },
  'RAE 14': {
    id: 'RAE_14',
    tipo: 'RAE_TITULO',
    codigo: 'RAE 14',
    nombre_corto: 'Prácticas preprofesionales y Trabajo Fin de Grado',
    descripcion_oficial: 'Realizar prácticas preprofesionales en forma de rotatorio clínico independiente y con una evaluación final de competencias en los centros de salud, hospitales y otros centros asistenciales y que permita integrar todos los conocimientos, habilidades, destrezas, actitudes y valores, adquiridos en todas las materias; y se desarrollarán todas las competencias profesionales, capacitando para una atención de fisioterapia eficaz. Presentar y defender ante el Tribunal universitario un proyecto de fin de grado, consistente en un ejercicio de integración de los contenidos formativos recibidos y las competencias adquiridas.',
  },
  'RAE 15': {
    id: 'RAE_15',
    tipo: 'RAE_TITULO',
    codigo: 'RAE 15',
    nombre_corto: 'Método científico e investigación biosanitaria',
    descripcion_oficial: 'Conocer los principios del método científico y la investigación biosanitaria, valorar críticamente y saber utilizar las tecnologías y fuentes de información, para obtener, organizar, interpretar y comunicar información clínica, científica y sanitaria. Ser capaz de diseñar y realizar estudios estadísticos sencillos utilizando programas informáticos e interpretar los resultados. Entender e interpretar los datos estadísticos en la literatura.',
  },
};

// Catálogo oficial de subcódigos RAT de Materia (Fuente: planif.pdf - Tabla 4.6)
export const RATS_SUBCODIGOS: Record<string, string> = {
  'RAT 1.1': 'Reflexionar sobre uno mismo y sobre el sentido de la vida para la toma de decisiones personales y profesionales.',
  'RAT 1.2': 'Reflexionar sobre las consecuencias de las propias actuaciones, desde un sistema de valores de referencia.',
  'RAT 1.3': 'Actuar de manera honesta y respetuosa en los diferentes contextos académicos y de práctica profesional.',
  'RAT 1.4': 'Aplicar la ética profesional a la solución de casos reales o simulados.',
  'RAT 1.5': 'Analizar el impacto social y medioambiental de acciones y propuestas académicas y profesionales en su área de estudio.',
  'RAT 1.6': 'Llevar a cabo acciones que pongan en práctica la responsabilidad medioambiental para la protección de los bienes naturales y de la naturaleza en su conjunto.',
  'RAT 2.1': 'Identificar los roles y las normas de constitución y funcionamiento de un equipo de trabajo orientado al logro de unos objetivos comunes.',
  'RAT 2.2': 'Planificar y coordinar acciones para alcanzar los objetivos del equipo.',
  'RAT 2.3': 'Cumplir las funciones y tareas asignadas dentro del equipo para contribuir al buen funcionamiento del mismo y conseguir los objetivos acordados.',
  'RAT 2.4': 'Gestionar conflictos y resolver las diferencias que pueden surgir entre las personas y/o equipos mediante estrategias de negociación, mediación y consenso, entre otras, aceptando el potencial de la diversidad como oportunidad de aprendizaje.',
  'RAT 2.5': 'Desarrollar habilidades sociales de comunicación para la generación de confianza y el adecuado funcionamiento del equipo.',
  'RAT 3.1': 'Identificar necesidades de mejora existentes en una situación, valorando su importancia y orden de prioridad.',
  'RAT 3.2': 'Generar ideas, a partir del análisis desde múltiples perspectivas, mostrando flexibilidad y adaptación a entornos cambiantes y diversos.',
  'RAT 3.3': 'Proponer soluciones innovadoras a situaciones o problemas concretos, orientadas al logro de objetivos.',
  'RAT 3.4': 'Poner en marcha acciones para dar respuesta a necesidades y mejoras concretas, siguiendo un plan previamente establecido.',
  'RAT 3.5': 'Mostrar perseverancia y determinación para conseguir los objetivos, asumiendo riesgos y gestionando la incertidumbre.',
  'RAT 4.1': 'Comunicar con corrección, claridad y eficacia, a través de todo tipo de textos escritos en función de su propósito comunicativo, utilizando las estrategias necesarias para adecuarlo a la situación y al destinatario.',
  'RAT 4.2': 'Comunicar con corrección, claridad y eficacia, a través de todo tipo de discursos orales y en función de su propósito comunicativo, utilizando las estrategias retóricas necesarias para adecuarlo a la situación y a la audiencia destinataria.',
  'RAT 4.3': 'Analizar mensajes, contenidos y discursos realizados en todo tipo de medios, géneros y soportes, teniendo en cuenta la corrección del mensaje, sus capacidades expresivas y simbólicas, y/o su eficacia comunicativa.',
  'RAT 4.4': 'Analizar las posibilidades que los diferentes lenguajes (texto escrito y hablado, signos tipográficos, imágenes fijas y en movimiento, dibujos y sonido) y soportes (gráfico, impreso, pictórico, audiovisual y multimedia) ponen a disposición del creador de mensajes.',
  'RAT 4.5': 'Participar en entornos multiculturales y diversos, aceptando la diversidad social y cultural como un componente enriquecedor personal y colectivo, para desarrollar la convivencia entre las personas sin incurrir en discriminación por sexo, edad, religión, condición social, política o étnica.',
  'RAT 5.1': 'Mostrar una actitud responsable y activa hacia su propio aprendizaje.',
  'RAT 5.2': 'Identificar y reflexionar sobre sus propias estrategias de aprendizaje para afrontar tareas y retos personales, académicos y profesionales.',
  'RAT 5.3': 'Gestionar de manera autónoma el esfuerzo y el tiempo necesarios para alcanzar los objetivos de aprendizaje propuestos.',
  'RAT 5.4': 'Desarrollar tareas complejas con autonomía, autorregulando las propias actuaciones como resultado de un proceso de contraste y reflexión.',
  'RAT 5.5': 'Cuestionar la realidad que le rodea analizando los principios, hechos, actitudes y valores implicados en la misma.',
  'RAT 5.6': 'Realizar producciones personales a partir de materiales de aprendizaje trabajados que demuestren la propia forma de razonar y actuar.',
  'RAT 6.1': 'Mostrar dominio en la búsqueda de información en entornos digitales, creando estrategias de búsqueda personal.',
  'RAT 6.2': 'Utilizar distintas formas de comunicación y colaboración a través de medios digitales.',
  'RAT 6.3': 'Crear y editar contenidos digitales nuevos (textos, imágenes, vídeos…), aplicando los derechos de propiedad intelectual y las licencias de uso.',
  'RAT 6.4': 'Aplicar medidas y herramientas de protección personal, protección de datos, protección de la identidad digital, uso seguro y sostenible.',
  'RAT 6.5': 'Tomar decisiones justificadas respecto a la elección de herramientas digitales apropiadas para resolver un determinado problema o lograr un objetivo.',
};

// Catálogo oficial de subcódigos RAE de Materia (Fuente: planif.pdf - Tabla 4.7)
export const RAES_SUBCODIGOS: Record<string, string> = {
  'RAE 1.1': 'Conocer los principios y teorías de los agentes físicos y sus aplicaciones en fisioterapia.',
  'RAE 1.2': 'Comprender los principios de la biomecánica y la electrofisiología, y sus principales aplicaciones en el ámbito de la fisioterapia.',
  'RAE 2.1': 'Identificar los factores psicológicos y sociales que influyen en el estado de salud o enfermedad de las personas, familias y comunidad.',
  'RAE 2.2': 'Conocer y desarrollar la teoría de la comunicación y las habilidades interpersonales.',
  'RAE 2.3': 'Comprender las teorías del aprendizaje a aplicar en la educación para la salud y en el propio proceso de aprendizaje a lo largo de toda la vida.',
  'RAE 2.4': 'Comprender los aspectos psicológicos en la relación fisioterapeuta-paciente.',
  'RAE 2.5': 'Identificar los factores que intervienen en el trabajo en equipo y en situaciones de liderazgo.',
  'RAE 3.1': 'Identificar las estructuras anatómicas como base de conocimiento para establecer relaciones dinámicamente con la organización funcional.',
  'RAE 3.2': 'Conocer los cambios fisiológicos y estructurales que se pueden producir como consecuencia de la aplicación de la fisioterapia.',
  'RAE 4.1': 'Reconocer las situaciones de riesgo vital y saber ejecutar maniobras de soporte básico y avanzado.',
  'RAE 5.1': 'Conocer la fisiopatología de las enfermedades identificando las manifestaciones que aparecen a lo largo del proceso, así como los tratamientos médico-quirúrgicos, fundamentalmente en sus aspectos fisioterapéuticos y ortopédicos.',
  'RAE 5.2': 'Identificar los cambios producidos como consecuencia de la intervención de la fisioterapia.',
  'RAE 5.3': 'Fomentar la participación del usuario y familia en su proceso de recuperación.',
  'RAE 6.1': 'Conocer e identificar los problemas psicológicos y físicos derivados de la violencia de género para capacitar a los estudiantes en la prevención, la detección precoz, la asistencia, y la rehabilitación de las víctimas de esta forma de violencia.',
  'RAE 7.1': 'Identificar el concepto, evolución y fundamentos de la fisioterapia en sus aspectos científicos y profesionales.',
  'RAE 7.2': 'Comprender la teoría general del funcionamiento, la discapacidad y la salud y su clasificación internacional, así como los modelos de intervención en fisioterapia y su práctica asistencial.',
  'RAE 7.3': 'Conocer y aplicar las bases teóricas y el desarrollo de los métodos y procedimientos fisioterapéuticos.',
  'RAE 8.1': 'Tener la capacidad de valorar desde la perspectiva de la fisioterapia, el estado funcional del paciente/usuario, considerando los aspectos físicos, psicológicos y sociales del mismo.',
  'RAE 8.2': 'Comprender y aplicar los métodos y procedimientos manuales e instrumentales de valoración en Fisioterapia y Rehabilitación Física, así como la evaluación científica de su utilidad y efectividad.',
  'RAE 9.1': 'Conocer, diseñar y aplicar las distintas modalidades y procedimientos generales de intervención en Fisioterapia: Masoterapia, Electroterapia, Magnetoterapia, Hidroterapia, Balneoterapia, Climatoterapia, Talasoterapia, Termoterapia, Crioterapia, Vibroterapia, Fototerapia, Presoterapia, terapias derivadas de otros agentes físicos, así como aspectos fundamentales de la Ergoterapia y otras terapias afines al ámbito de competencia de la fisioterapia.',
  'RAE 9.2': 'Fomentar la participación del usuario y familia en su proceso de recuperación.',
  'RAE 10.1': 'Identificar el tratamiento fisioterapéutico más apropiado en los diferentes procesos de alteración, prevención y promoción de la salud, así como en los procesos de crecimiento y desarrollo.',
  'RAE 10.2': 'Identificar la situación del paciente/usuario a través de un diagnóstico de cuidados de fisioterapia, planificando las intervenciones, y evaluando su efectividad en un entorno de trabajo cooperativo con otros profesionales en ciencias de la salud.',
  'RAE 10.3': 'Conocer y aplicar las guías de buena práctica clínica.',
  'RAE 11.1': 'Comprender y realizar los métodos y técnicas específicos referidos al aparato locomotor (incluyendo terapias manuales, terapias manipulativas articulares, osteopatía y quiropraxia), a los procesos neurológicos, al aparato respiratorio, al sistema cardiocirculatorio y a las alteraciones de la estática y la dinámica.',
  'RAE 11.2': 'Conocer y realizar métodos y técnicas específicas que tengan en cuenta las implicaciones de la ortopedia en la fisioterapia, técnicas terapéuticas reflejas, así como otros métodos y técnicas alternativas y/o complementarias cuya seguridad y eficacia esté demostrada según el estado de desarrollo de la ciencia.',
  'RAE 12.1': 'Comprender los principios ergonómicos y antropométricos.',
  'RAE 12.2': 'Analizar, programar y aplicar el movimiento como medida terapéutica, promoviendo la participación del paciente/usuario en su proceso.',
  'RAE 13.1': 'Comprender los conceptos fundamentales de la salud y la función que realiza el fisioterapeuta en el sistema sanitario.',
  'RAE 13.2': 'Promover hábitos de vida saludables a través de la educación para la salud.',
  'RAE 13.3': 'Comprender los factores relacionados con la salud y los problemas relacionados con la fisioterapia en los ámbitos de la Atención Primaria, Especializada y de la Salud Laboral.',
  'RAE 13.4': 'Conocer el Sistema Sanitario Español y los aspectos relacionados con la gestión de los servicios de salud, fundamentalmente aquellos en los que intervenga la fisioterapia.',
  'RAE 13.5': 'Conocer y analizar los procesos de gestión de un servicio o unidad de Fisioterapia.',
  'RAE 13.6': 'Conocer y aplicar los mecanismos de calidad en la práctica de fisioterapia, ajustándose a los criterios, indicadores y estándares de calidad reconocidos y validados para el adecuado ejercicio profesional.',
  'RAE 13.7': 'Conocer las bases éticas y jurídicas de la profesión en un contexto social cambiante.',
  'RAE 13.8': 'Conocer los códigos éticos y deontológicos profesionales.',
  'RAE 14.1': 'Realizar prácticas preprofesionales en forma de rotatorio clínico independiente y con una evaluación final de competencias en los centros de salud, hospitales y otros centros asistenciales y que permita integrar todos los conocimientos, habilidades, destrezas, actitudes y valores, adquiridos en todas las materias; y se desarrollarán todas las competencias profesionales, capacitando para una atención de fisioterapia eficaz.',
  'RAE 14.2': 'Presentar y defender ante el Tribunal universitario un proyecto de fin de grado, consistente en un ejercicio de integración de los contenidos formativos recibidos y las competencias adquiridas.',
  'RAE 15.1': 'Conocer los principios del método científico y la investigación biosanitaria, valorar críticamente y saber utilizar las tecnologías y fuentes de información, para obtener, organizar, interpretar y comunicar información clínica, científica y sanitaria.',
  'RAE 15.2': 'Ser capaz de diseñar y realizar estudios estadísticos sencillos utilizando programas informáticos e interpretar los resultados. Entender e interpretar los datos estadísticos en la literatura.',
};

export const MATERIAS: Record<string, MateriaReferencia> = {
  materia_1: {
    id: 'materia_1',
    codigo_numero: 1,
    nombre: 'Anatomía Humana',
    modulo: 'Formación Básica',
    creditos_totales: 18,
    caracter: 'Formación Básica',
    rats_materia: ['RAT 2.3', 'RAT 5.1', 'RAT 6.1', 'RAT 6.2'],
    raes_materia: ['RAE 3.1', 'RAE 3.2', 'RAE 4.1', 'RAE 5.1', 'RAE 7.2'],
    metodologias_permitidas: ['MD2', 'MD3', 'MD5', 'MD7', 'MD9', 'MD10'],
    evaluacion_rangos: {
      examen: { min: 70, max: 90 }, // En MV p. 32: Examen 70%-90%
      trabajos_casos: { min: 10, max: 30 }, // Trabajos o casos 10%-30%
    },
    contenidos_referencia: [
      'Organización básica del organismo humano y la homeóstasis.',
      'Introducción a la histología, a los tipos de tejidos y la embriología.',
      'Anatomía, fisiología y fisiopatología humana del sistema nervioso (central, periférico, piramidal extrapiramidal, motor, sensitivo y vestibular), muscular (sistemas neuromusculares y anatomía funcional), esquelético (osteoarticular), cardiovascular y respiratorio aplicada a la Fisioterapia.',
      'Introducción al sistema tegumentario, endocrino, linfático, inmunológico, digestivo, renal y reproductor y anatomía del sistema visual, auditivo y vestibular.',
    ],
  },
  materia_2: {
    id: 'materia_2',
    codigo_numero: 2,
    nombre: 'Biología',
    modulo: 'Formación Básica',
    creditos_totales: 6,
    caracter: 'Formación Básica',
    rats_materia: ['RAT 2.3'],
    raes_materia: ['RAE 5.1', 'RAE 5.2', 'RAE 7.3'],
    metodologias_permitidas: ['MD2', 'MD3', 'MD7', 'MD9', 'MD10'],
    evaluacion_rangos: {
      examen: { min: 50, max: 80 },
      trabajos_casos: { min: 20, max: 50 },
    },
    contenidos_referencia: [
      'Biomoléculas y bioelementos.',
      'Introducción al metabolismo y a la biología molecular, celular, tisular, y sistémica.',
      'Estructura y función de glúcidos, lípidos, ácidos nucleicos, proteínas, enzimas y cinética enzimática.',
      'Concepto de fármaco, medicamento, droga y tóxico.',
      'Principios generales del mecanismo de acción de los fármacos, farmacodinámica, acción y efecto.',
      'Ciclo general de los fármacos: absorción, distribución, metabolismo y excreción.',
      'Reacciones adversas e interacciones de medicamentos más relevantes para Fisioterapia.',
      'Aspectos legales de la prescripción y uso de medicamentos.',
    ],
  },
  materia_3: {
    id: 'materia_3',
    codigo_numero: 3,
    nombre: 'Estadística',
    modulo: 'Formación Básica',
    creditos_totales: 12,
    caracter: 'Formación Básica',
    rats_materia: ['RAT 2.3', 'RAT 4.2', 'RAT 5.5', 'RAT 5.6', 'RAT 6.1'],
    raes_materia: ['RAE 7.1', 'RAE 15.1', 'RAE 15.2'],
    metodologias_permitidas: ['MD2', 'MD3', 'MD7', 'MD9', 'MD10'],
    evaluacion_rangos: {
      examen: { min: 40, max: 70 },
      trabajos_casos: { min: 30, max: 60 },
    },
    contenidos_referencia: [
      'Bases elementales de la bioestadística: variables cuantitativas y categóricas (media, mediana, desviaciones, percentiles).',
      'Función de distribución normal y aplicaciones elementales.',
      'Inferencia estadística, estimación puntual y por intervalo de confianza, contraste de hipótesis (valor p, error tipo I y II).',
      'Software informático de análisis estadístico.',
      'Fisioterapia basada en evidencia científica, formulación de hipótesis y metodología de investigación biosanitaria.',
      'Planificación de la investigación y recogida de datos.',
      'Gestores bibliográficos y búsqueda en bases de datos científicas.',
    ],
  },
  materia_4: {
    id: 'materia_4',
    codigo_numero: 4,
    nombre: 'Física',
    modulo: 'Formación Básica',
    creditos_totales: 6,
    caracter: 'Formación Básica',
    rats_materia: ['RAT 2.4'],
    raes_materia: ['RAE 1.1', 'RAE 1.2', 'RAE 12.1'],
    metodologias_permitidas: ['MD2', 'MD3', 'MD5', 'MD7', 'MD9', 'MD10'],
    evaluacion_rangos: {
      examen: { min: 35, max: 60 },
      trabajos_casos: { min: 35, max: 60 },
      autoevaluacion: { min: 10, max: 20 },
    },
    contenidos_referencia: [
      'Principios, teorías y agentes de la física aplicados a la Fisioterapia.',
      'Características mecánicas fundamentales de los tejidos biológicos y funcionalidad del movimiento.',
      'Estática, cinemática y cinética articular humana, marcha humana normal y patológica.',
      'Componentes y propiedades mecánicas del sistema músculo-esquelético y lesiones biomecánicas.',
      'Bases posturales y locomotoras según leyes mecánicas y gravedad.',
      'Instrumentos de medición y metodologías para el registro biomecánico del movimiento humano.',
    ],
  },
  materia_5: {
    id: 'materia_5',
    codigo_numero: 5,
    nombre: 'Psicología',
    modulo: 'Formación Básica',
    creditos_totales: 18,
    caracter: 'Formación Básica',
    rats_materia: ['RAT 1.1', 'RAT 1.4', 'RAT 2.1', 'RAT 2.2', 'RAT 2.5', 'RAT 3.2', 'RAT 4.1', 'RAT 6.1'],
    raes_materia: ['RAE 2.1', 'RAE 2.2', 'RAE 2.3', 'RAE 2.4', 'RAE 2.5', 'RAE 5.3', 'RAE 6.1', 'RAE 8.1', 'RAE 9.2'],
    metodologias_permitidas: ['MD1', 'MD2', 'MD3', 'MD4', 'MD7', 'MD8', 'MD9', 'MD10'],
    evaluacion_rangos: {
      examen: { min: 20, max: 40 },
      trabajos_casos: { min: 20, max: 40 },
      autoevaluacion: { min: 20, max: 40 },
    },
    contenidos_referencia: [
      'Psicología: teorías y modelos, desarrollo humano y modelo biopsicosocial.',
      'Teoría de la comunicación y habilidades interpersonales en el desarrollo profesional.',
      'Pedagogía y educación para la salud; factores psicosociales en el estado de salud/enfermedad.',
      'Aspectos psicológicos en la relación fisioterapeuta-paciente, situaciones de duelo, estrés y discapacidad.',
      'Prevención, detección precoz y asistencia a víctimas de violencia de género.',
      'Desarrollo de habilidades comunicativas y sociales en equipos de salud.',
    ],
  },
  materia_6: {
    id: 'materia_6',
    codigo_numero: 6,
    nombre: 'Fundamentos de Fisioterapia',
    modulo: 'Formación Específica en Fisioterapia',
    creditos_totales: 6,
    caracter: 'Obligatoria',
    rats_materia: ['RAT 4.1'],
    raes_materia: ['RAE 7.1', 'RAE 7.2', 'RAE 7.3', 'RAE 13.1'],
    metodologias_permitidas: ['MD2', 'MD3', 'MD7', 'MD8', 'MD9', 'MD10'],
    evaluacion_rangos: {
      examen: { min: 40, max: 70 },
      trabajos_casos: { min: 30, max: 60 },
    },
    contenidos_referencia: [
      'Desarrollo histórico de la Fisioterapia y relación con las Ciencias de la Salud.',
      'Concepto, evolución y fundamentos teóricos de la Fisioterapia como ciencia y profesión.',
      'Modelos de salud y de intervención en Fisioterapia.',
      'Fundamentos del diagnóstico en Fisioterapia.',
    ],
  },
  materia_7: {
    id: 'materia_7',
    codigo_numero: 7,
    nombre: 'Valoración en Fisioterapia',
    modulo: 'Formación Específica en Fisioterapia',
    creditos_totales: 6,
    caracter: 'Obligatoria',
    rats_materia: ['RAT 5.6'],
    raes_materia: ['RAE 3.2', 'RAE 8.1', 'RAE 8.2'],
    metodologias_permitidas: ['MD2', 'MD3', 'MD4', 'MD7', 'MD9', 'MD10'],
    evaluacion_rangos: {
      examen: { min: 30, max: 90 },
      trabajos_casos: { min: 10, max: 70 },
    },
    contenidos_referencia: [
      'Bases teóricas y desarrollo de los métodos y procedimientos manuales e instrumentales de valoración.',
      'Formas de evaluación física, funcional y psicosocial en Fisioterapia.',
      'Exploración analítica articular estática y dinámica, test y pruebas específicas.',
      'Instrumentos de medida del estado de salud, dolor, calidad de vida y sus dimensiones.',
    ],
  },
  materia_8: {
    id: 'materia_8',
    codigo_numero: 8,
    nombre: 'Cinesiterapia',
    modulo: 'Formación Específica en Fisioterapia',
    creditos_totales: 6,
    caracter: 'Obligatoria',
    rats_materia: ['RAT 4.1', 'RAT 4.2'],
    raes_materia: ['RAE 3.1', 'RAE 8.1', 'RAE 8.2', 'RAE 12.1', 'RAE 12.2'],
    metodologias_permitidas: ['MD2', 'MD3', 'MD7', 'MD9', 'MD10'],
    evaluacion_rangos: {
      examen: { min: 40, max: 60 },
      trabajos_casos: { min: 40, max: 60 },
    },
    contenidos_referencia: [
      'Principios ergonómicos y antropométricos aplicados al movimiento terapéutico.',
      'Técnicas y modalidades de Cinesiterapia pasiva y activa; isocinéticos y mecanoterapia; estiramiento muscular.',
      'Ejercicio físico terapéutico, fisiología del ejercicio, prevención de enfermedades crónicas.',
      'Evaluación de la condición física y sedentarismo en sanos y pacientes crónicos.',
      'Planificación, prescripción y parámetros de programas de entrenamiento para la salud e intervenciones motivacionales.',
    ],
  },
  materia_9: {
    id: 'materia_9',
    codigo_numero: 9,
    nombre: 'Afecciones Médicas y Quirúrgicas y sus tratamientos',
    modulo: 'Formación Específica en Fisioterapia',
    creditos_totales: 18,
    caracter: 'Obligatoria',
    rats_materia: ['RAT 5.5', 'RAT 5.6'],
    raes_materia: ['RAE 5.1', 'RAE 8.2'],
    metodologias_permitidas: ['MD1', 'MD2', 'MD5', 'MD7', 'MD9', 'MD10'],
    evaluacion_rangos: {
      examen: { min: 50, max: 80 },
      trabajos_casos: { min: 30, max: 60 },
    },
    contenidos_referencia: [
      'Fisiopatología y repercusión funcional en patologías músculo-esqueléticas (traumatología y reumatología), respiratorias, cardíacas y del sistema nervioso.',
      'Etiología, semiología clínica, signos y síntomas específicos de las afecciones clínicas.',
      'Procesos de intervención médico-quirúrgica y ortopédica y su vinculación con Fisioterapia.',
      'Farmacología clínica por aparatos y sistemas (endocrina, respiratoria, cardiovascular, antiinflamatoria, anticoagulante, etc.).',
    ],
  },
  materia_10: {
    id: 'materia_10',
    codigo_numero: 10,
    nombre: 'Procedimientos Generales de Intervención en Fisioterapia',
    modulo: 'Formación Específica en Fisioterapia',
    creditos_totales: 12,
    caracter: 'Obligatoria',
    rats_materia: ['RAT 5.6'],
    raes_materia: ['RAE 1.1', 'RAE 1.2', 'RAE 4.1', 'RAE 9.1'],
    metodologias_permitidas: ['MD1', 'MD2', 'MD3', 'MD5', 'MD7', 'MD9', 'MD10'],
    evaluacion_rangos: {
      examen: { min: 40, max: 100 },
      trabajos_casos: { min: 0, max: 40 },
    },
    contenidos_referencia: [
      'Procedimientos generales: masoterapia, electroterapia, magnetoterapia, hidroterapia, balneoterapia, climatoterapia, termoterapia, crioterapia, vibroterapia, fototerapia, presoterapia.',
      'Primeros auxilios y reanimación cardiopulmonar (RCP) y soporte vital.',
      'Vendajes compresivos, suspensorios, recurrentes, de contención y funcionales.',
    ],
  },
  materia_11: {
    id: 'materia_11',
    codigo_numero: 11,
    nombre: 'Métodos Específicos de Intervención en Fisioterapia',
    modulo: 'Formación Específica en Fisioterapia',
    creditos_totales: 18,
    caracter: 'Obligatoria',
    rats_materia: ['RAT 2.3', 'RAT 4.1', 'RAT 4.2'],
    raes_materia: ['RAE 2.5', 'RAE 7.3', 'RAE 8.1', 'RAE 8.2', 'RAE 10.3', 'RAE 11.1', 'RAE 11.2', 'RAE 12.2'],
    metodologias_permitidas: ['MD1', 'MD2', 'MD3', 'MD4', 'MD7', 'MD9', 'MD10'],
    evaluacion_rangos: {
      examen: { min: 80, max: 100 },
      autoevaluacion: { min: 10, max: 20 },
    },
    contenidos_referencia: [
      'Exploración y evaluación diagnóstica específica del aparato locomotor (trauma/reuma), sistemas pulmonar, cardíaco y neurológico.',
      'Razonamiento clínico en fisioterapia en patologías complejas.',
      'Técnicas manipulativas articulares, terapias manuales específicas, osteopatía y quiropraxia.',
      'Técnicas específicas cardiorrespiratorias y neurorrehabilitadoras.',
    ],
  },
  materia_12: {
    id: 'materia_12',
    codigo_numero: 12,
    nombre: 'Fisioterapia en Especialidades Clínicas',
    modulo: 'Formación Específica en Fisioterapia',
    creditos_totales: 18,
    caracter: 'Obligatoria',
    rats_materia: ['RAT 2.3', 'RAT 5.5', 'RAT 5.6'],
    raes_materia: ['RAE 7.3', 'RAE 8.2', 'RAE 10.1'],
    metodologias_permitidas: ['MD2', 'MD3', 'MD7', 'MD9', 'MD10'],
    evaluacion_rangos: {
      examen: { min: 40, max: 80 },
      trabajos_casos: { min: 30, max: 60 },
      autoevaluacion: { min: 10, max: 20 },
    },
    contenidos_referencia: [
      'Introducción y conocimiento funcional en especialidades clínicas de Fisioterapia: locomotor, cardiorrespiratorio y neurología.',
      'Razonamiento clínico y aplicación de técnicas y procedimientos en poblaciones clínicas concretas.',
      'Prescripción de ejercicio terapéutico y actividad física adaptada.',
      'Revisión de evidencia científica actual en especialidades clínicas.',
    ],
  },
  materia_13: {
    id: 'materia_13',
    codigo_numero: 13,
    nombre: 'Salud Pública y Legislación',
    modulo: 'Formación Específica en Fisioterapia',
    creditos_totales: 6,
    caracter: 'Obligatoria',
    rats_materia: ['RAT 1.4'],
    raes_materia: ['RAE 13.1', 'RAE 13.2', 'RAE 13.3', 'RAE 13.4', 'RAE 13.5', 'RAE 13.6', 'RAE 13.7'],
    metodologias_permitidas: ['MD2', 'MD3', 'MD7', 'MD9', 'MD10'],
    evaluacion_rangos: {
      examen: { min: 40, max: 80 },
      trabajos_casos: { min: 30, max: 60 },
      autoevaluacion: { min: 10, max: 20 },
    },
    contenidos_referencia: [
      'Introducción a la Salud Pública y fisioterapia comunitaria.',
      'Modelos sanitarios: Sistema Sanitario Español y del País Vasco.',
      'Legislación sanitaria, derechos y deberes del paciente y del fisioterapeuta.',
      'Gestión de servicios de salud, control de calidad y bioética.',
    ],
  },
  materia_14: {
    id: 'materia_14',
    codigo_numero: 14,
    nombre: 'Formación Humana en Valores y Opciones de la Persona',
    modulo: 'Formación Específica en Fisioterapia',
    creditos_totales: 18,
    caracter: 'Obligatoria',
    rats_materia: ['RAT 1.1', 'RAT 1.2', 'RAT 1.3', 'RAT 1.4', 'RAT 1.5', 'RAT 1.6', 'RAT 2.1', 'RAT 3.1', 'RAT 3.2', 'RAT 4.3', 'RAT 4.4', 'RAT 4.5', 'RAT 5.1', 'RAT 6.2', 'RAT 6.5'],
    raes_materia: ['RAE 2.1', 'RAE 2.2', 'RAE 13.7', 'RAE 13.8'],
    metodologias_permitidas: ['MD2', 'MD3', 'MD7', 'MD8', 'MD11'],
    evaluacion_rangos: {
      examen: { min: 40, max: 60 },
      trabajos_casos: { min: 40, max: 60 },
    },
    contenidos_referencia: [
      'Perspectiva ética y humanista, derechos humanos, solidaridad y justicia social.',
      'Principios fundamentales de bioética, ética fundamental y deontología profesional en Fisioterapia.',
      'Responsabilidad profesional, consentimiento informado y voluntades anticipadas.',
      'Resolución de conflictos éticos y transformación social a través de la profesión.',
    ],
  },
  materia_15: {
    id: 'materia_15',
    codigo_numero: 15,
    nombre: 'Prácticas Externas',
    modulo: 'Prácticas externas y Trabajo Fin de Grado',
    creditos_totales: 42,
    caracter: 'Prácticas Externas',
    rats_materia: ['RAT 1.3', 'RAT 2.1', 'RAT 3.5', 'RAT 4.1', 'RAT 5.6', 'RAT 6.2'],
    raes_materia: ['RAE 2.2', 'RAE 2.4', 'RAE 4.1', 'RAE 7.3', 'RAE 8.1', 'RAE 8.2', 'RAE 9.1', 'RAE 10.1', 'RAE 10.2', 'RAE 10.3', 'RAE 11.1', 'RAE 12.2', 'RAE 14.1'],
    metodologias_permitidas: ['MD6'],
    evaluacion_rangos: {
      trabajos_casos: { min: 20, max: 40 }, // Memoria de prácticas / resolución casos
      tutor_centro: { min: 30, max: 50 }, // IE7 tutor centro educativo
      tutor_empresa: { min: 40, max: 70 }, // IE6 tutor empresa/centro asistencial
    },
    contenidos_referencia: [
      'Prácticas asistenciales guiadas en centros de salud, hospitales y mutuas.',
      'Integración y aplicación directa de todas las competencias clínicas y deontológicas en pacientes reales.',
    ],
  },
  materia_16: {
    id: 'materia_16',
    codigo_numero: 16,
    nombre: 'Trabajo Fin de Grado',
    modulo: 'Prácticas externas y Trabajo Fin de Grado',
    creditos_totales: 6,
    caracter: 'Trabajo Fin de Grado',
    rats_materia: ['RAT 2.2', 'RAT 2.3', 'RAT 3.1', 'RAT 4.1', 'RAT 5.3', 'RAT 6.1'],
    raes_materia: ['RAE 2.2', 'RAE 13.1', 'RAE 13.7', 'RAE 13.8', 'RAE 14.2'],
    metodologias_permitidas: ['MD2', 'MD3', 'MD7', 'MD9', 'MD10'],
    evaluacion_rangos: {
      defensa_tribunal: { min: 60, max: 80 },
      tutor_tfg: { min: 20, max: 40 },
    },
    contenidos_referencia: [
      'Proyecto de investigación o intervención aplicada integradora de los conocimientos y competencias adquiridas.',
      'Defensa ante tribunal universitario.',
    ],
  },
  materia_17: {
    id: 'materia_17',
    codigo_numero: 17,
    nombre: 'Formación Optativa',
    modulo: 'Formación Optativa',
    creditos_totales: 24,
    caracter: 'Optativa',
    rats_materia: ['RAT 2.3', 'RAT 3.3', 'RAT 3.4', 'RAT 3.5', 'RAT 4.1', 'RAT 5.2', 'RAT 5.3', 'RAT 5.4', 'RAT 6.3', 'RAT 6.4', 'RAT 6.5'],
    raes_materia: ['RAE 7.3', 'RAE 8.1', 'RAE 8.2', 'RAE 10.1', 'RAE 10.2', 'RAE 10.3', 'RAE 11.1', 'RAE 12.2'],
    metodologias_permitidas: ['MD2', 'MD3', 'MD4', 'MD5', 'MD7', 'MD9', 'MD10'],
    evaluacion_rangos: {
      examen: { min: 30, max: 70 },
      trabajos_casos: { min: 30, max: 70 },
    },
    contenidos_referencia: [
      'Especialidades avanzadas: Fisioterapia uro-ginecológica, geriátrica, pediátrica, deportiva, diagnóstico por imagen y cuidados del paciente crítico.',
    ],
  },
};

export const ASIGNATURAS_ALCANCE: AsignaturaReferencia[] = [
  // --- CURSO 1 ---
  {
    id: 'anat_hum_1',
    materia_id: 'materia_1',
    nombre: 'Anatomía y Fisiología Humana I',
    curso: 1,
    semestre: 1,
    creditos: 6,
    caracter: 'FB',
    docente_responsable_defecto: 'Dr. Mikel Aranguren (Anatomía I)',
  },
  {
    id: 'anat_hum_2',
    materia_id: 'materia_1',
    nombre: 'Anatomía y Fisiología Humana II',
    curso: 1,
    semestre: 1,
    creditos: 6,
    caracter: 'FB',
    docente_responsable_defecto: 'Dra. Itziar Zubizarreta (Anatomía II)',
  },
  {
    id: 'fund_fisio',
    materia_id: 'materia_6',
    nombre: 'Fundamentos de Fisioterapia',
    curso: 1,
    semestre: 1,
    creditos: 6,
    caracter: 'FB',
    docente_responsable_defecto: 'Dr. Jon Ander Larrañaga (Fundamentos)',
  },
  {
    id: 'psico_gral',
    materia_id: 'materia_5',
    nombre: 'Psicología',
    curso: 1,
    semestre: 1,
    creditos: 6,
    caracter: 'FB',
    docente_responsable_defecto: 'Dra. Ane Bilbao (Psicología)',
  },
  {
    id: 'bioest_inf',
    materia_id: 'materia_3',
    nombre: 'Bioestadística e Informática',
    curso: 1,
    semestre: 1,
    creditos: 6,
    caracter: 'FB',
    docente_responsable_defecto: 'Prof. Aitor Etxebarria (Bioestadística)',
  },
  {
    id: 'bio_bioq_farm',
    materia_id: 'materia_2',
    nombre: 'Fundamentos de Biología, Bioquímica y Farmacología',
    curso: 1,
    semestre: 2,
    creditos: 6,
    caracter: 'FB',
    docente_responsable_defecto: 'Dra. Elena Gómez (Biología/Farmacología)',
  },
  {
    id: 'com_hab_sim',
    materia_id: 'materia_5',
    nombre: 'Comunicación, habilidades interpersonales y simulación',
    curso: 1,
    semestre: 2,
    creditos: 6,
    caracter: 'FB',
    docente_responsable_defecto: 'Prof. Leire Mendizabal (Comunicación)',
  },
  {
    id: 'atenc_biopsico',
    materia_id: 'materia_5',
    nombre: 'Atención Biopsicosocial en Fisioterapia',
    curso: 1,
    semestre: 2,
    creditos: 6,
    caracter: 'FB',
    docente_responsable_defecto: 'Dr. Gorka Agirre (Atención Biopsicosocial)',
  },
  {
    id: 'intro_metod_inv',
    materia_id: 'materia_3',
    nombre: 'Introducción a la Metodología de la Investigación',
    curso: 1,
    semestre: 2,
    creditos: 6,
    caracter: 'FB',
    docente_responsable_defecto: 'Dra. Maite Olabarria (Metodología)',
  },
  {
    id: 'valor_clin_sim',
    materia_id: 'materia_7',
    nombre: 'Valoración Clínica y Simulación',
    curso: 1,
    semestre: 2,
    creditos: 6,
    caracter: 'OB',
    docente_responsable_defecto: 'Dr. Ibon Goikoetxea (Valoración)',
  },

  // --- CURSO 2 ---
  {
    id: 'anat_hum_3',
    materia_id: 'materia_1',
    nombre: 'Anatomía y Fisiología Humana III',
    curso: 2,
    semestre: 3,
    creditos: 6,
    caracter: 'FB',
    docente_responsable_defecto: 'Dr. Mikel Aranguren (Anatomía III)',
  },
  {
    id: 'fis_biomec',
    materia_id: 'materia_4',
    nombre: 'Física y Biomecánica Aplicada a la Fisioterapia',
    curso: 2,
    semestre: 3,
    creditos: 6,
    caracter: 'FB',
    docente_responsable_defecto: 'Prof. Xabier Uriarte (Biomecánica)',
  },
  {
    id: 'afecc_med_quir_1',
    materia_id: 'materia_9',
    nombre: 'Afecciones Médicas y Quirúrgicas y sus tratamientos I',
    curso: 2,
    semestre: 3,
    creditos: 6,
    caracter: 'OB',
    docente_responsable_defecto: 'Dr. Carlos Madariaga (Afecciones I)',
  },
  {
    id: 'fisio_esp_clin_1',
    materia_id: 'materia_12',
    nombre: 'Fisioterapia en Especialidades Clínicas I',
    curso: 2,
    semestre: 3,
    creditos: 6,
    caracter: 'OB',
    docente_responsable_defecto: 'Dra. Nerea Egiguren (Esp. Clínicas I)',
  },
  {
    id: 'proc_gen_interv_1',
    materia_id: 'materia_10',
    nombre: 'Procedimientos generales de Intervención en Fisioterapia I',
    curso: 2,
    semestre: 3,
    creditos: 6,
    caracter: 'OB',
    docente_responsable_defecto: 'Prof. Oier Berasategi (Proc. Generales I)',
  },
  {
    id: 'cinesiterapia',
    materia_id: 'materia_8',
    nombre: 'Cinesiterapia. Principios de la actividad física y el ejercicio terapéutico',
    curso: 2,
    semestre: 4,
    creditos: 6,
    caracter: 'OB',
    docente_responsable_defecto: 'Dr. Unai Zulaika (Cinesiterapia)',
  },
  {
    id: 'form_hum_val',
    materia_id: 'materia_14',
    nombre: 'Formación Humana y en Valores',
    curso: 2,
    semestre: 4,
    creditos: 6,
    caracter: 'OB',
    docente_responsable_defecto: 'Prof. Edurne Salaberria (Valores)',
  },
  {
    id: 'met_esp_interv_1',
    materia_id: 'materia_11',
    nombre: 'Métodos específicos en Fisioterapia I y Simulación',
    curso: 2,
    semestre: 4,
    creditos: 6,
    caracter: 'OB',
    docente_responsable_defecto: 'Dr. Ander Urrutia (Métodos Específicos I)',
  },
  {
    id: 'proc_gen_interv_2',
    materia_id: 'materia_10',
    nombre: 'Procedimientos generales de Intervención en Fisioterapia II',
    curso: 2,
    semestre: 4,
    creditos: 6,
    caracter: 'OB',
    docente_responsable_defecto: 'Prof. Oier Berasategi (Proc. Generales II)',
  },
  {
    id: 'practicum_1',
    materia_id: 'materia_15',
    nombre: 'Practicum I',
    curso: 2,
    semestre: 4,
    creditos: 6,
    caracter: 'PE',
    docente_responsable_defecto: 'Coordinador/a de Prácticas Clínicas I',
  },

  // --- CURSO 3 ---
  {
    id: 'afecc_med_quir_2',
    materia_id: 'materia_9',
    nombre: 'Afecciones Médicas y Quirúrgicas y sus tratamientos II',
    curso: 3,
    semestre: 5,
    creditos: 6,
    caracter: 'OB',
    docente_responsable_defecto: 'Dr. Carlos Madariaga (Afecciones II)',
  },
  {
    id: 'fisio_esp_clin_2',
    materia_id: 'materia_12',
    nombre: 'Fisioterapia en Especialidades Clínicas II',
    curso: 3,
    semestre: 5,
    creditos: 6,
    caracter: 'OB',
    docente_responsable_defecto: 'Dra. Nerea Egiguren (Esp. Clínicas II)',
  },
  {
    id: 'met_esp_interv_2',
    materia_id: 'materia_11',
    nombre: 'Métodos específicos en Fisioterapia II y Simulación',
    curso: 3,
    semestre: 5,
    creditos: 6,
    caracter: 'OB',
    docente_responsable_defecto: 'Dr. Ander Urrutia (Métodos Específicos II)',
  },
  {
    id: 'practicum_2',
    materia_id: 'materia_15',
    nombre: 'Practicum II',
    curso: 3,
    semestre: 6,
    creditos: 12,
    caracter: 'PE',
    docente_responsable_defecto: 'Coordinador/a de Prácticas Clínicas II',
  },
  {
    id: 'fisio_transf_soc',
    materia_id: 'materia_14',
    nombre: 'Fisioterapia para la transformación social',
    curso: 3,
    semestre: 6,
    creditos: 6,
    caracter: 'OB',
    docente_responsable_defecto: 'Prof. Edurne Salaberria (Transformación Social)',
  },
  {
    id: 'optativa_1',
    materia_id: 'materia_17',
    nombre: 'Optativa 1 (Fisioterapia en el Deporte / Uroginecología)',
    curso: 3,
    semestre: 6,
    creditos: 6,
    caracter: 'OP',
    docente_responsable_defecto: 'Docente Responsable Optativa 1',
  },
  {
    id: 'optativa_2',
    materia_id: 'materia_17',
    nombre: 'Optativa 2 (Diagnóstico por Imagen en Fisioterapia)',
    curso: 3,
    semestre: 6,
    creditos: 6,
    caracter: 'OP',
    docente_responsable_defecto: 'Docente Responsable Optativa 2',
  },
  {
    id: 'optativa_3',
    materia_id: 'materia_17',
    nombre: 'Optativa 3 (Fisioterapia Pediátrica y Geriátrica)',
    curso: 3,
    semestre: 6,
    creditos: 6,
    caracter: 'OP',
    docente_responsable_defecto: 'Docente Responsable Optativa 3',
  },
  {
    id: 'optativa_4',
    materia_id: 'materia_17',
    nombre: 'Optativa 4 (Paciente Complejo en Cuidados Críticos)',
    curso: 3,
    semestre: 6,
    creditos: 6,
    caracter: 'OP',
    docente_responsable_defecto: 'Docente Responsable Optativa 4',
  },
];

// Directrices Deusto para la redacción y revisión de programas
export const DIRECTRICES_DEUSTO = {
  secciones_obligatorias: [
    'Justificación',
    'Prerrequisitos',
    'Competencias de la asignatura',
    'Contenidos',
    'Estrategia de Enseñanza-Aprendizaje',
    'Evaluación',
    'Documentación',
    'Uso de Inteligencia Artificial',
  ],
  reglas_justificacion: {
    debe_incluir_rat_titulo: true,
    debe_incluir_rae_titulo: true,
    debe_incluir_rat_materia: true,
    debe_incluir_rae_materia: true,
    coincidencia_requerida: 'Literal para RAT y RAE tal como aparecen en la Memoria Verifica',
  },
  reglas_competencias: {
    transversales_literalidad: 'Obligatoria coincidencia literal con los RAT de materia de la MV',
    denominacion_transversal: 'Competencia Transversal',
    denominacion_especifica: 'Competencia específica',
    especificas_formato: 'Verbo en infinitivo (analizar, diseñar, evaluar, identificar...), objeto y finalidad; adaptadas al contexto de la asignatura',
  },
  reglas_evaluacion: {
    suma_porcentajes_obligatoria: 100,
    detalles_convocatorias: 'Debe especificar convocatoria ordinaria y extraordinaria',
    condiciones_aprobado: 'Debe explicitar notas mínimas o condiciones si existen',
  },
  mencion_ia: {
    requerida: true,
    clausulas_admitidas: [
      'autorizado',
      'no autorizado',
      'prohibido',
      'permitido bajo condiciones',
      'uso de herramientas de inteligencia artificial',
      'inteligencia artificial',
    ],
  },
};
