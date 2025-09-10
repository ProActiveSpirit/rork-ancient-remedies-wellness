import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  Linking,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  Moon,
  Sun,
  Globe,
  HelpCircle,
  Mail,
  Phone,
  MessageCircle,
  Shield,
  FileText,
  Star,
  ChevronRight,
  Settings as SettingsIcon,
} from 'lucide-react-native';
import colors from '@/constants/colors';
import typography from '@/constants/typography';
import { useSettingsStore } from '@/hooks/useSettingsStore';
import ModernHeader from '@/components/ModernHeader';

export default function SettingsScreen() {
  const router = useRouter();
  const { 
    theme, 
    setTheme, 
    fontSize, 
    setFontSize, 
    region, 
    setRegion, 
    language, 
    setLanguage 
  } = useSettingsStore();

  const [isDarkMode, setIsDarkMode] = useState(theme === 'dark');

  useEffect(() => {
    setIsDarkMode(theme === 'dark');
  }, [theme]);

  const handleThemeToggle = (value: boolean) => {
    setIsDarkMode(value);
    setTheme(value ? 'dark' : 'light');
  };

  const handleContactSupport = () => {
    Alert.alert(
      'Contact Support',
      'How would you like to contact us?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Email', 
          onPress: () => Linking.openURL('mailto:support@ancientremedies.com') 
        },
        { 
          text: 'Phone', 
          onPress: () => Linking.openURL('tel:+1-800-ANCIENT') 
        },
      ]
    );
  };

  const handleRateApp = () => {
    const storeUrl = Platform.select({
      ios: 'https://apps.apple.com/app/ancient-remedies/id123456789',
      android: 'https://play.google.com/store/apps/details?id=com.rork.ancientremedies',
    });
    
    if (storeUrl) {
      Linking.openURL(storeUrl);
    }
  };

  const handlePrivacyPolicy = () => {
    Linking.openURL('https://ancientremedies.com/privacy-policy');
  };

  const handleTermsOfService = () => {
    Linking.openURL('https://ancientremedies.com/terms-of-service');
  };

  const handleFAQ = () => {
    router.push('/faq');
  };

  const renderSettingItem = (
    icon: React.ReactNode,
    title: string,
    subtitle?: string,
    onPress?: () => void,
    rightComponent?: React.ReactNode
  ) => (
    <TouchableOpacity
      style={styles.settingItem}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={styles.settingLeft}>
        <View style={styles.iconContainer}>
          {icon}
        </View>
        <View style={styles.settingText}>
          <Text style={styles.settingTitle}>{title}</Text>
          {subtitle && (
            <Text style={styles.settingSubtitle}>{subtitle}</Text>
          )}
        </View>
      </View>
      <View style={styles.settingRight}>
        {rightComponent || (onPress && <ChevronRight size={20} color={colors.text.secondary} />)}
      </View>
    </TouchableOpacity>
  );

  const renderSection = (title: string, children: React.ReactNode) => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionContent}>
        {children}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <ModernHeader
        title="Settings & Support"
        leftAction={{
          icon: <ArrowLeft size={24} color={colors.text.primary} />,
          onPress: () => router.back(),
        }}
      />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Appearance Settings */}
        {renderSection('Appearance', (
          <>
            {renderSettingItem(
              isDarkMode ? <Moon size={20} color={colors.primary} /> : <Sun size={20} color={colors.primary} />,
              'Dark Mode',
              isDarkMode ? 'Dark theme enabled' : 'Light theme enabled',
              undefined,
              <Switch
                value={isDarkMode}
                onValueChange={handleThemeToggle}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={isDarkMode ? '#FFFFFF' : colors.surface}
              />
            )}
            {renderSettingItem(
              <SettingsIcon size={20} color={colors.primary} />,
              'Font Size',
              `Current: ${fontSize}`,
              () => {
                Alert.alert(
                  'Font Size',
                  'Choose your preferred font size',
                  [
                    { text: 'Small', onPress: () => setFontSize('small') },
                    { text: 'Medium', onPress: () => setFontSize('medium') },
                    { text: 'Large', onPress: () => setFontSize('large') },
                    { text: 'Cancel', style: 'cancel' },
                  ]
                );
              }
            )}
          </>
        ))}

        {/* Region & Language */}
        {renderSection('Region & Language', (
          <>
            {renderSettingItem(
              <Globe size={20} color={colors.primary} />,
              'Region',
              `Current: ${region}`,
              () => {
                Alert.alert(
                  'Select Region',
                  'Choose your region',
                  [
                    { text: 'United States', onPress: () => setRegion('US') },
                    { text: 'Canada', onPress: () => setRegion('CA') },
                    { text: 'United Kingdom', onPress: () => setRegion('UK') },
                    { text: 'Australia', onPress: () => setRegion('AU') },
                    { text: 'Cancel', style: 'cancel' },
                  ]
                );
              }
            )}
            {renderSettingItem(
              <Globe size={20} color={colors.primary} />,
              'Language',
              `Current: ${language}`,
              () => {
                Alert.alert(
                  'Select Language',
                  'Choose your language',
                  [
                    { text: 'English', onPress: () => setLanguage('en') },
                    { text: 'Spanish', onPress: () => setLanguage('es') },
                    { text: 'French', onPress: () => setLanguage('fr') },
                    { text: 'Cancel', style: 'cancel' },
                  ]
                );
              }
            )}
          </>
        ))}

        {/* Support */}
        {renderSection('Support', (
          <>
            {renderSettingItem(
              <HelpCircle size={20} color={colors.primary} />,
              'FAQ',
              'Frequently asked questions',
              handleFAQ
            )}
            {renderSettingItem(
              <MessageCircle size={20} color={colors.primary} />,
              'Contact Support',
              'Get help from our team',
              handleContactSupport
            )}
            {renderSettingItem(
              <Mail size={20} color={colors.primary} />,
              'Email Support',
              'support@ancientremedies.com',
              () => Linking.openURL('mailto:support@ancientremedies.com')
            )}
            {renderSettingItem(
              <Phone size={20} color={colors.primary} />,
              'Phone Support',
              '1-800-ANCIENT',
              () => Linking.openURL('tel:+1-800-ANCIENT')
            )}
          </>
        ))}

        {/* Legal & About */}
        {renderSection('Legal & About', (
          <>
            {renderSettingItem(
              <Shield size={20} color={colors.primary} />,
              'Privacy Policy',
              'How we protect your data',
              handlePrivacyPolicy
            )}
            {renderSettingItem(
              <FileText size={20} color={colors.primary} />,
              'Terms of Service',
              'Terms and conditions',
              handleTermsOfService
            )}
            {renderSettingItem(
              <Star size={20} color={colors.primary} />,
              'Rate the App',
              'Help us improve',
              handleRateApp
            )}
          </>
        ))}

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={styles.appName}>Ancient Remedies</Text>
          <Text style={styles.appVersion}>Version 1.0.3</Text>
          <Text style={styles.appCopyright}>© 2024 Ancient Remedies. All rights reserved.</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.text.primary,
    marginBottom: 16,
    fontWeight: '600',
  },
  sectionContent: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    overflow: 'hidden',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary + '15',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  settingText: {
    flex: 1,
  },
  settingTitle: {
    ...typography.body,
    color: colors.text.primary,
    fontWeight: '500',
    marginBottom: 2,
  },
  settingSubtitle: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  settingRight: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  appInfo: {
    alignItems: 'center',
    paddingVertical: 32,
    marginBottom: 32,
  },
  appName: {
    ...typography.h2,
    color: colors.text.primary,
    fontWeight: '700',
    marginBottom: 8,
  },
  appVersion: {
    ...typography.body,
    color: colors.text.secondary,
    marginBottom: 4,
  },
  appCopyright: {
    ...typography.caption,
    color: colors.text.light,
    textAlign: 'center',
  },
});
