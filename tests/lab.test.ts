import test from 'node:test';
import assert from 'node:assert/strict';
import { analyze } from '../experiments/analyze';
import { serializeRun } from '../src/lab/export';
test('Test Lab downloads describe the same fresh run as the jury screen', () => {
  const measured = analyze();
  const json = JSON.parse(serializeRun(measured,'json'));
  assert.equal(json.expected.length,12);
  assert.equal(json.inputs.length,12);
  assert.equal(json.rows.length,36);
  assert.deepEqual(json.modes, measured.modes);
  assert.equal(serializeRun(measured,'csv').trim().split('\r\n').length,37);
  const md = serializeRun(measured,'md');
  assert.equal(md.trim().split('\n').filter(line => line.startsWith('|')).length,38);
  assert.ok(md.includes('runtimeMs'));
});
