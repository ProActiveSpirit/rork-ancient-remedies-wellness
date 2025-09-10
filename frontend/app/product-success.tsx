import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { CheckCircle, ShoppingBag, Home, Download } from 'lucide-react-native';
import colors from '@/constants/colors';
import typography from '@/constants/typography';
import StripeService from '@/lib/stripeService';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function ProductSuccessScreen() {
  const router = useRouter();
  const { session_id } = useLocalSearchParams<{ session_id?: string }>();
  const [loading, setLoading] = useState(true);
  const [paymentDetails, setPaymentDetails] = useState<any>(null);
  const [postProcessingComplete, setPostProcessingComplete] = useState(false);
  const [downloadAvailable, setDownloadAvailable] = useState(false);
  const [processingError, setProcessingError] = useState<string | null>(null);

  useEffect(() => {
    handlePostPaymentProcessing();
  }, [session_id]);

  const handlePostPaymentProcessing = async () => {
    if (!session_id) {
      setLoading(false);
      setProcessingError('No session ID provided');
      return;
    }

    try {
      console.log('🔄 Starting post-payment processing for session:', session_id);

      // Get purchase details from AsyncStorage (stored during checkout)
      // Look for recent purchase details by scanning all keys
      const allKeys = await AsyncStorage.getAllKeys();
      const purchaseKeys = allKeys.filter(key => key.startsWith('purchase_'));

      let purchaseDetailsJson = null;
      let purchaseDetailsKey = '';

      // Find the most recent purchase details (within last 10 minutes)
      const tenMinutesAgo = Date.now() - (10 * 60 * 1000);

      for (const key of purchaseKeys) {
        const timestamp = parseInt(key.split('_').pop() || '0');
        if (timestamp > tenMinutesAgo) {
          purchaseDetailsJson = await AsyncStorage.getItem(key);
          purchaseDetailsKey = key;
          break;
        }
      }

      if (!purchaseDetailsJson) {
        console.warn('⚠️ No recent purchase details found in storage');
        setLoading(false);
        setPaymentDetails({
          sessionId: session_id,
          message: 'Payment completed successfully',
          status: 'paid'
        });
        return;
      }

      const purchaseDetails = JSON.parse(purchaseDetailsJson);
      console.log('📦 Found purchase details:', purchaseDetails);

      // Initialize Stripe service and handle post-payment processing
      const stripeService = StripeService.getInstance();
      const result = await stripeService.handlePostPaymentProcessing(
        session_id,
        purchaseDetails.productId,
        purchaseDetails.quantity,
        purchaseDetails.variantId
      );

      if (result.success) {
        console.log('✅ Post-payment processing completed successfully');
        setPostProcessingComplete(true);
        if (result.downloadUrl) {
          setDownloadAvailable(true);
        }
      } else {
        console.error('❌ Post-payment processing failed:', result.error);
        setProcessingError(result.error || 'Post-payment processing failed');
      }

      setPaymentDetails({
        sessionId: session_id,
        productName: purchaseDetails.productName,
        quantity: purchaseDetails.quantity,
        amount: purchaseDetails.amount,
        status: 'paid',
        downloadAvailable: result.downloadUrl ? true : false
      });

      // Clean up purchase details from storage
      await AsyncStorage.removeItem(purchaseDetailsKey);

    } catch (error: any) {
      console.error('❌ Error in post-payment processing:', error);
      setProcessingError('Failed to process payment completion');
    } finally {
      setLoading(false);
    }
  };

  const handleContinueShopping = () => {
    router.replace('/(tabs)/ebooks');
  };

  const handleGoHome = () => {
    router.replace('/(tabs)');
  };

  const handleViewCart = () => {
    router.replace('/(tabs)/cart');
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContent}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>
            {postProcessingComplete ? 'Finalizing your order...' : 'Processing your payment...'}
          </Text>
          {postProcessingComplete && (
            <Text style={styles.subLoadingText}>
              Updating inventory and preparing downloads...
            </Text>
          )}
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
          {processingError ? 'Payment Completed' : 'Order Confirmed!'}
        </Text>
        <Text style={styles.subtitle}>
          {processingError
            ? 'Your payment was successful, but there was an issue with order processing. Please contact support if needed.'
            : 'Thank you for your purchase! Your order has been confirmed and inventory has been updated.'
          }
        </Text>

        {processingError && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{processingError}</Text>
          </View>
        )}

        {downloadAvailable && !processingError && (
          <View style={styles.downloadContainer}>
            <Download size={24} color={colors.primary} />
            <Text style={styles.downloadText}>
              Digital content is ready for download!
            </Text>
          </View>
        )}

        {paymentDetails && (
          <View style={styles.detailsContainer}>
            <Text style={styles.detailsTitle}>Order Details</Text>
            {paymentDetails.productName && (
              <Text style={styles.detailsText}>Product: {paymentDetails.productName}</Text>
            )}
            {paymentDetails.quantity && (
              <Text style={styles.detailsText}>Quantity: {paymentDetails.quantity}</Text>
            )}
            {paymentDetails.amount && (
              <Text style={styles.detailsText}>Amount: ${paymentDetails.amount}</Text>
            )}
            <Text style={styles.detailsText}>Session ID: {session_id}</Text>
          </View>
        )}

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.button, styles.primaryButton]}
            onPress={handleContinueShopping}
          >
            <ShoppingBag size={20} color="#FFFFFF" />
            <Text style={styles.primaryButtonText}>Continue Shopping</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.secondaryButton]}
            onPress={handleGoHome}
          >
            <Home size={20} color={colors.primary} />
            <Text style={styles.secondaryButtonText}>Go to Home</Text>
          </TouchableOpacity>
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
  loadingContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    ...typography.body,
    color: colors.text.secondary,
    marginTop: 16,
    textAlign: 'center',
  },
  subLoadingText: {
    ...typography.caption,
    color: colors.text.light,
    marginTop: 8,
    textAlign: 'center',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  iconContainer: {
    marginBottom: 32,
  },
  title: {
    ...typography.h1,
    color: colors.text.primary,
    textAlign: 'center',
    marginBottom: 16,
  },
  subtitle: {
    ...typography.body,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  detailsContainer: {
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
    marginBottom: 32,
    width: '100%',
  },
  detailsTitle: {
    ...typography.h3,
    color: colors.text.primary,
    marginBottom: 8,
  },
  detailsText: {
    ...typography.body,
    color: colors.text.secondary,
    marginBottom: 4,
  },
  errorContainer: {
    backgroundColor: colors.accent.error + '20',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    width: '100%',
    borderWidth: 1,
    borderColor: colors.accent.error + '40',
  },
  errorText: {
    ...typography.body,
    color: colors.accent.error,
    textAlign: 'center',
  },
  downloadContainer: {
    backgroundColor: colors.primary + '20',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.primary + '40',
  },
  downloadText: {
    ...typography.body,
    color: colors.primary,
    fontWeight: '600',
  },
  buttonContainer: {
    width: '100%',
    gap: 12,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    gap: 8,
  },
  primaryButton: {
    backgroundColor: colors.primary,
  },
  primaryButtonText: {
    ...typography.button,
    color: '#FFFFFF',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: colors.primary,
  },
  secondaryButtonText: {
    ...typography.button,
    color: colors.primary,
  },
});
