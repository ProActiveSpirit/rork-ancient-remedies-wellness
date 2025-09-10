import React from 'react';
import { StyleSheet, View, Text, ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import colors from '@/constants/colors';

type AvatarProps = {
  source?: string;
  size?: number;
  name?: string;
  style?: ViewStyle;
  borderColor?: string;
};

export default function Avatar({
  source,
  size = 40,
  name,
  style,
  borderColor,
}: AvatarProps) {
  // Generate initials from name
  const getInitials = () => {
    if (!name) return '';
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  // Generate a consistent color based on name
  const getColorFromName = () => {
    if (!name) return colors.primary;
    
    const colorOptions = [
      '#5E8B7E', // primary
      '#E2A76F', // secondary
      '#55B99E', // success
      '#F0C05A', // warning
      '#74B9FF', // info
    ];
    
    const charCodeSum = name.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
    return colorOptions[charCodeSum % colorOptions.length];
  };

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderColor: borderColor || colors.border,
          backgroundColor: source ? 'transparent' : getColorFromName(),
        },
        style,
      ]}
    >
      {source ? (
        <Image
          source={{ uri: source }}
          style={styles.image}
          contentFit="cover"
          transition={200}
        />
      ) : (
        <Text
          style={[
            styles.initials,
            {
              fontSize: size * 0.4,
            },
          ]}
        >
          {getInitials()}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 1,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  initials: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});