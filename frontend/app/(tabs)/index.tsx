import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { BookOpen, Calendar, User, ArrowRight, Wifi } from 'lucide-react-native';
import { Image } from 'expo-image';
import { useUserStore } from '@/hooks/useUserStore';
import colors from '@/constants/colors';
import typography from '@/constants/typography';
import { shopifyService } from '@/lib/shopifyService';
import { FeedItem } from '@/types';

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useUserStore();
  const [articles, setArticles] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Load latest 5 blog posts from Shopify
  const loadLatestArticles = async (forceRefresh: boolean = false) => {
    try {
      if (forceRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      console.log('📰 Loading latest 5 blog posts for Home screen...');

      // Test backend connection first
      const { apiClient } = await import('@/lib/apiClient');
      const connectionOk = await apiClient.testConnection();

      if (!connectionOk) {
        console.error('❌ Backend connection failed');
        setArticles([]);
        return;
      }

      console.log('✅ Backend connection successful, fetching articles...');

      // Get latest blog posts directly from Shopify
      const result = await shopifyService.getBlogPosts(5);

      setArticles(result);
      console.log(`✅ Loaded ${result.length} blog posts for Home`);

    } catch (error) {
      console.error('❌ Error loading blog posts:', error);
      // Fallback to empty array
      setArticles([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadLatestArticles();
  }, []);

  const handleArticlePress = (id: string) => {
    router.push(`/article/${id}`);
  };

  const handleViewAllArticles = () => {
    router.push('/(tabs)/recipes'); // This will be updated to show articles
  };

  const onRefresh = () => {
    loadLatestArticles(true);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading latest articles...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={[colors.primary]}
          tintColor={colors.primary}
        />
      }
    >
      <View style={styles.header}>
        {/* <Text style={styles.welcomeText}>Welcome back,</Text>
        <Text style={styles.nameText}>{user?.name || 'Guest'}</Text>
        <Text style={styles.subtitleText}>
          Discover the latest wellness insights
        </Text> */}

        {/* Debug button - temporary */}
        {/* <TouchableOpacity style={styles.debugButton} onPress={testBackendConnection}>
          <Wifi size={16} color={colors.background} />
          <Text style={styles.debugButtonText}>Test Connection</Text>
        </TouchableOpacity> */}
      </View>

      <View style={styles.articlesSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Latest Articles</Text>
          <TouchableOpacity onPress={handleViewAllArticles} style={styles.viewAllButton}>
            <Text style={styles.viewAllText}>View All</Text>
            <ArrowRight size={16} color={colors.primary} />
          </TouchableOpacity>
        </View>

        {articles.length === 0 ? (
          <View style={styles.emptyState}>
            <BookOpen size={64} color={colors.text.secondary} />
            <Text style={styles.emptyTitle}>No Articles Available</Text>
            <Text style={styles.emptySubtitle}>
              Check back soon for new wellness insights
            </Text>
          </View>
        ) : (
          <View style={styles.articlesList}>
            {articles.map((article, index) => (
              <TouchableOpacity
                key={article.id}
                style={styles.articleCard}
                onPress={() => handleArticlePress(article.id)}
              >
                <Image
                  source={{
                    uri: article.image || 'https://via.placeholder.com/400x200?text=Article'
                  }}
                  style={styles.articleImage}
                  contentFit="cover"
                  placeholder="https://via.placeholder.com/400x200?text=Loading..."
                  transition={200}
                />
                <View style={styles.articleContent}>
                  <Text style={styles.articleTitle} numberOfLines={2}>
                    {article.title}
                  </Text>
                  <Text style={styles.articleExcerpt} numberOfLines={3}>
                    {article.excerpt}
                  </Text>
                  <View style={styles.articleMetaRow}>
                    <View style={styles.articleMeta}>
                      <Calendar size={14} color={colors.text.secondary} />
                      <Text style={styles.articleMetaText}>
                        {new Date(article.publishedDate).toLocaleDateString()}
                      </Text>
                    </View>
                    <View style={styles.articleMeta}>
                      <User size={14} color={colors.text.secondary} />
                      <Text style={styles.articleMetaText}>
                        {article.author || 'Ancient Remedies'}
                      </Text>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  loadingText: {
    ...typography.body,
    color: colors.text.secondary,
    marginTop: 16,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 24,
    backgroundColor: colors.background,
  },
  welcomeText: {
    ...typography.body,
    color: colors.text.secondary,
    marginBottom: 4,
  },
  nameText: {
    ...typography.h1,
    color: colors.text.primary,
    marginBottom: 8,
    fontWeight: '700',
  },
  subtitleText: {
    ...typography.body,
    color: colors.text.secondary,
    fontSize: 16,
  },
  debugButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.accent.info,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginTop: 12,
    gap: 6,
  },
  debugButtonText: {
    ...typography.bodySmall,
    color: colors.background,
    fontWeight: '600',
  },
  articlesSection: {
    paddingHorizontal: 24,
    paddingBottom: 24,
    flex: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  sectionTitle: {
    ...typography.h2,
    color: colors.text.primary,
    fontWeight: '700',
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  viewAllText: {
    ...typography.body,
    color: colors.primary,
    fontWeight: '600',
  },
  articlesList: {
    gap: 20,
  },
  articleCard: {
    backgroundColor: colors.card,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    marginHorizontal: 2, // Prevent shadow clipping
  },
  articleImage: {
    width: '100%',
    height: 240,
    backgroundColor: colors.surface,
  },
  articleContent: {
    padding: 20,
  },
  articleTitle: {
    ...typography.h3,
    color: colors.text.primary,
    marginBottom: 12,
    fontWeight: '600',
    lineHeight: 24,
  },
  articleExcerpt: {
    ...typography.body,
    color: colors.text.secondary,
    marginBottom: 16,
    lineHeight: 22,
  },
  articleMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  articleMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  articleMetaText: {
    ...typography.bodySmall,
    color: colors.text.secondary,
    fontSize: 13,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 80,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    ...typography.h2,
    color: colors.text.primary,
    marginTop: 20,
    marginBottom: 12,
    fontWeight: '600',
  },
  emptySubtitle: {
    ...typography.body,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 22,
  },
});