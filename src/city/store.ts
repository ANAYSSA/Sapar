import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useSyncExternalStore } from 'react';
import {
  initialCity,
  places,
  restoreCity,
  venue,
  type CityState,
} from './model';

const key = 'mura-city-v1';
const listeners = new Set<() => void>();
type Snapshot = CityState & {
  ready: boolean;
  storageIssue: 'read' | 'write' | null;
};
let state: Snapshot = { ...initialCity, ready: false, storageIssue: null },
  hydrateTask: Promise<void> | undefined,
  writeTask = Promise.resolve();
const emit = () => listeners.forEach((fn) => fn());
function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
function hydrate() {
  hydrateTask ??= AsyncStorage.getItem(key)
    .then((value) => {
      if (value)
        state = {
          ...restoreCity(JSON.parse(value)),
          ready: false,
          storageIssue: null,
        };
    })
    .catch(() => {
      state = { ...state, storageIssue: 'read' };
    })
    .finally(() => {
      state = { ...state, ready: true };
      emit();
    });
  return hydrateTask;
}
export function setCity(next: CityState) {
  if (!state.ready) return;
  const safe = restoreCity(next);
  state = { ...safe, ready: true, storageIssue: state.storageIssue };
  writeTask = writeTask.then(async () => {
    let issue: Snapshot['storageIssue'] = null;
    try {
      await AsyncStorage.setItem(key, JSON.stringify(safe));
    } catch {
      issue = 'write';
    }
    if (state.storageIssue !== issue) {
      state = { ...state, storageIssue: issue };
      emit();
    }
  });
  emit();
}
export function useCitySelection() {
  const value = useSyncExternalStore(
    subscribe,
    () => state,
    () => state,
  );
  useEffect(() => {
    void hydrate();
  }, []);
  return {
    ...value,
    places,
    selected: venue(value.selectedId)!,
    stops: value.stopIds.map((id) => venue(id)!),
  };
}
