import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  ActivityIndicator,
  TouchableOpacity,
  Modal,
} from 'react-native';
import { CardField, useConfirmPayment, StripeProvider } from '@stripe/stripe-react-native';
import { X, CreditCard, Shield, Lock } from 'lucide-react-native';
import colors from '@/constants/colors';
import typography from '@/constants/typography';
import { STRIPE_CONFIG } from '@/constants/stripe';
import axios from 'axios';

interface InAppStripePaymentProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: (paymentIntent: any) => void;
  onError: (error: string) => void;
  customerEmail: string;
  amount: number; // Amount in cents
  planName: string;
  planPrice: string;
}

const InAppStripePaymentContent = ({
  visible,
  onClose,
  onSuccess,
  onError,
  customerEmail,
  amount,
  planName,
  planPrice,
}: InAppStripePaymentProps) => {
  const [loading, setLoading] = useState(false);
  const [cardComplete, setCardComplete] = useState(false);
  const [cardDetails, setCardDetails] = useState<any>(null);
  const [cardErrors, setCardErrors] = useState<string>('');
  const { confirmPayment } = useConfirmPayment();
  const cardFieldRef = React.useRef<any>(null);

  // Validate props on component mount
  React.useEffect(() => {
    if (visible) {
      console.log('💳 InAppStripePayment props:', {
        customerEmail,
        amount,
        planName,
        planPrice,
        hasConfirmPayment: !!confirmPayment,
      });

      if (!customerEmail) {
        console.warn('⚠️ No customer email provided');
      }
      if (!amount || amount < 50) {
        console.warn('⚠️ Invalid amount:', amount);
      }
      if (!confirmPayment) {
        console.warn('⚠️ Stripe confirmPayment not available');
      }
    }
  }, [visible, customerEmail, amount, planName, planPrice, confirmPayment]);

  // Reset card state when modal opens
  React.useEffect(() => {
    if (visible) {
      setCardComplete(false);
      setCardDetails(null);
      setCardErrors('');

      // Focus the card field after a short delay to ensure it's rendered
      setTimeout(() => {
        if (cardFieldRef.current) {
          cardFieldRef.current.focus();
        }
      }, 100);
    }
  }, [visible]);

  const handlePayment = async () => {
    console.log('💳 Payment attempt started:', {
      cardComplete,
      cardDetails: cardDetails ? {
        complete: cardDetails.complete,
        validNumber: cardDetails.validNumber,
        validExpiryDate: cardDetails.validExpiryDate,
        validCVC: cardDetails.validCVC,
        brand: cardDetails.brand,
      } : 'Missing',
      cardErrors,
      hasConfirmPayment: !!confirmPayment,
      hasCardFieldRef: !!cardFieldRef.current,
    });

    if (!cardComplete) {
      const message = cardErrors || 'Please enter complete card details including card number, expiry date, CVC, and postal code.';
      Alert.alert('Incomplete Card Details', message);
      return;
    }

    if (!confirmPayment) {
      Alert.alert('Payment Error', 'Stripe is not properly initialized. Please try again.');
      return;
    }

    if (!cardFieldRef.current) {
      Alert.alert('Payment Error', 'Card field is not ready. Please try again.');
      return;
    }

    setLoading(true);

    try {
      console.log('🚀 Creating payment intent...', {
        amount,
        currency: 'usd',
        customer_email: customerEmail,
      });

      console.log("STRIPE_CONFIG.apiBaseUrl" , STRIPE_CONFIG.apiBaseUrl);

      // Create payment intent on backend
      const response = await axios.post(`${STRIPE_CONFIG.apiBaseUrl}/stripe/create-payment-intent`, {
        amount,
        currency: 'usd',
        customer_email: customerEmail,
        metadata: {
          source: 'in_app_payment',
          plan_name: planName,
        }
      }, {
        timeout: 30000, // 30 second timeout
        headers: {
          'Content-Type': 'application/json',
        }
      });

      console.log('📦 Backend response:', response.data);

      // Handle both possible response formats (clientSecret or client_secret)
      const clientSecret = response.data.clientSecret || response.data.client_secret;

      if (!clientSecret) {
        console.error('❌ No client secret in response:', response.data);
        throw new Error('Invalid payment intent response - missing client secret');
      }

      // Try to blur the card field to ensure data is captured
      if (cardFieldRef.current) {
        cardFieldRef.current.blur();
      }

      // Wait a moment for the blur to take effect
      await new Promise(resolve => setTimeout(resolve, 100));

      const { error, paymentIntent } = await confirmPayment(clientSecret, {
        paymentMethodType: 'Card',
        paymentMethodData: {
          billingDetails: {
            email: customerEmail,
          },
        },
      });

      if (error) {
        console.error('❌ Payment confirmation failed:', error);
        let errorMessage = error.message || 'Payment confirmation failed';

        // Provide specific error messages for common issues
        const errorCode = (error as any).code;
        if (errorCode === 'card_declined') {
          errorMessage = 'Your card was declined. Please try a different payment method.';
        } else if (errorCode === 'incomplete_card') {
          errorMessage = 'Please check your card details and try again.';
        } else if (errorCode === 'invalid_card_number') {
          errorMessage = 'Please check your card number and try again.';
        } else if (errorCode === 'invalid_expiry_month' || errorCode === 'invalid_expiry_year') {
          errorMessage = 'Please check your card expiry date and try again.';
        } else if (errorCode === 'invalid_cvc') {
          errorMessage = 'Please check your card security code and try again.';
        }

        onError(errorMessage);
      } else if (paymentIntent) {
        console.log('✅ Payment successful:', paymentIntent);
        onSuccess(paymentIntent);
      } else {
        console.error('❌ No payment intent returned from confirmation');
        onError('Payment confirmation failed - no result returned');
      }
    } catch (error: any) {
      console.error('❌ Payment error:', error);
      const errorMessage = error.response?.data?.error || error.message || 'Payment failed';
      console.error('❌ Error details:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message,
      });
      onError(errorMessage);
    } finally {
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
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <X size={24} color={colors.text.secondary} />
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          {/* Plan Info */}
          <View style={styles.planInfo}>
            <Text style={styles.planName}>{planName}</Text>
            <Text style={styles.planPrice}>{planPrice}</Text>
          </View>

          {/* Payment Form */}
          <View style={styles.paymentForm}>
            <View style={styles.formHeader}>
              <CreditCard size={24} color={colors.primary} />
              <Text style={styles.formTitle}>Payment Details</Text>
            </View>

            <CardField
              ref={cardFieldRef}
              postalCodeEnabled={true}
              placeholders={{
                number: '4242 4242 4242 4242',
                postalCode: '12345',
              }}
              cardStyle={{
                backgroundColor: colors.surface,
                textColor: colors.text.primary,
                fontSize: 16,
                placeholderColor: colors.text.light,
                borderWidth: 1,
                borderColor: cardErrors ? colors.accent.error : colors.border,
                borderRadius: 8,
              }}
              style={styles.cardField}
              onCardChange={(cardDetails) => {
                console.log('💳 Card details changed:', {
                  complete: cardDetails.complete,
                  validNumber: cardDetails.validNumber,
                  validExpiryDate: cardDetails.validExpiryDate,
                  validCVC: cardDetails.validCVC,
                  brand: cardDetails.brand,
                });

                setCardDetails(cardDetails);
                setCardComplete(cardDetails.complete);

                // Set specific error messages
                if (!cardDetails.complete) {
                  let errors = [];
                  if (!cardDetails.validNumber && cardDetails.number) {
                    errors.push('Invalid card number');
                  }
                  if (!cardDetails.validExpiryDate && (cardDetails as any).expiry) {
                    errors.push('Invalid expiry date');
                  }
                  if (!cardDetails.validCVC && cardDetails.cvc) {
                    errors.push('Invalid CVC');
                  }
                  if (errors.length === 0 && !cardDetails.complete) {
                    errors.push('Please complete all card fields');
                  }
                  setCardErrors(errors.join(', '));
                } else {
                  setCardErrors('');
                }
              }}
            />

            {/* Card validation feedback */}
            {cardErrors && (
              <Text style={styles.errorText}>{cardErrors}</Text>
            )}

            {cardComplete && (
              <View style={styles.validationSuccess}>
                <Text style={styles.successText}>✓ Card details are complete</Text>
              </View>
            )}
          </View>

          {/* Test Card Information */}
          {STRIPE_CONFIG.demoMode || __DEV__ && (
            <View style={styles.testCardInfo}>
              <Text style={styles.testCardTitle}>Test Card Information:</Text>
              <Text style={styles.testCardText}>Card: 4242 4242 4242 4242</Text>
              <Text style={styles.testCardText}>Expiry: Any future date (e.g., 12/25)</Text>
              <Text style={styles.testCardText}>CVC: Any 3 digits (e.g., 123)</Text>
              <Text style={styles.testCardText}>Postal: Any 5 digits (e.g., 12345)</Text>
            </View>
          )}

          {/* Security Info */}
          <View style={styles.securityInfo}>
            <Shield size={16} color={colors.accent.success} />
            <Text style={styles.securityText}>
              Your payment is secured with 256-bit SSL encryption
            </Text>
          </View>

          <View style={styles.securityInfo}>
            <Lock size={16} color={colors.accent.success} />
            <Text style={styles.securityText}>
              We never store your card details
            </Text>
          </View>
        </View>

        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.payButton, (!cardComplete || loading) && styles.payButtonDisabled]}
            onPress={handlePayment}
            disabled={!cardComplete || loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.payButtonText}>
                Pay {planPrice}
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={onClose} style={styles.cancelButton}>
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

export default function InAppStripePayment(props: InAppStripePaymentProps) {
  // Validate Stripe configuration
  React.useEffect(() => {
    console.log('🔧 Stripe configuration:', {
      publishableKey: STRIPE_CONFIG.publishableKey ? 'Present' : 'Missing',
      apiBaseUrl: STRIPE_CONFIG.apiBaseUrl,
      demoMode: STRIPE_CONFIG.demoMode,
    });

    if (!STRIPE_CONFIG.publishableKey) {
      console.error('❌ Stripe publishable key is missing!');
    }
  }, []);

  if (!STRIPE_CONFIG.publishableKey) {
    return (
      <Modal visible={props.visible} animationType="slide">
        <View style={styles.container}>
          <View style={styles.content}>
            <Text style={styles.title}>Configuration Error</Text>
            <Text style={styles.securityText}>
              Stripe is not properly configured. Please contact support.
            </Text>
            <TouchableOpacity onPress={props.onClose} style={styles.payButton}>
              <Text style={styles.payButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  }

  return (
    <StripeProvider publishableKey={STRIPE_CONFIG.publishableKey}>
      <InAppStripePaymentContent {...props} />
    </StripeProvider>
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
  paymentForm: {
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  formHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  formTitle: {
    ...typography.h4,
    color: colors.text.primary,
    marginLeft: 8,
  },
  cardField: {
    height: 50,
    marginVertical: 8,
  },
  securityInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  securityText: {
    ...typography.caption,
    color: colors.text.secondary,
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
  errorText: {
    ...typography.caption,
    color: colors.accent.error,
    marginTop: 8,
    textAlign: 'center',
  },
  validationSuccess: {
    marginTop: 8,
    alignItems: 'center',
  },
  successText: {
    ...typography.caption,
    color: colors.accent.success,
    fontWeight: '600',
  },
  testCardInfo: {
    backgroundColor: colors.accent.warning + '20',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.accent.warning + '40',
  },
  testCardTitle: {
    ...typography.bodySmall,
    color: colors.accent.warning,
    fontWeight: '600',
    marginBottom: 4,
  },
  testCardText: {
    ...typography.caption,
    color: colors.text.secondary,
    fontFamily: 'monospace',
  },
});
