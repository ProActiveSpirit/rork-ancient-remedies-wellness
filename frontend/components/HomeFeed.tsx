import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  ActivityIndicator,
  Alert
} from 'react-native';
import { Filter, RefreshCw, Wifi, WifiOff } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { feedService } from '@/lib/feedService';
import { backgroundUpdateService } from '@/lib/backgroundUpdateService';
import { notificationService } from '@/lib/notificationService';
import { FeedItem, FeedContentType } from '@/types';
import FeedCard from './FeedCard';
import FeedItemDetail from './FeedItemDetail';
import ContentFilters, { FilterOptions } from './ContentFilters';
import colors from '@/constants/colors';
import { useDynamicTypography } from '@/hooks/useDynamicTypography';

interface HomeFeedProps {
  style?: any;
  searchResults?: FeedItem[];
  isSearching?: boolean;
  searchQuery?: string;
}

/**
 * HomeFeed Component
 *
 * Main feed component that displays a unified stream of Shopify content including:
 * - Articles (from articles blog)
 * - Products (recent product launches)
 * - News (from news/announcements blog)
 * - Recipes (from recipes blog or tagged content)
 *
 * Features:
 * - Pull-to-refresh functionality
 * - Content type filtering with new categories
 * - Detailed item view modal
 * - Automatic refresh
 * - Error handling with fallback to cached content
 */
export default function HomeFeed({ style, searchResults, isSearching, searchQuery }: HomeFeedProps) {
  const [feedItems, setFeedItems] = useState<FeedItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<'all' | FeedContentType>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());
  const [selectedItem, setSelectedItem] = useState<FeedItem | null>(null);
  const [showDetailView, setShowDetailView] = useState(false);
  const [activeFilters, setActiveFilters] = useState<FilterOptions>({
    contentTypes: ['articles', 'products', 'news', 'recipes'],
    sources: ['shopify'], // Only Shopify now
    showPremiumOnly: false,
    dateRange: 'all',
    tags: [],
  });

  const router = useRouter();
  const dynamicTypography = useDynamicTypography();

  const contentTypeFilters = [
    { key: 'all', label: 'All', icon: null },
    { key: 'articles', label: 'Articles', icon: null },
    { key: 'products', label: 'Products', icon: null },
    { key: 'news', label: 'News', icon: null },
    { key: 'recipes', label: 'Recipes', icon: null },
  ];

  /**
   * Load feed content
   */
  const loadFeedContent = useCallback(async (forceRefresh: boolean = false) => {
    try {
      setLoading(!forceRefresh);
      
      const content = await feedService.getAllFeedContent(forceRefresh);
      setFeedItems(content);
      setIsOnline(true);
      setLastRefresh(new Date());
      
      console.log(`Loaded ${content.length} feed items`);
    } catch (error) {
      console.error('Error loading feed content:', error);
      setIsOnline(false);
      
      // Show error alert only if we don't have any cached content
      if (feedItems.length === 0) {
        Alert.alert(
          'Connection Error',
          'Unable to load latest content. Please check your internet connection and try again.',
          [
            { text: 'Retry', onPress: () => loadFeedContent(true) },
            { text: 'Use Offline Content', style: 'cancel' }
          ]
        );
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [feedItems.length]);

  /**
   * Handle pull-to-refresh
   */
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadFeedContent(true);
  }, [loadFeedContent]);

  /**
   * Handle content item press - Open detail view
   */
  const handleItemPress = useCallback((item: FeedItem) => {
    setSelectedItem(item);
    setShowDetailView(true);
  }, []);

  /**
   * Handle detail view close
   */
  const handleDetailClose = useCallback(() => {
    setShowDetailView(false);
    setSelectedItem(null);
  }, []);

  /**
   * Apply advanced filters to content
   */
  const applyFilters = useCallback((items: FeedItem[], filters: FilterOptions): FeedItem[] => {
    let filtered = items;

    // Filter by content types (using new categories)
    if (filters.contentTypes.length < 4) {
      filtered = filtered.filter(item => filters.contentTypes.includes(item.type));
    }

    // Source filtering removed - all content is from Shopify now

    // Filter by premium status
    if (filters.showPremiumOnly) {
      filtered = filtered.filter(item => item.isPremium);
    }

    // Filter by date range
    if (filters.dateRange !== 'all') {
      const now = new Date();
      let cutoffDate = new Date();

      switch (filters.dateRange) {
        case 'today':
          cutoffDate.setHours(0, 0, 0, 0);
          break;
        case 'week':
          cutoffDate.setDate(now.getDate() - 7);
          break;
        case 'month':
          cutoffDate.setMonth(now.getMonth() - 1);
          break;
      }

      filtered = filtered.filter(item => new Date(item.publishedDate) >= cutoffDate);
    }

    // Filter by tags
    if (filters.tags.length > 0) {
      filtered = filtered.filter(item =>
        filters.tags.some(tag =>
          item.tags.some(itemTag =>
            itemTag.toLowerCase().includes(tag.toLowerCase())
          )
        )
      );
    }

    return filtered;
  }, []);

  /**
   * Filter content by type (simple filter)
   */
  const getFilteredContent = useCallback(() => {
    // If we have search results, use them instead of feed items
    if (searchResults) {
      let items = searchResults;

      // Apply simple type filter to search results
      if (selectedFilter !== 'all') {
        items = items.filter(item => item.type === selectedFilter);
      }

      // Apply advanced filters to search results
      items = applyFilters(items, activeFilters);

      return items;
    }

    // Normal feed filtering
    let items = feedItems;

    // Apply simple type filter
    if (selectedFilter !== 'all') {
      items = items.filter(item => item.type === selectedFilter);
    }

    // Apply advanced filters
    items = applyFilters(items, activeFilters);

    return items;
  }, [feedItems, selectedFilter, activeFilters, applyFilters, searchResults]);

  /**
   * Handle advanced filter changes
   */
  const handleFiltersApply = useCallback((newFilters: FilterOptions) => {
    setActiveFilters(newFilters);
  }, []);

  /**
   * Test content sources
   */
  const testContentSources = useCallback(async () => {
    try {
      const results = await feedService.testContentSources();
      console.log('Content source test results:', results);
      
      const workingSources = Object.entries(results)
        .filter(([_, working]) => working)
        .map(([source, _]) => source);
      
      Alert.alert(
        'Content Sources Status',
        `Working sources: ${workingSources.join(', ')}\n\n` +
        `Shopify: ${results.shopify ? '✅' : '❌'}\n` +
        `Local Articles: ${results.localArticles ? '✅' : '❌'}\n` +
        `Local Recipes: ${results.localRecipes ? '✅' : '❌'}`
      );
    } catch (error) {
      console.error('Error testing content sources:', error);
    }
  }, []);

  // Load content on component mount
  useEffect(() => {
    loadFeedContent();
  }, [loadFeedContent]);

  // Setup background updates and notifications
  useEffect(() => {
    // Initialize notification service (gracefully handle if not available)
    // Temporarily disabled to prevent Expo Go errors
    // notificationService.initialize().catch(error => {
    //   console.warn('Notification service initialization failed:', error);
    // });

    // Setup background update listener
    const updateListener = (newContent: FeedItem[], hasChanges: boolean) => {
      if (hasChanges) {
        setFeedItems(newContent);
        setLastRefresh(new Date());

        // Send notifications for important content
        const newItems = newContent.filter(item => {
          const itemDate = new Date(item.publishedDate);
          const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
          return itemDate > oneHourAgo;
        });

        if (newItems.length > 0) {
          // Temporarily disabled to prevent Expo Go errors
          // notificationService.notifyNewContent(newItems);
          console.log(`📱 ${newItems.length} new items available (notifications disabled in Expo Go)`);
        }
      }
    };

    const errorListener = (error: Error) => {
      console.error('Background update error:', error);
      setIsOnline(false);
    };

    // Add listeners
    backgroundUpdateService.addUpdateListener(updateListener);
    backgroundUpdateService.addErrorListener(errorListener);

    // Start background service
    if (!backgroundUpdateService.isServiceRunning()) {
      backgroundUpdateService.start(10); // 10 minute intervals
    }

    return () => {
      backgroundUpdateService.removeUpdateListener(updateListener);
      backgroundUpdateService.removeErrorListener(errorListener);
    };
  }, []);

  // Auto-refresh every 10 minutes when app is active (fallback)
  useEffect(() => {
    const interval = setInterval(() => {
      if (!refreshing && !loading && !backgroundUpdateService.isServiceRunning()) {
        loadFeedContent(true);
      }
    }, 10 * 60 * 1000); // 10 minutes

    return () => clearInterval(interval);
  }, [loadFeedContent, refreshing, loading]);

  const filteredContent = getFilteredContent();

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.titleContainer}>
        {searchResults !== undefined ? (
          <Text style={[styles.title, dynamicTypography.h3]}>
            {isSearching ? 'Searching...' : `Search Results (${filteredContent.length})`}
          </Text>
        ) : (
          <View style={styles.statusContainer}>
            {isOnline ? (
              <Wifi size={16} color={colors.success} />
            ) : (
              <WifiOff size={16} color={colors.error} />
            )}
            <Text style={[styles.statusText, { color: isOnline ? colors.success : colors.error }]}>
              {isOnline ? 'Online' : 'Offline'}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.actionsContainer}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => loadFeedContent(true)}
          disabled={loading || refreshing || searchResults !== undefined}
        >
          <RefreshCw
            size={20}
            color={loading || refreshing || searchResults !== undefined ? colors.text.secondary : colors.primary}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => setShowFilters(true)}
          disabled={searchResults !== undefined}
        >
          <Filter
            size={20}
            color={searchResults !== undefined ? colors.text.secondary : colors.primary}
          />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderFilterTabs = () => (
    <View style={styles.filterContainer}>
      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={contentTypeFilters}
        keyExtractor={(item) => item.key}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.filterTab,
              selectedFilter === item.key && styles.activeFilterTab
            ]}
            onPress={() => setSelectedFilter(item.key as any)}
          >
            <Text style={[
              styles.filterText,
              selectedFilter === item.key && styles.activeFilterText
            ]}>
              {item.label}
            </Text>
          </TouchableOpacity>
        )}
        contentContainerStyle={styles.filterList}
      />
    </View>
  );

  const renderFeedItem = ({ item }: { item: FeedItem }) => (
    <FeedCard
      item={item}
      onPress={handleItemPress}
      style={styles.feedCard}
    />
  );

  const renderEmptyState = () => {
    // Different empty states for search vs normal feed
    if (searchResults !== undefined) {
      return (
        <View style={styles.emptyState}>
          <Text style={[styles.emptyTitle, dynamicTypography.h3]}>
            {isSearching ? 'Searching...' : 'No Results Found'}
          </Text>
          <Text style={[styles.emptyMessage, dynamicTypography.body]}>
            {isSearching
              ? 'Please wait while we search for content...'
              : searchQuery
                ? `No content found for "${searchQuery}". Try different keywords.`
                : 'Enter a search term to find content.'
            }
          </Text>
        </View>
      );
    }

    // Normal feed empty state
    return (
      <View style={styles.emptyState}>
        <Text style={[styles.emptyTitle, dynamicTypography.h3]}>No Content Available</Text>
        <Text style={[styles.emptyMessage, dynamicTypography.body]}>
          {selectedFilter === 'all'
            ? 'Pull down to refresh or check your internet connection.'
            : `No ${selectedFilter.replace('_', ' ')} content available.`
          }
        </Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => loadFeedContent(true)}
        >
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  };

  if (loading && feedItems.length === 0) {
    return (
      <View style={[styles.container, styles.loadingContainer, style]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, dynamicTypography.body]}>
          Loading your feed...
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, style]}>
      <FlatList
        data={filteredContent}
        renderItem={renderFeedItem}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <>
            {/* {renderHeader()} */}
            {renderFilterTabs()}
          </>
        }
        ListEmptyComponent={renderEmptyState}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      />

      {/* Advanced Filters Modal */}
      <ContentFilters
        visible={showFilters}
        onClose={() => setShowFilters(false)}
        onApplyFilters={handleFiltersApply}
        currentFilters={activeFilters}
      />

      {/* Detail View Modal */}
      <FeedItemDetail
        item={selectedItem}
        visible={showDetailView}
        onClose={handleDetailClose}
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
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    color: colors.text.secondary,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: 4,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    marginLeft: 4,
    fontSize: 12,
    fontWeight: '500',
  },
  actionsContainer: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: 8,
    marginLeft: 8,
  },
  filterContainer: {
    marginBottom: 16,
  },
  filterList: {
    paddingHorizontal: 16,
  },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 20,
    backgroundColor: colors.surface,
  },
  activeFilterTab: {
    backgroundColor: colors.primary,
  },
  filterText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text.secondary,
  },
  activeFilterText: {
    color: colors.surface,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  feedCard: {
    marginBottom: 16,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyTitle: {
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 8,
  },
  emptyMessage: {
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: colors.surface,
    fontWeight: '600',
  },
});
