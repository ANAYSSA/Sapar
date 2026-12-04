import { createContext, useContext } from 'react';
import type { GuideSession } from './provider';

export const GuideContext = createContext<GuideSession | null>(null);
export function useGuide() {
  const context = useContext(GuideContext);
  if (!context) throw Error('GuideProvider is missing');
  return context;
}
