import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiClient } from './apiClient';
import { cartService } from './cartService';

/**
 * Automatic Logout Service
 * 
 * Handles JWT token expiration scenarios by:
 * 1. Clearing all user data and authentication state
 * 2. Redirecting to sign-in page
 * 3. Preserving user's current location for post-auth redirect
 * 4. Managing cart and other user-specific data cleanup
 */

interface RedirectInfo {
  path: string;
  timestamp: number;
  params?: Record<string, any>;
}

class AutoLogoutService {
  private static instance: AutoLogoutService;
  private isHandlingLogout: boolean = false;
  private redirectAfterAuth: RedirectInfo | null = null;
  private readonly REDIRECT_STORAGE_KEY = 'auto_logout_redirect';
  private readonly MAX_REDIRECT_AGE = 30 * 60 * 1000; // 30 minutes

  static getInstance(): AutoLogoutService {
    if (!AutoLogoutService.instance) {
      AutoLogoutService.instance = new AutoLogoutService();
    }
    return AutoLogoutService.instance;
  }

  constructor() {
    this.setupJWTExpirationHandler();
    this.loadRedirectInfo();
  }

  /**
   * Set up JWT expiration handler with API client
   */
  private setupJWTExpirationHandler(): void {
    apiClient.onJWTExpiration(async () => {
      console.log('🚨 JWT expiration detected - triggering automatic logout');
      await this.handleAutomaticLogout();
    });
  }

  /**
   * Handle automatic logout due to JWT expiration
   */
  async handleAutomaticLogout(): Promise<void> {
    if (this.isHandlingLogout) {
      console.log('⚠️ Automatic logout already in progress');
      return;
    }

    try {
      this.isHandlingLogout = true;
      console.log('🔄 Starting automatic logout process...');

      // Save current location for post-auth redirect
      await this.saveCurrentLocation();

      // Clear all user data
      await this.clearAllUserData();

      // Navigate to sign-in page
      await this.navigateToSignIn();

      console.log('✅ Automatic logout completed');
    } catch (error) {
      console.error('❌ Error during automatic logout:', error);
    } finally {
      this.isHandlingLogout = false;
    }
  }

  /**
   * Save current location for post-authentication redirect
   */
  private async saveCurrentLocation(): Promise<void> {
    try {
      // Get current route information
      const currentPath = this.getCurrentPath();
      
      // Don't save auth-related paths
      if (this.isAuthPath(currentPath)) {
        console.log('🔄 Not saving auth path for redirect');
        return;
      }

      const redirectInfo: RedirectInfo = {
        path: currentPath,
        timestamp: Date.now(),
        params: this.getCurrentParams()
      };

      await AsyncStorage.setItem(
        this.REDIRECT_STORAGE_KEY, 
        JSON.stringify(redirectInfo)
      );

      this.redirectAfterAuth = redirectInfo;
      console.log(`💾 Saved redirect location: ${currentPath}`);
    } catch (error) {
      console.error('❌ Error saving current location:', error);
    }
  }

  /**
   * Clear all user-specific data
   */
  private async clearAllUserData(): Promise<void> {
    try {
      console.log('🧹 Clearing all user data...');

      // Clear API client auth cache with user data
      await apiClient.clearAuthCache(true);

      // Clear cart data
      await cartService.clearCart();

      // Clear any additional user-specific data
      const additionalKeys = [
        'favorites',
        'recent_searches',
        'app_state',
        'notification_tokens',
        'analytics_data',
        'cached_content'
      ];

      await Promise.all(
        additionalKeys.map(key => 
          AsyncStorage.removeItem(key).catch(error => 
            console.warn(`⚠️ Failed to clear ${key}:`, error)
          )
        )
      );

      console.log('✅ All user data cleared');
    } catch (error) {
      console.error('❌ Error clearing user data:', error);
    }
  }

  /**
   * Navigate to sign-in page
   */
  private async navigateToSignIn(): Promise<void> {
    try {
      console.log('🔄 Navigating to sign-in page...');
      
      // Use replace to prevent going back to expired session
      router.replace('/auth/signin');
      
      console.log('✅ Navigation to sign-in completed');
    } catch (error) {
      console.error('❌ Error navigating to sign-in:', error);
      
      // Fallback navigation
      try {
        router.push('/auth/signin');
      } catch (fallbackError) {
        console.error('❌ Fallback navigation also failed:', fallbackError);
      }
    }
  }

  /**
   * Get current path from router
   */
  private getCurrentPath(): string {
    try {
      // This is a simplified implementation
      // In a real app, you might need to access the navigation state differently
      return window?.location?.pathname || '/';
    } catch (error) {
      console.warn('⚠️ Could not get current path:', error);
      return '/';
    }
  }

  /**
   * Get current route parameters
   */
  private getCurrentParams(): Record<string, any> {
    try {
      // This is a simplified implementation
      const urlParams = new URLSearchParams(window?.location?.search || '');
      const params: Record<string, any> = {};
      
      for (const [key, value] of urlParams.entries()) {
        params[key] = value;
      }
      
      return params;
    } catch (error) {
      console.warn('⚠️ Could not get current params:', error);
      return {};
    }
  }

  /**
   * Check if path is auth-related
   */
  private isAuthPath(path: string): boolean {
    const authPaths = [
      '/auth/signin',
      '/auth/signup',
      '/auth/forgot-password',
      '/auth/reset-password',
      '/auth/callback'
    ];
    
    return authPaths.some(authPath => path.startsWith(authPath));
  }

  /**
   * Load redirect info from storage
   */
  private async loadRedirectInfo(): Promise<void> {
    try {
      const redirectData = await AsyncStorage.getItem(this.REDIRECT_STORAGE_KEY);
      
      if (redirectData) {
        const redirectInfo: RedirectInfo = JSON.parse(redirectData);
        
        // Check if redirect info is still valid (not too old)
        const age = Date.now() - redirectInfo.timestamp;
        if (age < this.MAX_REDIRECT_AGE) {
          this.redirectAfterAuth = redirectInfo;
          console.log(`📍 Loaded redirect info: ${redirectInfo.path}`);
        } else {
          console.log('⏰ Redirect info too old, clearing...');
          await this.clearRedirectInfo();
        }
      }
    } catch (error) {
      console.error('❌ Error loading redirect info:', error);
    }
  }

  /**
   * Get and clear redirect info for post-auth navigation
   */
  async getAndClearRedirectInfo(): Promise<RedirectInfo | null> {
    const redirectInfo = this.redirectAfterAuth;
    
    if (redirectInfo) {
      await this.clearRedirectInfo();
      console.log(`🔄 Retrieved redirect info: ${redirectInfo.path}`);
    }
    
    return redirectInfo;
  }

  /**
   * Clear redirect info
   */
  private async clearRedirectInfo(): Promise<void> {
    try {
      this.redirectAfterAuth = null;
      await AsyncStorage.removeItem(this.REDIRECT_STORAGE_KEY);
    } catch (error) {
      console.error('❌ Error clearing redirect info:', error);
    }
  }

  /**
   * Handle successful authentication - redirect to saved location if available
   */
  async handleSuccessfulAuth(): Promise<void> {
    try {
      const redirectInfo = await this.getAndClearRedirectInfo();
      
      if (redirectInfo && !this.isAuthPath(redirectInfo.path)) {
        console.log(`🔄 Redirecting to saved location: ${redirectInfo.path}`);
        
        // Navigate to the saved location
        if (redirectInfo.params && Object.keys(redirectInfo.params).length > 0) {
          router.push({
            pathname: redirectInfo.path as any,
            params: redirectInfo.params
          });
        } else {
          router.push(redirectInfo.path as any);
        }
      } else {
        console.log('🏠 No valid redirect info, going to home');
        router.replace('/(tabs)/');
      }
    } catch (error) {
      console.error('❌ Error handling successful auth redirect:', error);
      // Fallback to home
      router.replace('/(tabs)/');
    }
  }

  /**
   * Manually trigger logout (for testing or manual logout scenarios)
   */
  async manualLogout(): Promise<void> {
    console.log('🔄 Manual logout triggered');
    await this.handleAutomaticLogout();
  }

  /**
   * Check if currently handling logout
   */
  isHandlingLogoutProcess(): boolean {
    return this.isHandlingLogout;
  }
}

// Export singleton instance
export const autoLogoutService = AutoLogoutService.getInstance();
export default autoLogoutService;
