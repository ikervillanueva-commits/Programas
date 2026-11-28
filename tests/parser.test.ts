import { describe, it, expect } from 'vitest';
import { parsearGuia, segmentarGuia, extraerItemsEvaluacion } from '../src/engine/parser';
import { GUIAS_DEMOSTRACION_FICTICIAS } from '../src/db/mock_demo_data';

describe('Motor de Parseo de Guías Docentes', () => {
  it('segmenta correctamente una guía docente estándar de Deusto', () => {
    const demoGuia = GUIAS_DEMOSTRACION_FICTICIAS[0].texto_completo;
    const secciones = segmentarGuia(demoGuia);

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
    const demoErronea = GUIAS_DEMOSTRACION_FICTICIAS[2].texto_completo; // Psicología demo: 60% + 25% = 85%
    const resultado = parsearGuia(demoErronea);

    expect(resultado.suma_porcentajes).toBe(85);
    expect(resultado.advertencias.some((w) => w.includes('85%'))).toBe(true);
  });

  it('detecta cláusula institucional de IA en el texto', () => {
    const demoConIA = GUIAS_DEMOSTRACION_FICTICIAS[0].texto_completo;
    const resConIA = parsearGuia(demoConIA);
    expect(resConIA.mencion_ia_encontrada).toBe(true);

    const demoSinIA = GUIAS_DEMOSTRACION_FICTICIAS[2].texto_completo;
    const resSinIA = parsearGuia(demoSinIA);
    expect(resSinIA.mencion_ia_encontrada).toBe(false);
  });
});
