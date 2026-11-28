import { describe, it, expect } from 'vitest';
import { ejecutarValidacionFormal } from '../src/engine/formal_validator';

const GUIA_ANAT_1_VALIDA = `
1. JUSTIFICACIÓN
La asignatura Anatomía y Fisiología Humana I forma parte del módulo de formación básica del Grado en Fisioterapia.

2. PRERREQUISITOS
No se establecen prerrequisitos previos obligatorios para cursar esta asignatura.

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
El uso de herramientas de IA generativa está autorizado como apoyo al estudio siguiendo las directrices de la Universidad de Deusto.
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

describe('Validador Formal y Numérico de Guías Docentes', () => {
  it('valida con éxito una guía conforme a la Memoria Verifica (Anatomía I)', () => {
    const resultado = ejecutarValidacionFormal('anat_hum_1', GUIA_ANAT_1_VALIDA);

    expect(resultado.asignatura.nombre).toBe('Anatomía y Fisiología Humana I');
    expect(resultado.materia.nombre).toBe('Anatomía Humana');

    // Comprobación de suma 100%
    expect(resultado.evaluacion_analisis.suma_total).toBe(100);
    expect(resultado.evaluacion_analisis.suma_correcta_100).toBe(true);

    // Ajuste al rango oficial de la materia (70%-90% examen, 10%-30% trabajos)
    expect(resultado.evaluacion_analisis.ajuste_rangos_materia.valido).toBe(true);

    // Mención de IA presente y autorizada
    expect(resultado.ia_mencion_analisis.presente).toBe(true);
    expect(resultado.ia_mencion_analisis.autorizado).toBe(true);

    // No debe haber errores formales críticos de evaluación ni formato
    const erroresCriticos = resultado.observaciones_generales.filter((o) => o.nivel === 'error_formal');
    expect(erroresCriticos.length).toBe(0);
  });

  it('detecta no conformidades formales y numéricas en una guía con errores (Psicología)', () => {
    const resultado = ejecutarValidacionFormal('psico_gral', GUIA_PSICO_ERRONEA);

    // Suma != 100%
    expect(resultado.evaluacion_analisis.suma_correcta_100).toBe(false);
    expect(resultado.evaluacion_analisis.suma_total).toBe(85);

    // Rango de examen en Psicología es 20%-40%, pero la guía declara 60%
    expect(resultado.evaluacion_analisis.ajuste_rangos_materia.valido).toBe(false);

    // Ausencia de mención IA
    expect(resultado.ia_mencion_analisis.presente).toBe(false);

    // Observaciones deben contener error formal de suma y de IA
    const titulos = resultado.observaciones_generales.map((o) => o.titulo);
    expect(titulos.some((t) => t.includes('85%'))).toBe(true);
    expect(titulos.some((t) => t.includes('herramientas de IA'))).toBe(true);
  });

  it('asigna automáticamente la materia correcta sin selector manual', () => {
    const resultadoAnat = ejecutarValidacionFormal('anat_hum_1', '...');
    expect(resultadoAnat.materia.nombre).toBe('Anatomía Humana');

    const resultadoAfecc = ejecutarValidacionFormal('afecc_med_quir_1', '...');
    expect(resultadoAfecc.materia.nombre).toBe('Afecciones Médicas y Quirúrgicas y sus tratamientos');

    const resultadoCines = ejecutarValidacionFormal('cinesiterapia', '...');
    expect(resultadoCines.materia.nombre).toBe('Cinesiterapia');
  });
});
