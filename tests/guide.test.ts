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

import { requestMessages, routeContext, type Message } from '../src/guide/chat';
import { guideCopy } from '../src/guide/copy';
import { cityGuideFacts, initialCity, venue } from '../src/city/model';
const { guideInstructions } = require('../api/guide.cjs') as {
  guideInstructions: (language?: string, mode?: string) => string;
};

test('контекст страницы различает выбранное место, активный пример и реальный город', () => {
  assert.equal(routeContext('/venues'), 'walk');
  assert.equal(routeContext('/late-demo'), 'late');
  assert.equal(routeContext('/city'), 'city');
  assert.equal(routeContext('/guide', 'ticket-late'), 'late');
  assert.equal(routeContext('/guide', undefined, 'city'), 'city');
  const w = fromPreset('ticket-late');
  w.params.additionalInterests = ['история'];
  const facts = guideFacts(w, solve(w.data, w.params, w.history), 'C');
  assert.match(facts, /музыка, история/);
  assert.match(facts, /Открытая карточка: C — Аудиоархив/);
  assert.match(
    facts,
    /Текущее положение: C, время 10:26. Остаток бюджета: 69 мин/,
  );
  const city = cityGuideFacts('en', initialCity);
  assert.ok(city.includes(venue(initialCity.selectedId)!.name.en));
  assert.match(city, /m\./);
  assert.ok(!city.includes('10:40'));
});

test('в контекст следующего запроса попадают только последние реплики по тем же фактам', () => {
  const all: Message[] = Array.from({ length: 12 }, (_, i) => ({
    facts: i < 8 ? 'city' : 'walk',
    caption: 'Test',
    role: i % 2 ? 'assistant' : 'user',
    content: String(i),
  }));
  const req = requestMessages(all, 'city', 'follow up');
  assert.deepEqual(
    req.map((m) => m.content),
    ['2', '3', '4', '5', '6', '7', 'follow up'],
  );
  assert.equal(all.length, 12);
  assert.deepEqual(requestMessages(all, 'changed', '?'), [
    { role: 'user', content: '?' },
  ]);
});

test('язык и режим ограничены, старые клиенты получают русский учебный режим', () => {
  const base = {
    facts: 'selected place',
    messages: [{ role: 'user', content: '?' }],
  };
  for (const [lang, word] of [
    ['kk', 'казахском'],
    ['en', 'английском'],
    ['ru', 'русском'],
  ] as const) {
    assert.deepEqual(validateBody({ ...base, language: lang, mode: 'city' }), {
      ...base,
      language: lang,
      mode: 'city',
    });
    const prompt = guideInstructions(lang, 'city');
    assert.ok(prompt.includes(word) && prompt.includes('Астаны'));
    assert.ok(guideCopy(lang).close && guideCopy(lang).cityPrompts.length);
  }
  assert.match(guideInstructions(), /русском/);
  assert.match(guideInstructions(), /Опоздание/);
  assert.equal(validateBody({ ...base, language: 'it' }), null);
  assert.equal(validateBody({ ...base, mode: 'fake' }), null);
});

test('Gemini получает актуальную карточку и язык вместе с последним вопросом', () => {
  const { geminiRequest } = require('../api/guide.cjs');
  const request = geminiRequest({
    language: 'kk',
    mode: 'city',
    facts: 'Выбран Бәйтерек',
    messages: [
      { role: 'user', content: 'Вопрос 1' },
      { role: 'assistant', content: 'Ответ 1' },
      { role: 'user', content: 'Вопрос 2' },
    ],
  });
  assert.match(request.systemInstruction.parts[0].text, /казахском/);
  assert.match(request.systemInstruction.parts[0].text, /Астаны/);
  assert.deepEqual(
    request.contents.map((m: { role: string }) => m.role),
    ['user', 'model', 'user'],
  );
  assert.equal(request.contents[0].parts[0].text, 'Вопрос 1');
  assert.match(request.contents[2].parts[0].text, /Бәйтерек[\s\S]+Вопрос 2/);
});

test('предварительный запрос к функции разрешён с двух доменов и из локальной web-сборки', async () => {
  const guide = require('../api/guide.cjs');
  for (const origin of [
    'https://sapar-se-sila.vercel.app',
    'https://mura-se-sila.vercel.app',
    'http://localhost:4208',
    'https://example.org',
  ]) {
    const headers = new Map<string, string>();
    let status = 0;
    const response = {
      setHeader: (k: string, v: string) => headers.set(k, v),
      status: (n: number) => {
        status = n;
        return response;
      },
      end: () => {},
    };
    await guide({ method: 'OPTIONS', headers: { origin } }, response);
    assert.equal(status, 204);
    assert.equal(
      headers.get('Access-Control-Allow-Origin'),
      origin.endsWith('.org') ? undefined : origin,
    );
  }
});
