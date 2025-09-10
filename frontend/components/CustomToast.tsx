import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  Animated,
  Dimensions,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from 'react-native';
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

const { width: screenWidth } = Dimensions.get('window');

export interface CustomToastProps {
  visible: boolean;
  message: string;
  type?: 'success' | 'error' | 'warning' | 'info' | 'cart' | 'heart' | 'star' | 'gift';
  duration?: number;
  onHide?: () => void;
  position?: 'top' | 'bottom';
  showCloseButton?: boolean;
  customIcon?: React.ReactNode;
}

const CustomToast: React.FC<CustomToastProps> = ({
  visible,
  message,
  type = 'info',
  duration = 3000,
  onHide,
  position = 'top',
  showCloseButton = true,
  customIcon,
}) => {
  const translateY = useRef(new Animated.Value(position === 'top' ? -100 : 100)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    if (visible) {
      // Entrance animation
      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 0,
          tension: 100,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 100,
          friction: 8,
          useNativeDriver: true,
        }),
      ]).start();

      // Auto hide
      const timer = setTimeout(() => {
        handleHide();
      }, duration);

      return () => clearTimeout(timer);
    } else {
      // Reset animations
      translateY.setValue(position === 'top' ? -100 : 100);
      opacityAnim.setValue(0);
      scaleAnim.setValue(0.8);
    }
  }, [visible]);

  const handleHide = () => {
    // Exit animation
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: position === 'top' ? -100 : 100,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 0.8,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onHide?.();
    });
  };

  const getToastConfig = () => {
    switch (type) {
      case 'success':
        return {
          icon: <CheckCircle size={24} color="#FFFFFF" />,
          gradient: ['#10B981', '#059669'],
          shadowColor: '#10B981',
        };
      case 'error':
        return {
          icon: <XCircle size={24} color="#FFFFFF" />,
          gradient: ['#EF4444', '#DC2626'],
          shadowColor: '#EF4444',
        };
      case 'warning':
        return {
          icon: <AlertTriangle size={24} color="#FFFFFF" />,
          gradient: ['#F59E0B', '#D97706'],
          shadowColor: '#F59E0B',
        };
      case 'cart':
        return {
          icon: <ShoppingCart size={24} color="#FFFFFF" />,
          gradient: ['#8B5CF6', '#7C3AED'],
          shadowColor: '#8B5CF6',
        };
      case 'heart':
        return {
          icon: <Heart size={24} color="#FFFFFF" />,
          gradient: ['#EC4899', '#DB2777'],
          shadowColor: '#EC4899',
        };
      case 'star':
        return {
          icon: <Star size={24} color="#FFFFFF" />,
          gradient: ['#F59E0B', '#D97706'],
          shadowColor: '#F59E0B',
        };
      case 'gift':
        return {
          icon: <Gift size={24} color="#FFFFFF" />,
          gradient: ['#10B981', '#059669'],
          shadowColor: '#10B981',
        };
      default:
        return {
          icon: <Info size={24} color="#FFFFFF" />,
          gradient: ['#3B82F6', '#2563EB'],
          shadowColor: '#3B82F6',
        };
    }
  };

  const config = getToastConfig();

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        position === 'top' ? styles.topPosition : styles.bottomPosition,
        {
          transform: [
            { translateY },
            { scale: scaleAnim },
          ],
          opacity: opacityAnim,
        },
      ]}
    >
      <LinearGradient
        colors={config.gradient}
        style={styles.toast}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        {/* Icon */}
        <View style={styles.iconContainer}>
          {customIcon || config.icon}
        </View>

        {/* Message */}
        <Text style={styles.message} numberOfLines={2}>
          {message}
        </Text>

        {/* Close button */}
        {showCloseButton && (
          <TouchableOpacity style={styles.closeButton} onPress={handleHide}>
            <X size={18} color="#FFFFFF" />
          </TouchableOpacity>
        )}
      </LinearGradient>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    zIndex: 9999,
  },
  topPosition: {
    top: Platform.OS === 'ios' ? 60 : 40,
  },
  bottomPosition: {
    bottom: Platform.OS === 'ios' ? 100 : 80,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: 16,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    minHeight: 60,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  iconContainer: {
    marginRight: spacing.md,
  },
  message: {
    ...typography.body,
    color: '#FFFFFF',
    flex: 1,
    fontWeight: '500',
    lineHeight: 20,
  },
  closeButton: {
    marginLeft: spacing.sm,
    padding: spacing.xs,
  },
});

export default CustomToast;
