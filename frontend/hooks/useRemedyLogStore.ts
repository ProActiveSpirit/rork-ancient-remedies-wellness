import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { RemedyLog, RemedyReminder } from '@/types';

interface RemedyLogState {
  logs: RemedyLog[];
  reminders: RemedyReminder[];
  isLoading: boolean;
  addLog: (log: Omit<RemedyLog, 'id'>) => void;
  updateLog: (id: string, updates: Partial<RemedyLog>) => void;
  deleteLog: (id: string) => void;
  addReminder: (reminder: Omit<RemedyReminder, 'id'>) => void;
  updateReminder: (id: string, updates: Partial<RemedyReminder>) => void;
  deleteReminder: (id: string) => void;
  toggleReminderActive: (id: string) => void;
}

export const useRemedyLogStore = create<RemedyLogState>()(
  persist(
    (set) => ({
      logs: [],
      reminders: [],
      isLoading: false,
      
      addLog: (log) => set((state) => ({
        logs: [
          ...state.logs,
          {
            ...log,
            id: 'log-' + Date.now(),
          },
        ],
      })),
      
      updateLog: (id, updates) => set((state) => ({
        logs: state.logs.map((log) =>
          log.id === id ? { ...log, ...updates } : log
        ),
      })),
      
      deleteLog: (id) => set((state) => ({
        logs: state.logs.filter((log) => log.id !== id),
      })),
      
      addReminder: (reminder) => set((state) => ({
        reminders: [
          ...state.reminders,
          {
            ...reminder,
            id: 'reminder-' + Date.now(),
          },
        ],
      })),
      
      updateReminder: (id, updates) => set((state) => ({
        reminders: state.reminders.map((reminder) =>
          reminder.id === id ? { ...reminder, ...updates } : reminder
        ),
      })),
      
      deleteReminder: (id) => set((state) => ({
        reminders: state.reminders.filter((reminder) => reminder.id !== id),
      })),
      
      toggleReminderActive: (id) => set((state) => ({
        reminders: state.reminders.map((reminder) =>
          reminder.id === id
            ? { ...reminder, isActive: !reminder.isActive }
            : reminder
        ),
      })),
    }),
    {
      name: 'remedy-log-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);