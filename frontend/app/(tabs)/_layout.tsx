import React, { useState, useEffect } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet } from 'react-native';
import { Home, FileText, BookOpen, User, Bot, ShoppingBag, ShoppingCart } from 'lucide-react-native';
import colors from '@/constants/colors';
import typography from '@/constants/typography';
import { cartService } from '@/lib/cartService';
import FloatingRemedAIButton from '@/components/FloatingRemedAIButton';

// Import the screen components
import HomeScreen from './index';
import RemedAiScreen from './remedai';
import RecipesScreen from './recipes';
import EBooksScreen from './ebooks';
import CartScreen from './cart';
import ProfileScreen from './profile';

const Tab = createBottomTabNavigator();

// Cart Badge Component
const CartBadge = ({ count }: { count: number }) => {
  if (count === 0) return null;

  return (
    <View style={styles.badge}>
      <Text style={styles.badgeText}>
        {count > 99 ? '99+' : count.toString()}
      </Text>
    </View>
  );
};

// Cart Icon with Badge
const StoreIconWithBadge = ({ color, size }: { color: string; size: number }) => {
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    // Get initial cart count
    setCartCount(cartService.getItemCount());

    // Subscribe to cart changes
    const unsubscribe = cartService.subscribe((cart) => {
      // Count unique products, not quantities
      setCartCount(cart?.items.length || 0);
    });

    return unsubscribe;
  }, []);

  return (
    <View style={styles.iconContainer}>
      <ShoppingCart size={size} color={color} />
      <CartBadge count={cartCount} />
    </View>
  );
};

export default function TabsLayout() {
  return (
    <View style={{ flex: 1 }}>
      <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          paddingBottom: 12,
          paddingTop: 12,
          height: 80,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          elevation: 8,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.text.light,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginTop: 6,
        },
      }}
    >
      <Tab.Screen
        name="index"
        component={HomeScreen}
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => (
            <Home size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="remedai"
        component={RemedAiScreen}
        options={{
          title: 'RemedAI',
          tabBarIcon: ({ color, size }) => (
            <Bot size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="recipes"
        component={RecipesScreen}
        options={{
          title: 'Articles',
          tabBarIcon: ({ color, size }) => (
            <FileText size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="ebooks"
        component={EBooksScreen}
        options={{
          title: 'EBooks',
          tabBarIcon: ({ color, size }) => (
            <BookOpen size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="cart"
        component={CartScreen}
        options={{
          title: 'Cart',
          tabBarIcon: ({ color, size }) => (
            <StoreIconWithBadge color={color} size={size} />
          ),
        }}
      />
      {/* <Tab.Screen
        name="store"
        component={StoreScreen}
        options={{
          title: 'Store',
          tabBarIcon: ({ color, size }) => (
            <StoreIconWithBadge color={color} size={size} />
          ),
        }}
      /> */}
      <Tab.Screen
        name="profile"
        component={ProfileScreen}
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => (
            <User size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>

    {/* Floating RemedAI Button */}
    {/* <FloatingRemedAIButton /> */}
  </View>
  );
}

const styles = StyleSheet.create({
  iconContainer: {
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: colors.accent.error,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.card,
  },
  badgeText: {
    ...typography.caption,
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    lineHeight: 12,
  },
});