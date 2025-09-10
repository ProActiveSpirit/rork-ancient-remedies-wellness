import { Ebook, EbookPurchase, EbookAccess } from '@/types';
import { supabase } from './supabase';
import { STRIPE_CONFIG } from '@/constants/stripe';
import axios from 'axios';

const API_BASE_URL = STRIPE_CONFIG.apiBaseUrl;

// Create axios instance with auth interceptor
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to add auth token
apiClient.interceptors.request.use(
  async (config) => {
    try {
      const session = await supabase.auth.getSession();
      if (session.data.session?.access_token) {
        config.headers.Authorization = `Bearer ${session.data.session.access_token}`;
      }
    } catch (error) {
      console.error('Error getting auth token:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

class EbookService {
  // Get all available eBooks
  async getEbooks(): Promise<Ebook[]> {
    try {
      const response = await apiClient.get('/ebooks');
      return response.data;
    } catch (error) {
      console.error('Error fetching eBooks:', error);
      // Fallback to mock data if API fails
      const { ebooks } = await import('@/mocks/ebooks');
      return ebooks;
    }
  }

  // Get eBook by ID
  async getEbook(id: string): Promise<Ebook | null> {
    try {
      const response = await apiClient.get(`/ebooks/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching eBook:', error);
      // Fallback to mock data
      const { ebooks } = await import('@/mocks/ebooks');
      return ebooks.find(ebook => ebook.id === id) || null;
    }
  }

  // Check user's access to eBooks
  async getUserEbookAccess(userId: string): Promise<EbookAccess[]> {
    try {
      const response = await apiClient.get(`/users/${userId}/ebook-access`);
      return response.data;
    } catch (error) {
      console.error('Error fetching eBook access:', error);
      return [];
    }
  }

  // Check access to specific eBook
  async checkEbookAccess(userId: string, ebookId: string): Promise<EbookAccess> {
    try {
      const response = await apiClient.get(`/users/${userId}/ebook-access/${ebookId}`);
      return response.data;
    } catch (error) {
      console.error('Error checking eBook access:', error);

      // Fallback: Check if user has premium subscription for basic access
      try {
        const session = await supabase.auth.getSession();
        if (session.data.session) {
          // Get user subscription status from your existing user store
          const { data: profile } = await supabase
            .from('profiles')
            .select('subscription_status')
            .eq('id', userId)
            .single();

          if (profile?.subscription_status === 'premium') {
            return {
              ebookId,
              hasAccess: true,
              accessType: 'subscription'
            };
          }
        }
      } catch (fallbackError) {
        console.error('Error checking subscription status:', fallbackError);
      }

      return {
        ebookId,
        hasAccess: false,
        accessType: 'preview'
      };
    }
  }

  // Purchase eBook individually
  async purchaseEbook(ebookId: string, paymentMethodId: string): Promise<{ success: boolean; error?: string; purchase?: EbookPurchase }> {
    try {
      const response = await apiClient.post('/ebooks/purchase', {
        ebookId,
        paymentMethodId
      });
      
      return {
        success: true,
        purchase: response.data
      };
    } catch (error: any) {
      console.error('Error purchasing eBook:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to purchase eBook'
      };
    }
  }

  // Get user's purchased eBooks
  async getUserPurchases(userId: string): Promise<EbookPurchase[]> {
    try {
      const response = await apiClient.get(`/users/${userId}/ebook-purchases`);
      return response.data;
    } catch (error) {
      console.error('Error fetching user purchases:', error);
      return [];
    }
  }

  // Download eBook (for purchased content)
  async downloadEbook(ebookId: string): Promise<{ success: boolean; downloadUrl?: string; error?: string }> {
    try {
      const response = await apiClient.post(`/ebooks/${ebookId}/download`);
      return {
        success: true,
        downloadUrl: response.data.downloadUrl
      };
    } catch (error: any) {
      console.error('Error downloading eBook:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to download eBook'
      };
    }
  }

  // Get eBook preview/sample content
  async getEbookPreview(ebookId: string): Promise<{ success: boolean; previewUrl?: string; error?: string }> {
    try {
      const response = await apiClient.get(`/ebooks/${ebookId}/preview`);
      return {
        success: true,
        previewUrl: response.data.previewUrl
      };
    } catch (error: any) {
      console.error('Error getting eBook preview:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Preview not available'
      };
    }
  }

  // Search eBooks
  async searchEbooks(query: string, filters?: {
    category?: string;
    priceRange?: { min: number; max: number };
    isPremium?: boolean;
  }): Promise<Ebook[]> {
    try {
      const response = await apiClient.get('/ebooks/search', {
        params: { query, ...filters }
      });
      return response.data;
    } catch (error) {
      console.error('Error searching eBooks:', error);
      // Fallback to local search
      const { ebooks } = await import('@/mocks/ebooks');
      return ebooks.filter(ebook => 
        ebook.title.toLowerCase().includes(query.toLowerCase()) ||
        ebook.author.toLowerCase().includes(query.toLowerCase()) ||
        ebook.description.toLowerCase().includes(query.toLowerCase())
      );
    }
  }

  // Get eBook categories
  async getEbookCategories(): Promise<string[]> {
    try {
      const response = await apiClient.get('/ebooks/categories');
      return response.data;
    } catch (error) {
      console.error('Error fetching eBook categories:', error);
      // Fallback categories
      return ['Health & Wellness', 'Nutrition', 'Herbal Medicine', 'Natural Remedies', 'Mindfulness'];
    }
  }

  // Create payment intent for eBook purchase
  async createEbookPaymentIntent(ebookId: string, userId: string): Promise<{
    success: boolean;
    clientSecret?: string;
    amount?: number;
    error?: string
  }> {
    try {
      // First get the eBook details to determine price
      const ebook = await this.getEbook(ebookId);
      if (!ebook) {
        return {
          success: false,
          error: 'eBook not found'
        };
      }

      const response = await apiClient.post('/payments/create-intent', {
        amount: Math.round(ebook.price * 100), // Convert to cents
        currency: 'usd',
        metadata: {
          type: 'ebook_purchase',
          ebookId,
          userId,
          ebookTitle: ebook.title
        },
        description: `eBook: ${ebook.title}`
      });

      return {
        success: true,
        clientSecret: response.data.clientSecret,
        amount: Math.round(ebook.price * 100)
      };
    } catch (error: any) {
      console.error('Error creating payment intent:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to create payment intent'
      };
    }
  }

  // Confirm eBook purchase after payment
  async confirmEbookPurchase(paymentIntentId: string, ebookId: string): Promise<{
    success: boolean;
    purchase?: EbookPurchase;
    error?: string;
  }> {
    try {
      const response = await apiClient.post('/ebooks/confirm-purchase', {
        paymentIntentId,
        ebookId
      });
      
      return {
        success: true,
        purchase: response.data
      };
    } catch (error: any) {
      console.error('Error confirming eBook purchase:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to confirm purchase'
      };
    }
  }
}

export const ebookService = new EbookService();
export default ebookService;
