import { ShoppingCart, CartItem, Product, ProductVariant, Address } from '@/types';
import { apiClient, ApiResponse } from './apiClient';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CART_STORAGE_KEY = 'shopping_cart';

class CartService {
  private cart: ShoppingCart | null = null;
  private listeners: Array<(cart: ShoppingCart | null) => void> = [];

  constructor() {
    this.loadCartFromStorage();
  }

  // Subscribe to cart changes
  subscribe(listener: (cart: ShoppingCart | null) => void): () => void {
    // Check if this listener is already subscribed to prevent duplicates
    if (this.listeners.includes(listener)) {
      return () => {
        this.listeners = this.listeners.filter(l => l !== listener);
      };
    }

    this.listeners.push(listener);

    // Immediately notify the new listener with current cart state
    listener(this.cart);

    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  // Notify all listeners of cart changes
  private notifyListeners(): void {
    this.listeners.forEach((listener, index) => {
      listener(this.cart);
    });
  }

  // Load cart from local storage
  private async loadCartFromStorage(): Promise<void> {
    try {
      const cartData = await AsyncStorage.getItem(CART_STORAGE_KEY);
      if (cartData) {
        this.cart = JSON.parse(cartData);
        this.notifyListeners();
      }
    } catch (error) {
      console.error('Error loading cart from storage:', error);
    }
  }

  // Save cart to local storage
  private async saveCartToStorage(): Promise<void> {
    try {
      if (this.cart) {
        await AsyncStorage.setItem(CART_STORAGE_KEY, JSON.stringify(this.cart));
      } else {
        await AsyncStorage.removeItem(CART_STORAGE_KEY);
      }
    } catch (error) {
      console.error('Error saving cart to storage:', error);
    }
  }

  // Get current cart
  getCart(): ShoppingCart | null {
    return this.cart;
  }

  // Initialize cart for user
  async initializeCart(userId: string): Promise<ShoppingCart> {
    if (!this.cart || this.cart.userId !== userId) {
      this.cart = {
        id: `cart_${userId}_${Date.now()}`,
        userId,
        items: [],
        subtotal: 0,
        total: 0,
        currency: 'USD',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      await this.saveCartToStorage();
      this.notifyListeners();
    }
    return this.cart;
  }

  // Add item to cart
  async addToCart(product: Product, variant?: ProductVariant, quantity: number = 1): Promise<{
    success: boolean;
    cart?: ShoppingCart;
    error?: string;
  }> {
    try {
      if (!this.cart) {
        return { success: false, error: 'Cart not initialized' };
      }

      const existingItemIndex = this.cart.items.findIndex(item =>
        item.productId === product.id &&
        item.variantId === variant?.id
      );

      if (existingItemIndex >= 0) {
        // For ebooks, don't increase quantity - just return success
        // Each ebook should only appear once in cart
        return { success: true, cart: this.cart };
      } else {
        // Add new item with quantity 1 (ebooks don't need multiple quantities)
        const cartItem: CartItem = {
          id: `item_${Date.now()}_${Math.random()}`,
          productId: product.id,
          variantId: variant?.id,
          quantity: 1, // Always 1 for ebooks
          price: variant?.price || product.price,
          product,
          variant
        };
        this.cart.items.push(cartItem);
      }

      this.updateCartTotals();
      await this.saveCartToStorage();
      this.notifyListeners();

      return { success: true, cart: this.cart };
    } catch (error: any) {
      console.error('Error adding to cart:', error);
      return { success: false, error: 'Failed to add item to cart' };
    }
  }

  // Update cart item quantity
  async updateCartItem(itemId: string, quantity: number): Promise<{
    success: boolean;
    cart?: ShoppingCart;
    error?: string;
  }> {
    try {
      if (!this.cart) {
        return { success: false, error: 'Cart not initialized' };
      }

      const itemIndex = this.cart.items.findIndex(item => item.id === itemId);
      if (itemIndex === -1) {
        return { success: false, error: 'Item not found in cart' };
      }

      if (quantity <= 0) {
        // Remove item if quantity is 0 or negative
        this.cart.items.splice(itemIndex, 1);
      } else {
        this.cart.items[itemIndex].quantity = quantity;
      }

      this.updateCartTotals();
      await this.saveCartToStorage();
      this.notifyListeners();

      return { success: true, cart: this.cart };
    } catch (error: any) {
      console.error('Error updating cart item:', error);
      return { success: false, error: 'Failed to update cart item' };
    }
  }

  // Remove item from cart
  async removeFromCart(itemId: string): Promise<{
    success: boolean;
    cart?: ShoppingCart;
    error?: string;
  }> {
    try {
      if (!this.cart) {
        return { success: false, error: 'Cart not initialized' };
      }
      console.log("🛒 Current cart before removal:", this.cart);

      const itemIndex = this.cart.items.findIndex(item => item.id === itemId);
      if (itemIndex === -1) {
        console.log("❌ Item not found with ID:", itemId);
        return { success: false, error: 'Item not found in cart' };
      }
      console.log("✅ Found item at index:", itemIndex);

      // Remove the item
      const removedItem = this.cart.items.splice(itemIndex, 1)[0];
      console.log("🗑️ Removed item:", removedItem);

      // Update totals
      this.updateCartTotals();
      console.log("💰 Updated cart totals:", { subtotal: this.cart.subtotal, total: this.cart.total });

      // Save to storage
      await this.saveCartToStorage();
      console.log("💾 Cart saved to storage");

      // Notify all listeners immediately and with a small delay to ensure state propagation
      this.notifyListeners();
      console.log("📢 Immediate listeners notified, current cart:", this.cart);

      setTimeout(() => {
        this.notifyListeners();
        console.log("📢 Delayed listeners notified, current cart:", this.cart);
      }, 10);

      return { success: true, cart: this.cart };

    } catch (error: any) {
      console.error('❌ Error removing from cart:', error);
      return { success: false, error: 'Failed to remove item from cart' };
    }
  }

  // Clear cart
  async clearCart(): Promise<{ success: boolean; error?: string }> {
    try {
      if (this.cart) {
        this.cart.items = [];
        this.updateCartTotals();
        await this.saveCartToStorage();
        this.notifyListeners();
      }
      return { success: true };
    } catch (error: any) {
      console.error('Error clearing cart:', error);
      return { success: false, error: 'Failed to clear cart' };
    }
  }

  // Update cart totals
  private updateCartTotals(): void {
    if (!this.cart) return;

    this.cart.subtotal = this.cart.items.reduce((total, item) =>
      total + (item.price * item.quantity), 0
    );

    // Total is just the subtotal (no tax or shipping)
    this.cart.total = this.cart.subtotal;
    this.cart.updatedAt = new Date().toISOString();
  }

  // Get cart item count (unique products, not quantities)
  getItemCount(): number {
    return this.cart?.items.length || 0;
  }

  // Calculate shipping rates
  async calculateShipping(address: Address): Promise<{
    success: boolean;
    rates?: Array<{ id: string; title: string; price: number; deliveryTime?: string }>;
    error?: string;
  }> {
    try {
      if (!this.cart) {
        return { success: false, error: 'Cart not initialized' };
      }

      console.log('🚚 Calculating shipping for address:', address);
      console.log('🛒 Cart ID:', this.cart.id);

      const response = await apiClient.post('/shipping/calculate', {
        cartId: this.cart.id,
        address
      });

      console.log('✅ Shipping API response:', response);

      // Check if response has the expected structure
      if (response.success && response.data) {
        const rates = Array.isArray(response.data) ? response.data : response.data.data || response.data;

        if (Array.isArray(rates) && rates.length > 0) {
          return {
            success: true,
            rates: rates
          };
        }
      }

      // If API response is not in expected format, use fallback
      console.warn('⚠️ API response not in expected format, using fallback rates');
      return this.getFallbackShippingRates();

    } catch (error: any) {
      console.error('❌ Error calculating shipping:', error);
      console.error('❌ Error details:', {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data
      });

      // Always provide fallback rates so checkout doesn't break
      return this.getFallbackShippingRates();
    }
  }

  // Get fallback shipping rates when API is unavailable
  private getFallbackShippingRates(): {
    success: boolean;
    rates: Array<{ id: string; title: string; price: number; deliveryTime?: string }>;
  } {
    console.log('🔄 Using fallback shipping rates');

    return {
      success: true,
      rates: [
        {
          id: 'standard',
          title: 'Standard Shipping (FREE)',
          price: 0,
          deliveryTime: '5-7 business days'
        },
        {
          id: 'express',
          title: 'Express Shipping',
          price: 12.99,
          deliveryTime: '2-3 business days'
        },
        {
          id: 'overnight',
          title: 'Overnight Shipping',
          price: 24.99,
          deliveryTime: '1 business day'
        }
      ]
    };
  }

  // Create checkout session
  async createCheckout(shippingAddress: Address, billingAddress: Address, shippingRateId?: string): Promise<{
    success: boolean;
    checkoutUrl?: string;
    checkoutId?: string;
    error?: string;
  }> {
    try {
      if (!this.cart) {
        return { success: false, error: 'Cart not initialized' };
      }

      const response = await apiClient.post<{
        checkoutUrl: string;
        checkoutId: string;
      }>('/shopify/checkout/create', {
        cartId: this.cart.id,
        shippingAddress,
        billingAddress,
        shippingRateId,
        items: this.cart.items
      });

      if (!response.success) {
        return {
          success: false,
          error: response.error || 'Failed to create checkout'
        };
      }

      // Handle nested response structure from backend
      const responseData = response.data?.data || response.data;

      return {
        success: true,
        checkoutUrl: responseData?.checkoutUrl,
        checkoutId: responseData?.checkoutId
      };
    } catch (error: any) {
      console.error('❌ Error creating checkout:', error);
      return {
        success: false,
        error: 'Failed to create checkout'
      };
    }
  }

  // Handle payment result from Shopify checkout
  async handlePaymentResult(checkoutId: string, status: string, paymentStatus?: string, orderNumber?: string): Promise<{
    success: boolean;
    result?: any;
    error?: string;
  }> {
    try {
      console.log('💳 Handling payment result:', {
        checkoutId,
        status,
        paymentStatus,
        orderNumber
      });

      const response = await apiClient.post<any>('/shopify/checkout/result', {
        checkoutId,
        status,
        paymentStatus,
        orderNumber
      });

      if (!response.success) {
        return {
          success: false,
          error: response.error || 'Failed to process payment result'
        };
      }

      // Handle nested response structure from backend
      const responseData = response.data?.data || response.data;

      // If payment was successful, clear the cart
      if (status === 'completed' || paymentStatus === 'paid') {
        await this.clearCart();
        console.log('✅ Cart cleared after successful payment');
      }

      return {
        success: true,
        result: responseData
      };
    } catch (error: any) {
      console.error('❌ Error handling payment result:', error);
      return {
        success: false,
        error: 'Failed to process payment result'
      };
    }
  }

  // Sync cart with server (for logged-in users)
  async syncWithServer(): Promise<void> {
    try {
      if (!this.cart) return;

      const response = await apiClient.post('/shopify/cart/sync', {
        cart: this.cart
      });

      if (!response.success) {
        console.error('❌ Failed to sync cart with server:', response.error);
      }
    } catch (error) {
      console.error('❌ Error syncing cart with server:', error);
    }
  }
}

export const cartService = new CartService();
export default cartService;
