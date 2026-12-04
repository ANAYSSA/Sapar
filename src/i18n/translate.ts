import { workspaceCopy } from '../home/workspace-copy';
import { catalogue, type Phrase } from './catalog';
import { screenCopy } from './screens';
import { venueCopy } from './venues';
import { feedbackCopy } from './feedback';

export type Language = 'ru' | 'kk' | 'en';
export const languages = ['ru', 'kk', 'en'] as const;
export const languageNames: Record<Language, string> = {
  ru: 'Русский',
  kk: 'Қазақша',
  en: 'English',
};
export const phrases: readonly Phrase[] = [
  ...catalogue,
  ...screenCopy,
  ...venueCopy,
  ...feedbackCopy,
  ...Object.keys(workspaceCopy.ru).filter(key => ['budgetError','emptyTheme','hours'].includes(key)).map(key => {
    const id = key as keyof typeof workspaceCopy.ru;
    return [workspaceCopy.ru[id], workspaceCopy.kk[id], workspaceCopy.en[id]] as const;
  }),
];
const fixed = new Map(
  phrases.filter(([ru]) => !ru.includes('{')).map((row) => [row[0], row]),
);
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const token = /\{(\d+)\}/g;
const patterns = phrases
  .filter(([ru]) => ru.includes('{'))
  .map((row) => {
    const slots: number[] = [];
    const parts = row[0].split(/(\{\d+\})/).map((part) => {
      const slot = /^\{(\d+)\}$/.exec(part);
      if (!slot) return escape(part);
      slots.push(Number(slot[1]));
      // A field cannot consume a later sentence of a multi-part planner notice.
      return row[0] === '{0} мин' ? '(\\d+)' : '((?:(?!\\. ).)+?)';
    });
    return { row, slots, regex: new RegExp('^' + parts.join('') + '$') };
  })
  .sort(
    (a, b) =>
      b.row[0].replace(token, '').length - a.row[0].replace(token, '').length,
  );

export function isLanguage(value: unknown): value is Language {
  return value === 'ru' || value === 'kk' || value === 'en';
}

// The solver stores its established, language-independent walk and canonical
// feedback. Translate complete messages at render time, so changing languages
// also updates a previous result without recalculating it or changing history.
export function translate(language: Language, value: string): string {
  if (language === 'ru' || !/[А-Яа-яЁё]/.test(value)) return value;
  const column = language === 'kk' ? 1 : 2;
  const text = value.trim();
  const exact = fixed.get(text);
  if (exact) return exact[column];
  for (const { row, slots, regex } of patterns) {
    const match = regex.exec(text);
    if (!match) continue;
    const args = new Map(
      slots.map((slot, i) => [slot, translate(language, match[i + 1])]),
    );
    return row[column].replace(
      token,
      (_, index) => args.get(Number(index)) ?? '',
    );
  }
  // Notices can chain several reasons together. Preserve sentence boundaries,
  // venue IDs, punctuation, numbers and arbitrary visitor-defined place names.
  const sentences = text.split(/\.\s+/);
  if (sentences.length > 1) {
    return sentences
      .map((part, i) =>
        translate(language, part + (i < sentences.length - 1 ? '.' : '')),
      )
      .join(' ');
  }
  for (const separator of [' · ', ', ']) {
    const parts = text.split(separator);
    if (parts.length > 1) {
      return parts.map((p) => translate(language, p)).join(separator);
    }
  }
  if (text.endsWith('.')) return translate(language, text.slice(0, -1)) + '.';
  return value;
}
