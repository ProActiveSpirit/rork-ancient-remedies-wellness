import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { CreditCard, Package } from 'lucide-react-native';
import colors from '@/constants/colors';
import typography from '@/constants/typography';
import { useUserStore } from '@/hooks/useUserStore';
import { cartService } from '@/lib/cartService';
import { downloadService } from '@/lib/downloadService';
import InAppStripePayment from '@/components/InAppStripePayment';
import { ShoppingCart } from '@/types';
import { useAlert } from '@/contexts/AlertContext';

export default function CheckoutScreen() {
  const router = useRouter();
  const { user } = useUserStore();
  const { showError, showSuccess } = useAlert();
  const [cart, setCart] = useState<ShoppingCart | null>(null);
  const [showPayment, setShowPayment] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = () => {
    const currentCart = cartService.getCart();
    if (!currentCart || currentCart.items.length === 0) {
      showError('Empty Cart', 'Your cart is empty. Please add items before checkout.');
      router.back();
      return;
    }
    setCart(currentCart);
  };



  const handleProceedToPayment = () => {
    if (!user?.email) {
      showError('Sign In Required', 'Please sign in to proceed with payment.');
      return;
    }

    if (!cart || cart.items.length === 0) {
      showError('Empty Cart', 'Your cart is empty.');
      return;
    }

    setShowPayment(true);
  };

  const handlePaymentSuccess = async (paymentResult: any) => {
    try {
      setLoading(true);

      // Add purchased ebooks to download service
      if (cart && cart.items.length > 0) {
        for (const item of cart.items) {
          await downloadService.addPurchasedEbook(
            item.productId,
            item.product.name,
            // In a real app, this would be the actual download URL from your backend
            `https://example.com/downloads/${item.productId}.pdf`
          );
        }
      }

      // Clear the cart
      await cartService.clearCart();

      // Close payment modal
      setShowPayment(false);

      // Show success message and redirect to EBooks
      showSuccess(
        'Payment Successful!',
        'Your order has been placed successfully. Your ebooks are now available for download in the EBooks section.',
        [
          {
            text: 'View EBooks',
            onPress: () => {
              router.replace('/(tabs)/ebooks');
            }
          }
        ]
      );
    } catch (error) {
      console.error('Payment success handling error:', error);
      showError('Order Failed', 'There was an error processing your order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentError = (error: string) => {
    showError('Payment Failed', error);
  };

  const formatPrice = (price: number) => {
    return `$${price.toFixed(2)}`;
  };

  if (!cart) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading checkout...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      {/* <View style={styles.header}>
        <Text style={styles.headerTitle}>Checkout</Text>
      </View> */}

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Order Summary */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Package size={20} color={colors.primary} />
            <Text style={styles.sectionTitle}>Order Summary</Text>
          </View>
          
          {cart.items.map((item) => (
            <View key={item.id} style={styles.orderItem}>
              <Text style={styles.itemName} numberOfLines={1}>
                {item.product.name}
              </Text>
              <Text style={styles.itemQuantity}>
                Qty: {item.quantity}
              </Text>
              <Text style={styles.itemPrice}>
                {formatPrice(item.price * item.quantity)}
              </Text>
            </View>
          ))}
          
          {/* <View style={styles.orderTotals}> */}
            <View style={[styles.totalRow, styles.grandTotalRow]}>
              <Text style={styles.grandTotalLabel}>Total</Text>
              <Text style={styles.grandTotalValue}>{formatPrice(cart.total)}</Text>
            </View>
          {/* </View> */}
        </View>


      </ScrollView>

      {/* Checkout Button */}
      <View style={styles.checkoutContainer}>
        <TouchableOpacity 
          style={styles.checkoutButton}
          onPress={handleProceedToPayment}
          disabled={loading}
        >
          <CreditCard size={20} color="#FFFFFF" />
          <Text style={styles.checkoutButtonText}>
            Proceed to Payment • {formatPrice(cart.total)}
          </Text>
        </TouchableOpacity>
      </View>

      {/* In-App Stripe Payment Modal */}
      <InAppStripePayment
        visible={showPayment}
        onClose={() => setShowPayment(false)}
        onSuccess={handlePaymentSuccess}
        onError={handlePaymentError}
        customerEmail={user?.email || ''}
        amount={Math.round(cart.total * 100)} // Convert to cents
        planName="Store Purchase"
        planPrice={formatPrice(cart.total)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    ...typography.body,
    color: colors.text.secondary,
  },
  header: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    ...typography.h3,
    color: colors.text.primary,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  section: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginVertical: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    ...typography.h4,
    marginLeft: 8,
  },
  orderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  itemName: {
    ...typography.body,
    flex: 1,
    marginRight: 8,
  },
  itemQuantity: {
    ...typography.caption,
    color: colors.text.secondary,
    marginRight: 8,
  },
  itemPrice: {
    ...typography.body,
    fontWeight: '600',
  },
  orderTotals: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  totalLabel: {
    ...typography.body,
    color: colors.text.secondary,
  },
  totalValue: {
    ...typography.body,
    fontWeight: '600',
  },
  grandTotalRow: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 8,
    marginTop: 8,
  },
  grandTotalLabel: {
    ...typography.h4,
    fontWeight: '600',
  },
  grandTotalValue: {
    ...typography.h4,
    color: colors.primary,
    fontWeight: '600',
  },
  addressContainer: {
    backgroundColor: colors.surface,
    borderRadius: 8,
    padding: 12,
  },
  addressText: {
    ...typography.body,
    marginBottom: 2,
  },
  shippingOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: colors.surface,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  selectedShippingOption: {
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  shippingInfo: {
    flex: 1,
  },
  shippingTitle: {
    ...typography.body,
    fontWeight: '600',
    marginBottom: 2,
  },
  shippingTime: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  shippingPrice: {
    ...typography.body,
    fontWeight: '600',
    marginRight: 8,
  },
  checkoutContainer: {
    padding: 16,
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  checkoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
  },
  checkoutButtonText: {
    ...typography.button,
    color: '#FFFFFF',
    marginLeft: 8,
  },
});
