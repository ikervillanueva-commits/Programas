import { describe, it, expect } from 'vitest';
import { generarInformeCoordinacionMateria, GuiaAlmacenadaCoord } from '../src/engine/coordination_engine';
import { ejecutarValidacionFormal } from '../src/engine/formal_validator';

const TEXTO_ANAT_1 = `
1. JUSTIFICACIÓN
Anatomía y Fisiología Humana I introduce la estructura y función del cuerpo humano.
3. COMPETENCIAS DE LA ASIGNATURA
Conocer la anatomía y fisiología del aparato locomotor y sistema nervioso.
4. CONTENIDOS
Osteología, artrología y miología de extremidad superior e inferior.
6. SISTEMA DE EVALUACIÓN
- Examen final escrito: 70%
- Resolución de casos prácticos: 30%
8. USO DE INTELIGENCIA ARTIFICIAL
Se permite el uso de herramientas de IA siguiendo la normativa institucional.
`;

const TEXTO_ANAT_2 = `
1. JUSTIFICACIÓN
Anatomía y Fisiología Humana II profundiza en neuroanatomía y esplacnología.
3. COMPETENCIAS DE LA ASIGNATURA
Integrar los conocimientos anatómicos y fisiológicos del tronco y sistema nervioso central.
4. CONTENIDOS
Anatomía del tórax, abdomen y sistema nervioso central y periférico.
6. SISTEMA DE EVALUACIÓN
- Examen final escrito: 75%
- Prácticas de laboratorio: 25%
8. USO DE INTELIGENCIA ARTIFICIAL
Se permite el uso de herramientas de IA siguiendo la normativa institucional.
`;

const TEXTO_AFECC_1 = `
1. JUSTIFICACIÓN
Afecciones Médicas y Quirúrgicas I aborda la patología general y del aparato locomotor.
3. COMPETENCIAS DE LA ASIGNATURA
Identificar las principales patologías médicas y quirúrgicas relevantes en fisioterapia.
4. CONTENIDOS
Patología osteoarticular, traumatología y reumatología básica.
6. SISTEMA DE EVALUACIÓN
- Examen escrito: 60%
- Evaluación continua y casos clínicos: 40%
8. USO DE INTELIGENCIA ARTIFICIAL
Se permite el uso de herramientas de IA siguiendo la normativa institucional.
`;

describe('Motor de Coordinación Progresiva de Materia', () => {
  it('calcula la cobertura progresiva con 1 sola guía registrada (conclusiones provisionales)', () => {
    const vf1 = ejecutarValidacionFormal('anat_hum_1', TEXTO_ANAT_1);

    const guiasMateria: GuiaAlmacenadaCoord[] = [
      {
        id: 'anat_hum_1_2025_2026',
        asignatura_id: 'anat_hum_1',
        asignatura_nombre: 'Anatomía y Fisiología Humana I',
        curso: 1,
        semestre: 1,
        updated_at: new Date().toISOString(),
        validacion_formal: vf1,
        contenidos_texto: TEXTO_ANAT_1,
        competencias_texto: TEXTO_ANAT_1,
      },
    ];

    const informe = generarInformeCoordinacionMateria('materia_1', guiasMateria);

    expect(informe.materia_nombre).toBe('Anatomía Humana');
    expect(informe.total_asignaturas_materia).toBe(3); // Anat I, II y III en alcance
    expect(informe.total_guias_registradas).toBe(1);
    expect(informe.total_guias_pendientes).toBe(2);
    expect(informe.porcentaje_avance).toBe(33);
    expect(informe.es_analisis_provisional).toBe(true);
    expect(informe.mensaje_provisionalidad).toContain('1 de 3 guías');

    // Las competencias no cubiertas deben estar marcadas como provisionales
    const noCubiertas = informe.cobertura_raes.filter((r) => r.estado === 'no_cubierta');
    expect(noCubiertas.length).toBeGreaterThan(0);
    expect(noCubiertas.every((r) => r.es_provisional === true)).toBe(true);
  });

  it('actualiza progresivamente la cobertura al incorporar una segunda guía (Anatomía II)', () => {
    const vf1 = ejecutarValidacionFormal('anat_hum_1', TEXTO_ANAT_1);
    const vf2 = ejecutarValidacionFormal('anat_hum_2', TEXTO_ANAT_2);

    const guiasMateria: GuiaAlmacenadaCoord[] = [
      {
        id: 'anat_hum_1_2025_2026',
        asignatura_id: 'anat_hum_1',
        asignatura_nombre: 'Anatomía y Fisiología Humana I',
        curso: 1,
        semestre: 1,
        updated_at: new Date().toISOString(),
        validacion_formal: vf1,
        contenidos_texto: TEXTO_ANAT_1,
        competencias_texto: TEXTO_ANAT_1,
      },
      {
        id: 'anat_hum_2_2025_2026',
        asignatura_id: 'anat_hum_2',
        asignatura_nombre: 'Anatomía y Fisiología Humana II',
        curso: 1,
        semestre: 2,
        updated_at: new Date().toISOString(),
        validacion_formal: vf2,
        contenidos_texto: TEXTO_ANAT_2,
        competencias_texto: TEXTO_ANAT_2,
      },
    ];

    const informe = generarInformeCoordinacionMateria('materia_1', guiasMateria);

    expect(informe.total_guias_registradas).toBe(2);
    expect(informe.total_guias_pendientes).toBe(1);
    expect(informe.porcentaje_avance).toBe(67);
    expect(informe.es_analisis_provisional).toBe(true);

    // Debe detectar relaciones o progresiones entre ambas asignaturas
    expect(informe.solapamientos_y_progresion.length).toBeGreaterThan(0);

    // Cada asignatura debe presentar sus porcentajes por separado sin promediar
    expect(informe.evaluacion_individual_asignaturas.length).toBe(2);
    expect(informe.evaluacion_individual_asignaturas[0].items[0].porcentaje).toBe(70);
    expect(informe.evaluacion_individual_asignaturas[1].items[0].porcentaje).toBe(75);
  });

  it('asegura que las guías de materias distintas no se mezclan', () => {
    const vfAnat = ejecutarValidacionFormal('anat_hum_1', TEXTO_ANAT_1);
    const vfAfecc = ejecutarValidacionFormal('afecc_med_quir_1', TEXTO_AFECC_1);

    // Generar informe para Materia 1 pasando solo guías de Materia 1
    const informeMateria1 = generarInformeCoordinacionMateria('materia_1', [
      {
        id: 'anat_hum_1_2025_2026',
        asignatura_id: 'anat_hum_1',
        asignatura_nombre: 'Anatomía y Fisiología Humana I',
        curso: 1,
        semestre: 1,
        updated_at: new Date().toISOString(),
        validacion_formal: vfAnat,
        contenidos_texto: TEXTO_ANAT_1,
        competencias_texto: TEXTO_ANAT_1,
      },
    ]);

    // Generar informe para Materia 9
    const informeMateria9 = generarInformeCoordinacionMateria('materia_9', [
      {
        id: 'afecc_med_quir_1_2025_2026',
        asignatura_id: 'afecc_med_quir_1',
        asignatura_nombre: 'Afecciones Médicas y Quirúrgicas y sus tratamientos I',
        curso: 2,
        semestre: 1,
        updated_at: new Date().toISOString(),
        validacion_formal: vfAfecc,
        contenidos_texto: TEXTO_AFECC_1,
        competencias_texto: TEXTO_AFECC_1,
      },
    ]);

    expect(informeMateria1.materia_id).toBe('materia_1');
    expect(informeMateria9.materia_id).toBe('materia_9');

    // Comprobar que en Materia 1 solo aparecen asignaturas de Anatomía
    expect(informeMateria1.asignaturas_en_alcance.every((a) => a.materia_id === 'materia_1')).toBe(true);
    // Y en Materia 9 solo asignaturas de Afecciones
    expect(informeMateria9.asignaturas_en_alcance.every((a) => a.materia_id === 'materia_9')).toBe(true);
  });
});
