import { describe, it, expect } from 'vitest';
import { parsearGuia, segmentarGuia, extraerItemsEvaluacion } from '../src/engine/parser';

const GUIA_ANAT_1_VALIDA = `
1. JUSTIFICACIÓN
La asignatura Anatomía y Fisiología Humana I forma parte del módulo de formación básica del Grado en Fisioterapia.

3. COMPETENCIAS DE LA ASIGNATURA
Competencia Transversal: RAT 2.3: Cumplir las funciones y tareas asignadas.
RAE 1: Conocer la morfología y función del aparato locomotor.

4. CONTENIDOS
Tema 1. Generalidades anatómicas y osteología.
Tema 2. Artrología y miología del miembro superior.

5. METODOLOGÍA
Clases magistrales participativas y prácticas en sala de disección.

6. SISTEMA DE EVALUACIÓN
- Examen final escrito y prueba objetiva: 70%
- Resolución de casos prácticos en laboratorio: 30%

7. BIBLIOGRAFÍA
Drake, R. L. Gray. Anatomía para estudiantes. Elsevier.

8. USO DE INTELIGENCIA ARTIFICIAL
Se permite el uso de herramientas de IA generativa como apoyo al estudio siguiendo las directrices de la Universidad de Deusto.
`;

const GUIA_PSICO_ERRONEA = `
1. JUSTIFICACIÓN
La asignatura Psicología aborda los procesos psicológicos básicos aplicados a la fisioterapia.

3. COMPETENCIAS DE LA ASIGNATURA
RAE 1: Comprender la conducta humana en contextos de salud.

4. CONTENIDOS
Tema 1. Procesos cognitivos y emocionales.

5. METODOLOGÍA
Seminarios y aprendizaje basado en problemas.

6. SISTEMA DE EVALUACIÓN
- Examen escrito: 60%
- Trabajo grupal: 25%

7. BIBLIOGRAFÍA
Manual de Psicología de la Salud.
`;

describe('Motor de Parseo de Guías Docentes', () => {
  it('segmenta correctamente una guía docente estándar de Deusto', () => {
    const secciones = segmentarGuia(GUIA_ANAT_1_VALIDA);

    expect(secciones.justificacion).toBeDefined();
    expect(secciones.justificacion).toContain('Anatomía y Fisiología Humana I');
    expect(secciones.competencias).toBeDefined();
    expect(secciones.contenidos).toBeDefined();
    expect(secciones.metodologia).toBeDefined();
    expect(secciones.evaluacion).toBeDefined();
    expect(secciones.bibliografia).toBeDefined();
    expect(secciones.mencion_ia).toBeDefined();
  });

  it('extrae con precisión los porcentajes de evaluación numérica', () => {
    const textoEval = `
      - Examen final escrito y prueba objetiva: 70%
      - Resolución de casos prácticos en laboratorio: 30%
    `;
    const items = extraerItemsEvaluacion(textoEval);
    expect(items.length).toBe(2);
    expect(items[0].porcentaje).toBe(70);
    expect(items[1].porcentaje).toBe(30);

    const suma = items.reduce((a, b) => a + b.porcentaje, 0);
    expect(suma).toBe(100);
  });

  it('detecta suma errónea de porcentajes (desajuste matemático)', () => {
    const resultado = parsearGuia(GUIA_PSICO_ERRONEA);

    expect(resultado.suma_porcentajes).toBe(85);
    expect(resultado.advertencias.some((w) => w.includes('85%'))).toBe(true);
  });

  it('detecta cláusula institucional de IA en el texto', () => {
    const resConIA = parsearGuia(GUIA_ANAT_1_VALIDA);
    expect(resConIA.mencion_ia_encontrada).toBe(true);

    const resSinIA = parsearGuia(GUIA_PSICO_ERRONEA);
    expect(resSinIA.mencion_ia_encontrada).toBe(false);
  });
});
