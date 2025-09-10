import { useEffect } from 'react';
import { useUserStore } from './useUserStore';
import { autoLogoutService } from '@/lib/autoLogoutService';

/**
 * Hook to handle authentication redirects after successful login
 * 
 * This hook monitors authentication state and handles:
 * 1. Redirecting to saved location after successful authentication
 * 2. Managing post-auth navigation flow
 * 3. Clearing expired redirect information
 */

export const useAuthRedirect = () => {
  const { isAuthenticated, isLoading } = useUserStore();

  useEffect(() => {
    // Only handle redirect when authentication is complete and user is authenticated
    if (!isLoading && isAuthenticated) {
      handleSuccessfulAuth();
    }
  }, [isAuthenticated, isLoading]);

  const handleSuccessfulAuth = async () => {
    try {
      console.log('🔄 Handling successful authentication redirect');
      await autoLogoutService.handleSuccessfulAuth();
    } catch (error) {
      console.error('❌ Error handling auth redirect:', error);
    }
  };

  return {
    isHandlingRedirect: isLoading,
    isAuthenticated
  };
};

/**
 * Hook to manually trigger logout (for testing or manual logout scenarios)
 */
export const useManualLogout = () => {
  const { signOut } = useUserStore();

  const triggerManualLogout = async () => {
    try {
      console.log('🔄 Triggering manual logout');
      await signOut(false); // Manual logout, not automatic
      await autoLogoutService.manualLogout();
    } catch (error) {
      console.error('❌ Error during manual logout:', error);
    }
  };

  return {
    triggerManualLogout
  };
};

/**
 * Hook to check if logout is currently being handled
 */
export const useLogoutStatus = () => {
  const isHandlingLogout = autoLogoutService.isHandlingLogoutProcess();

  return {
    isHandlingLogout
  };
};
