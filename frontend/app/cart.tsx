import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import {
  ArrowLeft,
  Trash2,
  ShoppingBag,
  CreditCard,
} from 'lucide-react-native';
import colors from '@/constants/colors';
import typography from '@/constants/typography';
import { cartService } from '@/lib/cartService';
import { ShoppingCart, CartItem } from '@/types';
import ModernHeader from '@/components/ModernHeader';

export default function CartScreen() {
  const router = useRouter();
  const [cart, setCart] = useState<ShoppingCart | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    console.log("🔧 Cart component mounted, setting up subscription");
    loadCart();

    // Subscribe to cart changes
    const unsubscribe = cartService.subscribe((updatedCart) => {
      console.log("🔄 Cart subscription update received:", updatedCart);
      setCart(updatedCart);
    });

    return () => {
      console.log("🔧 Cart component unmounting, cleaning up subscription");
      unsubscribe();
    };
  }, []);

  const loadCart = async () => {
    try {
      setLoading(true);
      // Initialize cart for guest user
      const currentCart = await cartService.initializeCart('guest_user');
      setCart(currentCart);
    } catch (error) {
      console.error('❌ Error loading cart:', error);
    } finally {
      setLoading(false);
    }
  };



  const removeItem = async (itemId: string, productName: string) => {
    Alert.alert(
      'Remove Ebook',
      `Remove ${productName} from your cart?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              setUpdating(itemId);
              const result = await cartService.removeFromCart(itemId);
              console.log("result" , result);
              if (result.success) {
                // Force update the local cart state to ensure UI updates
                console.log("✅ Item removed successfully, updating local cart state");
                console.log("📦 New cart state:", result.cart);
                setCart(result.cart || null);

                // Also reload cart from service as a fallback
                setTimeout(() => {
                  const currentCart = cartService.getCart();
                  console.log("🔄 Fallback cart reload:", currentCart);
                  setCart(currentCart);
                }, 100);
              } else {
                Alert.alert('Error', result.error || 'Failed to remove item');
              }
            } catch (error) {
              console.error('❌ Error removing item:', error);
              Alert.alert('Error', 'Failed to remove item');
            } finally {
              setUpdating(null);
            }
          }
        }
      ]
    );
  };

  const clearCart = async () => {
    Alert.alert(
      'Clear Cart',
      'Remove all items from your cart?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            try {
              const result = await cartService.clearCart();
              if (!result.success) {
                Alert.alert('Error', result.error || 'Failed to clear cart');
              }
            } catch (error) {
              console.error('❌ Error clearing cart:', error);
              Alert.alert('Error', 'Failed to clear cart');
            }
          }
        }
      ]
    );
  };

  const proceedToCheckout = async () => {
    if (!cart || cart.items.length === 0) {
      Alert.alert('Empty Cart', 'Add some items to your cart before checking out.');
      return;
    }

    try {
      // For now, navigate to a checkout screen
      // In production, this would create a Shopify checkout
      router.push('/checkout');
    } catch (error) {
      console.error('❌ Error proceeding to checkout:', error);
      Alert.alert('Error', 'Failed to proceed to checkout. Please try again.');
    }
  };

  const renderCartItem = (item: CartItem) => (
    <View key={item.id} style={styles.cartItem}>
      <Image
        source={{ uri: item.product.images?.[0] || 'https://via.placeholder.com/80x80?text=Product' }}
        style={styles.productImage}
        contentFit="cover"
      />
      
      <View style={styles.itemDetails}>
        <Text style={styles.productName} numberOfLines={2}>
          {item.product.name}
        </Text>
        
        {item.variant && (
          <Text style={styles.variantText}>
            {item.variant.title}
          </Text>
        )}
        
        <Text style={styles.priceText}>
          ${item.price.toFixed(2)}
        </Text>
      </View>
      
      <TouchableOpacity
        style={styles.removeButton}
        onPress={() => removeItem(item.id, item.product.name)}
        disabled={updating === item.id}
      >
        <Trash2 size={20} color={colors.accent.error} />
      </TouchableOpacity>
    </View>
  );

  const renderEmptyCart = () => (
    <View style={styles.emptyCart}>
      <ShoppingBag size={64} color={colors.text.secondary} />
      <Text style={styles.emptyTitle}>Your cart is empty</Text>
      <Text style={styles.emptySubtitle}>
        Add some products to get started
      </Text>
      <TouchableOpacity
        style={styles.shopButton}
        onPress={() => router.push('/store')}
      >
        <Text style={styles.shopButtonText}>Start Shopping</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <ModernHeader title="Shopping Cart" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading cart...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ModernHeader title="Shopping Cart" />

      {cart && cart.items.length > 0 && (
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={clearCart}>
            <Text style={styles.clearText}>Clear All</Text>
          </TouchableOpacity>
        </View>
      )}

      {!cart || cart.items.length === 0 ? (
        renderEmptyCart()
      ) : (
        <>
          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            <View style={styles.itemsContainer}>
              {cart.items.map(renderCartItem)}
            </View>
            
            {/* Cart Summary */}
            <View style={styles.summary}>
              <Text style={styles.summaryTitle}>Order Summary</Text>
              
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Subtotal</Text>
                <Text style={styles.summaryValue}>${cart.subtotal.toFixed(2)}</Text>
              </View>

              <View style={[styles.summaryRow, styles.totalRow]}>
                <Text style={styles.totalLabel}>Total</Text>
                <Text style={styles.totalValue}>${cart.total.toFixed(2)}</Text>
              </View>
            </View>
            
            <View style={styles.bottomSpacing} />
          </ScrollView>

          {/* Fixed Checkout Button */}
          <View style={styles.checkoutContainer}>
            <TouchableOpacity
              style={styles.checkoutButton}
              onPress={proceedToCheckout}
            >
              <CreditCard size={20} color="#FFFFFF" />
              <Text style={styles.checkoutText}>
                Proceed to Checkout • ${cart.total.toFixed(2)}
              </Text>
            </TouchableOpacity>
          </View>
        </>
      )}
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
    marginTop: 16,
  },
  content: {
    flex: 1,
  },
  headerActions: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    alignItems: 'flex-end',
  },
  clearText: {
    ...typography.body,
    color: colors.accent.error,
    fontWeight: '600',
  },
  emptyCart: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyTitle: {
    ...typography.h2,
    marginTop: 24,
    marginBottom: 8,
  },
  emptySubtitle: {
    ...typography.body,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: 32,
  },
  shopButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
  },
  shopButtonText: {
    ...typography.button,
    color: '#FFFFFF',
  },
  itemsContainer: {
    padding: 16,
  },
  cartItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  productImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    backgroundColor: colors.border,
  },
  itemDetails: {
    flex: 1,
    marginLeft: 12,
  },
  productName: {
    ...typography.body,
    fontWeight: '600',
    marginBottom: 4,
  },
  variantText: {
    ...typography.bodySmall,
    color: colors.text.secondary,
    marginBottom: 4,
  },
  priceText: {
    ...typography.body,
    color: colors.primary,
    fontWeight: '600',
  },

  removeButton: {
    padding: 8,
  },
  summary: {
    backgroundColor: colors.surface,
    margin: 16,
    padding: 20,
    borderRadius: 12,
  },
  summaryTitle: {
    ...typography.h3,
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  summaryLabel: {
    ...typography.body,
    color: colors.text.secondary,
  },
  summaryValue: {
    ...typography.body,
    fontWeight: '600',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 12,
    marginTop: 8,
  },
  totalLabel: {
    ...typography.h3,
  },
  totalValue: {
    ...typography.h3,
    color: colors.primary,
  },
  bottomSpacing: {
    height: 100,
  },
  checkoutContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    padding: 16,
  },
  checkoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  checkoutText: {
    ...typography.button,
    color: '#FFFFFF',
  },
});
