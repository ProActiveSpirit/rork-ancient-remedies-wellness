import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { Image } from 'expo-image';
import {
  ShoppingCart,
  Trash2,
  CreditCard,
  ArrowRight
} from 'lucide-react-native';
import colors from '@/constants/colors';
import typography from '@/constants/typography';
import { cartService } from '@/lib/cartService';
import { ShoppingCart as CartType, CartItem } from '@/types';
import { useRouter } from 'expo-router';
import StripeService from '@/lib/stripeService';
import { useUserStore } from '@/hooks/useUserStore';

export default function CartScreen() {
  const router = useRouter();
  const { user } = useUserStore();
  const [cart, setCart] = useState<CartType | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [removingItemId, setRemovingItemId] = useState<string | null>(null);


  useEffect(() => {
    loadCart();

    // Subscribe to cart changes
    const unsubscribe = cartService.subscribe((updatedCart) => {
      // Force re-render by using functional state update
      setCart(prevCart => {
        return updatedCart;
      });
    });

    return () => {
      console.log("🔧 Tab Cart component unmounting, cleaning up subscription");
      unsubscribe();
    };
  }, []);

  const loadCart = async () => {
    try {
      if (user?.id) {
        await cartService.initializeCart(user.id);
      }
      const currentCart = cartService.getCart();
      setCart(currentCart);
    } catch (error) {
      console.error('Error loading cart:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadCart();
    setRefreshing(false);
  };



  const removeItem = async (itemId: string, productName: string) => {
    Alert.alert(
      'Remove Item',
      `Remove ${productName} from cart?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              console.log("🗑️ Tab Cart: Removing item", itemId, productName);
              setRemovingItemId(itemId);

              const result = await cartService.removeFromCart(itemId);
              console.log("🗑️ Tab Cart: Remove result", result);

              if (result.success) {
                // Force update the local cart state to ensure UI updates
                console.log("✅ Tab Cart: Item removed successfully, updating local cart state");
                console.log("📦 Tab Cart: New cart state:", result.cart);

                // Force a complete state refresh
                setCart(null); // Clear first
                setTimeout(() => {
                  setCart(result.cart || null);
                }, 10);

                // Also reload cart from service as a fallback
                setTimeout(() => {
                  const currentCart = cartService.getCart();
                  setCart(currentCart);
                }, 100);
              } else {
                Alert.alert('Error', result.error || 'Failed to remove item');
              }
            } catch (error) {
              console.error('❌ Tab Cart: Error removing item:', error);
              Alert.alert('Error', 'Failed to remove item');
            } finally {
              setRemovingItemId(null);
            }
          }
        }
      ]
    );
  };

  const proceedToCheckout = () => {
    if (!cart || cart.items.length === 0) {
      Alert.alert('Empty Cart', 'Please add items to your cart before checkout.');
      return;
    }

    if (!user) {
      Alert.alert(
        'Sign In Required',
        'Please sign in to proceed with checkout.',
        [
          {
            text: 'Sign In',
            onPress: () => router.push('/auth/signin')
          },
          { text: 'Cancel', style: 'cancel' }
        ]
      );
      return;
    }

    router.push('/checkout');
  };

  const renderCartItem = (item: CartItem) => {
    const isRemoving = removingItemId === item.id;
    return (
      <View key={`${item.id}-${cart?.updatedAt}`} style={[styles.cartItem, isRemoving && { opacity: 0.5 }]}>
        <Image
          source={{ uri: item.product.images?.[0] || 'https://via.placeholder.com/150x200?text=Product' }}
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

        <View style={styles.itemActions}>
          <TouchableOpacity
            style={styles.removeButton}
            onPress={() => removeItem(item.id, item.product.name)}
            disabled={isRemoving}
          >
            {isRemoving ? (
              <ActivityIndicator size="small" color={colors.accent.error} />
            ) : (
              <Trash2 size={20} color={colors.accent.error} />
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading cart...</Text>
      </View>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <View style={styles.emptyContainer} key={`empty-${cart?.updatedAt || 'no-cart'}`}>
        <ShoppingCart size={80} color={colors.text.light} />
        <Text style={styles.emptyTitle}>Your cart is empty</Text>
        <Text style={styles.emptySubtitle}>
          Add some products to get started
        </Text>
        <TouchableOpacity
          style={styles.shopButton}
          onPress={() => router.push('/(tabs)/ebooks')}
        >
          <Text style={styles.shopButtonText}>Start Shopping</Text>
          <ArrowRight size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.header}>
          <Text style={styles.title}>Shopping Cart</Text>
          <Text style={styles.itemCount}>
            {cart.items.length} {cart.items.length === 1 ? 'item' : 'items'}
          </Text>
        </View>

        <View style={styles.cartItems} key={`cart-items-${cart.items.length}-${cart.updatedAt}`}>
          {cart.items.map(renderCartItem)}
        </View>

        <View style={styles.summary}>
          <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total:</Text>
            <Text style={styles.totalValue}>${cart.total.toFixed(2)}</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.checkoutContainer}>
        <TouchableOpacity
          style={styles.checkoutButton}
          onPress={proceedToCheckout}
        >
          <CreditCard size={20} color="#FFFFFF" />
          <Text style={styles.checkoutButtonText}>
            Proceed to Checkout
          </Text>
        </TouchableOpacity>
      </View>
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
    backgroundColor: colors.background,
  },
  loadingText: {
    ...typography.body,
    color: colors.text.secondary,
    marginTop: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
    paddingHorizontal: 24,
  },
  emptyTitle: {
    ...typography.h2,
    color: colors.text.primary,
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
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    gap: 8,
  },
  shopButtonText: {
    ...typography.button,
    color: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    ...typography.h1,
    color: colors.text.primary,
    marginBottom: 4,
  },
  itemCount: {
    ...typography.body,
    color: colors.text.secondary,
  },
  cartItems: {
    padding: 16,
  },
  cartItem: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  productImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  itemDetails: {
    flex: 1,
    marginLeft: 16,
  },
  productName: {
    ...typography.h3,
    color: colors.text.primary,
    marginBottom: 4,
  },
  variantText: {
    ...typography.caption,
    color: colors.text.secondary,
    marginBottom: 4,
  },
  priceText: {
    ...typography.body,
    color: colors.text.secondary,
    marginBottom: 8,
  },
  itemActions: {
    alignItems: 'flex-end',
    justifyContent: 'center',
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
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  summaryLabel: {
    ...typography.body,
    color: colors.text.secondary,
  },
  summaryValue: {
    ...typography.body,
    color: colors.text.primary,
    fontWeight: '600',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 12,
    marginTop: 8,
    marginBottom: 0,
  },
  totalLabel: {
    ...typography.h3,
    color: colors.text.primary,
  },
  totalValue: {
    ...typography.h3,
    color: colors.primary,
    fontWeight: '700',
  },
  checkoutContainer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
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
  checkoutButtonText: {
    ...typography.button,
    color: '#FFFFFF',
  },
});
