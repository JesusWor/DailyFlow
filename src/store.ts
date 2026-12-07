import { create } from 'zustand';
import * as repo from './data/repository';
import { type DateKey, toKey } from './domain/dates';
import { Planner } from './domain/planner';
import type { ActivityInput, Profile, Settings, Snapshot, Status } from './domain/types';
import { syncReminders } from './services/notifications';

/** Copia en memoria de SQLite: cada cambio se escribe en la base y después se vuelve a leer. */
interface Store extends Snapshot {
  ready: boolean;
  error: boolean;
  today: DateKey;
  planner: Planner;
  refresh: () => void;
  setToday: () => void;
  saveProfile: (p: Profile) => void;
  saveSettings: (s: Partial<Settings>) => void;
  saveActivity: (id: string, input: ActivityInput) => void;
  setActive: (id: string, active: boolean) => void;
  deleteActivity: (id: string) => void;
  setStatus: (id: string, date: DateKey, status: Status) => void;
  restore: (data: Snapshot) => void;
}

const empty = { activities: [], versions: [], completions: [] };

export const useStore = create<Store>((set, get) => {
  const refresh = () => {
    try {
      const data = repo.load();
      const planner = new Planner(data);
      set({ ...data, planner, today: toKey(new Date()), ready: true, error: false });
      void syncReminders(data.settings.notifications ? planner : null, data.settings.language);
    } catch (error) {
      console.error(error);
      set({ error: true });
    }
  };
  const today = () => toKey(new Date());

  return {
    ...empty,
    profile: null,
    settings: repo.DEFAULT_SETTINGS,
    ready: false,
    error: false,
    today: today(),
    planner: new Planner(empty),
    refresh,
    setToday: () => {
      if (get().today !== today()) refresh();
    },
    saveProfile: (p) => {
      repo.saveProfile(p);
      refresh();
    },
    saveSettings: (s) => {
      repo.saveSettings(s);
      refresh();
    },
    saveActivity: (id, input) => {
      repo.saveActivity(id, input, today());
      refresh();
    },
    setActive: (id, active) => {
      repo.setActive(id, active, today());
      refresh();
    },
    deleteActivity: (id) => {
      repo.deleteActivity(id, today());
      refresh();
    },
    setStatus: (id, date, status) => {
      if (date > today()) return;
      repo.setStatus(id, date, status);
      refresh();
    },
    restore: (data) => {
      repo.restore(data);
      refresh();
    },
  };
});
