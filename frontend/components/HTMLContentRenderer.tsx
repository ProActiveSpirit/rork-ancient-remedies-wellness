import React from 'react';
import { useWindowDimensions } from 'react-native';
import RenderHtml from 'react-native-render-html';
import colors from '@/constants/colors';
import typography from '@/constants/typography';

interface HTMLContentRendererProps {
  htmlContent: string;
  baseStyle?: any;
}

/**
 * HTMLContentRenderer Component
 *
 * Renders HTML content with proper styling that matches Shopify blog format.
 * Supports headings, paragraphs, lists, links, and other HTML elements.
 *
 * Fixed: Added safe typography handling to prevent "Cannot read property 'regular' of undefined" errors
 */
export default function HTMLContentRenderer({ htmlContent, baseStyle }: HTMLContentRendererProps) {
  const { width } = useWindowDimensions();

  // Clean and prepare HTML content
  const cleanHtml = htmlContent
    ?.replace(/&nbsp;/g, ' ')
    ?.replace(/\n\s*\n/g, '\n')
    ?.trim() || '';

  // Ensure typography object has the expected structure
  const safeTypography = {
    fontFamily: typography.fontFamily || {
      regular: 'System',
      medium: 'System',
      semiBold: 'System',
      bold: 'System',
    },
    fontSize: typography.fontSize || {
      h1: 28,
      h2: 24,
      h3: 20,
      h4: 18,
      body: 16,
      bodySmall: 14,
      caption: 14,
    },
    lineHeight: typography.lineHeight || {
      heading: 34,
      body: 24,
      caption: 18,
    },
  };

  // Custom styles for HTML elements to match Shopify blog styling
  const tagsStyles = {
    body: {
      fontFamily: safeTypography.fontFamily.regular,
      fontSize: safeTypography.fontSize.body,
      lineHeight: safeTypography.lineHeight.body,
      color: colors.text.primary,
      ...baseStyle,
    },
    h1: {
      fontFamily: safeTypography.fontFamily.bold,
      fontSize: safeTypography.fontSize.h1,
      lineHeight: safeTypography.lineHeight.heading,
      color: colors.text.primary,
      marginBottom: 16,
      marginTop: 24,
    },
    h2: {
      fontFamily: safeTypography.fontFamily.bold,
      fontSize: safeTypography.fontSize.h2,
      lineHeight: safeTypography.lineHeight.heading,
      color: colors.text.primary,
      marginBottom: 12,
      marginTop: 20,
    },
    h3: {
      fontFamily: safeTypography.fontFamily.semiBold,
      fontSize: safeTypography.fontSize.h3,
      lineHeight: safeTypography.lineHeight.heading,
      color: colors.text.primary,
      marginBottom: 10,
      marginTop: 16,
    },
    h4: {
      fontFamily: safeTypography.fontFamily.semiBold,
      fontSize: safeTypography.fontSize.h4,
      lineHeight: safeTypography.lineHeight.heading,
      color: colors.text.primary,
      marginBottom: 8,
      marginTop: 14,
    },
    h5: {
      fontFamily: safeTypography.fontFamily.semiBold,
      fontSize: safeTypography.fontSize.h4, // Use h4 size as fallback for h5
      lineHeight: safeTypography.lineHeight.heading,
      color: colors.text.primary,
      marginBottom: 6,
      marginTop: 12,
    },
    h6: {
      fontFamily: safeTypography.fontFamily.semiBold,
      fontSize: safeTypography.fontSize.bodySmall, // Use bodySmall size as fallback for h6
      lineHeight: safeTypography.lineHeight.heading,
      color: colors.text.primary,
      marginBottom: 4,
      marginTop: 10,
    },
    p: {
      fontFamily: safeTypography.fontFamily.regular,
      fontSize: safeTypography.fontSize.body,
      lineHeight: safeTypography.lineHeight.body,
      color: colors.text.primary,
      marginBottom: 16,
      textAlign: 'left',
    },
    strong: {
      fontFamily: safeTypography.fontFamily.bold,
      fontWeight: 'bold',
      color: colors.text.primary,
    },
    b: {
      fontFamily: safeTypography.fontFamily.bold,
      fontWeight: 'bold',
      color: colors.text.primary,
    },
    em: {
      fontFamily: safeTypography.fontFamily.regular,
      fontStyle: 'italic',
      color: colors.text.primary,
    },
    i: {
      fontFamily: safeTypography.fontFamily.regular,
      fontStyle: 'italic',
      color: colors.text.primary,
    },
    a: {
      color: colors.primary,
      textDecorationLine: 'underline',
      fontFamily: safeTypography.fontFamily.medium,
    },
    ul: {
      marginBottom: 16,
      paddingLeft: 0,
    },
    ol: {
      marginBottom: 16,
      paddingLeft: 0,
    },
    li: {
      fontFamily: safeTypography.fontFamily.regular,
      fontSize: safeTypography.fontSize.body,
      lineHeight: safeTypography.lineHeight.body,
      color: colors.text.primary,
      marginBottom: 8,
      paddingLeft: 8,
    },
    blockquote: {
      borderLeftWidth: 4,
      borderLeftColor: colors.primary,
      paddingLeft: 16,
      marginLeft: 0,
      marginRight: 0,
      marginBottom: 16,
      backgroundColor: colors.surface,
      padding: 16,
      borderRadius: 8,
    },
    code: {
      fontFamily: 'monospace',
      fontSize: safeTypography.fontSize.caption,
      backgroundColor: colors.surface,
      paddingHorizontal: 4,
      paddingVertical: 2,
      borderRadius: 4,
      color: colors.text.primary,
    },
    pre: {
      backgroundColor: colors.surface,
      padding: 16,
      borderRadius: 8,
      marginBottom: 16,
      overflow: 'scroll',
    },
  };

  // System fonts configuration with safe fallbacks
  const systemFonts = [
    safeTypography.fontFamily.regular,
    safeTypography.fontFamily.medium,
    safeTypography.fontFamily.semiBold,
    safeTypography.fontFamily.bold,
  ].filter(Boolean); // Remove any undefined values

  if (!cleanHtml) {
    return null;
  }

  return (
    <RenderHtml
      contentWidth={width - 32} // Account for padding
      source={{ html: cleanHtml }}
      tagsStyles={tagsStyles}
      systemFonts={systemFonts}
      defaultTextProps={{
        selectable: true,
      }}
      renderersProps={{
        img: {
          enableExperimentalPercentWidth: true,
        },
      }}
    />
  );
}
