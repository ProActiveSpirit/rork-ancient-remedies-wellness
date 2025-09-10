import React, { useState, useRef } from 'react';
import {
  StyleSheet,
  TextInput,
  View,
  Text,
  TouchableOpacity,
  Animated,
  TextInputProps,
  ViewStyle,
} from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';
import colors from '@/constants/colors';
import typography from '@/constants/typography';

interface EnhancedTextInputProps extends TextInputProps {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  containerStyle?: ViewStyle;
  variant?: 'default' | 'outlined' | 'filled' | 'underlined';
  size?: 'small' | 'medium' | 'large';
  showPasswordToggle?: boolean;
  required?: boolean;
  success?: boolean;
}

export default function EnhancedTextInput({
  label,
  error,
  helperText,
  leftIcon,
  rightIcon,
  containerStyle,
  variant = 'default',
  size = 'medium',
  showPasswordToggle = false,
  required = false,
  success = false,
  secureTextEntry,
  ...props
}: EnhancedTextInputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [animatedValue] = useState(new Animated.Value(0));
  const inputRef = useRef<TextInput>(null);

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

  const getBorderColor = () => {
    if (error) return colors.accent.error;
    if (success) return colors.accent.success;
    if (isFocused) return colors.primary;
    return colors.border;
  };

  const getBackgroundColor = () => {
    switch (variant) {
      case 'filled':
        return colors.surface;
      case 'outlined':
        return 'transparent';
      case 'underlined':
        return 'transparent';
      default:
        return colors.card;
    }
  };

  const borderColor = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [getBorderColor(), colors.primary],
  });

  const shadowOpacity = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0.05, 0.15],
  });

  const scale = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.02],
  });

  const renderPasswordToggle = () => {
    if (!showPasswordToggle) return null;
    
    return (
      <TouchableOpacity
        onPress={() => setIsPasswordVisible(!isPasswordVisible)}
        style={styles.passwordToggle}
      >
        {isPasswordVisible ? (
          <EyeOff size={20} color={colors.text.secondary} />
        ) : (
          <Eye size={20} color={colors.text.secondary} />
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, containerStyle]}>
      {label && (
        <View style={styles.labelContainer}>
          <Text style={[
            styles.label,
            styles[`${size}Label`],
            error && styles.labelError,
            success && styles.labelSuccess,
            isFocused && styles.labelFocused
          ]}>
            {label}
            {required && <Text style={styles.required}> *</Text>}
          </Text>
        </View>
      )}
      
      <Animated.View style={[
        styles.inputContainer,
        styles[variant],
        styles[size],
        {
          borderColor: variant !== 'underlined' ? borderColor : 'transparent',
          backgroundColor: getBackgroundColor(),
          shadowOpacity: variant !== 'underlined' ? shadowOpacity : 0,
          transform: [{ scale }],
        },
        error && styles.inputError,
        success && styles.inputSuccess,
        props.editable === false && styles.inputDisabled,
        isFocused && styles.inputFocused,
      ]}>
        {leftIcon && (
          <View style={[styles.leftIcon, styles[`${size}Icon`]]}>
            {leftIcon}
          </View>
        )}
        
        <TextInput
          ref={inputRef}
          style={[
            styles.input,
            styles[`${size}Input`],
            leftIcon ? styles.inputWithLeftIcon : null,
            (rightIcon || showPasswordToggle) ? styles.inputWithRightIcon : null,
            variant === 'underlined' && styles.underlinedInput,
          ]}
          placeholderTextColor={colors.text.light}
          onFocus={handleFocus}
          onBlur={handleBlur}
          secureTextEntry={showPasswordToggle ? !isPasswordVisible : secureTextEntry}
          {...props}
        />
        
        {showPasswordToggle && renderPasswordToggle()}
        {rightIcon && !showPasswordToggle && (
          <View style={[styles.rightIcon, styles[`${size}Icon`]]}>
            {rightIcon}
          </View>
        )}
      </Animated.View>
      
      {variant === 'underlined' && (
        <Animated.View style={[
          styles.underline,
          {
            backgroundColor: borderColor,
            transform: [{ scaleX: isFocused ? 1 : 0 }],
          }
        ]} />
      )}
      
      {(error || helperText) && (
        <View style={styles.helperContainer}>
          <Text style={[
            styles.helperText,
            styles[`${size}HelperText`],
            error && styles.errorText,
            success && styles.successText,
          ]}>
            {error || helperText}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  
  // Label styles
  labelContainer: {
    marginBottom: 8,
  },
  label: {
    ...typography.bodySmall,
    fontWeight: '600',
    color: colors.text.primary,
    letterSpacing: 0.5,
  },
  labelError: {
    color: colors.accent.error,
  },
  labelSuccess: {
    color: colors.accent.success,
  },
  labelFocused: {
    color: colors.primary,
  },
  required: {
    color: colors.accent.error,
  },
  
  // Size variants for labels
  smallLabel: {
    fontSize: 12,
  },
  mediumLabel: {
    fontSize: 14,
  },
  largeLabel: {
    fontSize: 16,
  },
  
  // Input container base styles
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderRadius: 16,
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
  underlined: {
    borderColor: 'transparent',
    backgroundColor: 'transparent',
    borderRadius: 0,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    shadowOpacity: 0,
    elevation: 0,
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
    shadowRadius: 12,
    elevation: 6,
  },
  inputError: {
    borderColor: colors.accent.error,
    backgroundColor: `${colors.accent.error}08`,
  },
  inputSuccess: {
    borderColor: colors.accent.success,
    backgroundColor: `${colors.accent.success}08`,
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
  },
  inputWithLeftIcon: {
    paddingLeft: 8,
  },
  inputWithRightIcon: {
    paddingRight: 8,
  },
  underlinedInput: {
    paddingHorizontal: 0,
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
  passwordToggle: {
    paddingRight: 18,
    paddingLeft: 8,
    paddingVertical: 4,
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
  
  // Underline for underlined variant
  underline: {
    height: 2,
    backgroundColor: colors.primary,
    marginTop: -1,
  },
  
  // Helper text styles
  helperContainer: {
    marginTop: 6,
    marginLeft: 4,
  },
  helperText: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  errorText: {
    color: colors.accent.error,
    fontWeight: '500',
  },
  successText: {
    color: colors.accent.success,
    fontWeight: '500',
  },
  
  // Size variants for helper text
  smallHelperText: {
    fontSize: 11,
  },
  mediumHelperText: {
    fontSize: 12,
  },
  largeHelperText: {
    fontSize: 13,
  },
});
