import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const source = await readFile(new URL('../src/components/cliente/ServiceSelector.tsx', import.meta.url), 'utf8');

test('refreshes business hours without cache when the installed app resumes', () => {
  assert.match(source, /fetch\('\/api\/horarios',\s*\{\s*cache:\s*'no-store'\s*\}\)/);
  assert.match(source, /addEventListener\('visibilitychange'/);
  assert.match(source, /visibilityState === 'visible'/);
  assert.match(source, /setSelectedTimes\(\{\}\)/);
});
