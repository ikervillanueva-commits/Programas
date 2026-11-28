import { describe, it, expect } from 'vitest';
import { generarInformeCoordinacionMateria, GuiaAlmacenadaCoord } from '../src/engine/coordination_engine';
import { ejecutarValidacionFormal } from '../src/engine/formal_validator';
import { GUIAS_DEMOSTRACION_FICTICIAS } from '../src/db/mock_demo_data';

describe('Motor de Coordinación Progresiva de Materia', () => {
  it('calcula la cobertura progresiva con 1 sola guía registrada (conclusiones provisionales)', () => {
    const demo1 = GUIAS_DEMOSTRACION_FICTICIAS[0]; // Anatomía I
    const vf1 = ejecutarValidacionFormal(demo1.asignatura_id, demo1.texto_completo);

    const guiasMateria: GuiaAlmacenadaCoord[] = [
      {
        id: demo1.id,
        asignatura_id: demo1.asignatura_id,
        asignatura_nombre: 'Anatomía y Fisiología Humana I',
        curso: 1,
        semestre: 1,
        updated_at: new Date().toISOString(),
        validacion_formal: vf1,
        contenidos_texto: demo1.texto_completo,
        competencias_texto: demo1.texto_completo,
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
    const demo1 = GUIAS_DEMOSTRACION_FICTICIAS[0]; // Anat I
    const demo2 = GUIAS_DEMOSTRACION_FICTICIAS[1]; // Anat II

    const vf1 = ejecutarValidacionFormal(demo1.asignatura_id, demo1.texto_completo);
    const vf2 = ejecutarValidacionFormal(demo2.asignatura_id, demo2.texto_completo);

    const guiasMateria: GuiaAlmacenadaCoord[] = [
      {
        id: demo1.id,
        asignatura_id: demo1.asignatura_id,
        asignatura_nombre: 'Anatomía y Fisiología Humana I',
        curso: 1,
        semestre: 1,
        updated_at: new Date().toISOString(),
        validacion_formal: vf1,
        contenidos_texto: demo1.texto_completo,
        competencias_texto: demo1.texto_completo,
      },
      {
        id: demo2.id,
        asignatura_id: demo2.asignatura_id,
        asignatura_nombre: 'Anatomía y Fisiología Humana II',
        curso: 1,
        semestre: 1,
        updated_at: new Date().toISOString(),
        validacion_formal: vf2,
        contenidos_texto: demo2.texto_completo,
        competencias_texto: demo2.texto_completo,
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
    const demoAnat = GUIAS_DEMOSTRACION_FICTICIAS[0]; // Materia 1
    const vfAnat = ejecutarValidacionFormal(demoAnat.asignatura_id, demoAnat.texto_completo);

    const demoAfecc = GUIAS_DEMOSTRACION_FICTICIAS[3]; // Materia 9
    const vfAfecc = ejecutarValidacionFormal(demoAfecc.asignatura_id, demoAfecc.texto_completo);

    // Generar informe para Materia 1 pasando solo guías de Materia 1
    const informeMateria1 = generarInformeCoordinacionMateria('materia_1', [
      {
        id: demoAnat.id,
        asignatura_id: demoAnat.asignatura_id,
        asignatura_nombre: 'Anatomía y Fisiología Humana I',
        curso: 1,
        semestre: 1,
        updated_at: new Date().toISOString(),
        validacion_formal: vfAnat,
        contenidos_texto: demoAnat.texto_completo,
        competencias_texto: demoAnat.texto_completo,
      },
    ]);

    // Generar informe para Materia 9
    const informeMateria9 = generarInformeCoordinacionMateria('materia_9', [
      {
        id: demoAfecc.id,
        asignatura_id: demoAfecc.asignatura_id,
        asignatura_nombre: 'Afecciones Médicas y Quirúrgicas y sus tratamientos I',
        curso: 2,
        semestre: 3,
        updated_at: new Date().toISOString(),
        validacion_formal: vfAfecc,
        contenidos_texto: demoAfecc.texto_completo,
        competencias_texto: demoAfecc.texto_completo,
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
