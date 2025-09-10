import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, SafeAreaView } from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { ArrowLeft, Moon, Sun, Monitor } from 'lucide-react-native';
import colors from '@/constants/colors';
import typography from '@/constants/typography';
import { useSettingsStore, ThemeMode } from '@/hooks/useSettingsStore';

export default function DarkModeScreen() {
  const router = useRouter();
  const { theme, setTheme } = useSettingsStore();

  const themeOptions = [
    {
      key: 'light' as ThemeMode,
      title: 'Light Mode',
      description: 'Classic light theme for daytime use',
      icon: <Sun size={24} color={colors.primary} />,
      preview: {
        backgroundColor: '#FFFFFF',
        textColor: '#000000',
        surfaceColor: '#F5F5F5',
      },
    },
    {
      key: 'dark' as ThemeMode,
      title: 'Dark Mode',
      description: 'Easy on the eyes for nighttime use',
      icon: <Moon size={24} color={colors.primary} />,
      preview: {
        backgroundColor: '#1A1A1A',
        textColor: '#FFFFFF',
        surfaceColor: '#2A2A2A',
      },
    },
    {
      key: 'auto' as ThemeMode,
      title: 'Auto',
      description: 'Follows your system settings',
      icon: <Monitor size={24} color={colors.primary} />,
      preview: {
        backgroundColor: '#F0F0F0',
        textColor: '#333333',
        surfaceColor: '#E0E0E0',
      },
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen 
        options={{
          title: 'Dark Mode',
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()}>
              <ArrowLeft size={24} color={colors.text.primary} />
            </TouchableOpacity>
          ),
        }} 
      />

      <View style={styles.content}>
        <Text style={styles.description}>
          Choose your preferred theme. Auto mode will follow your device's system settings.
        </Text>

        <View style={styles.themeOptions}>
          {themeOptions.map((option) => (
            <TouchableOpacity
              key={option.key}
              style={[
                styles.themeOption,
                theme === option.key && styles.selectedThemeOption,
              ]}
              onPress={() => setTheme(option.key)}
            >
              <View style={styles.themeHeader}>
                <View style={styles.themeIcon}>
                  {option.icon}
                </View>
                <View style={styles.themeText}>
                  <Text style={styles.themeTitle}>{option.title}</Text>
                  <Text style={styles.themeDescription}>{option.description}</Text>
                </View>
                {theme === option.key && (
                  <View style={styles.selectedIndicator}>
                    <View style={styles.selectedDot} />
                  </View>
                )}
              </View>
              
              <View style={styles.themePreview}>
                <View 
                  style={[
                    styles.previewCard,
                    { backgroundColor: option.preview.backgroundColor }
                  ]}
                >
                  {/* <View 
                    style={[
                      styles.previewHeader,
                      { backgroundColor: option.preview.surfaceColor }
                    ]}
                  >
                    <Text style={[
                      styles.previewText,
                      { color: option.preview.textColor }
                    ]}>
                      Sample Header
                    </Text>
                  </View>
                  <View style={styles.previewContent}>
                    <Text style={[
                      styles.previewText,
                      { color: option.preview.textColor }
                    ]}>
                      Sample content text
                    </Text>
                    <View 
                      style={[
                        styles.previewButton,
                        { backgroundColor: option.preview.surfaceColor }
                      ]}
                    >
                      <Text style={[
                        styles.previewButtonText,
                        { color: option.preview.textColor }
                      ]}>
                        Button
                      </Text>
                    </View>
                  </View> */}
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Theme Benefits</Text>
          <Text style={styles.infoText}>
            • Light mode: Better for daytime reading and outdoor use{'\n'}
            • Dark mode: Reduces eye strain in low-light conditions{'\n'}
            • Auto mode: Seamlessly adapts to your environment
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  description: {
    ...typography.body,
    color: colors.text.secondary,
    marginBottom: 24,
    lineHeight: 22,
  },
  themeOptions: {
    marginBottom: 24,
  },
  themeOption: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedThemeOption: {
    borderColor: colors.primary,
  },
  themeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  themeIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  themeText: {
    flex: 1,
  },
  themeTitle: {
    ...typography.body,
    fontWeight: '600',
    marginBottom: 4,
  },
  themeDescription: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  selectedIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
  },
  themePreview: {
    alignItems: 'center',
  },
  previewCard: {
    width: '100%',
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  previewHeader: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  previewContent: {
    padding: 12,
    alignItems: 'center',
  },
  previewText: {
    fontSize: 14,
    marginBottom: 8,
  },
  previewButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  previewButtonText: {
    fontSize: 12,
    fontWeight: '500',
  },
  infoCard: {
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  infoTitle: {
    ...typography.body,
    fontWeight: '600',
    marginBottom: 8,
  },
  infoText: {
    ...typography.caption,
    color: colors.text.secondary,
    lineHeight: 18,
  },
}); 