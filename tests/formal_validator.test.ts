import { describe, it, expect } from 'vitest';
import { ejecutarValidacionFormal } from '../src/engine/formal_validator';
import { GUIAS_DEMOSTRACION_FICTICIAS } from '../src/db/mock_demo_data';

describe('Validador Formal y Numérico de Guías Docentes', () => {
  it('valida con éxito una guía conforme a la Memoria Verifica (Anatomía I)', () => {
    const demoGuia = GUIAS_DEMOSTRACION_FICTICIAS[0];
    const resultado = ejecutarValidacionFormal(demoGuia.asignatura_id, demoGuia.texto_completo);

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
    const demoGuia = GUIAS_DEMOSTRACION_FICTICIAS[2];
    const resultado = ejecutarValidacionFormal(demoGuia.asignatura_id, demoGuia.texto_completo);

    // Suma != 100%
    expect(resultado.evaluacion_analisis.suma_correcta_100).toBe(false);
    expect(resultado.evaluacion_analisis.suma_total).toBe(85);

    // Rango de examen en Psicología es 20%-40%, pero la demo declara 60%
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
