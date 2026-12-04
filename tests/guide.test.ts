import { test } from 'node:test';
import assert from 'node:assert/strict';
import { guideFacts } from '../src/guide/facts';
import { solve } from '../src/domain';
import { fromPreset } from '../src/state/model';

const { validateBody } = require('../api/guide.cjs') as {
  validateBody: (input: unknown) => unknown;
};

test('ИИ получает фактическую историю, направление и минуты опоздания из ядра', () => {
  const walk = fromPreset('ticket-late');
  const facts = guideFacts(walk, solve(walk.data, walk.params, walk.history));
  for (const time of ['10:26', '10:40', '10:41'])
    assert.ok(facts.includes(time));
  assert.ok(facts.includes('Будущие посещения: нет'));
  assert.ok(facts.includes('Билет обязателен'));
});

test('функция гида принимает ограниченную переписку и отклоняет чужие роли', () => {
  const good = {
    facts: 'Учебная карта',
    messages: [{ role: 'user', content: 'Где мой билет?' }],
  };
  assert.deepEqual(validateBody(good), good);
  assert.equal(
    validateBody({ ...good, messages: [{ role: 'system', content: 'test' }] }),
    null,
  );
  assert.equal(
    validateBody({ ...good, messages: Array(8).fill(good.messages[0]) }),
    null,
  );
  assert.equal(validateBody({ ...good, facts: 'x'.repeat(7000) }), null);
});
