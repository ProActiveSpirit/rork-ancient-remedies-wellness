import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { User, UserPreferences } from '@/types';
import { AuthService } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { apiClient } from '@/lib/apiClient';
import { autoLogoutService } from '@/lib/autoLogoutService';
import PurchaseService from '@/services/PurchaseService';

// Global flag to prevent multiple simultaneous sign out operations
let isSigningOut = false;

interface UserState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
  setUser: (user: User) => void;
  updatePreferences: (preferences: Partial<UserPreferences>) => Promise<void>;
  addPoints: (points: number) => Promise<void>;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signUp: (email: string, password: string, name: string) => Promise<{ success: boolean; error?: string }>;
  signInWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  signOut: (isAutomatic?: boolean) => Promise<void>;
  checkSession: () => Promise<void>;
  clearError: () => void;
  resetPassword: (email: string) => Promise<{ success: boolean; error?: string }>;
  updatePassword: (newPassword: string) => Promise<{ success: boolean; error?: string }>;
  signInWithFacebook: () => Promise<{ success: boolean; error?: string }>;
  handleJWTExpiration: () => Promise<void>;
}

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      user: null,
      isLoading: false,
      isAuthenticated: false,
      error: null,
      
      setUser: (user) => set({ 
        user, 
        isAuthenticated: true,
        error: null
      }),
      
      updatePreferences: async (preferences) => {
        const { user } = get();
        if (!user) return;

        set({ isLoading: true, error: null });

        try {
          const { error } = await AuthService.updatePreferences(user.id, preferences);
          
          if (error) {
            set({ error: error.message });
            return;
          }

          // Update local state
          set((state) => ({
            user: state.user ? {
              ...state.user,
              preferences: {
                ...state.user.preferences,
                ...preferences,
              } as UserPreferences,
            } : null,
            isLoading: false,
          }));
        } catch (error) {
          set({ 
            error: 'Failed to update preferences',
            isLoading: false 
          });
        }
      },
      
      addPoints: async (points) => {
        const { user } = get();
        if (!user) return;

        set({ isLoading: true, error: null });

        try {
          const { error } = await AuthService.addPoints(user.id, points);
          
          if (error) {
            set({ error: error.message });
            return;
          }

          // Update local state
          set((state) => ({
            user: state.user ? {
              ...state.user,
              points: state.user.points + points,
            } : null,
            isLoading: false,
          }));
        } catch (error) {
          set({ 
            error: 'Failed to add points',
            isLoading: false 
          });
        }
      },

      signIn: async (email: string, password: string) => {
        set({ isLoading: true, error: null });

        try {
          const { user, error } = await AuthService.signIn({ email, password });
          
          if (error) {
            set({ error: error.message, isLoading: false });
            return { success: false, error: error.message };
          }

          if (user) {
            set({
              user,
              isAuthenticated: true,
              isLoading: false,
              error: null
            });

            // Load user's purchases after successful sign in
            try {
              const purchaseService = PurchaseService.getInstance();
              await purchaseService.loadPurchases(true); // Force refresh
              console.log('✅ User purchases loaded after sign in');
            } catch (error) {
              console.warn('⚠️ Failed to load purchases after sign in:', error);
            }

            return { success: true };
          }

          set({ isLoading: false });
          return { success: false, error: 'Sign in failed' };
        } catch (error) {
          const errorMessage = 'An unexpected error occurred';
          set({ error: errorMessage, isLoading: false });
          return { success: false, error: errorMessage };
        }
      },

      signUp: async (email: string, password: string, name: string) => {
        set({ isLoading: true, error: null });

        try {
          const { user, error } = await AuthService.signUp({ email, password, name });
          
          if (error) {
            set({ error: error.message, isLoading: false });
            return { success: false, error: error.message };
          }

          if (user) {
            // User created successfully, authenticate immediately
            set({ 
              user, 
              isAuthenticated: true,
              isLoading: false,
              error: null
            });
            
            return { success: true };
          }

          set({ isLoading: false });
          return { success: false, error: 'Sign up failed' };
        } catch (error) {
          const errorMessage = 'An unexpected error occurred';
          set({ error: errorMessage, isLoading: false });
          return { success: false, error: errorMessage };
        }
      },

      signInWithGoogle: async () => {
        set({ isLoading: true, error: null });

        try {
          const { user, error } = await AuthService.signInWithGoogle();
          
          if (error) {
            set({ error: error.message, isLoading: false });
            return { success: false, error: error.message };
          }

          if (user) {
            set({
              user,
              isAuthenticated: true,
              isLoading: false,
              error: null
            });

            // Load user's purchases after successful Google sign in
            try {
              const purchaseService = PurchaseService.getInstance();
              await purchaseService.loadPurchases(true); // Force refresh
              console.log('✅ User purchases loaded after Google sign in');
            } catch (error) {
              console.warn('⚠️ Failed to load purchases after Google sign in:', error);
            }

            return { success: true };
          }

          set({ isLoading: false });
          return { success: false, error: 'Google sign in failed' };
        } catch (error) {
          const errorMessage = 'An unexpected error occurred';
          set({ error: errorMessage, isLoading: false });
          return { success: false, error: errorMessage };
        }
      },

      signInWithFacebook: async () => {
        set({ isLoading: true, error: null });

        try {
          const { user, error } = await AuthService.signInWithFacebook();
          
          if (error) {
            set({ error: error.message, isLoading: false });
            return { success: false, error: error.message };
          }

          if (user) {
            set({ 
              user, 
              isAuthenticated: true,
              isLoading: false,
              error: null
            });
            return { success: true };
          }

          set({ isLoading: false });
          return { success: false, error: 'Facebook sign in failed' };
        } catch (error) {
          const errorMessage = 'An unexpected error occurred';
          set({ error: errorMessage, isLoading: false });
          return { success: false, error: errorMessage };
        }
      },

      signOut: async (isAutomatic: boolean = false) => {
        console.log(`🔄 signOut called from useUserStore (automatic: ${isAutomatic})`);

        // Prevent multiple simultaneous sign out calls globally
        if (isSigningOut) {
          console.log('⚠️ signOut already in progress globally, skipping');
          return;
        }

        const currentState = get();
        if (currentState.isLoading) {
          console.log('⚠️ signOut already in progress in store, skipping');
          return;
        }

        isSigningOut = true;
        set({ isLoading: true, error: null });

        try {
          // For automatic logout (JWT expiration), skip Supabase signOut to avoid errors
          if (!isAutomatic) {
            const { error } = await AuthService.signOut();
            if (error) {
              set({ error: error.message, isLoading: false });
              return;
            }
          }

          // Clear API client auth cache with user data for automatic logout
          await apiClient.clearAuthCache(isAutomatic);

          // Clear user's purchases on sign out
          try {
            const purchaseService = PurchaseService.getInstance();
            await purchaseService.clearCache();
            console.log('✅ User purchases cleared on sign out');
          } catch (error) {
            console.warn('⚠️ Failed to clear purchases on sign out:', error);
          }

          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            error: null
          });

          // Explicitly clear persisted storage to ensure clean sign out
          try {
            await AsyncStorage.removeItem('user-storage');
          } catch (storageError) {
            console.warn('Failed to clear user storage:', storageError);
          }

          console.log(`✅ signOut completed successfully (automatic: ${isAutomatic})`);
        } catch (error) {
          console.log('❌ signOut failed:', error);
          set({
            error: 'Failed to sign out',
            isLoading: false
          });
        } finally {
          isSigningOut = false;
        }
      },

      /**
       * Handle automatic logout due to JWT expiration
       */
      handleJWTExpiration: async () => {
        console.log('🚨 Handling JWT expiration in user store');

        // Trigger automatic logout
        await get().signOut(true);

        // The autoLogoutService will handle navigation and user notification
        console.log('✅ JWT expiration handled in user store');
      },

      checkSession: async () => {
        set({ isLoading: true, error: null });

        try {
          // First, try to initialize auth with optimized caching
          const authInitialized = await apiClient.initializeAuth();

          if (authInitialized) {
            console.log('✅ Auth initialized from cache, checking user session...');
          }

          const { user, error } = await AuthService.getCurrentSession();

          if (error) {
            // If session check fails but we have cached auth, try to continue with fallback
            const authStatus = apiClient.getAuthStatus();
            if (authStatus.fallbackSessionValid) {
              console.log('⚠️ Session check failed but fallback auth available');
              set({
                error: null, // Don't show error if fallback works
                isLoading: false
              });
              return;
            }

            set({ error: error.message, isLoading: false });
            return;
          }

          if (user) {
            set({
              user,
              isAuthenticated: true,
              isLoading: false,
              error: null
            });

            // Load user's purchases after session check (app restart)
            try {
              const purchaseService = PurchaseService.getInstance();
              await purchaseService.loadPurchases(false); // Use cache if available
              console.log('✅ User purchases loaded after session check');
            } catch (error) {
              console.warn('⚠️ Failed to load purchases after session check:', error);
            }
          } else {
            // Clear API client auth cache on logout
            await apiClient.clearAuthCache();

            set({
              user: null,
              isAuthenticated: false,
              isLoading: false,
              error: null
            });
          }
        } catch (error) {
          // Check if we can continue with cached authentication
          const authStatus = apiClient.getAuthStatus();
          if (authStatus.isAuthenticated) {
            console.log('⚠️ Session check failed but cached auth available');
            set({
              error: null, // Don't show error if cache works
              isLoading: false
            });
          } else {
            set({
              error: 'Failed to check session',
              isLoading: false
            });
          }
        }
      },

      clearError: () => set({ error: null }),

      resetPassword: async (email: string) => {
        set({ isLoading: true, error: null });

        try {
          const { error } = await AuthService.resetPassword(email);
          
          if (error) {
            set({ error: error.message, isLoading: false });
            return { success: false, error: error.message };
          }

          set({ isLoading: false });
          return { success: true };
        } catch (error) {
          const errorMessage = 'An unexpected error occurred';
          set({ error: errorMessage, isLoading: false });
          return { success: false, error: errorMessage };
        }
      },

      updatePassword: async (newPassword: string) => {
        set({ isLoading: true, error: null });

        try {
          const { error } = await AuthService.updatePassword(newPassword);
          
          if (error) {
            set({ error: error.message, isLoading: false });
            return { success: false, error: error.message };
          }

          set({ isLoading: false });
          return { success: true };
        } catch (error) {
          const errorMessage = 'An unexpected error occurred';
          set({ error: errorMessage, isLoading: false });
          return { success: false, error: errorMessage };
        }
      },
    }),
    {
      name: 'user-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

// Set up auth state listener (only once)
let authStateListener: any = null;

const setupAuthStateListener = () => {
  // Clean up existing listener if any
  if (authStateListener) {
    authStateListener.unsubscribe();
  }

  authStateListener = supabase.auth.onAuthStateChange(async (event, session) => {
    console.log('🔔 Auth state change:', event);
    const { checkSession } = useUserStore.getState();

    if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
      console.log('🔄 Checking session due to auth state change');
      await checkSession();
    } else if (event === 'SIGNED_OUT') {
      console.log('🔄 Updating local state due to SIGNED_OUT event');
      // Only update local state, don't call signOut() to avoid recursive calls
      useUserStore.setState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null
      });
    }
  });
};

// Set up the listener
setupAuthStateListener();

// Set up JWT expiration handler
const setupJWTExpirationHandler = () => {
  console.log('🔧 Setting up JWT expiration handler');

  apiClient.onJWTExpiration(async () => {
    console.log('🚨 JWT expiration detected in user store');
    const { handleJWTExpiration } = useUserStore.getState();
    await handleJWTExpiration();
  });
};

// Initialize JWT expiration handling
setupJWTExpirationHandler();