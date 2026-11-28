import { describe, it, expect } from 'vitest';
import { ejecutarValidacionFormal } from '../src/engine/formal_validator';
import { extraerItemsEvaluacion } from '../src/engine/parser';
import { generarInformeCoordinacionMateria } from '../src/engine/coordination_engine';
import { ASIGNATURAS_ALCANCE } from '../src/db/academic_reference';

const TEXTO_ANAT_1 = `
1. JUSTIFICACIÓN
Anatomía y Fisiología Humana I.
6. SISTEMA DE EVALUACIÓN
- Examen final escrito: 70%
- Casos prácticos: 30%
8. USO DE INTELIGENCIA ARTIFICIAL
Se permite el uso de herramientas de IA.
`;

const TEXTO_ANAT_2 = `
1. JUSTIFICACIÓN
Anatomía y Fisiología Humana II.
6. SISTEMA DE EVALUACIÓN
- Examen final escrito: 75%
- Prácticas de laboratorio: 25%
8. USO DE INTELIGENCIA ARTIFICIAL
Se permite el uso de herramientas de IA.
`;

const TEXTO_PSICO_ERRONEA = `
1. JUSTIFICACIÓN
Psicología.
6. SISTEMA DE EVALUACIÓN
- Examen escrito: 60%
- Trabajo grupal: 25%
`;

const TEXTO_AFECC_1 = `
1. JUSTIFICACIÓN
Afecciones Médicas y Quirúrgicas I.
6. SISTEMA DE EVALUACIÓN
- Examen escrito: 60%
- Casos clínicos: 40%
8. USO DE INTELIGENCIA ARTIFICIAL
Se permite el uso de herramientas de IA.
`;

describe('Validación de porcentajes de evaluación', () => {
  it('detecta suma correcta de 100% con múltiples ítems', () => {
    const texto = `
      - Examen parcial teoría: 40%
      - Examen práctico: 30%
      - Trabajos y entregables: 20%
      - Autoevaluación y participación: 10%
    `;
    const items = extraerItemsEvaluacion(texto);
    const suma = items.reduce((acc, it) => acc + it.porcentaje, 0);
    expect(suma).toBe(100);
  });

  it('detecta suma incorrecta y la reporta como error formal (60%+25%=85%)', () => {
    const resultado = ejecutarValidacionFormal('psico_gral', TEXTO_PSICO_ERRONEA);

    expect(resultado.evaluacion_analisis.suma_correcta_100).toBe(false);
    expect(resultado.evaluacion_analisis.suma_total).toBe(85);

    const errorEval = resultado.observaciones_generales.find(
      (o) => o.id === 'eval_suma_invalida'
    );
    expect(errorEval).toBeDefined();
    expect(errorEval?.nivel).toBe('error_formal');
  });

  it('no suma ni promedia porcentajes entre asignaturas distintas', () => {
    const vf1 = ejecutarValidacionFormal('anat_hum_1', TEXTO_ANAT_1);
    const vf2 = ejecutarValidacionFormal('anat_hum_2', TEXTO_ANAT_2);

    const guias = [
      {
        id: 'anat_hum_1_2025_2026',
        asignatura_id: 'anat_hum_1',
        asignatura_nombre: 'Anatomía I',
        curso: 1 as const,
        semestre: 1 as const,
        updated_at: new Date().toISOString(),
        validacion_formal: vf1,
        contenidos_texto: TEXTO_ANAT_1,
        competencias_texto: TEXTO_ANAT_1,
      },
      {
        id: 'anat_hum_2_2025_2026',
        asignatura_id: 'anat_hum_2',
        asignatura_nombre: 'Anatomía II',
        curso: 1 as const,
        semestre: 2 as const,
        updated_at: new Date().toISOString(),
        validacion_formal: vf2,
        contenidos_texto: TEXTO_ANAT_2,
        competencias_texto: TEXTO_ANAT_2,
      },
    ];

    const informe = generarInformeCoordinacionMateria('materia_1', guias);

    // Cada asignatura mantiene sus propios porcentajes sin mezclar
    const evalAnat1 = informe.evaluacion_individual_asignaturas.find(
      (a) => a.asignatura_id === 'anat_hum_1'
    );
    const evalAnat2 = informe.evaluacion_individual_asignaturas.find(
      (a) => a.asignatura_id === 'anat_hum_2'
    );

    expect(evalAnat1?.suma_100).toBe(true);
    expect(evalAnat2?.suma_100).toBe(true);
    // Anatomía I: examen 70%
    expect(evalAnat1?.items[0]?.porcentaje).toBe(70);
    // Anatomía II: examen 75% (distinto; no se promedia)
    expect(evalAnat2?.items[0]?.porcentaje).toBe(75);
  });

  it('detecta ausencia de porcentajes de evaluación como error formal', () => {
    const textoSinPorcentajes = `
      1. JUSTIFICACIÓN
      Esta asignatura forma parte del módulo de formación básica.

      3. COMPETENCIAS DE LA ASIGNATURA
      Competencia Transversal: RAT 2.3: Cumplir las funciones y tareas asignadas.
      
      6. SISTEMA DE EVALUACIÓN
      La evaluación se basa en la observación continua del estudiante a través de diversas actividades
      sin declaración explícita de ponderaciones numéricas.
    `;
    const resultado = ejecutarValidacionFormal('anat_hum_1', textoSinPorcentajes);
    expect(resultado.evaluacion_analisis.items.length).toBe(0);
    const errorPorcentajes = resultado.observaciones_generales.find(
      (o) => o.id === 'eval_sin_porcentajes'
    );
    expect(errorPorcentajes).toBeDefined();
    expect(errorPorcentajes?.nivel).toBe('error_formal');
  });
});

describe('Determinación automática de materia (sin selector manual)', () => {
  it('asigna automáticamente las materias correctas para las asignaturas clave del alcance', () => {
    const casos = [
      { id: 'anat_hum_1', materia: 'Anatomía Humana' },
      { id: 'anat_hum_3', materia: 'Anatomía Humana' },
      { id: 'fis_biomec', materia: 'Física' },
      { id: 'cinesiterapia', materia: 'Cinesiterapia' },
      { id: 'met_esp_interv_1', materia: 'Métodos Específicos de Intervención en Fisioterapia' },
      { id: 'form_hum_val', materia: 'Formación Humana en Valores y Opciones de la Persona' },
      { id: 'practicum_1', materia: 'Prácticas Externas' },
    ];
    for (const caso of casos) {
      const resultado = ejecutarValidacionFormal(caso.id, 'texto de prueba mínimo');
      expect(resultado.materia.nombre).toBe(caso.materia);
      expect(resultado.asignatura.id).toBe(caso.id);
    }
  });

  it('el catálogo en alcance solo incluye asignaturas de cursos 1, 2 y 3', () => {
    const cursosCuatro = ASIGNATURAS_ALCANCE.filter((a) => (a.curso as number) === 4);
    expect(cursosCuatro.length).toBe(0); // 4º curso fuera del alcance

    const cursosEnAlcance = new Set(ASIGNATURAS_ALCANCE.map((a) => a.curso));
    expect(cursosEnAlcance.has(1)).toBe(true);
    expect(cursosEnAlcance.has(2)).toBe(true);
    expect(cursosEnAlcance.has(3)).toBe(true);
    expect(cursosEnAlcance.has(4 as any)).toBe(false);
  });

  it('las guías de materias distintas no se incluyen en el informe de coordinación de otra materia', () => {
    const vfAnat = ejecutarValidacionFormal('anat_hum_1', TEXTO_ANAT_1);
    const vfAfecc = ejecutarValidacionFormal('afecc_med_quir_1', TEXTO_AFECC_1);

    const informeMateria1 = generarInformeCoordinacionMateria('materia_1', [
      {
        id: 'anat_hum_1_2025_2026',
        asignatura_id: 'anat_hum_1',
        asignatura_nombre: 'Anatomía I',
        curso: 1 as const,
        semestre: 1 as const,
        updated_at: new Date().toISOString(),
        validacion_formal: vfAnat,
        contenidos_texto: TEXTO_ANAT_1,
        competencias_texto: TEXTO_ANAT_1,
      },
    ]);
    const informeMateria9 = generarInformeCoordinacionMateria('materia_9', [
      {
        id: 'afecc_med_quir_1_2025_2026',
        asignatura_id: 'afecc_med_quir_1',
        asignatura_nombre: 'Afecciones I',
        curso: 2 as const,
        semestre: 1 as const,
        updated_at: new Date().toISOString(),
        validacion_formal: vfAfecc,
        contenidos_texto: TEXTO_AFECC_1,
        competencias_texto: TEXTO_AFECC_1,
      },
    ]);

    // Ninguna asignatura de materia_9 aparece en el informe de materia_1 y viceversa
    expect(informeMateria1.asignaturas_en_alcance.every((a) => a.materia_id === 'materia_1')).toBe(true);
    expect(informeMateria9.asignaturas_en_alcance.every((a) => a.materia_id === 'materia_9')).toBe(true);
    expect(informeMateria1.materia_id).toBe('materia_1');
    expect(informeMateria9.materia_id).toBe('materia_9');
  });
});
