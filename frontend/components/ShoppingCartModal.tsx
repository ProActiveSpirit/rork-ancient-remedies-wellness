import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, Modal, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Image } from 'expo-image';
import { X, Trash2, ShoppingBag } from 'lucide-react-native';
import colors from '@/constants/colors';
import typography from '@/constants/typography';
import { ShoppingCart, CartItem } from '@/types';
import { cartService } from '@/lib/cartService';

interface ShoppingCartModalProps {
  visible: boolean;
  onClose: () => void;
  onCheckout: (cart: ShoppingCart) => void;
}

export default function ShoppingCartModal({
  visible,
  onClose,
  onCheckout
}: ShoppingCartModalProps) {
  const [cart, setCart] = useState<ShoppingCart | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      loadCart();
    }

    // Subscribe to cart changes
    const unsubscribe = cartService.subscribe((updatedCart) => {
      setCart(updatedCart);
    });

    return unsubscribe;
  }, [visible]);

  const loadCart = () => {
    const currentCart = cartService.getCart();
    setCart(currentCart);
  };



  const handleRemoveItem = async (itemId: string) => {
    Alert.alert(
      'Remove Item',
      'Are you sure you want to remove this item from your cart?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            try {
              const result = await cartService.removeFromCart(itemId);
              if (!result.success) {
                Alert.alert('Error', result.error || 'Failed to remove item');
              }
            } catch (error) {
              Alert.alert('Error', 'Failed to remove item');
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  const handleClearCart = async () => {
    Alert.alert(
      'Clear Cart',
      'Are you sure you want to remove all items from your cart?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            try {
              const result = await cartService.clearCart();
              if (!result.success) {
                Alert.alert('Error', result.error || 'Failed to clear cart');
              }
            } catch (error) {
              Alert.alert('Error', 'Failed to clear cart');
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  const handleCheckout = () => {
    if (cart && cart.items.length > 0) {
      onCheckout(cart);
      onClose();
    }
  };

  const formatPrice = (price: number) => {
    return `$${price.toFixed(2)}`;
  };

  const renderCartItem = (item: CartItem) => (
    <View key={item.id} style={styles.cartItem}>
      <Image 
        source={{ uri: item.product.images[0] || 'https://via.placeholder.com/80' }} 
        style={styles.itemImage}
        contentFit="cover"
      />
      
      <View style={styles.itemDetails}>
        <Text style={styles.itemName} numberOfLines={2}>
          {item.product.name}
        </Text>
        
        {item.variant && (
          <Text style={styles.itemVariant}>
            {Object.entries(item.variant.options).map(([key, value]) => `${key}: ${value}`).join(', ')}
          </Text>
        )}
        
        <Text style={styles.itemPrice}>
          {formatPrice(item.price)}
        </Text>
      </View>
      
      <View style={styles.itemActions}>
        <TouchableOpacity
          style={styles.removeButton}
          onPress={() => handleRemoveItem(item.id)}
          disabled={loading}
        >
          <Trash2 size={16} color={colors.accent.error} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Shopping Cart</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <X size={24} color={colors.text.primary} />
          </TouchableOpacity>
        </View>

        {cart && cart.items.length > 0 ? (
          <>
            {/* Cart Items */}
            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
              <View style={styles.itemsContainer}>
                {cart.items.map(renderCartItem)}
              </View>
              
              {/* Clear Cart Button */}
              <TouchableOpacity 
                style={styles.clearCartButton}
                onPress={handleClearCart}
                disabled={loading}
              >
                <Text style={styles.clearCartText}>Clear Cart</Text>
              </TouchableOpacity>
            </ScrollView>

            {/* Cart Summary */}
            <View style={styles.summary}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Subtotal</Text>
                <Text style={styles.summaryValue}>{formatPrice(cart.subtotal)}</Text>
              </View>
              
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Tax</Text>
                <Text style={styles.summaryValue}>{formatPrice(cart.tax)}</Text>
              </View>
              
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Shipping</Text>
                <Text style={styles.summaryValue}>
                  {cart.shipping === 0 ? 'FREE' : formatPrice(cart.shipping)}
                </Text>
              </View>
              
              <View style={[styles.summaryRow, styles.totalRow]}>
                <Text style={styles.totalLabel}>Total</Text>
                <Text style={styles.totalValue}>{formatPrice(cart.total)}</Text>
              </View>
              
              {cart.shipping === 0 && cart.subtotal < 50 && (
                <Text style={styles.freeShippingNote}>
                  Add ${(50 - cart.subtotal).toFixed(2)} more for free shipping!
                </Text>
              )}
            </View>

            {/* Checkout Button */}
            <View style={styles.checkoutContainer}>
              <TouchableOpacity 
                style={styles.checkoutButton}
                onPress={handleCheckout}
                disabled={loading}
              >
                <ShoppingBag size={20} color="#FFFFFF" />
                <Text style={styles.checkoutButtonText}>
                  Proceed to Checkout
                </Text>
              </TouchableOpacity>
            </View>
          </>
        ) : (
          /* Empty Cart */
          <View style={styles.emptyCart}>
            <ShoppingBag size={64} color={colors.text.secondary} />
            <Text style={styles.emptyTitle}>Your cart is empty</Text>
            <Text style={styles.emptyDescription}>
              Add some products to get started
            </Text>
            <TouchableOpacity 
              style={styles.continueShoppingButton}
              onPress={onClose}
            >
              <Text style={styles.continueShoppingText}>Continue Shopping</Text>
            </TouchableOpacity>
          </View>
        )}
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
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    ...typography.h3,
  },
  closeButton: {
    padding: 4,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  itemsContainer: {
    paddingVertical: 16,
  },
  cartItem: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  itemDetails: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'space-between',
  },
  itemName: {
    ...typography.body,
    fontWeight: '600',
    marginBottom: 4,
  },
  itemVariant: {
    ...typography.caption,
    color: colors.text.secondary,
    marginBottom: 4,
  },
  itemPrice: {
    ...typography.body,
    color: colors.primary,
    fontWeight: '600',
  },
  itemActions: {
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  removeButton: {
    padding: 8,
  },
  clearCartButton: {
    alignSelf: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  clearCartText: {
    ...typography.body,
    color: colors.accent.error,
  },
  summary: {
    backgroundColor: colors.card,
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: colors.border,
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
    paddingTop: 8,
    marginTop: 8,
  },
  totalLabel: {
    ...typography.h5,
    fontWeight: '600',
  },
  totalValue: {
    ...typography.h5,
    color: colors.primary,
    fontWeight: '600',
  },
  freeShippingNote: {
    ...typography.caption,
    color: colors.accent.success,
    textAlign: 'center',
    marginTop: 8,
  },
  checkoutContainer: {
    padding: 20,
    backgroundColor: colors.card,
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
  emptyCart: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    ...typography.h3,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyDescription: {
    ...typography.body,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: 24,
  },
  continueShoppingButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  continueShoppingText: {
    ...typography.button,
    color: '#FFFFFF',
  },
});
