import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../lib/supabase';

export interface Purchase {
  id: string;
  user_id: string;
  product_id: string;
  product_name: string;
  product_type: string;
  variant_id?: string;
  purchase_price: number;
  currency: string;
  payment_method: string;
  payment_intent_id?: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded' | 'cancelled';
  purchase_date: string;
  download_count: number;
  last_downloaded_at?: string;
  created_at: string;
  updated_at: string;
}

export interface PurchaseServiceResult {
  success: boolean;
  data?: any;
  error?: string;
}

class PurchaseService {
  private static instance: PurchaseService;
  private purchases: Purchase[] = [];
  private isLoaded = false;

  static getInstance(): PurchaseService {
    if (!PurchaseService.instance) {
      PurchaseService.instance = new PurchaseService();
    }
    return PurchaseService.instance;
  }

  // Record a new purchase
  async recordPurchase(purchaseData: {
    product_id: string;
    product_name: string;
    purchase_price: number;
    payment_intent_id?: string;
    variant_id?: string;
    currency?: string;
    product_type?: string;
  }): Promise<PurchaseServiceResult> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        return { success: false, error: 'User not authenticated' };
      }

      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/purchases`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`
        },
        body: JSON.stringify({
          ...purchaseData,
          currency: purchaseData.currency || 'USD',
          product_type: purchaseData.product_type || 'ebook'
        })
      });

      const result = await response.json();

      if (!response.ok) {
        return { success: false, error: result.error || 'Failed to record purchase' };
      }

      // Add to local cache
      if (result.purchase) {
        this.purchases.unshift(result.purchase);
        await this.savePurchasesToCache();
      }

      return { success: true, data: result.purchase };
    } catch (error) {
      console.error('Error recording purchase:', error);
      return { success: false, error: 'Network error' };
    }
  }

  // Load user's purchases
  async loadPurchases(forceRefresh = false): Promise<PurchaseServiceResult> {
    try {
      if (this.isLoaded && !forceRefresh) {
        return { success: true, data: this.purchases };
      }

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        return { success: false, error: 'User not authenticated' };
      }

      // Try to load from cache first
      if (!forceRefresh) {
        const cached = await this.loadPurchasesFromCache();
        if (cached.length > 0) {
          this.purchases = cached;
          this.isLoaded = true;
          return { success: true, data: this.purchases };
        }
      }

      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/purchases`, {
        headers: {
          'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`
        }
      });

      const result = await response.json();

      if (!response.ok) {
        return { success: false, error: result.error || 'Failed to load purchases' };
      }

      this.purchases = result.purchases || [];
      this.isLoaded = true;
      await this.savePurchasesToCache();

      return { success: true, data: this.purchases };
    } catch (error) {
      console.error('Error loading purchases:', error);
      return { success: false, error: 'Network error' };
    }
  }

  // Get user's library (completed purchases only)
  async getLibrary(): Promise<PurchaseServiceResult> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        return { success: false, error: 'User not authenticated' };
      }

      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/purchases/library`, {
        headers: {
          'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`
        }
      });

      const result = await response.json();

      if (!response.ok) {
        return { success: false, error: result.error || 'Failed to load library' };
      }

      return { success: true, data: result.library || [] };
    } catch (error) {
      console.error('Error loading library:', error);
      return { success: false, error: 'Network error' };
    }
  }

  // Check if user owns a specific product
  async checkOwnership(productId: string, variantId?: string): Promise<PurchaseServiceResult> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        return { success: false, error: 'User not authenticated' };
      }

      // Check local cache first
      const ownedLocally = this.purchases.some(purchase => 
        purchase.product_id === productId && 
        purchase.variant_id === variantId &&
        purchase.status === 'completed'
      );

      if (ownedLocally) {
        return { success: true, data: { owned: true } };
      }

      // Check with server
      const queryParams = variantId ? `?variant_id=${variantId}` : '';
      const response = await fetch(
        `${process.env.EXPO_PUBLIC_API_URL}/api/purchases/check/${productId}${queryParams}`,
        {
          headers: {
            'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`
          }
        }
      );

      const result = await response.json();

      if (!response.ok) {
        return { success: false, error: result.error || 'Failed to check ownership' };
      }

      return { success: true, data: { owned: result.owned, purchase: result.purchase } };
    } catch (error) {
      console.error('Error checking ownership:', error);
      return { success: false, error: 'Network error' };
    }
  }

  // Track download
  async trackDownload(purchaseId: string): Promise<PurchaseServiceResult> {
    try {
      const response = await fetch(
        `${process.env.EXPO_PUBLIC_API_URL}/api/purchases/${purchaseId}/download`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`
          }
        }
      );

      const result = await response.json();

      if (!response.ok) {
        return { success: false, error: result.error || 'Failed to track download' };
      }

      // Update local cache
      const purchaseIndex = this.purchases.findIndex(p => p.id === purchaseId);
      if (purchaseIndex !== -1) {
        this.purchases[purchaseIndex].download_count = result.download_count;
        this.purchases[purchaseIndex].last_downloaded_at = new Date().toISOString();
        await this.savePurchasesToCache();
      }

      return { success: true, data: result };
    } catch (error) {
      console.error('Error tracking download:', error);
      return { success: false, error: 'Network error' };
    }
  }

  // Get purchases from cache
  private async loadPurchasesFromCache(): Promise<Purchase[]> {
    try {
      const cached = await AsyncStorage.getItem('user_purchases');
      return cached ? JSON.parse(cached) : [];
    } catch (error) {
      console.error('Error loading purchases from cache:', error);
      return [];
    }
  }

  // Save purchases to cache
  private async savePurchasesToCache(): Promise<void> {
    try {
      await AsyncStorage.setItem('user_purchases', JSON.stringify(this.purchases));
    } catch (error) {
      console.error('Error saving purchases to cache:', error);
    }
  }

  // Clear cache (useful for logout)
  async clearCache(): Promise<void> {
    try {
      await AsyncStorage.removeItem('user_purchases');
      this.purchases = [];
      this.isLoaded = false;
    } catch (error) {
      console.error('Error clearing purchases cache:', error);
    }
  }

  // Get cached purchases (synchronous)
  getCachedPurchases(): Purchase[] {
    return this.purchases;
  }

  // Check if a product is owned (synchronous, uses cache)
  isProductOwned(productId: string, variantId?: string): boolean {
    return this.purchases.some(purchase => 
      purchase.product_id === productId && 
      purchase.variant_id === variantId &&
      purchase.status === 'completed'
    );
  }
}

export default PurchaseService;
