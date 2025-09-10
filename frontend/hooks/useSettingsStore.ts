import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ThemeMode = 'light' | 'dark' | 'auto';
export type FontSize = 'small' | 'medium' | 'large' | 'extra-large';
export type Language = 'en' | 'es' | 'fr' | 'de' | 'zh' | 'ja' | 'ko';
export type Region = 'US' | 'CA' | 'UK' | 'AU' | 'DE' | 'FR' | 'ES' | 'JP' | 'KR' | 'CN';

interface NotificationSettings {
  general: boolean;
  reminders: boolean;
  newRecipes: boolean;
  healthTips: boolean;
  communityUpdates: boolean;
  storeOffers: boolean;
  aiAssistant: boolean;
}

interface SettingsState {
  // Theme settings
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  
  // Font size settings
  fontSize: FontSize;
  setFontSize: (size: FontSize) => void;
  
  // Language and region settings
  language: Language;
  setLanguage: (language: Language) => void;
  region: Region;
  setRegion: (region: Region) => void;
  
  // Notification settings
  notifications: NotificationSettings;
  updateNotification: (key: keyof NotificationSettings, value: boolean) => void;
  updateAllNotifications: (settings: NotificationSettings) => void;
  
  // Utility functions
  getFontSizeValue: () => number;
  getThemeColors: () => any; // This would return theme-specific colors
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      // Theme settings
      theme: 'light',
      setTheme: (theme) => set({ theme }),
      
      // Font size settings
      fontSize: 'medium',
      setFontSize: (fontSize) => set({ fontSize }),
      
      // Language and region settings
      language: 'en',
      setLanguage: (language) => set({ language }),
      region: 'US',
      setRegion: (region) => set({ region }),
      
      // Notification settings
      notifications: {
        general: true,
        reminders: true,
        newRecipes: true,
        healthTips: false,
        communityUpdates: true,
        storeOffers: false,
        aiAssistant: true,
      },
      updateNotification: (key, value) =>
        set((state) => ({
          notifications: {
            ...state.notifications,
            [key]: value,
          },
        })),
      updateAllNotifications: (notifications) => set({ notifications }),
      
      // Utility functions
      getFontSizeValue: () => {
        const { fontSize } = get();
        const sizeMap = {
          small: 14,
          medium: 16,
          large: 18,
          'extra-large': 20,
        };
        return sizeMap[fontSize];
      },
      
      getThemeColors: () => {
        const { theme } = get();
        // In a real app, this would return theme-specific colors
        // For now, we'll return the default colors
        return {
          primary: '#22B14C',
          secondary: '#FFD700',
          background: '#FFFFFF',
          surface: '#F5F5F5',
          text: {
            primary: '#000000',
            secondary: '#666666',
          },
          border: '#E0E0E0',
        };
      },
    }),
    {
      name: 'settings-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
); 