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
import { LinearGradient } from 'expo-linear-gradient';
import {
  CheckCircle,
  XCircle,
  AlertTriangle,
  Info,
  X,
  ShoppingCart,
  Heart,
  Star,
  Gift,
} from 'lucide-react-native';
import colors from '../constants/colors';
import typography from '../constants/typography';

const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export interface AlertButton {
  text: string;
  onPress?: () => void;
  style?: 'default' | 'cancel' | 'destructive' | 'primary';
}

export interface CustomAlertProps {
  visible: boolean;
  title: string;
  message: string;
  type?: 'success' | 'error' | 'warning' | 'info' | 'cart' | 'heart' | 'star' | 'gift';
  buttons?: AlertButton[];
  onClose?: () => void;
  autoClose?: boolean;
  autoCloseDelay?: number;
  showCloseButton?: boolean;
  customIcon?: React.ReactNode;
}

const CustomAlert: React.FC<CustomAlertProps> = ({
  visible,
  title,
  message,
  type = 'info',
  buttons = [],
  onClose,
  autoClose = false,
  autoCloseDelay = 3000,
  showCloseButton = true,
  customIcon,
}) => {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    if (visible) {
      // Entrance animation
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 100,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.spring(slideAnim, {
          toValue: 0,
          tension: 100,
          friction: 8,
          useNativeDriver: true,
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
      // Reset animations
      scaleAnim.setValue(0);
      opacityAnim.setValue(0);
      slideAnim.setValue(50);
    }
  }, [visible]);

  const handleClose = () => {
    // Exit animation
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 0,
        tension: 100,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onClose?.();
    });
  };

  const getAlertConfig = () => {
    switch (type) {
      case 'success':
        return {
          icon: <CheckCircle size={32} color="#10B981" />,
          gradient: ['#10B981', '#059669'],
          borderColor: '#10B981',
          iconBg: '#ECFDF5',
        };
      case 'error':
        return {
          icon: <XCircle size={32} color="#EF4444" />,
          gradient: ['#EF4444', '#DC2626'],
          borderColor: '#EF4444',
          iconBg: '#FEF2F2',
        };
      case 'warning':
        return {
          icon: <AlertTriangle size={32} color="#F59E0B" />,
          gradient: ['#F59E0B', '#D97706'],
          borderColor: '#F59E0B',
          iconBg: '#FFFBEB',
        };
      case 'cart':
        return {
          icon: <ShoppingCart size={32} color="#8B5CF6" />,
          gradient: ['#8B5CF6', '#7C3AED'],
          borderColor: '#8B5CF6',
          iconBg: '#F3F4F6',
        };
      case 'heart':
        return {
          icon: <Heart size={32} color="#EC4899" />,
          gradient: ['#EC4899', '#DB2777'],
          borderColor: '#EC4899',
          iconBg: '#FDF2F8',
        };
      case 'star':
        return {
          icon: <Star size={32} color="#F59E0B" />,
          gradient: ['#F59E0B', '#D97706'],
          borderColor: '#F59E0B',
          iconBg: '#FFFBEB',
        };
      case 'gift':
        return {
          icon: <Gift size={32} color="#10B981" />,
          gradient: ['#10B981', '#059669'],
          borderColor: '#10B981',
          iconBg: '#ECFDF5',
        };
      default:
        return {
          icon: <Info size={32} color="#3B82F6" />,
          gradient: ['#3B82F6', '#2563EB'],
          borderColor: '#3B82F6',
          iconBg: '#EFF6FF',
        };
    }
  };

  const config = getAlertConfig();

  const renderButtons = () => {
    if (buttons.length === 0) {
      return (
        <TouchableOpacity style={styles.singleButton} onPress={handleClose}>
          <LinearGradient
            colors={config.gradient}
            style={styles.buttonGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Text style={styles.buttonText}>OK</Text>
          </LinearGradient>
        </TouchableOpacity>
      );
    }

    return (
      <View style={styles.buttonsContainer}>
        {buttons.map((button, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.button,
              button.style === 'cancel' && styles.cancelButton,
              button.style === 'destructive' && styles.destructiveButton,
            ]}
            onPress={() => {
              button.onPress?.();
              handleClose();
            }}
          >
            {button.style === 'primary' || (button.style !== 'cancel' && button.style !== 'destructive') ? (
              <LinearGradient
                colors={config.gradient}
                style={styles.buttonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={styles.buttonText}>{button.text}</Text>
              </LinearGradient>
            ) : (
              <Text
                style={[
                  styles.buttonTextSecondary,
                  button.style === 'destructive' && styles.destructiveText,
                ]}
              >
                {button.text}
              </Text>
            )}
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  if (!visible) return null;

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      statusBarTranslucent
      onRequestClose={handleClose}
    >
      <StatusBar backgroundColor="rgba(0,0,0,0.5)" barStyle="light-content" />
      
      <Animated.View style={[styles.overlay, { opacity: opacityAnim }]}>
        <BlurView intensity={20} style={StyleSheet.absoluteFill} />
        
        <Animated.View
          style={[
            styles.alertContainer,
            {
              transform: [
                { scale: scaleAnim },
                { translateY: slideAnim },
              ],
            },
          ]}
        >
          {/* Close button */}
          {showCloseButton && (
            <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
              <X size={20} color={colors.text.secondary} />
            </TouchableOpacity>
          )}

          {/* Icon */}
          <View style={[styles.iconContainer, { backgroundColor: config.iconBg }]}>
            {customIcon || config.icon}
          </View>

          {/* Content */}
          <View style={styles.content}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.message}>{message}</Text>
          </View>

          {/* Buttons */}
          {renderButtons()}
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  alertContainer: {
    backgroundColor: colors.background,
    borderRadius: 24,
    padding: spacing.xl,
    width: '100%',
    maxWidth: 340,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  closeButton: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: spacing.lg,
  },
  content: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  title: {
    ...typography.h2,
    color: colors.text.primary,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  message: {
    ...typography.body,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  buttonsContainer: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  button: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  singleButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  cancelButton: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  destructiveButton: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#EF4444',
  },
  buttonGradient: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
  },
  buttonText: {
    ...typography.button,
    color: colors.white,
    fontWeight: '600',
  },
  buttonTextSecondary: {
    ...typography.button,
    color: colors.text.primary,
    fontWeight: '600',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    textAlign: 'center',
  },
  destructiveText: {
    color: '#EF4444',
  },
});

export default CustomAlert;
