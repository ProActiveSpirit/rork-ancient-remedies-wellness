import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { BookOpen, Clock, Star } from 'lucide-react-native';
import { Image } from 'expo-image';
import colors from '@/constants/colors';
import typography from '@/constants/typography';
import SearchBar from '@/components/SearchBar';
import { useUserStore } from '@/hooks/useUserStore';
import { shopifyService } from '@/lib/shopifyService';
import { FeedItem } from '@/types';

export default function RecipesScreen() {
  const router = useRouter();
  const { user } = useUserStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [articles, setArticles] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Load articles from backend (scraped from ancientremedies.com/blogs/articles)
  const loadArticles = async (forceRefresh: boolean = false) => {
    try {
      if (forceRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      console.log('📰 Loading articles from blogs/articles...');

      // Get articles from backend (scraped from ancientremedies.com/blogs/articles)
      const result = await shopifyService.getArticles(50);

      setArticles(result);
      console.log(`✅ Loaded ${result.length} articles`);

    } catch (error) {
      console.error('❌ Error loading articles:', error);
      setArticles([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadArticles();
  }, []);

  const handleArticlePress = (id: string) => {
    router.push(`/article/${id}`);
  };

  const onRefresh = () => {
    loadArticles(true);
  };

  const filteredArticles = articles.filter(article =>
    article.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    article.excerpt?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderArticleItem = ({ item }: { item: FeedItem }) => (
    <TouchableOpacity
      style={styles.articleCard}
      onPress={() => handleArticlePress(item.id)}
    >
      <Image
        source={{
          uri: item.image || 'https://via.placeholder.com/300x200?text=Article'
        }}
        style={styles.articleImage}
        contentFit="cover"
        placeholder="https://via.placeholder.com/300x200?text=Loading..."
        transition={200}
      />
      {item.isPremium && (
        <View style={styles.premiumBadge}>
          <Text style={styles.premiumText}>Premium</Text>
        </View>
      )}
      <View style={styles.articleContent}>
        <Text style={styles.articleTitle} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={styles.articleDescription} numberOfLines={3}>
          {item.excerpt}
        </Text>
        <View style={styles.articleMetaRow}>
          <View style={styles.articleMeta}>
            <Clock size={14} color={colors.text.secondary} />
            <Text style={styles.articleMetaText}>
              {new Date(item.publishedDate).toLocaleDateString()}
            </Text>
          </View>
          <View style={styles.articleMeta}>
            <BookOpen size={14} color={colors.primary} />
            <Text style={styles.articleMetaText}>
              {item.type}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading articles...</Text>
      </View>
    );
  }

  const renderHeader = () => (
    <View style={styles.header}>
      <Text style={styles.headerTitle}>Articles & Recipes</Text>
      <Text style={styles.headerSubtitle}>
        Discover ancient wisdom and healing knowledge
      </Text>
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <BookOpen size={64} color={colors.text.secondary} />
      <Text style={styles.emptyTitle}>No Articles Available</Text>
      <Text style={styles.emptySubtitle}>
        Check back soon for new articles and insights
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {renderHeader()}

      <SearchBar
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholder="Search articles and recipes..."
        style={styles.searchBar}
      />

      <FlatList
        data={filteredArticles}
        renderItem={renderArticleItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.articlesList}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={renderEmptyState}
      />
    </View>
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
    padding: 20,
    paddingTop: 60,
  },
  headerTitle: {
    ...typography.h1,
    color: colors.text.primary,
    marginBottom: 8,
  },
  headerSubtitle: {
    ...typography.body,
    color: colors.text.secondary,
  },
  searchBar: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  articlesList: {
    padding: 20,
    paddingTop: 0,
  },
  articleCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: 'hidden',
  },
  articleImage: {
    width: '100%',
    height: 200,
  },
  premiumBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  premiumText: {
    color: '#FFD700',
    fontSize: 10,
    fontWeight: '600',
  },
  articleContent: {
    padding: 16,
  },
  articleTitle: {
    ...typography.h3,
    color: colors.text.primary,
    marginBottom: 8,
  },
  articleDescription: {
    ...typography.body,
    color: colors.text.secondary,
    marginBottom: 12,
  },
  articleMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  articleMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  articleMetaText: {
    ...typography.bodySmall,
    color: colors.text.secondary,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    ...typography.h2,
    color: colors.text.primary,
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    ...typography.body,
    color: colors.text.secondary,
    textAlign: 'center',
  },
});