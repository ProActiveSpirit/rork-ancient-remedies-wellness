import { Recipe, RecipeAccess, RecipeShare } from '@/types';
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

class RecipeService {
  // Get all available recipes
  async getRecipes(): Promise<Recipe[]> {
    try {
      const response = await apiClient.get('/recipes');
      return response.data;
    } catch (error) {
      console.error('Error fetching recipes:', error);
      // Fallback to mock data if API fails
      const { recipes } = await import('@/mocks/recipes');
      return recipes;
    }
  }

  // Get recipe by ID
  async getRecipe(id: string): Promise<Recipe | null> {
    try {
      const response = await apiClient.get(`/recipes/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching recipe:', error);
      // Fallback to mock data
      const { recipes } = await import('@/mocks/recipes');
      return recipes.find(recipe => recipe.id === id) || null;
    }
  }

  // Check user's access to recipes
  async getUserRecipeAccess(userId: string): Promise<RecipeAccess[]> {
    try {
      const response = await apiClient.get(`/users/${userId}/recipe-access`);
      return response.data;
    } catch (error) {
      console.error('Error fetching recipe access:', error);
      return [];
    }
  }

  // Check access to specific recipe
  async checkRecipeAccess(userId: string, recipeId: string): Promise<RecipeAccess> {
    try {
      const response = await apiClient.get(`/users/${userId}/recipe-access/${recipeId}`);
      return response.data;
    } catch (error) {
      console.error('Error checking recipe access:', error);
      return {
        recipeId,
        hasAccess: false,
        accessType: 'free'
      };
    }
  }

  // Get user's weekly free recipe
  async getWeeklyFreeRecipe(userId: string): Promise<Recipe | null> {
    try {
      const response = await apiClient.get(`/users/${userId}/weekly-free-recipe`);
      return response.data;
    } catch (error) {
      console.error('Error fetching weekly free recipe:', error);
      return null;
    }
  }

  // Claim weekly free recipe
  async claimWeeklyFreeRecipe(userId: string, recipeId: string): Promise<{
    success: boolean;
    error?: string;
    access?: RecipeAccess;
  }> {
    try {
      const response = await apiClient.post(`/users/${userId}/claim-weekly-recipe`, {
        recipeId
      });
      
      return {
        success: true,
        access: response.data
      };
    } catch (error: any) {
      console.error('Error claiming weekly free recipe:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to claim weekly recipe'
      };
    }
  }

  // Search recipes
  async searchRecipes(query: string, filters?: {
    category?: string;
    difficulty?: string;
    maxTime?: number;
    isPremium?: boolean;
  }): Promise<Recipe[]> {
    try {
      const response = await apiClient.get('/recipes/search', {
        params: { query, ...filters }
      });
      return response.data;
    } catch (error) {
      console.error('Error searching recipes:', error);
      // Fallback to local search
      const { recipes } = await import('@/mocks/recipes');
      return recipes.filter(recipe =>
        recipe.title?.toLowerCase().includes(query.toLowerCase()) ||
        recipe.description?.toLowerCase().includes(query.toLowerCase()) ||
        recipe.ingredients?.some(ing => ing.name?.toLowerCase().includes(query.toLowerCase()))
      );
    }
  }

  // Get recipe categories
  async getRecipeCategories(): Promise<string[]> {
    try {
      const response = await apiClient.get('/recipes/categories');
      return response.data;
    } catch (error) {
      console.error('Error fetching recipe categories:', error);
      // Fallback categories
      return ['Breakfast', 'Lunch', 'Dinner', 'Snacks', 'Beverages', 'Desserts'];
    }
  }

  // Create shareable recipe link
  async createRecipeShare(recipeId: string, platform: string): Promise<{
    success: boolean;
    shareUrl?: string;
    imageUrl?: string;
    error?: string;
  }> {
    try {
      const response = await apiClient.post('/recipes/share', {
        recipeId,
        platform
      });
      
      return {
        success: true,
        shareUrl: response.data.shareUrl,
        imageUrl: response.data.imageUrl
      };
    } catch (error: any) {
      console.error('Error creating recipe share:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to create share link'
      };
    }
  }

  // Get recipe share analytics
  async getRecipeShareAnalytics(recipeId: string): Promise<{
    totalShares: number;
    platformBreakdown: { [platform: string]: number };
  }> {
    try {
      const response = await apiClient.get(`/recipes/${recipeId}/share-analytics`);
      return response.data;
    } catch (error) {
      console.error('Error fetching share analytics:', error);
      return {
        totalShares: 0,
        platformBreakdown: {}
      };
    }
  }

  // Text-to-speech functionality
  async getRecipeAudio(recipeId: string, instructionIndex?: number): Promise<{
    success: boolean;
    audioUrl?: string;
    error?: string;
  }> {
    try {
      const response = await apiClient.get(`/recipes/${recipeId}/audio`, {
        params: { instructionIndex }
      });
      
      return {
        success: true,
        audioUrl: response.data.audioUrl
      };
    } catch (error: any) {
      console.error('Error getting recipe audio:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Audio not available'
      };
    }
  }

  // Save recipe progress/timer state
  async saveRecipeProgress(recipeId: string, progress: {
    currentStep: number;
    timers: { [stepIndex: number]: { remaining: number; isActive: boolean } };
    completedSteps: number[];
  }): Promise<{ success: boolean; error?: string }> {
    try {
      await apiClient.post(`/recipes/${recipeId}/progress`, progress);
      return { success: true };
    } catch (error: any) {
      console.error('Error saving recipe progress:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to save progress'
      };
    }
  }

  // Get saved recipe progress
  async getRecipeProgress(recipeId: string): Promise<{
    currentStep: number;
    timers: { [stepIndex: number]: { remaining: number; isActive: boolean } };
    completedSteps: number[];
  } | null> {
    try {
      const response = await apiClient.get(`/recipes/${recipeId}/progress`);
      return response.data;
    } catch (error) {
      console.error('Error getting recipe progress:', error);
      return null;
    }
  }
}

export const recipeService = new RecipeService();
export default recipeService;
