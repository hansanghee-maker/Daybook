"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { UserProfile } from "@/types/user";
import type { DailyEntry } from "@/types/entry";

const STORAGE_KEY = "today-phrase:v1";

interface StoredState {
  user: UserProfile;
  entries: DailyEntry[];
  diaryWaitlistJoined: boolean;
}

const defaultState: StoredState = {
  user: { englishLevel: "beginner", learningGoals: [], onboardingCompleted: false },
  entries: [],
  diaryWaitlistJoined: false,
};

interface AppStoreValue extends StoredState {
  ready: boolean;
  setUser: (user: UserProfile) => void;
  addEntry: (entry: DailyEntry) => void;
  updateEntry: (entryId: string, updater: (entry: DailyEntry) => DailyEntry) => void;
  removeEntry: (entryId: string) => void;
  removeSavedItem: (entryId: string, itemId: string) => void;
  incrementCopyCount: (entryId: string, itemId: string) => void;
  updateTaskText: (entryId: string, taskId: string, text: string) => void;
  joinDiaryWaitlist: () => void;
  getEntry: (entryId: string) => DailyEntry | undefined;
  getSavedEntryByDate: (date: string) => DailyEntry | undefined;
}

const AppStoreContext = createContext<AppStoreValue | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StoredState>(defaultState);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // localStorage is browser-only; state must hydrate here rather than in the
    // initializer so server and first client render stay in sync (both render
    // `defaultState` while `!ready`, avoiding a hydration mismatch).
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StoredState;
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setState({ ...defaultState, ...parsed });
      }
    } catch {
      // ignore corrupted storage
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state, ready]);

  const value = useMemo<AppStoreValue>(() => {
    function mapItem(
      entries: DailyEntry[],
      entryId: string,
      itemId: string,
      transform: (item: DailyEntry["taskGroups"][number]["items"][number]) => DailyEntry["taskGroups"][number]["items"][number]
    ): DailyEntry[] {
      return entries.map((entry) =>
        entry.id !== entryId
          ? entry
          : {
              ...entry,
              taskGroups: entry.taskGroups.map((group) => ({
                ...group,
                items: group.items.map((item) => (item.id === itemId ? transform(item) : item)),
              })),
            }
      );
    }

    return {
      ...state,
      ready,
      setUser: (user) => setState((s) => ({ ...s, user })),
      addEntry: (entry) => setState((s) => ({ ...s, entries: [...s.entries, entry] })),
      updateEntry: (entryId, updater) =>
        setState((s) => ({
          ...s,
          entries: s.entries.map((e) => (e.id === entryId ? updater(e) : e)),
        })),
      removeEntry: (entryId) =>
        setState((s) => ({ ...s, entries: s.entries.filter((e) => e.id !== entryId) })),
      removeSavedItem: (entryId, itemId) =>
        setState((s) => ({
          ...s,
          entries: mapItem(s.entries, entryId, itemId, (item) => ({ ...item, isSelected: false })),
        })),
      incrementCopyCount: (entryId, itemId) =>
        setState((s) => ({
          ...s,
          entries: mapItem(s.entries, entryId, itemId, (item) => ({
            ...item,
            copiedCount: item.copiedCount + 1,
          })),
        })),
      updateTaskText: (entryId, taskId, text) =>
        setState((s) => ({
          ...s,
          entries: s.entries.map((entry) =>
            entry.id !== entryId
              ? entry
              : {
                  ...entry,
                  tasks: entry.tasks.map((task) =>
                    task.id === taskId ? { ...task, text, source: "USER_EDITED" } : task
                  ),
                  taskGroups: entry.taskGroups.map((group) =>
                    group.sourceTaskId === taskId ? { ...group, sourceTaskText: text } : group
                  ),
                }
          ),
        })),
      joinDiaryWaitlist: () => setState((s) => ({ ...s, diaryWaitlistJoined: true })),
      getEntry: (entryId) => state.entries.find((e) => e.id === entryId),
      getSavedEntryByDate: (date) =>
        state.entries.find((e) => e.entryDate === date && e.status === "saved"),
    };
  }, [state, ready]);

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
}

export function useAppStore(): AppStoreValue {
  const ctx = useContext(AppStoreContext);
  if (!ctx) {
    throw new Error("useAppStore must be used within AppStoreProvider");
  }
  return ctx;
}
