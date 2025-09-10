import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import colors from '@/constants/colors';

type ProgressBarProps = {
  progress: number; // 0 to 1
  height?: number;
  backgroundColor?: string;
  progressColor?: string;
  style?: ViewStyle;
  animated?: boolean;
};

export default function ProgressBar({
  progress,
  height = 8,
  backgroundColor = colors.surface,
  progressColor = colors.primary,
  style,
  animated = true,
}: ProgressBarProps) {
  // Ensure progress is between 0 and 1
  const clampedProgress = Math.min(Math.max(progress, 0), 1);
  
  return (
    <View style={[styles.container, { height }, style]}>
      <View 
        style={[
          styles.progress, 
          { 
            width: `${clampedProgress * 100}%`,
            backgroundColor: progressColor,
            transition: animated ? 'width 0.3s ease-in-out' : 'none',
          }
        ]} 
      />
      <View style={[StyleSheet.absoluteFill, { backgroundColor, zIndex: -1 }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 4,
    overflow: 'hidden',
    width: '100%',
  },
  progress: {
    height: '100%',
    borderRadius: 4,
  },
});