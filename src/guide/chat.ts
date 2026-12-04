import type { GuideMode } from './copy';

export interface Message {
  role: 'user' | 'assistant';
  content: string;
  facts: string;
  caption: string;
}

export function routeContext(
  path: string,
  example?: string,
  context?: string,
): GuideMode {
  if (path === '/city' && context === 'case') return 'walk';
  if (path === '/explore') return 'city';
  if (path === '/guide' && (context === 'city' || context === 'real'))
    return 'city';
  if (path === '/late-demo' || (path === '/guide' && example === 'ticket-late'))
    return 'late';
  if (/^\/(city|map)(?:\/|-|$)/.test(path)) return 'city';
  return 'walk';
}

// Only earlier turns about the current snapshot may inform a follow-up. The panel
// still displays the user's whole session when they look at another place.
export function requestMessages(
  history: Message[],
  facts: string,
  question: string,
) {
  return [
    ...history
      .filter((m) => m.facts === facts)
      .slice(-6)
      .map(({ role, content }) => ({ role, content: content.slice(0, 1800) })),
    { role: 'user' as const, content: question },
  ];
}
