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
  Image,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import {
  CheckCircle,
  ShoppingCart,
  ArrowRight,
  X,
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

export interface CartAlertProps {
  visible: boolean;
  productName: string;
  productImage?: string;
  productPrice?: number;
  onContinueShopping: () => void;
  onViewCart: () => void;
  onClose?: () => void;
}

const CartAlert: React.FC<CartAlertProps> = ({
  visible,
  productName,
  productImage,
  productPrice,
  onContinueShopping,
  onViewCart,
  onClose,
}) => {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const checkAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      // Entrance animation sequence
      Animated.sequence([
        // First show the modal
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
        ]),
        // Then animate the check mark
        Animated.spring(checkAnim, {
          toValue: 1,
          tension: 100,
          friction: 6,
          useNativeDriver: true,
          delay: 200,
        }),
      ]).start();
    } else {
      // Reset animations
      scaleAnim.setValue(0);
      opacityAnim.setValue(0);
      slideAnim.setValue(30);
      checkAnim.setValue(0);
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

  const handleContinueShopping = () => {
    onContinueShopping();
    handleClose();
  };

  const handleViewCart = () => {
    onViewCart();
    handleClose();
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
          <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
            <X size={20} color={colors.text.secondary} />
          </TouchableOpacity>

          {/* Success animation */}
          <Animated.View
            style={[
              styles.successContainer,
              {
                transform: [{ scale: checkAnim }],
              },
            ]}
          >
            <View style={styles.successBackground}>
              <CheckCircle size={32} color="#10B981" />
            </View>
          </Animated.View>

          {/* Title */}
          <Text style={styles.title}>Added to Cart!</Text>

          {/* Product info */}
          <View style={styles.productContainer}>
            {productImage && (
              <Image source={{ uri: productImage }} style={styles.productImage} />
            )}
            <View style={styles.productInfo}>
              <Text style={styles.productName} numberOfLines={2}>
                {productName}
              </Text>
              {productPrice && (
                <Text style={styles.productPrice}>
                  ${productPrice.toFixed(2)}
                </Text>
              )}
            </View>
          </View>

          {/* Action buttons */}
          <View style={styles.buttonsContainer}>
            {/* Continue Shopping */}
            <TouchableOpacity
              style={styles.continueButton}
              onPress={handleContinueShopping}
            >
              <Text style={styles.continueButtonText}>Continue Shopping</Text>
            </TouchableOpacity>

            {/* View Cart */}
            <TouchableOpacity
              style={styles.viewCartButton}
              onPress={handleViewCart}
            >
              <LinearGradient
                colors={['#8B5CF6', '#7C3AED']}
                style={styles.viewCartGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <ShoppingCart size={18} color="#FFFFFF" />
                <Text style={styles.viewCartText}>View Cart</Text>
                <ArrowRight size={16} color="#FFFFFF" />
              </LinearGradient>
            </TouchableOpacity>
          </View>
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
  successContainer: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  successBackground: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#ECFDF5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    ...typography.h2,
    color: colors.text.primary,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  productContainer: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.md,
    marginBottom: spacing.xl,
    alignItems: 'center',
  },
  productImage: {
    width: 60,
    height: 60,
    borderRadius: 12,
    marginRight: spacing.md,
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    ...typography.body,
    color: colors.text.primary,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  productPrice: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '700',
    fontSize: 16,
  },
  buttonsContainer: {
    gap: spacing.md,
  },
  continueButton: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  continueButtonText: {
    ...typography.button,
    color: colors.text.primary,
    textAlign: 'center',
    fontWeight: '600',
  },
  viewCartButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  viewCartGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  viewCartText: {
    ...typography.button,
    color: '#FFFFFF',
    fontWeight: '600',
  },
});

export default CartAlert;
