#!/usr/bin/env node
/**
 * ProgramIA — Extractor de documentos de referencia
 * 
 * Extrae texto de los 4 documentos oficiales subidos:
 *   1. Memoria Verifica (PDF)
 *   2. Planificación (PDF)
 *   3. Estructura Curricular y Matriz de Referencia (DOCX)
 *   4. Elaboración y Revisión de Programas (DOCX)
 * 
 * Uso: node scripts/extract_references.mjs
 * Los textos se guardan en src/db/extracted/
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const PROJECT_ROOT = join(__dirname, '..');

// Directorio de salida
const OUTPUT_DIR = join(PROJECT_ROOT, 'src', 'db', 'extracted');
if (!existsSync(OUTPUT_DIR)) mkdirSync(OUTPUT_DIR, { recursive: true });

// Ubicaciones de los documentos subidos
const DOCS = {
  memoria_verifica_pdf: join(
    process.env.USERPROFILE || '',
    '.gemini', 'antigravity', 'brain',
    '2cb55922-68f6-47eb-907a-6ab667d4a8cc',
    '.user_uploaded', 'media_1795671322504_d4130231.pdf'
  ),
  planificacion_pdf: join(
    process.env.USERPROFILE || '',
    '.gemini', 'antigravity', 'brain',
    '2cb55922-68f6-47eb-907a-6ab667d4a8cc',
    '.user_uploaded', 'media_1795671314043_88f0dc98.pdf'
  ),
  estructura_curricular_docx: join(
    process.env.USERPROFILE || '',
    '.gemini', 'antigravity', 'brain',
    '2cb55922-68f6-47eb-907a-6ab667d4a8cc',
    '.user_uploaded', 'media_1795671335187_2fa05b28.docx'
  ),
  elaboracion_programas_docx: join(
    process.env.USERPROFILE || '',
    '.gemini', 'antigravity', 'brain',
    '2cb55922-68f6-47eb-907a-6ab667d4a8cc',
    '.user_uploaded', 'media_1795671335187_ca2145cc.docx'
  ),
};

async function extractPdf(filePath, outputName) {
  console.log(`\n📄 Extrayendo PDF: ${outputName}...`);
  try {
    const { PDFParse } = await import('pdf-parse');
    const dataBuffer = readFileSync(filePath);
    const parser = new PDFParse({ data: dataBuffer });
    const data = await parser.getText();
    const outputPath = join(OUTPUT_DIR, `${outputName}.txt`);
    writeFileSync(outputPath, data.text, 'utf-8');
    console.log(`   ✅ ${data.total} páginas → ${outputPath} (${data.text.length} caracteres)`);
    return data.text;
  } catch (err) {
    console.error(`   ❌ Error extrayendo ${filePath}: ${err.message}`);
    return null;
  }
}

async function extractDocx(filePath, outputName) {
  console.log(`\n📝 Extrayendo DOCX: ${outputName}...`);
  try {
    const mammoth = await import('mammoth');
    const result = await mammoth.extractRawText({ path: filePath });
    const outputPath = join(OUTPUT_DIR, `${outputName}.txt`);
    writeFileSync(outputPath, result.value, 'utf-8');
    console.log(`   ✅ → ${outputPath} (${result.value.length} caracteres)`);
    if (result.messages.length > 0) {
      console.log(`   ⚠️  Avisos mammoth: ${result.messages.map(m => m.message).join('; ')}`);
    }
    return result.value;
  } catch (err) {
    console.error(`   ❌ Error extrayendo ${filePath}: ${err.message}`);
    return null;
  }
}

async function main() {
  console.log('═══════════════════════════════════════════════════════════');
  console.log('  ProgramIA — Extracción de Documentos de Referencia');
  console.log('═══════════════════════════════════════════════════════════');

  // Verificar existencia de archivos
  for (const [key, path] of Object.entries(DOCS)) {
    const exists = existsSync(path);
    console.log(`  ${exists ? '✅' : '❌'} ${key}: ${path}`);
    if (!exists) {
      console.error(`\n⛔ Archivo no encontrado: ${path}`);
      console.error('   Asegúrese de que los documentos estén en la ruta correcta.');
    }
  }

  // Extraer PDFs
  const mvText = await extractPdf(DOCS.memoria_verifica_pdf, 'memoria_verifica');
  const planifText = await extractPdf(DOCS.planificacion_pdf, 'planificacion');

  // Extraer DOCX
  const estructuraText = await extractDocx(DOCS.estructura_curricular_docx, 'estructura_curricular');
  const elaboracionText = await extractDocx(DOCS.elaboracion_programas_docx, 'elaboracion_programas');

  console.log('\n═══════════════════════════════════════════════════════════');
  console.log('  Resumen de extracción');
  console.log('═══════════════════════════════════════════════════════════');
  console.log(`  Memoria Verifica:          ${mvText ? mvText.length + ' chars' : 'FALLO'}`);
  console.log(`  Planificación:             ${planifText ? planifText.length + ' chars' : 'FALLO'}`);
  console.log(`  Estructura Curricular:     ${estructuraText ? estructuraText.length + ' chars' : 'FALLO'}`);
  console.log(`  Elaboración de Programas:  ${elaboracionText ? elaboracionText.length + ' chars' : 'FALLO'}`);
  console.log(`\n  Archivos guardados en: ${OUTPUT_DIR}`);
  console.log('═══════════════════════════════════════════════════════════');
}

main().catch(console.error);
