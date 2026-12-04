import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { solve } from '../domain';
import type { Result } from '../domain/types';
import { decodeWalk, fresh, type Walk } from './model';

const KEY = 'mura.walk.v1';
interface Store {
  w: Walk;
  result: Result;
  ready: boolean;
  save: (next: Walk, notice?: string) => void;
  notice: string;
  draftError: string;
  setDraftError: (m: string) => void;
  storageError: string;
}
const Context = createContext<Store | null>(null);
export function Provider({ children }: PropsWithChildren) {
  const [w, setW] = useState(fresh),
    [ready, setReady] = useState(false),
    [notice, setNotice] = useState(''),
    [draftError, setDraftError] = useState(''),
    [storageError, setStorageError] = useState('');
  const writes = useRef<Promise<unknown>>(Promise.resolve());
  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (mounted && raw) setW(decodeWalk(raw));
      })
      .catch(() => {
        if (mounted)
          setStorageError(
            'Не удалось восстановить прогулку. Открыт исходный пример.',
          );
      })
      .finally(() => {
        if (mounted) setReady(true);
      });
    return () => {
      mounted = false;
    };
  }, []);
  const result = useMemo(() => solve(w.data, w.params, w.history), [w]);
  function save(next: Walk, message = '') {
    setW(next);
    setNotice(message);
    setDraftError('');
    const raw = JSON.stringify({ version: 1, walk: next });
    writes.current = writes.current
      .catch(() => {})
      .then(() => AsyncStorage.setItem(KEY, raw))
      .then(() => setStorageError(''))
      .catch(() =>
        setStorageError(
          'Локальное сохранение недоступно. Прогулка открыта в этой сессии.',
        ),
      );
  }
  return (
    <Context.Provider
      value={{
        w,
        result,
        ready,
        save,
        notice,
        draftError,
        setDraftError,
        storageError,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useWalk() {
  const v = useContext(Context);
  if (!v) throw Error('Нет контекста прогулки.');
  return v;
}
