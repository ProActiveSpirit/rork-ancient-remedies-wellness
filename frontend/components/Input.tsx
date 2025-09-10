import React, { useState } from 'react';
import {
  StyleSheet,
  TextInput,
  View,
  Text,
  TextInputProps,
  ViewStyle,
  Animated
} from 'react-native';
import colors from '@/constants/colors';
import typography from '@/constants/typography';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  containerStyle?: ViewStyle;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  variant?: 'default' | 'outlined' | 'filled';
  size?: 'small' | 'medium' | 'large';
}

export default function Input({
  label,
  error,
  containerStyle,
  leftIcon,
  rightIcon,
  variant = 'default',
  size = 'medium',
  ...props
}: InputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [animatedValue] = useState(new Animated.Value(0));

  const handleFocus = (e: any) => {
    setIsFocused(true);
    Animated.timing(animatedValue, {
      toValue: 1,
      duration: 200,
      useNativeDriver: false,
    }).start();
    props.onFocus?.(e);
  };

  const handleBlur = (e: any) => {
    setIsFocused(false);
    Animated.timing(animatedValue, {
      toValue: 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
    props.onBlur?.(e);
  };

  const borderColor = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [error ? colors.accent.error : colors.border, colors.primary],
  });

  const shadowOpacity = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0.05, 0.15],
  });

  return (
    <View style={[styles.container, containerStyle]}>
      {label && (
        <Text style={[
          styles.label,
          styles[`${size}Label`],
          error && styles.labelError,
          isFocused && styles.labelFocused
        ]}>
          {label}
        </Text>
      )}
      <Animated.View style={[
        styles.inputContainer,
        styles[variant],
        styles[size],
        error ? styles.inputError : null,
        props.editable === false ? styles.inputDisabled : null,
        isFocused && styles.inputFocused,
        {
          borderColor,
          shadowOpacity,
        }
      ]}>
        {leftIcon && <View style={[styles.leftIcon, styles[`${size}Icon`]]}>{leftIcon}</View>}
        <TextInput
          style={[
            styles.input,
            styles[`${size}Input`],
            leftIcon ? styles.inputWithLeftIcon : null,
            rightIcon ? styles.inputWithRightIcon : null,
          ]}
          placeholderTextColor={colors.text.light}
          underlineColorAndroid="transparent"
          onFocus={handleFocus}
          onBlur={handleBlur}
          {...props}
        />
        {rightIcon && <View style={[styles.rightIcon, styles[`${size}Icon`]]}>{rightIcon}</View>}
      </Animated.View>
      {error && <Text style={[styles.errorText, styles[`${size}ErrorText`]]}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },

  // Label styles
  label: {
    ...typography.bodySmall,
    marginBottom: 8,
    fontWeight: '600',
    color: colors.text.primary,
    letterSpacing: 0.5,
  },
  labelError: {
    color: colors.accent.error,
  },
  labelFocused: {
    color: colors.primary,
  },

  // Size variants for labels
  smallLabel: {
    fontSize: 12,
    marginBottom: 6,
  },
  mediumLabel: {
    fontSize: 14,
    marginBottom: 8,
  },
  largeLabel: {
    fontSize: 16,
    marginBottom: 10,
  },

  // Input container base styles
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderRadius: 16,
    backgroundColor: colors.card,
    shadowColor: colors.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowRadius: 8,
    elevation: 3,
  },

  // Variant styles
  default: {
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  outlined: {
    borderColor: colors.primary,
    backgroundColor: 'transparent',
    borderWidth: 2,
  },
  filled: {
    borderColor: 'transparent',
    backgroundColor: colors.surface,
  },

  // Size variants for containers
  small: {
    borderRadius: 12,
    minHeight: 44,
  },
  medium: {
    borderRadius: 16,
    minHeight: 52,
  },
  large: {
    borderRadius: 20,
    minHeight: 60,
  },

  // State styles
  inputFocused: {
    borderWidth: 2,
    shadowRadius: 12,
    elevation: 6,
    transform: [{ scale: 1.01 }],
  },
  inputError: {
    borderColor: colors.accent.error,
    backgroundColor: `${colors.accent.error}08`,
  },
  inputDisabled: {
    backgroundColor: colors.surface,
    opacity: 0.6,
    borderColor: colors.border,
  },

  // Input text styles
  input: {
    ...typography.body,
    flex: 1,
    color: colors.text.primary,
    fontSize: 16,
  },
  inputWithLeftIcon: {
    paddingLeft: 8,
  },
  inputWithRightIcon: {
    paddingRight: 8,
  },

  // Size variants for input text
  smallInput: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    fontSize: 14,
  },
  mediumInput: {
    paddingVertical: 14,
    paddingHorizontal: 18,
    fontSize: 16,
  },
  largeInput: {
    paddingVertical: 18,
    paddingHorizontal: 22,
    fontSize: 18,
  },

  // Icon styles
  leftIcon: {
    paddingLeft: 18,
    paddingRight: 8,
  },
  rightIcon: {
    paddingRight: 18,
    paddingLeft: 8,
  },

  // Size variants for icons
  smallIcon: {
    paddingLeft: 14,
    paddingRight: 6,
  },
  mediumIcon: {
    paddingLeft: 18,
    paddingRight: 8,
  },
  largeIcon: {
    paddingLeft: 22,
    paddingRight: 10,
  },

  // Error text styles
  errorText: {
    ...typography.caption,
    color: colors.accent.error,
    marginTop: 6,
    marginLeft: 4,
    fontWeight: '500',
  },

  // Size variants for error text
  smallErrorText: {
    fontSize: 11,
    marginTop: 4,
  },
  mediumErrorText: {
    fontSize: 12,
    marginTop: 6,
  },
  largeErrorText: {
    fontSize: 13,
    marginTop: 8,
  },
});