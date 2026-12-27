import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { montar } from '../montar.mjs';
test('granu.js está em dia com a pasta js', () => {
  assert.equal(readFileSync(new URL('../granu.js', import.meta.url), 'utf8').replace(/\r\n/g, '\n'), montar(), 'rode: npm run montar');
});
test('index.html não usa módulos, que não abrem com dois cliques', () => {
  assert.doesNotMatch(readFileSync(new URL('../index.html', import.meta.url), 'utf8'), /type="module"/);
});
