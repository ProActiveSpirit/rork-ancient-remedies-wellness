import React, { createContext, useContext, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { useSettingsStore } from '@/hooks/useSettingsStore';
import { createTypography } from '@/constants/typography';

interface ThemeContextType {
  isDark: boolean;
  fontSize: number;
  language: string;
  region: string;
  typography: any; // Dynamic typography object
}

const ThemeContext = createContext<ThemeContextType>({
  isDark: false,
  fontSize: 16,
  language: 'en',
  region: 'US',
  typography: createTypography('medium'),
});

export const useTheme = () => useContext(ThemeContext);

interface ThemeProviderProps {
  children: React.ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const { theme, fontSize, language, region, getFontSizeValue } = useSettingsStore();

  // Determine if dark mode should be active
  const isDark = theme === 'dark' || (theme === 'auto' && systemColorScheme === 'dark');

  // Get the current font size value
  const currentFontSize = getFontSizeValue();

  // Create dynamic typography based on selected font size
  const dynamicTypography = createTypography(fontSize);

  const themeValue: ThemeContextType = {
    isDark,
    fontSize: currentFontSize,
    language,
    region,
    typography: dynamicTypography,
  };

  // Apply theme changes to the app
  useEffect(() => {
    // In a real app, you would apply theme changes here
    // For example, updating status bar style, navigation theme, etc.
    console.log('Theme changed:', { isDark, fontSize: currentFontSize, language, region });
  }, [isDark, currentFontSize, language, region]);

  return (
    <ThemeContext.Provider value={themeValue}>
      {children}
    </ThemeContext.Provider>
  );
}; 