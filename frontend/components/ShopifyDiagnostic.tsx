import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Alert } from 'react-native';
import { shopifyService } from '@/lib/shopifyService';
import { feedService } from '@/lib/feedService';
import { contentManager } from '@/lib/contentManager';
import { notificationService } from '@/lib/notificationService';
import colors from '@/constants/colors';

/**
 * Shopify Diagnostic Component
 * 
 * This component helps diagnose Shopify connection issues and provides
 * detailed information about what's working and what's not.
 * 
 * Use this temporarily to test your Shopify setup.
 */
export default function ShopifyDiagnostic() {
  const [results, setResults] = useState<string>('');
  const [testing, setTesting] = useState(false);

  const runDiagnostics = async () => {
    setTesting(true);
    setResults('🔍 Running Shopify diagnostics...\n\n');
    
    try {
      // Test 1: Basic Shopify connection
      setResults(prev => prev + '1️⃣ Testing Shopify connection...\n');
      const connected = await shopifyService.testConnection();
      setResults(prev => prev + `   Result: ${connected ? '✅ SUCCESS' : '❌ FAILED'}\n\n`);
      
      if (!connected) {
        setResults(prev => prev + '❌ Shopify connection failed. Check your:\n');
        setResults(prev => prev + '   • Store domain (should be: your-store.myshopify.com)\n');
        setResults(prev => prev + '   • Admin API token (should start with shpat_)\n');
        setResults(prev => prev + '   • API permissions in Shopify admin\n\n');
      }

      // Test 2: Articles
      setResults(prev => prev + '2️⃣ Testing articles fetching...\n');
      try {
        const articles = await shopifyService.getArticles(5);
        setResults(prev => prev + `   Result: ✅ Found ${articles.length} articles\n`);
        if (articles.length === 0) {
          setResults(prev => prev + '   💡 No articles found. Create some in Shopify admin.\n');
        }
      } catch (error: any) {
        setResults(prev => prev + `   Result: ❌ Error: ${error?.message || 'Unknown error'}\n`);
      }
      setResults(prev => prev + '\n');

      // Test 3: Products
      setResults(prev => prev + '3️⃣ Testing products...\n');
      try {
        const products = await shopifyService.getProducts(8);
        setResults(prev => prev + `   Result: ✅ Found ${products.length} products\n`);
        if (products.length === 0) {
          setResults(prev => prev + '   💡 No products found. Check if products are published in Shopify admin.\n');
        } else {
          // Show details of first product
          const firstProduct = products[0];
          setResults(prev => prev + `   First product: "${firstProduct.title}" (Type: ${firstProduct.type})\n`);
        }
      } catch (error: any) {
        setResults(prev => prev + `   Result: ❌ Error: ${error?.message || 'Unknown error'}\n`);
      }
      setResults(prev => prev + '\n');

      // Test 4: News
      setResults(prev => prev + '4️⃣ Testing news...\n');
      try {
        const news = await shopifyService.getNews(5);
        setResults(prev => prev + `   Result: ✅ Found ${news.length} news items\n`);
        if (news.length === 0) {
          setResults(prev => prev + '   💡 No news found. Create a "News" or "Announcements" blog.\n');
        }
      } catch (error: any) {
        setResults(prev => prev + `   Result: ❌ Error: ${error?.message || 'Unknown error'}\n`);
      }
      setResults(prev => prev + '\n');

      // Test 5: Recipes
      setResults(prev => prev + '5️⃣ Testing recipes...\n');
      try {
        const recipes = await shopifyService.getRecipes(5);
        setResults(prev => prev + `   Result: ✅ Found ${recipes.length} recipes\n`);
        if (recipes.length === 0) {
          setResults(prev => prev + '   💡 No recipes found. Create a "Recipes" blog or tag content with "recipe".\n');
        }
      } catch (error: any) {
        setResults(prev => prev + `   Result: ❌ Error: ${error?.message || 'Unknown error'}\n`);
      }
      setResults(prev => prev + '\n');

      // Test 6: Feed service
      setResults(prev => prev + '5️⃣ Testing feed aggregation...\n');
      try {
        const allContent = await feedService.getAllFeedContent(true);
        setResults(prev => prev + `   Result: ✅ Total content items: ${allContent.length}\n`);
        
        const byType = allContent.reduce((acc, item) => {
          acc[item.type] = (acc[item.type] || 0) + 1;
          return acc;
        }, {} as Record<string, number>);

        setResults(prev => prev + `   • Articles: ${byType.articles || 0}\n`);
        setResults(prev => prev + `   • Products: ${byType.products || 0}\n`);
        setResults(prev => prev + `   • News: ${byType.news || 0}\n`);
        setResults(prev => prev + `   • Recipes: ${byType.recipes || 0}\n`);
      } catch (error: any) {
        setResults(prev => prev + `   Result: ❌ Error: ${error?.message || 'Unknown error'}\n`);
      }
      setResults(prev => prev + '\n');

      // Test 6: Notification service status
      setResults(prev => prev + '6️⃣ Testing notification service...\n');
      try {
        const notificationStatus = notificationService.getStatus();
        setResults(prev => prev + `   Service initialized: ${notificationStatus.initialized ? '✅' : '❌'}\n`);
        setResults(prev => prev + `   Notifications available: ${notificationStatus.available ? '✅' : '❌'}\n`);
        setResults(prev => prev + `   Has permissions: ${notificationStatus.hasPermission ? '✅' : '❌'}\n`);
        setResults(prev => prev + `   Running in Expo Go: ${notificationStatus.isExpoGo ? '✅' : '❌'}\n`);

        if (!notificationStatus.available) {
          setResults(prev => prev + `   💡 Reason: ${notificationStatus.capabilities.reason}\n`);
        }
      } catch (error: any) {
        setResults(prev => prev + `   Result: ❌ Error: ${error?.message || 'Unknown error'}\n`);
      }
      setResults(prev => prev + '\n');

      // Test 7: Content manager diagnostics
      setResults(prev => prev + '7️⃣ Running content manager diagnostics...\n');
      try {
        const diagnostics = await contentManager.runDiagnostics();
        setResults(prev => prev + `   Shopify connected: ${diagnostics.shopify.connected ? '✅' : '❌'}\n`);
        setResults(prev => prev + `   Blog posts available: ${diagnostics.shopify.blogPosts}\n`);
        setResults(prev => prev + `   Products available: ${diagnostics.shopify.products}\n`);
        setResults(prev => prev + `   Announcements available: ${diagnostics.shopify.announcements}\n`);
        setResults(prev => prev + `   Local articles: ${diagnostics.local.articles}\n`);
        setResults(prev => prev + `   Local recipes: ${diagnostics.local.recipes}\n`);

        if (diagnostics.shopify.error) {
          setResults(prev => prev + `   ❌ Shopify error: ${diagnostics.shopify.error}\n`);
        }
      } catch (error: any) {
        setResults(prev => prev + `   Result: ❌ Error: ${error?.message || 'Unknown error'}\n`);
      }
      setResults(prev => prev + '\n');

      // Summary and recommendations
      setResults(prev => prev + '📋 SUMMARY & RECOMMENDATIONS:\n');
      setResults(prev => prev + '================================\n');

      if (connected) {
        setResults(prev => prev + '✅ Shopify connection is working!\n');
        setResults(prev => prev + '💡 Next steps:\n');
        setResults(prev => prev + '   1. Add more content to your Shopify store\n');
        setResults(prev => prev + '   2. Test the app feed functionality\n');
        setResults(prev => prev + '   3. Set up webhooks for real-time updates\n');

        // Check notification status
        const notificationStatus = notificationService.getStatus();
        if (!notificationStatus.available && notificationStatus.isExpoGo) {
          setResults(prev => prev + '\n⚠️ NOTIFICATION LIMITATION:\n');
          setResults(prev => prev + '   Push notifications are disabled in Expo Go (SDK 53+)\n');
          setResults(prev => prev + '   📱 To enable notifications:\n');
          setResults(prev => prev + '   1. Create development build: npx expo run:android\n');
          setResults(prev => prev + '   2. Or use EAS Build: npx eas build --platform android\n');
          setResults(prev => prev + '   3. Install development build on your device\n');
          setResults(prev => prev + '   📖 Learn more: https://docs.expo.dev/develop/development-builds/\n');
        }
      } else {
        setResults(prev => prev + '❌ Shopify connection failed!\n');
        setResults(prev => prev + '🔧 Fix steps:\n');
        setResults(prev => prev + '   1. Check your .env file configuration\n');
        setResults(prev => prev + '   2. Verify Shopify store domain\n');
        setResults(prev => prev + '   3. Check API tokens and permissions\n');
        setResults(prev => prev + '   4. Restart your development server\n');
      }

    } catch (error: any) {
      setResults(prev => prev + `\n❌ Diagnostic failed: ${error?.message || 'Unknown error'}\n`);
    } finally {
      setTesting(false);
    }
  };

  const showSetupGuide = () => {
    Alert.alert(
      'Shopify Setup Guide',
      'Check the SHOPIFY_ACCOUNT_SETUP_GUIDE.md file for complete setup instructions.',
      [{ text: 'OK' }]
    );
  };

  const clearResults = () => {
    setResults('');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🛍️ Shopify Diagnostic Tool</Text>
      <Text style={styles.subtitle}>
        Use this tool to test your Shopify integration and diagnose connection issues.
      </Text>

      <View style={styles.buttonContainer}>
        <TouchableOpacity 
          style={[styles.button, styles.primaryButton]}
          onPress={runDiagnostics}
          disabled={testing}
        >
          <Text style={styles.buttonText}>
            {testing ? '🔍 Testing...' : '🚀 Run Diagnostics'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.button, styles.secondaryButton]}
          onPress={showSetupGuide}
        >
          <Text style={[styles.buttonText, styles.secondaryButtonText]}>
            📚 Setup Guide
          </Text>
        </TouchableOpacity>

        {results.length > 0 && (
          <TouchableOpacity 
            style={[styles.button, styles.clearButton]}
            onPress={clearResults}
          >
            <Text style={[styles.buttonText, styles.clearButtonText]}>
              🗑️ Clear Results
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {results.length > 0 && (
        <ScrollView style={styles.resultsContainer} showsVerticalScrollIndicator={false}>
          <Text style={styles.resultsText}>{results}</Text>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: colors.background,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text.primary,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: colors.text.secondary,
    marginBottom: 20,
    textAlign: 'center',
    lineHeight: 22,
  },
  buttonContainer: {
    marginBottom: 20,
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginBottom: 10,
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: colors.primary,
  },
  secondaryButton: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  clearButton: {
    backgroundColor: colors.accent.error,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.surface,
  },
  secondaryButtonText: {
    color: colors.text.primary,
  },
  clearButtonText: {
    color: colors.surface,
  },
  resultsContainer: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 8,
    padding: 15,
    borderWidth: 1,
    borderColor: colors.border,
  },
  resultsText: {
    fontFamily: 'monospace',
    fontSize: 12,
    color: colors.text.primary,
    lineHeight: 18,
  },
});
