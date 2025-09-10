import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  Animated,
  Dimensions,
  StyleSheet,
  StatusBar,
  Platform,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { 
  CheckCircle, 
  AlertCircle, 
  XCircle, 
  Info, 
  ShoppingCart,
  Download,
  Heart,
  Star,
  Gift,
  Zap
} from 'lucide-react-native';
import { colors, typography, spacing } from '../../constants/theme';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export type AlertType = 'success' | 'error' | 'warning' | 'info' | 'cart' | 'download' | 'favorite' | 'rating' | 'gift' | 'premium';

export interface AlertButton {
  text: string;
  onPress: () => void;
  style?: 'default' | 'cancel' | 'destructive' | 'primary';
}

export interface CustomAlertProps {
  visible: boolean;
  type?: AlertType;
  title: string;
  message?: string;
  buttons?: AlertButton[];
  onClose?: () => void;
  autoClose?: boolean;
  autoCloseDelay?: number;
  icon?: React.ReactNode;
  showCloseButton?: boolean;
}

const getAlertConfig = (type: AlertType) => {
  switch (type) {
    case 'success':
      return {
        icon: CheckCircle,
        color: colors.accent.success,
        backgroundColor: `${colors.accent.success}15`,
        borderColor: `${colors.accent.success}30`,
      };
    case 'error':
      return {
        icon: XCircle,
        color: colors.accent.error,
        backgroundColor: `${colors.accent.error}15`,
        borderColor: `${colors.accent.error}30`,
      };
    case 'warning':
      return {
        icon: AlertCircle,
        color: colors.accent.warning,
        backgroundColor: `${colors.accent.warning}15`,
        borderColor: `${colors.accent.warning}30`,
      };
    case 'info':
      return {
        icon: Info,
        color: colors.primary,
        backgroundColor: `${colors.primary}15`,
        borderColor: `${colors.primary}30`,
      };
    case 'cart':
      return {
        icon: ShoppingCart,
        color: colors.accent.success,
        backgroundColor: `${colors.accent.success}15`,
        borderColor: `${colors.accent.success}30`,
      };
    case 'download':
      return {
        icon: Download,
        color: colors.primary,
        backgroundColor: `${colors.primary}15`,
        borderColor: `${colors.primary}30`,
      };
    case 'favorite':
      return {
        icon: Heart,
        color: colors.accent.error,
        backgroundColor: `${colors.accent.error}15`,
        borderColor: `${colors.accent.error}30`,
      };
    case 'rating':
      return {
        icon: Star,
        color: colors.accent.warning,
        backgroundColor: `${colors.accent.warning}15`,
        borderColor: `${colors.accent.warning}30`,
      };
    case 'gift':
      return {
        icon: Gift,
        color: colors.accent.success,
        backgroundColor: `${colors.accent.success}15`,
        borderColor: `${colors.accent.success}30`,
      };
    case 'premium':
      return {
        icon: Zap,
        color: colors.accent.warning,
        backgroundColor: `${colors.accent.warning}15`,
        borderColor: `${colors.accent.warning}30`,
      };
    default:
      return {
        icon: Info,
        color: colors.primary,
        backgroundColor: `${colors.primary}15`,
        borderColor: `${colors.primary}30`,
      };
  }
};

export const CustomAlert: React.FC<CustomAlertProps> = ({
  visible,
  type = 'info',
  title,
  message,
  buttons = [],
  onClose,
  autoClose = false,
  autoCloseDelay = 3000,
  icon,
  showCloseButton = true,
}) => {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  const config = getAlertConfig(type);
  const IconComponent = config.icon;

  useEffect(() => {
    if (visible) {
      // Show animation
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          useNativeDriver: true,
          tension: 100,
          friction: 8,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.spring(slideAnim, {
          toValue: 0,
          useNativeDriver: true,
          tension: 100,
          friction: 8,
        }),
      ]).start();

      // Auto close
      if (autoClose) {
        const timer = setTimeout(() => {
          handleClose();
        }, autoCloseDelay);
        return () => clearTimeout(timer);
      }
    } else {
      // Hide animation
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 0,
          useNativeDriver: true,
          tension: 100,
          friction: 8,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.spring(slideAnim, {
          toValue: 50,
          useNativeDriver: true,
          tension: 100,
          friction: 8,
        }),
      ]).start();
    }
  }, [visible]);

  const handleClose = () => {
    onClose?.();
  };

  const handleButtonPress = (button: AlertButton) => {
    button.onPress();
    if (button.style !== 'cancel') {
      handleClose();
    }
  };

  const getButtonStyle = (buttonStyle: AlertButton['style']) => {
    switch (buttonStyle) {
      case 'primary':
        return {
          backgroundColor: colors.primary,
          borderColor: colors.primary,
        };
      case 'destructive':
        return {
          backgroundColor: colors.accent.error,
          borderColor: colors.accent.error,
        };
      case 'cancel':
        return {
          backgroundColor: 'transparent',
          borderColor: colors.border,
        };
      default:
        return {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        };
    }
  };

  const getButtonTextStyle = (buttonStyle: AlertButton['style']) => {
    switch (buttonStyle) {
      case 'primary':
      case 'destructive':
        return { color: colors.background };
      case 'cancel':
        return { color: colors.text.secondary };
      default:
        return { color: colors.text.primary };
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={handleClose}
    >
      <StatusBar backgroundColor="rgba(0,0,0,0.5)" barStyle="light-content" />
      
      {/* Backdrop */}
      <Animated.View 
        style={[
          styles.backdrop,
          { opacity: opacityAnim }
        ]}
      >
        <BlurView intensity={20} style={StyleSheet.absoluteFill} />
      </Animated.View>

      {/* Alert Container */}
      <View style={styles.container}>
        <Animated.View
          style={[
            styles.alertContainer,
            {
              backgroundColor: config.backgroundColor,
              borderColor: config.borderColor,
              transform: [
                { scale: scaleAnim },
                { translateY: slideAnim }
              ],
              opacity: opacityAnim,
            },
          ]}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.iconContainer}>
              {icon || <IconComponent size={32} color={config.color} />}
            </View>
            
            {showCloseButton && (
              <TouchableOpacity
                style={styles.closeButton}
                onPress={handleClose}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <XCircle size={20} color={colors.text.secondary} />
              </TouchableOpacity>
            )}
          </View>

          {/* Content */}
          <View style={styles.content}>
            <Text style={[styles.title, { color: config.color }]}>
              {title}
            </Text>
            
            {message && (
              <Text style={styles.message}>
                {message}
              </Text>
            )}
          </View>

          {/* Buttons */}
          {buttons.length > 0 && (
            <View style={styles.buttonContainer}>
              {buttons.map((button, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.button,
                    getButtonStyle(button.style),
                    buttons.length === 1 && styles.singleButton,
                  ]}
                  onPress={() => handleButtonPress(button)}
                  activeOpacity={0.8}
                >
                  <Text style={[
                    styles.buttonText,
                    getButtonTextStyle(button.style)
                  ]}>
                    {button.text}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  alertContainer: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 20,
    borderWidth: 1,
    backgroundColor: colors.background,
    shadowColor: colors.text.primary,
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingTop: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  closeButton: {
    padding: spacing.xs,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  title: {
    ...typography.h2,
    fontWeight: '700',
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  message: {
    ...typography.body,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  buttonContainer: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    gap: spacing.sm,
  },
  button: {
    flex: 1,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  singleButton: {
    flex: 1,
  },
  buttonText: {
    ...typography.button,
    fontWeight: '600',
  },
});

export default CustomAlert;
