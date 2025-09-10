import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Pressable,
  Modal,
} from 'react-native';
import { X, CreditCard, Shield } from 'lucide-react-native';
import colors from '@/constants/colors';
import typography from '@/constants/typography';
import { StripeService } from '@/lib/stripeService';
import { STRIPE_CONFIG } from '@/constants/stripe';

interface StripePaymentProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: (paymentIntent: any) => void;
  onError: (error: string) => void;
  customerEmail: string;
  amount: number; // Amount in cents
  planName: string;
  planPrice: string;
}

export default function StripePayment({
  visible,
  onClose,
  onSuccess,
  onError,
  customerEmail,
  amount,
  planName,
  planPrice,
}: StripePaymentProps) {
  const [loading, setLoading] = useState(false);
  const stripeService = StripeService.getInstance();

  useEffect(() => {
    if (visible) {
      // Skip Stripe initialization in React Native - we'll handle it in the payment flow
      console.log('💳 Payment modal opened');
    }
  }, [visible]);

  const handlePayment = async () => {
    setLoading(true);

    try {
      console.log('🚀 Starting payment process...');
      console.log('📋 Configuration:');
      console.log('   - Price ID:', STRIPE_CONFIG.priceIds.premium_monthly);
      console.log('   - Customer Email:', customerEmail);
      console.log('   - API Base URL:', STRIPE_CONFIG.apiBaseUrl);
      console.log('   - Publishable Key:', STRIPE_CONFIG.publishableKey.substring(0, 20) + '...');

      // Validate configuration
      if (STRIPE_CONFIG.publishableKey.includes('your_stripe_publishable_key_here')) {
        throw new Error('Stripe publishable key not configured. Please update your Stripe configuration.');
      }

      if (STRIPE_CONFIG.priceIds.premium_monthly.includes('price_premium_monthly')) {
        throw new Error('Price ID not configured. Please update your Stripe price ID.');
      }

      try {
        const testResponse = await fetch(`${STRIPE_CONFIG.apiBaseUrl.replace('/api', '')}/health`);
        const testData = await testResponse.json();

        console.log('✅ Backend connection test:', testData);
      } catch (testError) {
        console.error('❌ Backend connection failed:', testError);
        throw new Error('Cannot connect to backend server. Please make sure the backend is running on port 3001.');
      }

      // Create checkout session directly without Stripe.js initialization
      await stripeService.redirectToCheckout(
        STRIPE_CONFIG.priceIds.premium_monthly,
        customerEmail
      );

      console.log('🔄 Redirect initiated...');
      // The redirect will happen, so we don't need to call onSuccess here
      // The success will be handled by the return URL
    } catch (error: any) {
      console.error('❌ Payment failed:', error);
      onError(error.message || 'Payment failed. Please try again.');
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Complete Payment</Text>
          <Pressable onPress={onClose} style={styles.closeButton}>
            <X size={24} color={colors.text.secondary} />
          </Pressable>
        </View>

        <View style={styles.content}>
          <View style={styles.planInfo}>
            <Text style={styles.planName}>{planName}</Text>
            <Text style={styles.planPrice}>{planPrice}</Text>
          </View>

          <View style={styles.paymentInfo}>
            <View style={styles.iconContainer}>
              <CreditCard size={48} color={colors.primary} />
            </View>
            <Text style={styles.paymentTitle}>Secure Payment with Stripe</Text>
            <Text style={styles.paymentDescription}>
              You'll be redirected to Stripe's secure checkout page to complete your payment.
            </Text>
          </View>

          <View style={styles.securityInfo}>
            <Shield size={16} color={colors.accent.success} />
            <Text style={styles.securityText}>
              Your payment information is secure and encrypted
            </Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Pressable
            style={[styles.payButton, loading && styles.payButtonDisabled]}
            onPress={handlePayment}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.payButtonText}>
                Continue to Payment
              </Text>
            )}
          </Pressable>

          <Pressable onPress={onClose} style={styles.cancelButton}>
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    ...typography.h2,
    color: colors.text.primary,
  },
  closeButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  planInfo: {
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  planName: {
    ...typography.h3,
    color: colors.text.primary,
    marginBottom: 4,
  },
  planPrice: {
    ...typography.body,
    color: colors.primary,
    fontWeight: '600',
  },
  paymentInfo: {
    alignItems: 'center',
    marginBottom: 24,
    padding: 20,
  },
  iconContainer: {
    marginBottom: 16,
  },
  paymentTitle: {
    ...typography.h3,
    color: colors.text.primary,
    marginBottom: 8,
    textAlign: 'center',
  },
  paymentDescription: {
    ...typography.body,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  securityInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },
  securityText: {
    ...typography.caption,
    color: colors.text.secondary,
    textAlign: 'center',
    marginLeft: 8,
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  payButton: {
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  payButtonDisabled: {
    backgroundColor: colors.text.secondary,
  },
  payButtonText: {
    ...typography.button,
    color: '#fff',
  },
  cancelButton: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    ...typography.body,
    color: colors.text.secondary,
  },
});
