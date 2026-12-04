import type { Params } from './types';

export function selectedThemes(params: Params): string[] {
  return [params.interest, ...(params.additionalInterests ?? [])];
}

export function matchesInterest(params: Params, theme: string | undefined): boolean {
  return theme !== undefined && (params.interest === theme || !!params.additionalInterests?.includes(theme));
}
