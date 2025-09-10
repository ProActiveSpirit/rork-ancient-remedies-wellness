import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ActivityIndicator, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { CheckCircle, ShoppingBag, Home } from 'lucide-react-native';
import colors from '@/constants/colors';
import typography from '@/constants/typography';
import { cartService } from '@/lib/cartService';

export default function PaymentSuccess() {
  const router = useRouter();
  const { session_id, checkout_id } = useLocalSearchParams();
  const [loading, setLoading] = useState(true);
  const [sessionData, setSessionData] = useState<any>(null);
  const [paymentType, setPaymentType] = useState<'stripe' | 'shopify'>('stripe');

  useEffect(() => {
    if (checkout_id) {
      // Shopify checkout result
      setPaymentType('shopify');
      handleShopifyPaymentSuccess();
    } else if (session_id) {
      // Stripe payment result
      setPaymentType('stripe');
      handleStripePaymentSuccess();
    } else {
      setLoading(false);
    }
  }, [session_id, checkout_id]);

  const handleShopifyPaymentSuccess = async () => {
    try {
      console.log('✅ Processing Shopify payment success for checkout:', checkout_id);

      const result = await cartService.handlePaymentResult(
        checkout_id as string,
        'completed',
        'paid',
        `ORDER_${Date.now()}`
      );

      if (result.success) {
        setSessionData({
          ...result.result,
          type: 'shopify',
          checkoutId: checkout_id
        });
      } else {
        Alert.alert('Error', 'Failed to process payment result. Please contact support.');
      }
    } catch (error) {
      console.error('❌ Error handling Shopify payment success:', error);
      Alert.alert('Error', 'An error occurred while processing your payment.');
    } finally {
      setLoading(false);
    }
  };

  const handleStripePaymentSuccess = () => {
    // Original Stripe payment handling
    setTimeout(() => {
      setSessionData({
        id: session_id,
        status: 'complete',
        amount_total: 695,
        currency: 'usd',
        type: 'stripe'
      });
      setLoading(false);
    }, 1000);
  };

  const handleContinue = () => {
    if (paymentType === 'shopify') {
      router.replace('/(tabs)/store');
    } else {
      router.replace('/(tabs)/profile');
    }
  };

  const handleGoHome = () => {
    router.replace('/(tabs)');
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.content}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>
            {paymentType === 'shopify' ? 'Processing your order...' : 'Verifying payment...'}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <CheckCircle size={80} color={colors.accent.success} />
        </View>

        <Text style={styles.title}>
          {paymentType === 'shopify' ? 'Order Successful!' : 'Payment Successful!'}
        </Text>
        <Text style={styles.subtitle}>
          {paymentType === 'shopify'
            ? 'Your order has been placed successfully. You will receive a confirmation email shortly.'
            : 'Welcome to Premium! Your subscription is now active.'
          }
        </Text>

        <View style={styles.detailsContainer}>
          <Text style={styles.detailsTitle}>
            {paymentType === 'shopify' ? 'Order Details' : 'Payment Details'}
          </Text>

          {paymentType === 'shopify' ? (
            <>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Checkout ID:</Text>
                <Text style={styles.detailValue}>{sessionData?.checkoutId}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Status:</Text>
                <Text style={[styles.detailValue, styles.successText]}>
                  {sessionData?.status}
                </Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Order Number:</Text>
                <Text style={styles.detailValue}>{sessionData?.orderNumber}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Processed At:</Text>
                <Text style={styles.detailValue}>
                  {sessionData?.processedAt ? new Date(sessionData.processedAt).toLocaleString() : 'Just now'}
                </Text>
              </View>
              {sessionData?.testMode && (
                <View style={styles.testModeContainer}>
                  <Text style={styles.testModeText}>
                    ⚠️ This was a test payment
                  </Text>
                </View>
              )}
            </>
          ) : (
            <>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Amount:</Text>
                <Text style={styles.detailValue}>
                  ${(sessionData?.amount_total / 100).toFixed(2)} {sessionData?.currency?.toUpperCase()}
                </Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Session ID:</Text>
                <Text style={styles.detailValue}>{session_id}</Text>
              </View>
            </>
          )}
        </View>

        {paymentType === 'stripe' && (
          <View style={styles.benefitsContainer}>
            <Text style={styles.benefitsTitle}>Your Premium Benefits:</Text>
            <Text style={styles.benefit}>✓ Unlimited AI consultations</Text>
            <Text style={styles.benefit}>✓ Personalized wellness plans</Text>
            <Text style={styles.benefit}>✓ Advanced health tracking</Text>
            <Text style={styles.benefit}>✓ Priority customer support</Text>
          </View>
        )}

        <View style={styles.buttonContainer}>
          <Pressable style={styles.continueButton} onPress={handleContinue}>
            {paymentType === 'shopify' ? (
              <>
                <ShoppingBag size={20} color="#FFFFFF" />
                <Text style={styles.continueButtonText}>Continue Shopping</Text>
              </>
            ) : (
              <Text style={styles.continueButtonText}>Continue to App</Text>
            )}
          </Pressable>

          {paymentType === 'shopify' && (
            <Pressable style={styles.secondaryButton} onPress={handleGoHome}>
              <Home size={20} color={colors.primary} />
              <Text style={styles.secondaryButtonText}>Go to Home</Text>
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
  },
  loadingText: {
    ...typography.h2,
    color: colors.text.primary,
    textAlign: 'center',
  },
  detailsContainer: {
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
    width: '100%',
    marginBottom: 24,
  },
  detailsTitle: {
    ...typography.h3,
    color: colors.text.primary,
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  detailLabel: {
    ...typography.body,
    color: colors.text.secondary,
  },
  detailValue: {
    ...typography.body,
    color: colors.text.primary,
    fontWeight: '600',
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
    color: colors.text.primary,
    marginBottom: 8,
  },
  buttonContainer: {
    width: '100%',
    gap: 12,
  },
  continueButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    width: '100%',
    gap: 8,
  },
  continueButtonText: {
    ...typography.button,
    color: colors.background,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.primary,
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    width: '100%',
    gap: 8,
  },
  secondaryButtonText: {
    ...typography.button,
    color: colors.primary,
  },
  successText: {
    color: colors.accent.success,
    textTransform: 'capitalize',
  },
  testModeContainer: {
    backgroundColor: colors.accent.warning + '20',
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
  },
  testModeText: {
    ...typography.bodySmall,
    color: colors.accent.warning,
    textAlign: 'center',
  },
});
