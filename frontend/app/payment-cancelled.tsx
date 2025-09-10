import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { XCircle, ArrowLeft, CreditCard, ShoppingBag, Home, RotateCcw } from 'lucide-react-native';
import colors from '@/constants/colors';
import typography from '@/constants/typography';
import { cartService } from '@/lib/cartService';

export default function PaymentCancelled() {
  const router = useRouter();
  const { checkout_id, session_id } = useLocalSearchParams();
  const [loading, setLoading] = useState(true);
  const [paymentType, setPaymentType] = useState<'stripe' | 'shopify'>('stripe');

  useEffect(() => {
    if (checkout_id) {
      setPaymentType('shopify');
      handleShopifyPaymentCancelled();
    } else {
      setPaymentType('stripe');
      setLoading(false);
    }
  }, [checkout_id, session_id]);

  const handleShopifyPaymentCancelled = async () => {
    try {
      console.log('❌ Processing Shopify payment cancellation for checkout:', checkout_id);

      // Handle the cancelled payment result
      await cartService.handlePaymentResult(
        checkout_id as string,
        'cancelled',
        'cancelled'
      );
    } catch (error) {
      console.error('❌ Error handling Shopify payment cancellation:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTryAgain = () => {
    if (paymentType === 'shopify') {
      router.replace('/(tabs)/store');
    } else {
      router.replace('/(tabs)/profile');
    }
  };

  const handleGoBack = () => {
    router.back();
  };

  const handleContinueShopping = () => {
    router.replace('/(tabs)/store');
  };

  const handleGoHome = () => {
    router.replace('/(tabs)');
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.content}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Processing cancellation...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <XCircle size={80} color={colors.accent.error} />
        </View>

        <Text style={styles.title}>
          {paymentType === 'shopify' ? 'Order Cancelled' : 'Payment Cancelled'}
        </Text>
        <Text style={styles.subtitle}>
          {paymentType === 'shopify'
            ? 'Your order was cancelled. No payment was processed and your cart items are still available.'
            : 'Your payment was cancelled. No charges were made to your account.'
          }
        </Text>

        <View style={styles.reasonsContainer}>
          <Text style={styles.reasonsTitle}>
            {paymentType === 'shopify' ? 'Cancellation Details:' : 'Common reasons for cancellation:'}
          </Text>
          {paymentType === 'shopify' ? (
            <>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Checkout ID:</Text>
                <Text style={styles.detailValue}>{checkout_id}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Status:</Text>
                <Text style={[styles.detailValue, styles.cancelledText]}>Cancelled</Text>
              </View>
              <View style={styles.infoContainer}>
                <Text style={styles.infoText}>
                  💡 Your cart items are still saved and ready for checkout
                </Text>
              </View>
            </>
          ) : (
            <>
              <Text style={styles.reason}>• Payment was cancelled by user</Text>
              <Text style={styles.reason}>• Browser was closed during payment</Text>
              <Text style={styles.reason}>• Session timed out</Text>
            </>
          )}
        </View>

        {paymentType === 'stripe' && (
          <View style={styles.benefitsContainer}>
            <Text style={styles.benefitsTitle}>Premium Benefits You're Missing:</Text>
            <Text style={styles.benefit}>✓ Unlimited AI consultations</Text>
            <Text style={styles.benefit}>✓ Personalized wellness plans</Text>
            <Text style={styles.benefit}>✓ Advanced health tracking</Text>
            <Text style={styles.benefit}>✓ Priority customer support</Text>
          </View>
        )}

        <View style={styles.buttonContainer}>
          <Pressable style={styles.tryAgainButton} onPress={handleTryAgain}>
            {paymentType === 'shopify' ? (
              <>
                <RotateCcw size={20} color={colors.background} />
                <Text style={styles.tryAgainButtonText}>Try Again</Text>
              </>
            ) : (
              <>
                <CreditCard size={20} color={colors.background} />
                <Text style={styles.tryAgainButtonText}>Try Again</Text>
              </>
            )}
          </Pressable>

          {paymentType === 'shopify' ? (
            <>
              <Pressable style={styles.secondaryButton} onPress={handleContinueShopping}>
                <ShoppingBag size={20} color={colors.primary} />
                <Text style={styles.secondaryButtonText}>Continue Shopping</Text>
              </Pressable>

              <Pressable style={styles.backButton} onPress={handleGoHome}>
                <Home size={20} color={colors.text.secondary} />
                <Text style={styles.backButtonText}>Go to Home</Text>
              </Pressable>
            </>
          ) : (
            <Pressable style={styles.backButton} onPress={handleGoBack}>
              <ArrowLeft size={20} color={colors.text.secondary} />
              <Text style={styles.backButtonText}>Go Back</Text>
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    ...typography.body,
    color: colors.text.secondary,
    marginTop: 16,
  },
  iconContainer: {
    marginBottom: 24,
  },
  title: {
    ...typography.h1,
    color: colors.text.primary,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    ...typography.body,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 22,
  },
  reasonsContainer: {
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
    width: '100%',
    marginBottom: 24,
  },
  reasonsTitle: {
    ...typography.h3,
    color: colors.text.primary,
    marginBottom: 12,
  },
  reason: {
    ...typography.body,
    color: colors.text.secondary,
    marginBottom: 6,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailLabel: {
    ...typography.body,
    color: colors.text.secondary,
  },
  detailValue: {
    ...typography.body,
    color: colors.text.primary,
    fontWeight: '500',
  },
  cancelledText: {
    color: colors.accent.error,
  },
  infoContainer: {
    backgroundColor: colors.primary + '20',
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
  },
  infoText: {
    ...typography.bodySmall,
    color: colors.primary,
    textAlign: 'center',
  },
  benefitsContainer: {
    width: '100%',
    marginBottom: 32,
  },
  benefitsTitle: {
    ...typography.h3,
    color: colors.text.primary,
    marginBottom: 12,
  },
  benefit: {
    ...typography.body,
    color: colors.accent.success,
    marginBottom: 8,
  },
  buttonContainer: {
    width: '100%',
    gap: 12,
  },
  tryAgainButton: {
    backgroundColor: colors.primary,
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  tryAgainButtonText: {
    ...typography.button,
    color: colors.background,
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  secondaryButtonText: {
    ...typography.button,
    color: colors.primary,
  },
  backButton: {
    backgroundColor: 'transparent',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  backButtonText: {
    ...typography.button,
    color: colors.text.secondary,
  },
});
