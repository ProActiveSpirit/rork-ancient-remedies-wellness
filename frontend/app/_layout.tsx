import FontAwesome from "@expo/vector-icons/FontAwesome";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useState } from "react";
import { StatusBar } from 'expo-status-bar';
import { Linking } from 'react-native';
import colors from '@/constants/colors';
import { ThemeProvider } from '@/components/ThemeProvider';
import { AlertProvider } from '@/contexts/AlertContext';
import { useUserStore } from '@/hooks/useUserStore';
import { useRouter } from 'expo-router';

export const unstable_settings = {
  initialRouteName: "(tabs)",
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { isAuthenticated, checkSession } = useUserStore();
  const router = useRouter();
  const [hasSeenWelcome, setHasSeenWelcome] = useState(false);
  const [loaded, error] = useFonts({
    ...FontAwesome.font,
  });

  useEffect(() => {
    if (error) {
      console.error(error);
      throw error;
    }
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  useEffect(() => {
    const initializeApp = async () => {
      await checkSession();

      if (!isAuthenticated) {
        // If user is not authenticated, redirect to sign-in
        router.replace('/auth/signin');
      }
      // If authenticated, (tabs) will be the initial route
    };

    // Handle deep links from Stripe redirects
    const handleDeepLink = (url: string) => {
      console.log('🔗 Deep link received:', url);

      if (url.includes('product-success')) {
        const urlObj = new URL(url);
        const sessionId = urlObj.searchParams.get('session_id');
        if (sessionId) {
          router.push(`/product-success?session_id=${sessionId}`);
        } else {
          router.push('/product-success');
        }
      } else if (url.includes('product-cancelled')) {
        router.push('/product-cancelled');
      } else if (url.includes('profile')) {
        const urlObj = new URL(url);
        const payment = urlObj.searchParams.get('payment');
        const sessionId = urlObj.searchParams.get('session_id');
        if (payment && sessionId) {
          router.push(`/profile?payment=${payment}&session_id=${sessionId}`);
        } else {
          router.push('/profile');
        }
      }
    };

    // Listen for deep links
    const linkingSubscription = Linking.addEventListener('url', (event) => {
      handleDeepLink(event.url);
    });

    // Check if app was opened with a deep link
    Linking.getInitialURL().then((url) => {
      if (url) {
        handleDeepLink(url);
      }
    });

    initializeApp();

    // Cleanup subscription
    return () => {
      linkingSubscription?.remove();
    };
  }, [isAuthenticated]);

  if (!loaded) {
    return null;
  }

  return (
    <ThemeProvider>
      <AlertProvider>
        <RootLayoutNav />
      </AlertProvider>
    </ThemeProvider>
  );
}

function RootLayoutNav() {
  return (
    <>
      <StatusBar style="dark" hidden />
      <Stack
        screenOptions={{
          headerBackTitle: "Back",
          headerStyle: {
            backgroundColor: colors.background,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 2,
            elevation: 2,
          },
          headerTitleStyle: {
            color: colors.text.primary,
            fontWeight: '600',
            fontSize: 18,
          },
          headerTintColor: colors.primary,
          headerBackTitleVisible: false,
          contentStyle: {
            backgroundColor: colors.background,
          },
        }}
      >
        {/* Removed welcome screen */}
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="auth" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        <Stack.Screen name="ai-assistant" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ headerShown: false }} />
        <Stack.Screen name="remedy-log" options={{ headerShown: false }} />
        <Stack.Screen name="article/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="recipe/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="ebook/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="product/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="payment-success" options={{ headerShown: false }} />
        <Stack.Screen name="payment-cancelled" options={{ headerShown: false }} />
        <Stack.Screen name="+not-found" options={{ title: 'Oops!' }} />
        {/* Settings Screens */}
        <Stack.Screen name="settings/notifications" options={{ headerShown: false }} />
        <Stack.Screen name="settings/dark-mode" options={{ headerShown: false }} />
        <Stack.Screen name="settings/font-size" options={{ headerShown: false }} />
        <Stack.Screen name="settings/region-language" options={{ headerShown: false }} />
        <Stack.Screen name="settings/help-support" options={{ headerShown: false }} />
      </Stack>
    </>
  );
}