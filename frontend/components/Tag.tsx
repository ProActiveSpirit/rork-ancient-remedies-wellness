import React from 'react';
import { StyleSheet, Text, View, ViewStyle, TextStyle } from 'react-native';
import colors from '@/constants/colors';

type TagProps = {
  label: string;
  color?: string;
  backgroundColor?: string;
  style?: ViewStyle;
  textStyle?: TextStyle;
  size?: 'small' | 'medium' | 'large';
};

export default function Tag({
  label,
  color = colors.text.primary,
  backgroundColor = colors.surface,
  style,
  textStyle,
  size = 'medium',
}: TagProps) {
  return (
    <View
      style={[
        styles.container,
        styles[size],
        { backgroundColor },
        style,
      ]}
    >
      <Text
        style={[
          styles.text,
          styles[`${size}Text`],
          { color },
          textStyle,
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 100,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontWeight: '500',
  },
  // Sizes
  small: {
    paddingVertical: 4,
  },
  medium: {
    paddingVertical: 6,
  },
  large: {
    paddingVertical: 8,
  },
  // Text sizes
  smallText: {
    fontSize: 10,
  },
  mediumText: {
    fontSize: 12,
  },
  largeText: {
    fontSize: 14,
  },
});