import { formatTime } from '../domain';
import type { Result } from '../domain';
import type { Walk } from '../state/model';

export function guideFacts(walk: Walk, result: Result): string {
  const { data, params, history } = walk;
  const clock = formatTime;
  const lines = [
    'Учебный квартал Казахстана. Время Астаны.',
    `Интерес: ${params.interest}. Исходный старт: ${clock(params.start)}. Бюджет: ${params.budget} мин. Лимит: ${clock(params.start + params.budget)}.`,
    `Сеанс ${data.ticket.venueId} ${clock(data.ticket.start)}–${clock(data.ticket.end)}. ${params.ticket ? 'Билет обязателен.' : walk.waived ? 'Гость согласился продолжить без билета.' : 'Билет выключен.'}`,
    'История: ' +
      (history
        .map(
          (s) =>
            `${s.id}, визит ${clock(s.start)}–${clock(s.end)}, фактический выход ${clock(s.actualExit)}`,
        )
        .join(' → ') || 'пока пуста'),
    'Будущие посещения: ' +
      (result.stops
        .map(
          (s) =>
            `${s.id}, переход ${s.travel} мин, прибытие ${clock(s.arrival)}, ожидание ${s.wait} мин, визит ${clock(s.start)}–${clock(s.end)}`,
        )
        .join(' → ') || 'нет'),
    `Затрачено ${result.spent} мин, запас ${result.slack} мин. Последний выход ${clock(result.end)}.`,
    ...data.venues.map(
      (v) =>
        `${v.id} — ${v.name}, ${v.theme}, ${clock(v.opensAt)}–${clock(v.closesAt)}, визит ${v.duration} мин. ${result.reasons[v.id] ?? ''}`,
    ),
    'Время прямых переходов, мин: ' + JSON.stringify(data.travel),
  ];
  if (result.ticketIssue)
    lines.push('Проблема с билетом: ' + result.ticketIssue.reason);
  return lines.join('\n');
}
