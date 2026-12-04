import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  estimateTravel,
  planReal,
  realWindows,
  RealInputError,
  type RealDay,
  type RealInput,
  type RealPoint,
  type RealVenue,
} from '../src/city/real-planner';
import { leg, venue as originalPlace } from '../src/city/model';
import { solve } from '../src/domain';
import { baseData } from '../src/data';

const origin: RealPoint = { lat: 51.13, lng: 71.43 };
const input: RealInput = {
  date: '2026-12-04',
  start: 600,
  budget: 60,
  tags: ['art'],
  origin,
};
const everyDay = (day: RealDay): RealDay[] =>
  Array.from({ length: 7 }, () => day);
function place(id: string, fields: Partial<RealVenue> = {}): RealVenue {
  return {
    id,
    ...origin,
    name: { ru: id, kk: id, en: id },
    tags: ['art'],
    address: 'test fixture',
    access_type: 'walk_in',
    hours: { week: everyDay([[0, 1440]]) },
    typical_visit_minutes: 20,
    sources: [],
    verified_on: '2026-12-04',
    confidence: 'fixture',
    ticket: { kind: 'unknown', price: null, url: null, where: null },
    ...fields,
  };
}

test('день недели, закрытие, неизвестные часы и особая дата независимы от часового пояса', () => {
  const v = place('D', {
    hours: {
      week: [
        [],
        null,
        [[600, 710]],
        [[600, 720]],
        [[660, 780]],
        [[800, 900]],
        [],
      ],
      special: {
        '2026-12-04': [[850, 900]],
        '2026-12-05': [],
        '2026-12-06': null,
      },
    },
  });
  assert.deepEqual(realWindows(v, '2026-12-11'), [[660, 780]]);
  assert.deepEqual(realWindows(v, '2026-12-04'), [[850, 900]]);
  assert.deepEqual(realWindows(v, '2026-12-05'), []);
  assert.equal(realWindows(v, '2026-12-06'), null);
  assert.equal(realWindows(v, '2026-12-08'), null);
  assert.equal(
    planReal([v], { ...input, date: '2026-12-07' }).reasons.D.code,
    'closed',
  );
  assert.throws(() => realWindows(v, '2026-02-29'), RealInputError);
  assert.doesNotThrow(() => realWindows(v, '2028-02-29'));
});

test('визит полностью в одном окне, перерыв расходует бюджет, равенство на последнем допуске разрешено', () => {
  const v = place('M', {
    hours: {
      week: everyDay([
        [600, 615],
        [630, 700],
      ]),
      lastAdmission: 650,
    },
  });
  const plan = planReal([v], { ...input, budget: 50 });
  assert.deepEqual(
    plan.stops.map((s) => [s.id, s.arrival, s.wait, s.start, s.end, s.window]),
    [['M', 600, 30, 630, 650, [630, 700]]],
  );
  assert.equal(plan.slack, 0);
  const late = planReal([v], { ...input, start: 631 });
  assert.deepEqual(late.reasons.M, {
    code: 'last-admission',
    arrival: 631,
    end: 651,
    limit: 650,
    minutes: 1,
  });
  const budget = planReal([v], { ...input, budget: 49 });
  assert.deepEqual(budget.reasons.M, {
    code: 'budget',
    arrival: 600,
    end: 650,
    limit: 649,
    minutes: 1,
  });
  assert.deepEqual(
    realWindows(
      place('joined', {
        hours: {
          week: everyDay([
            [630, 660],
            [600, 630],
          ]),
        },
      }),
      input.date,
    ),
    [[600, 660]],
  );
});

test('неизвестный режим входа не даёт расписания; внешний осмотр требует своего окна', () => {
  const unknow = place('X', { access_type: 'exterior_only', hours: null }),
    invalid = place('bad', { hours: { week: everyDay([[700, 500]]) } }),
    open = place('P', {
      access_type: 'exterior_only',
      typical_visit_minutes: 15,
      hours: { week: everyDay([[600, 615]]) },
    });
  const r = planReal([unknow, invalid, open], { ...input, budget: 15 });
  assert.deepEqual(
    r.stops.map((s) => [s.id, s.start, s.end]),
    [['P', 600, 615]],
  );
  assert.equal(r.reasons.X.code, 'unverified');
  assert.equal(r.reasons.bad.code, 'unverified');
  assert.equal(
    planReal([unknow], {
      ...input,
      session: { venueId: 'X', start: 610, end: 625 },
    }).ticketIssue?.code,
    'unverified',
  );
});

test('касса не заменяет представление; явный сеанс не добавляет балл и сохраняет билет при опоздании', () => {
  const theatre = place('T', {
      access_type: 'ticketed_session',
      tags: ['opera'],
      hours: { week: everyDay([[480, 510]]) },
    }),
    museum = place('M');
  const list = [theatre, museum];
  assert.equal(
    planReal(list, { ...input, tags: ['opera', 'art'] }).reasons.T.code,
    'session-required',
  );
  const p = { ...input, session: { venueId: 'T', start: 620, end: 650 } };
  const approved = planReal(list, p);
  assert.deepEqual(
    approved.stops.map((s) => [s.id, s.start, s.end, s.isTicket]),
    [
      ['M', 600, 620, false],
      ['T', 620, 650, true],
    ],
  );
  assert.equal(approved.count, 1);
  assert.equal(approved.waiting, 0);
  assert.equal(approved.slack, 10);
  const late = planReal(list, { ...p, start: 621 });
  assert.equal(late.feasible, false);
  assert.deepEqual(late.stops, []);
  assert.deepEqual(late.ticketIssue, {
    code: 'ticket-late',
    arrival: 621,
    limit: 620,
    minutes: 1,
  });
  assert.ok(p.session);
  assert.throws(
    () =>
      planReal(list, { ...p, session: { ...p.session, date: '2026-12-05' } }),
    RealInputError,
  );
});

test('несколько тегов выбирают объединение, при равенстве решают полный выход и ID', () => {
  const theme = place('Z', { tags: ['architecture'] }),
    music = place('A', { tags: ['music'] }),
    other = place('W', { tags: ['craft'] });
  const r = planReal([theme, music, other], {
    ...input,
    tags: ['architecture', 'music'],
    budget: 40,
  });
  assert.deepEqual(
    r.stops.map((s) => s.id),
    ['A', 'Z'],
  );
  assert.equal(r.reasons.W.code, 'theme');
  const limited = planReal([theme, music], {
    ...input,
    tags: ['architecture', 'music'],
    budget: 20,
  });
  assert.deepEqual(
    limited.stops.map((s) => s.id),
    ['A'],
  );
  assert.equal(limited.reasons.Z.code, 'not-selected');
});

test('семь известных точек используют прямое направление OSM, свободный старт — явную оценку', () => {
  const point = (id: string) => {
    const v = originalPlace(id)!;
    return { id: v.id, lat: v.lat, lng: v.lon };
  };
  const a = point('bayterek'),
    b = point('national');
  const there = estimateTravel(a, b),
    back = estimateTravel(b, a);
  assert.deepEqual(there, {
    method: 'osm',
    meters: leg(a.id, b.id).meters,
    minutes: Math.ceil(leg(a.id, b.id).meters / 75),
  });
  assert.equal(back.meters, leg(b.id, a.id).meters);
  assert.equal(estimateTravel({ ...a, id: undefined }, b).method, 'straight');
  assert.equal(
    estimateTravel({ ...a, lat: a.lat + 0.01 }, b).method,
    'straight',
  );
  assert.deepEqual(estimateTravel(a, a), {
    method: 'same',
    meters: 0,
    minutes: 0,
  });
});

test('бюджеты 15–480 целых минут, действительные координаты, дата, теги и границы сеанса', () => {
  const v = place('X');
  for (const date of ['2026-01-01', '2028-12-31'])
    assert.doesNotThrow(() => planReal([v], { ...input, date }));
  for (const date of ['2025-12-31', '2029-01-01'])
    assert.throws(() => planReal([v], { ...input, date }), { field: 'date' });
  for (const budget of [15, 27, 480])
    assert.doesNotThrow(() => planReal([v], { ...input, budget }));
  for (const budget of [0, 14, 480.1, 481])
    assert.throws(() => planReal([v], { ...input, budget }), {
      field: 'budget',
    });
  assert.throws(() => planReal([v], { ...input, date: '2026-13-01' }), {
    field: 'date',
  });
  assert.throws(() => planReal([v], { ...input, start: 1430, budget: 15 }), {
    field: 'budget',
  });
  assert.throws(
    () => planReal([v], { ...input, origin: { lat: 91, lng: 0 } }),
    { field: 'origin' },
  );
  assert.throws(() => planReal([v], { ...input, tags: [] }), { field: 'tags' });
  assert.throws(
    () =>
      planReal([v], {
        ...input,
        session: { venueId: 'X', start: 640, end: 639 },
      }),
    { field: 'session' },
  );
});

test('крупный каталог ограничивает поиск, выдаёт допустимую детерминированную прогулку и сохраняет Case Mode', () => {
  const venues = Array.from({ length: 30 }, (_, i) =>
    place('V' + String(i).padStart(2, '0'), { typical_visit_minutes: 15 }),
  );
  const caseParams = {
    start: 600,
    budget: 60,
    interest: 'музыка',
    ticket: false,
  };
  const before = solve(baseData, caseParams);
  const first = planReal(venues, { ...input, budget: 120 });
  const second = planReal([...venues].reverse(), { ...input, budget: 120 });
  assert.equal(first.strategy, 'bounded');
  assert.equal(first.count, 8);
  assert.equal(first.slack, 0);
  assert.deepEqual(first, second);
  assert.equal(new Set(first.stops.map((s) => s.id)).size, 8);
  assert.deepEqual(solve(baseData, caseParams), before);
});

import { catalog, catalogById } from '../src/city/catalog-model';

test('актуальный городской снимок: санитарный день, обед и событие с известным временем', () => {
  const manuscripts = catalogById.get('manuscripts')!,
    national = catalogById.get('national')!,
    opera = catalogById.get('opera')!;
  const p: RealInput = {
    ...input,
    origin: manuscripts,
    start: 765,
    budget: 120,
    tags: manuscripts.tags,
  };
  const lunch = planReal([manuscripts], p).stops[0];
  assert.deepEqual(
    [lunch.arrival, lunch.start, lunch.wait, lunch.end],
    [765, 840, 75, 840 + manuscripts.typical_visit_minutes],
  );
  const closure = Object.entries(national.hours!.special!).find(
    ([, v]) => Array.isArray(v) && v.length === 0,
  )![0];
  assert.equal(
    planReal([national], {
      ...input,
      date: closure,
      origin: national,
      tags: national.tags,
    }).reasons.national.code,
    'closed',
  );
  const regular = planReal([opera], {
    ...input,
    origin: opera,
    tags: opera.tags,
  });
  assert.equal(regular.reasons.opera.code, 'session-required');
  const performance = planReal([opera], {
    ...input,
    origin: opera,
    tags: opera.tags,
    session: { venueId: opera.id, start: 600, end: 660 },
  });
  assert.deepEqual(
    performance.stops.map((s) => [s.id, s.start, s.end]),
    [['opera', 600, 660]],
  );
  assert.ok(catalog.length >= 25);
});

test('сеанс до открытия отличается от выхода после закрытия', () => {
  const v = place('W', { hours: { week: everyDay([[620, 650]]) } });
  assert.deepEqual(
    planReal([v], { ...input, session: { venueId: 'W', start: 610, end: 630 } })
      .ticketIssue,
    { code: 'not-open', arrival: 600, end: 630, limit: 620 },
  );
  assert.equal(
    planReal([v], { ...input, session: { venueId: 'W', start: 640, end: 660 } })
      .ticketIssue?.code,
    'closing',
  );
});

test('вход во время ограниченного поиска остаётся достижимым независимо от очереди тем', () => {
  const extras = Array.from({ length: 15 }, (_, i) =>
    place('E' + i, { typical_visit_minutes: 5 }),
  );
  const v = place('Z', {
    access_type: 'ticketed_session',
    hours: null,
    tags: ['theatre'],
  });
  const p = planReal([v, ...extras], {
    ...input,
    budget: 90,
    session: { venueId: v.id, start: 630, end: 650 },
  });
  assert.equal(p.strategy, 'bounded');
  assert.ok(p.feasible);
  const ticket = p.stops.find((s) => s.isTicket)!;
  assert.equal(ticket.id, 'Z');
  assert.equal(ticket.start, 630);
  assert.ok(ticket.arrival <= ticket.start);
  assert.ok(p.slack >= 0);
});

test('подтверждённый последний вход Alem.ai и новые направленные пути из снимка', () => {
  const museum = catalogById.get('singularity')!,
    manuscripts = catalogById.get('manuscripts')!;
  assert.equal(museum.hours?.lastAdmission, 1110);
  const p = {
    ...input,
    origin: museum,
    budget: 90,
    tags: museum.tags,
    start: 1110 - museum.typical_visit_minutes,
  };
  assert.equal(planReal([museum], p).stops[0].end, 1110);
  assert.equal(
    planReal([museum], { ...p, start: p.start + 1 }).reasons.singularity.code,
    'last-admission',
  );
  for (const [a, b] of [
    [museum, manuscripts],
    [manuscripts, museum],
  ]) {
    const t = estimateTravel(a, b),
      saved = leg(a.id, b.id);
    assert.equal(t.method, 'osm');
    assert.equal(t.meters, saved.meters);
    assert.equal(t.minutes, Math.ceil(saved.meters / 75));
  }
});

test('малый городской поиск совпадает с отдельным перебором последовательностей при перерывах и обязательном сеансе', () => {
  const rooms = [
    place('A', { typical_visit_minutes: 17, lng: 71.434 }),
    place('B', {
      typical_visit_minutes: 12,
      lat: 51.132,
      hours: {
        week: everyDay([
          [600, 630],
          [654, 700],
        ]),
      },
    }),
    place('C', {
      typical_visit_minutes: 11,
      lat: 51.135,
      hours: { week: everyDay([[625, 700]]), lastAdmission: 689 },
    }),
    place('D', { typical_visit_minutes: 13, lng: 71.437 }),
    place('T', { access_type: 'ticketed_session', hours: null }),
  ];
  // Enumerate first. Replay time from the input rather than asking the solver
  // for a transition, a valid stop, or a comparison between two candidates.
  function* orders(
    left: RealVenue[],
    order: RealVenue[] = [],
  ): Generator<RealVenue[]> {
    yield order;
    for (const v of left)
      yield* orders(
        left.filter((x) => x !== v),
        [...order, v],
      );
  }
  for (const start of [595, 600, 605])
    for (const budget of [48, 62, 92]) {
      const session = { venueId: 'T', start: 635, end: 651 },
        p = { ...input, start, budget, session };
      let best: { ids: string; count: number; end: number } | undefined;
      for (const order of orders(rooms)) {
        if (!order.some((v) => v.id === 'T')) continue;
        let from: RealPoint = p.origin,
          time = p.start,
          valid = true;
        for (const v of order) {
          const arrival = time + estimateTravel(from, v).minutes;
          if (v.id === 'T') {
            if (arrival > session.start) {
              valid = false;
              break;
            }
            time = session.end;
          } else {
            const ends = (v.hours!.week[4] ?? [])
              .map(([open, close]) => ({
                end: Math.max(arrival, open) + v.typical_visit_minutes,
                close,
              }))
              .filter(
                (x) =>
                  x.end <= x.close && x.end <= (v.hours!.lastAdmission ?? 1440),
              );
            if (!ends.length) {
              valid = false;
              break;
            }
            time = Math.min(...ends.map((x) => x.end));
          }
          if (time > p.start + p.budget) {
            valid = false;
            break;
          }
          from = v;
        }
        const ids = order.map((v) => v.id).join(''),
          count = order.length - 1;
        if (
          valid &&
          (!best ||
            count > best.count ||
            (count === best.count &&
              (time < best.end || (time === best.end && ids < best.ids))))
        )
          best = { ids, count, end: time };
      }
      const actual = planReal(rooms, p);
      assert.equal(actual.strategy, 'exact');
      assert.deepEqual(
        actual.feasible
          ? {
              ids: actual.stops.map((s) => s.id).join(''),
              count: actual.count,
              end: actual.end,
            }
          : undefined,
        best,
      );
    }
});
