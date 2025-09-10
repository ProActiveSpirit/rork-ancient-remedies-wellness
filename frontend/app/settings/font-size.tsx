import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, SafeAreaView } from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { ArrowLeft, Type } from 'lucide-react-native';
import colors from '@/constants/colors';
import typography from '@/constants/typography';
import { useSettingsStore, FontSize } from '@/hooks/useSettingsStore';
import { useDynamicTypography } from '@/hooks/useDynamicTypography';

export default function FontSizeScreen() {
  const router = useRouter();
  const { fontSize, setFontSize } = useSettingsStore();
  const dynamicTypography = useDynamicTypography();

  const fontSizeOptions = [
    {
      key: 'small' as FontSize,
      title: 'Small',
      description: 'Compact text...',
      size: 14,
      previewText: 'Sample text at small size',
    },
    {
      key: 'medium' as FontSize,
      title: 'Medium',
      description: 'Standard size',
      size: 16,
      previewText: 'Sample text at medium size',
    },
    {
      key: 'large' as FontSize,
      title: 'Large',
      description: 'Easier to read',
      size: 18,
      previewText: 'Sample text at large size',
    },
    {
      key: 'extra-large' as FontSize,
      title: 'Extra Large',
      description: 'Maximum readability',
      size: 20,
      previewText: 'Sample text at extra large size',
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen 
        options={{
          title: 'Font Size',
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()}>
              <ArrowLeft size={24} color={colors.text.primary} />
            </TouchableOpacity>
          ),
        }} 
      />

      <View style={styles.content}>
        <Text style={[styles.description, dynamicTypography.body]}>
          Choose the text size that works best for your reading comfort.
        </Text>

        <View style={styles.sizeOptions}>
          {fontSizeOptions.map((option) => (
            <TouchableOpacity
              key={option.key}
              style={[
                styles.sizeOption,
                fontSize === option.key && styles.selectedSizeOption,
              ]}
              onPress={() => setFontSize(option.key)}
            >
              <View style={styles.sizeHeader}>
                <View style={styles.sizeIcon}>
                  <Type size={24} color={colors.primary} />
                </View>
                <View style={styles.sizeText}>
                  <Text style={[styles.sizeTitle, dynamicTypography.body]}>{option.title}</Text>
                  <Text style={[styles.sizeDescription, dynamicTypography.caption]}>{option.description}</Text>
                </View>
                {fontSize === option.key && (
                  <View style={styles.selectedIndicator}>
                    <View style={styles.selectedDot} />
                  </View>
                )}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Live Preview Section */}
        <View style={styles.previewSection}>
          <Text style={[styles.previewTitle, dynamicTypography.h3]}>Preview</Text>
          <View style={styles.previewCard}>
            <Text style={[styles.previewHeading, dynamicTypography.h2]}>Sample Heading</Text>
            <Text style={[styles.previewBody, dynamicTypography.body]}>
              This is how the text will appear throughout the app with your selected font size. 
              The preview updates in real-time as you change the setting.
            </Text>
            <Text style={[styles.previewCaption, dynamicTypography.caption]}>
              This is smaller caption text
            </Text>
          </View>
        </View>

        {/* <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Font Size Guidelines</Text>
          <Text style={styles.infoText}>
            • Small: Good for reading in bright light or when you need to see more content{'\n'}
            • Medium: Balanced readability for most situations{'\n'}
            • Large: Better for reading in low light or for users with vision difficulties{'\n'}
            • Extra Large: Maximum accessibility for users with visual impairments
          </Text>
        </View>

        <View style={styles.accessibilityCard}>
          <Text style={styles.accessibilityTitle}>Accessibility</Text>
          <Text style={styles.accessibilityText}>
            These font size options help make Ancient Remedies more accessible to users with different visual needs. 
            The changes will apply throughout the app.
          </Text>
        </View> */}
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
    color: colors.text.secondary,
    marginBottom: 24,
    lineHeight: 22,
  },
  sizeOptions: {
    marginBottom: 24,
  },
  sizeOption: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedSizeOption: {
    borderColor: colors.primary,
  },
  sizeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sizeIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  sizeText: {
    flex: 1,
  },
  sizeTitle: {
    fontWeight: '600',
    marginBottom: 4,
  },
  sizeDescription: {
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
  sizePreview: {
    padding: 8,
    color: colors.text.secondary,
  },
  previewText: {
    color: colors.text.primary,
    fontWeight: '500',
    marginBottom: 8,
  },
  previewSubtext: {
    color: colors.text.secondary,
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
    fontWeight: '600',
    marginBottom: 8,
  },
  infoText: {
    color: colors.text.secondary,
    lineHeight: 18,
  },
  accessibilityCard: {
    backgroundColor: colors.primary + '10',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.primary + '20',
  },
  accessibilityTitle: {
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 8,
  },
  accessibilityText: {
    color: colors.text.secondary,
    lineHeight: 18,
  },
  previewSection: {
    marginBottom: 24,
  },
  previewTitle: {
    fontWeight: '600',
    marginBottom: 16,
  },
  previewCard: {
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  previewHeading: {
    fontWeight: '600',
    marginBottom: 8,
  },
  previewBody: {
    marginBottom: 8,
  },
  previewCaption: {
    // No additional styles needed
  },
}); 