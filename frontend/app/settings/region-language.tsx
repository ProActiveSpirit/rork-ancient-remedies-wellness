import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, SafeAreaView } from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { ArrowLeft, Globe, Check } from 'lucide-react-native';
import colors from '@/constants/colors';
import typography from '@/constants/typography';
import { useSettingsStore, Language, Region } from '@/hooks/useSettingsStore';

export default function RegionLanguageScreen() {
  const router = useRouter();
  const { language, setLanguage, region, setRegion } = useSettingsStore();

  const languages = [
    { code: 'en' as Language, name: 'English', nativeName: 'English' },
    { code: 'es' as Language, name: 'Spanish', nativeName: 'Español' },
    { code: 'fr' as Language, name: 'French', nativeName: 'Français' },
    { code: 'de' as Language, name: 'German', nativeName: 'Deutsch' },
    { code: 'zh' as Language, name: 'Chinese', nativeName: '中文' },
    { code: 'ja' as Language, name: 'Japanese', nativeName: '日本語' },
    { code: 'ko' as Language, name: 'Korean', nativeName: '한국어' },
  ];

  const regions = [
    { code: 'US' as Region, name: 'United States', flag: '🇺🇸' },
    { code: 'CA' as Region, name: 'Canada', flag: '🇨🇦' },
    { code: 'UK' as Region, name: 'United Kingdom', flag: '🇬🇧' },
    { code: 'AU' as Region, name: 'Australia', flag: '🇦🇺' },
    { code: 'DE' as Region, name: 'Germany', flag: '🇩🇪' },
    { code: 'FR' as Region, name: 'France', flag: '🇫🇷' },
    { code: 'ES' as Region, name: 'Spain', flag: '🇪🇸' },
    { code: 'JP' as Region, name: 'Japan', flag: '🇯🇵' },
    { code: 'KR' as Region, name: 'South Korea', flag: '🇰🇷' },
    { code: 'CN' as Region, name: 'China', flag: '🇨🇳' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen 
        options={{
          title: 'Region & Language',
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()}>
              <ArrowLeft size={24} color={colors.text.primary} />
            </TouchableOpacity>
          ),
        }} 
      />

      <View style={styles.content}>
        <Text style={styles.description}>
          Choose your preferred language and region to customize your experience.
        </Text>

        {/* Language Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Globe size={20} color={colors.primary} />
            <Text style={styles.sectionTitle}>Language</Text>
          </View>
          <View style={styles.optionsList}>
            {languages.map((languageOption) => (
              <TouchableOpacity
                key={languageOption.code}
                style={[
                  styles.optionItem,
                  language === languageOption.code && styles.selectedOptionItem,
                ]}
                onPress={() => setLanguage(languageOption.code)}
              >
                <View style={styles.optionContent}>
                  <Text style={styles.optionTitle}>{languageOption.name}</Text>
                  <Text style={styles.optionSubtitle}>{languageOption.nativeName}</Text>
                </View>
                {language === languageOption.code && (
                  <Check size={20} color={colors.primary} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Region Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Globe size={20} color={colors.primary} />
            <Text style={styles.sectionTitle}>Region</Text>
          </View>
          <View style={styles.optionsList}>
            {regions.map((regionOption) => (
              <TouchableOpacity
                key={regionOption.code}
                style={[
                  styles.optionItem,
                  region === regionOption.code && styles.selectedOptionItem,
                ]}
                onPress={() => setRegion(regionOption.code)}
              >
                <View style={styles.optionContent}>
                  <Text style={styles.optionFlag}>{regionOption.flag}</Text>
                  <Text style={styles.optionTitle}>{regionOption.name}</Text>
                </View>
                {region === regionOption.code && (
                  <Check size={20} color={colors.primary} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Regional Settings</Text>
          <Text style={styles.infoText}>
            Your region setting affects:{'\n'}
            • Currency display in the store{'\n'}
            • Measurement units (metric/imperial){'\n'}
            • Date and time formats{'\n'}
            • Localized content and recommendations
          </Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Language Support</Text>
          <Text style={styles.infoText}>
            Changing the language will translate the app interface. 
            Some content like recipes and articles may remain in their original language.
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
  section: {
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    ...typography.body,
    fontWeight: '600',
    marginLeft: 8,
  },
  optionsList: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    overflow: 'hidden',
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  selectedOptionItem: {
    backgroundColor: colors.primary + '10',
  },
  optionContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionFlag: {
    fontSize: 24,
    marginRight: 12,
  },
  optionTitle: {
    ...typography.body,
    fontWeight: '500',
  },
  optionSubtitle: {
    ...typography.caption,
    color: colors.text.secondary,
    marginLeft: 8,
  },
  infoCard: {
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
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