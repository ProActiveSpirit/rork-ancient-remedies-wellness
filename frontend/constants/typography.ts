import { StyleSheet } from 'react-native';
import colors from './colors';

// Font family configuration
export const fontFamily = {
  regular: 'System',
  medium: 'System',
  semiBold: 'System',
  bold: 'System',
};

// Base font sizes for medium setting
const baseFontSizes = {
  h1: 28,
  h2: 24,
  h3: 20,
  h4: 18,
  body: 16,
  bodySmall: 14,
  caption: 14,
  button: 16,
};

// Base line heights
const baseLineHeights = {
  heading: 1.2,
  body: 1.5,
  caption: 1.4,
};

// Font size multipliers for different settings
const fontSizeMultipliers = {
  small: 0.875,    // 87.5% of base size
  medium: 1.0,     // 100% of base size
  large: 1.125,    // 112.5% of base size
  'extra-large': 1.25, // 125% of base size
};

// Create dynamic typography based on font size setting
export const createTypography = (fontSize: 'small' | 'medium' | 'large' | 'extra-large' = 'medium') => {
  const multiplier = fontSizeMultipliers[fontSize];

  const styles = StyleSheet.create({
    h1: {
      fontSize: Math.round(baseFontSizes.h1 * multiplier),
      fontWeight: '700',
      color: colors.text.primary,
      letterSpacing: 0.3,
    },
    h2: {
      fontSize: Math.round(baseFontSizes.h2 * multiplier),
      fontWeight: '600',
      color: colors.text.primary,
      letterSpacing: 0.2,
    },
    h3: {
      fontSize: Math.round(baseFontSizes.h3 * multiplier),
      fontWeight: '600',
      color: colors.text.primary,
      letterSpacing: 0.1,
    },
    h4: {
      fontSize: Math.round(baseFontSizes.h4 * multiplier),
      fontWeight: '600',
      color: colors.text.primary,
    },
    body: {
      fontSize: Math.round(baseFontSizes.body * multiplier),
      fontWeight: '400',
      color: colors.text.primary,
      lineHeight: Math.round(24 * multiplier),
    },
    bodySmall: {
      fontSize: Math.round(baseFontSizes.bodySmall * multiplier),
      fontWeight: '400',
      color: colors.text.secondary,
      lineHeight: Math.round(20 * multiplier),
    },
    caption: {
      fontSize: Math.round(baseFontSizes.caption * multiplier),
      fontWeight: '400',
      color: colors.text.secondary,
    },
    button: {
      fontSize: Math.round(baseFontSizes.button * multiplier),
      fontWeight: '600',
      letterSpacing: 0.5,
    },
  });

  // Add the missing properties that HTMLContentRenderer expects
  return {
    ...styles,
    fontFamily,
    fontSize: {
      h1: Math.round(baseFontSizes.h1 * multiplier),
      h2: Math.round(baseFontSizes.h2 * multiplier),
      h3: Math.round(baseFontSizes.h3 * multiplier),
      h4: Math.round(baseFontSizes.h4 * multiplier),
      body: Math.round(baseFontSizes.body * multiplier),
      bodySmall: Math.round(baseFontSizes.bodySmall * multiplier),
      caption: Math.round(baseFontSizes.caption * multiplier),
      button: Math.round(baseFontSizes.button * multiplier),
    },
    lineHeight: {
      heading: Math.round(baseFontSizes.h1 * multiplier * baseLineHeights.heading),
      body: Math.round(baseFontSizes.body * multiplier * baseLineHeights.body),
      caption: Math.round(baseFontSizes.caption * multiplier * baseLineHeights.caption),
    },
  };
};

// Default typography (medium size)
const defaultTypography = createTypography('medium');

// Export individual properties for backward compatibility
export const { fontFamily: defaultFontFamily, fontSize: defaultFontSize, lineHeight: defaultLineHeight } = defaultTypography;

export default defaultTypography;