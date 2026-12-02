import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';

const source = await readFile(new URL('../src/lib/credencial-progreso.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } });
const { progresoCredencial, claveTelefono, beneficioDe } = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);

test('stamp cycle restarts after each earned benefit', () => {
  const p = (c, r, m) => { const { sellos, ganado, premioActual } = progresoCredencial(c, r, m); return { sellos, ganado, premioActual }; };
  assert.deepEqual(p(0, 10), { sellos: 0, ganado: false, premioActual: null });
  assert.deepEqual(p(7, 10), { sellos: 7, ganado: false, premioActual: null });
  assert.deepEqual(p(10, 10), { sellos: 10, ganado: true, premioActual: 10 });
  assert.deepEqual(p(11, 10), { sellos: 1, ganado: false, premioActual: null });
  assert.deepEqual(p(20, 10), { sellos: 10, ganado: true, premioActual: 10 });
  assert.deepEqual(p(1, 1), { sellos: 1, ganado: true, premioActual: 1 });
});

test('intermediate reward', () => {
  const r = (c) => progresoCredencial(c, 10, 5);
  assert.deepEqual(r(5).premioEn, [5, 10]);
  assert.deepEqual([0, 4, 5, 6, 9, 10, 15, 20].map((c) => r(c).premioActual), [null, null, 5, null, null, 10, 5, 10]);
  assert.deepEqual([0, 4, 5, 6, 9, 10, 15].map((c) => r(c).faltanParaPremio), [5, 1, 5, 4, 1, 5, 5]);
  assert.deepEqual(progresoCredencial(4, 10, 0).premioEn, [10]);
  assert.equal(progresoCredencial(5, 10, 0).premioActual, null);
  assert.equal(progresoCredencial(4, 10, 0).faltanParaPremio, 6);
});

test('beneficioDe uses the intermediate benefit only at the intermediate slot', () => {
  assert.equal(beneficioDe(5, 5, 'Corte gratis', '50% off'), '50% off');
  assert.equal(beneficioDe(10, 5, 'Corte gratis', '50% off'), 'Corte gratis');
  assert.equal(beneficioDe(5, 5, 'Corte gratis', ''), 'Corte gratis');
  assert.equal(beneficioDe(5, 0, 'Corte gratis', '50% off'), 'Corte gratis');
});

test('claveTelefono normalizes Argentine numbers to the last 10 digits', () => {
  assert.equal(claveTelefono('+54 9 3865 000111'), '3865000111');
  assert.equal(claveTelefono('3865000111'), '3865000111');
  assert.equal(claveTelefono('386-500-0111'), '3865000111');
  assert.equal(claveTelefono('1234567'), '');
  assert.equal(claveTelefono(undefined), '');
});
