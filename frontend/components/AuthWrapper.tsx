import React, { useEffect } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useUserStore } from '@/hooks/useUserStore';
import colors from '@/constants/colors';
import typography from '@/constants/typography';

interface AuthWrapperProps {
  children: React.ReactNode;
  requireAuth?: boolean;
}

export default function AuthWrapper({ children, requireAuth = true }: AuthWrapperProps) {
  const router = useRouter();
  const { user, isAuthenticated, isLoading, checkSession } = useUserStore();

  useEffect(() => {
    const initializeAuth = async () => {
      await checkSession();
    };
    
    initializeAuth();
  }, []);

  useEffect(() => {
    if (!isLoading) {
      if (requireAuth && !isAuthenticated) {
        // Redirect to sign in if authentication is required but user is not authenticated
        router.replace('/auth/signin');
      } else if (!requireAuth && isAuthenticated) {
        // Redirect to home if user is authenticated but shouldn't be on auth pages
        router.replace('/(tabs)');
      }
    }
  }, [isAuthenticated, isLoading, requireAuth, router]);

  if (isLoading) {
    return (
      <View style={{ 
        flex: 1, 
        justifyContent: 'center', 
        alignItems: 'center',
        backgroundColor: colors.background 
      }}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ 
          ...typography.body, 
          color: colors.text.secondary, 
          marginTop: 16 
        }}>
          Loading...
        </Text>
      </View>
    );
  }

  // If authentication is required and user is not authenticated, show loading
  if (requireAuth && !isAuthenticated) {
    return (
      <View style={{ 
        flex: 1, 
        justifyContent: 'center', 
        alignItems: 'center',
        backgroundColor: colors.background 
      }}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ 
          ...typography.body, 
          color: colors.text.secondary, 
          marginTop: 16 
        }}>
          Redirecting to sign in...
        </Text>
      </View>
    );
  }

  // If authentication is not required and user is authenticated, show loading
  if (!requireAuth && isAuthenticated) {
    return (
      <View style={{ 
        flex: 1, 
        justifyContent: 'center', 
        alignItems: 'center',
        backgroundColor: colors.background 
      }}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ 
          ...typography.body, 
          color: colors.text.secondary, 
          marginTop: 16 
        }}>
          Redirecting to home...
        </Text>
      </View>
    );
  }

  return <>{children}</>;
} 