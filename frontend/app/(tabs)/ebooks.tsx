import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { BookOpen, Star, ShoppingBag, Crown, Download, CheckCircle, Clock } from 'lucide-react-native';
import { Image } from 'expo-image';
import colors from '@/constants/colors';
import typography from '@/constants/typography';
import SearchBar from '@/components/SearchBar';
import { useUserStore } from '@/hooks/useUserStore';
import { shopifyService } from '@/lib/shopifyService';
import { downloadService, PurchasedEbook, DownloadProgress } from '@/lib/downloadService';
import PurchaseService from '@/services/PurchaseService';
import { Product } from '@/types';

export default function EBooksScreen() {
  const router = useRouter();
  const { user } = useUserStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [ebooks, setEbooks] = useState<Product[]>([]);
  const [filteredEbooks, setFilteredEbooks] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [purchasedEbooks, setPurchasedEbooks] = useState<PurchasedEbook[]>([]);
  const [downloadProgress, setDownloadProgress] = useState<Map<string, DownloadProgress>>(new Map());
  const [activeTab, setActiveTab] = useState<'all' | 'purchased'>('all');
  const [userPurchases, setUserPurchases] = useState<any[]>([]);

  // Load user purchases
  const loadPurchases = async (forceRefresh: boolean = false) => {
    try {
      if (!user) return;

      const purchaseService = PurchaseService.getInstance();
      const result = await purchaseService.loadPurchases(forceRefresh);

      if (result.success) {
        setUserPurchases(result.data || []);
        console.log(`✅ Loaded ${result.data?.length || 0} purchases`);
      } else {
        console.error('❌ Failed to load purchases:', result.error);
      }
    } catch (error) {
      console.error('❌ Error loading purchases:', error);
    }
  };

  // Check if user owns a product
  const isProductOwned = (productId: string, variantId?: string): boolean => {
    return userPurchases.some(purchase =>
      purchase.product_id === productId &&
      purchase.variant_id === variantId &&
      purchase.status === 'completed'
    );
  };

  // Load ebooks using the improved dedicated method
  const loadEBooks = async (forceRefresh: boolean = false) => {
    try {
      if (forceRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError(null); // Clear any previous errors

      console.log('📚 Loading EBooks using improved ebooks method...');

      // Use the enhanced getEbooks method - showing all products for now
      const result = await shopifyService.getEbooks({
        limit: 50,
        sortBy: 'name',
        sortOrder: 'asc',
        showAllProducts: true // Set to false to use filtering logic
      });

      setEbooks(result.products);
      setFilteredEbooks(result.products); // Initialize filtered list
      console.log(`✅ Loaded ${result.products.length} ebooks`);

      // Enhanced feedback for debugging
      if (result.products.length === 0) {
        console.warn('⚠️ No ebooks found after filtering. This might indicate:');
        console.warn('1. Products need better categorization in Shopify');
        console.warn('2. Products need "ebook", "guide", or "digital" tags');
        console.warn('3. Filtering logic needs adjustment for your product naming');
        setError('No ebooks found. Products may need better categorization in your Shopify store.');
      } else {
        console.log('📊 Ebook products loaded:', result.products.map(p => ({
          name: p.name,
          category: p.category,
          tags: p.tags
        })));
      }

    } catch (error) {
      console.error('❌ Error loading ebooks:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to load ebooks';
      setError(errorMessage);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadEBooks();
    loadPurchases();
    initializeDownloadService();
  }, []);

  // Load purchases when user changes
  useEffect(() => {
    if (user) {
      loadPurchases();
    } else {
      setUserPurchases([]);
    }
  }, [user]);

  // Initialize download service and subscribe to changes
  const initializeDownloadService = async () => {
    await downloadService.initialize();

    // Subscribe to purchased ebooks changes
    const unsubscribePurchased = downloadService.subscribe((ebooks) => {
      setPurchasedEbooks(ebooks);
    });

    // Subscribe to download progress changes
    const unsubscribeProgress = downloadService.subscribeToProgress((progress) => {
      setDownloadProgress(progress);
    });

    // Load initial data
    setPurchasedEbooks(downloadService.getPurchasedEbooks());

    // Cleanup subscriptions on unmount
    return () => {
      unsubscribePurchased();
      unsubscribeProgress();
    };
  };

  // Filter ebooks based on search query
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredEbooks(ebooks);
    } else {
      const filtered = ebooks.filter(ebook =>
        ebook.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ebook.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ebook.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ebook.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );
      setFilteredEbooks(filtered);
    }
  }, [searchQuery, ebooks]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const handleClearSearch = () => {
    setSearchQuery('');
  };

  const handleEBookPress = (id: string) => {
    console.log("id" , id);
    // Navigate to the unified product detail page
    router.push(`/product/${id}`);
  };

  const handlePurchasePress = (ebook: Product) => {
    // Navigate to product detail page
    router.push(`/product/${ebook.id}`);
  };

  const onRefresh = () => {
    loadEBooks(true);
  };

  // Handle download button press
  const handleDownload = async (productId: string, productName: string) => {
    try {
      const result = await downloadService.downloadEbook(productId);
      if (!result.success) {
        Alert.alert('Download Failed', result.error || 'Failed to download ebook');
      }
    } catch (error) {
      console.error('Download error:', error);
      Alert.alert('Download Failed', 'An error occurred while downloading the ebook');
    }
  };

  // Check if an ebook is purchased
  const isPurchased = (productId: string): boolean => {
    // Check both our new purchase service and the legacy download service
    return isProductOwned(productId) || downloadService.isPurchased(productId);
  };

  // Get download progress for an ebook
  const getDownloadProgress = (productId: string): DownloadProgress | undefined => {
    return downloadProgress.get(productId);
  };

  // Filter ebooks based on active tab
  const getDisplayedEbooks = (): Product[] => {
    if (activeTab === 'purchased') {
      return filteredEbooks.filter(ebook => isPurchased(ebook.id));
    }
    return filteredEbooks;
  };

  // Debug function to analyze products (remove in production)
  const analyzeProducts = async () => {
    try {
      console.log('🔍 Analyzing products for ebook categorization...');
      const analysis = await shopifyService.analyzeProductsForEbooks();

      console.log('📊 Product Analysis Results:');
      console.log('Total Products:', analysis.totalProducts);
      console.log('Categories:', analysis.categorySummary);
      console.log('Suggested Ebooks:', analysis.suggestedEbooks);
      console.log('Recommendations:', analysis.recommendations);

      // Show alert with summary
      alert(`Analysis Complete!\n\nTotal Products: ${analysis.totalProducts}\nSuggested Ebooks: ${analysis.suggestedEbooks.length}\n\nCheck console for detailed results.`);
    } catch (error) {
      console.error('❌ Error analyzing products:', error);
      alert('Error analyzing products. Check console for details.');
    }
  };

  const renderEBookItem = ({ item }: { item: Product }) => {
    const purchased = isPurchased(item.id);
    const progress = getDownloadProgress(item.id);

    return (
      <TouchableOpacity
        style={[styles.ebookCard, purchased && styles.purchasedCard]}
        onPress={() => handleEBookPress(item.id)}
      >
        <Image
          source={{ uri: item.images?.[0] || 'https://via.placeholder.com/150x200?text=Book' }}
          style={styles.ebookImage}
          contentFit="cover"
        />

        {/* Status badges */}
        {purchased && (
          <View style={styles.purchasedBadge}>
            <CheckCircle size={12} color="#FFFFFF" />
            <Text style={styles.purchasedText}>Owned</Text>
          </View>
        )}

        {(item.isRecommended || item.tags?.includes('premium')) && !purchased && (
          <View style={styles.premiumBadge}>
            <Crown size={12} color="#FFD700" />
            <Text style={styles.premiumText}>Premium</Text>
          </View>
        )}

        <View style={styles.ebookContent}>
          <Text style={styles.ebookTitle} numberOfLines={2}>
            {item.name}
          </Text>
          <Text style={styles.ebookDescription} numberOfLines={3}>
            {item.description}
          </Text>

          <View style={styles.ebookMetaRow}>
            <View style={styles.priceContainer}>
              <Text style={styles.price}>
                ${item.salePrice || item.price}
              </Text>
              {item.salePrice && item.salePrice < item.price && (
                <Text style={styles.comparePrice}>
                  ${item.price}
                </Text>
              )}
            </View>

            {/* Action button */}
            {purchased ? (
              <TouchableOpacity
                style={[styles.actionButton, styles.downloadButton]}
                onPress={() => handleDownload(item.id, item.name)}
                disabled={progress?.isDownloading}
              >
                {progress?.isDownloading ? (
                  <>
                    <ActivityIndicator size="small" color="#FFFFFF" />
                    <Text style={styles.downloadText}>
                      {Math.round((progress.progress || 0) * 100)}%
                    </Text>
                  </>
                ) : (
                  <>
                    <Download size={16} color="#FFFFFF" />
                    <Text style={styles.downloadText}>Download</Text>
                  </>
                )}
              </TouchableOpacity>
            ) : <></>
            }
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <Text style={styles.headerTitle}>EBooks & Guides</Text>
      <Text style={styles.headerSubtitle}>
        Discover ancient wisdom and natural healing guides
      </Text>
    </View>
  );

  const renderEmptyState = () => {
    const isSearching = searchQuery.trim().length > 0;

    return (
      <View style={styles.emptyState}>
        <BookOpen size={64} color={colors.text.secondary} />
        <Text style={styles.emptyTitle}>
          {error
            ? 'Error Loading EBooks'
            : isSearching
              ? 'No Results Found'
              : 'No EBooks Available'
          }
        </Text>
        <Text style={styles.emptySubtitle}>
          {error
            ? error
            : isSearching
              ? `No ebooks found for "${searchQuery}". Try a different search term.`
              : 'Products may need better categorization in your Shopify store'
          }
        </Text>

        <View style={styles.buttonContainer}>
          {error && !isSearching && (
            <TouchableOpacity
              style={styles.retryButton}
              onPress={() => loadEBooks()}
            >
              <Text style={styles.retryText}>Try Again</Text>
            </TouchableOpacity>
          )}

          {isSearching && (
            <TouchableOpacity
              style={styles.retryButton}
              onPress={handleClearSearch}
            >
              <Text style={styles.retryText}>Clear Search</Text>
            </TouchableOpacity>
          )}

          {/* Debug button - remove in production */}
          {/* {!isSearching && (
            <TouchableOpacity
              style={[styles.retryButton, styles.debugButton]}
              onPress={analyzeProducts}
            >
              <Text style={styles.retryText}>Analyze Products</Text>
            </TouchableOpacity>
          )} */}
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading EBooks...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {renderHeader()}

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'all' && styles.activeTab]}
          onPress={() => setActiveTab('all')}
        >
          <BookOpen size={20} color={activeTab === 'all' ? colors.primary : colors.text.secondary} />
          <Text style={[styles.tabText, activeTab === 'all' && styles.activeTabText]}>
            All Books ({ebooks.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'purchased' && styles.activeTab]}
          onPress={() => setActiveTab('purchased')}
        >
          <CheckCircle size={20} color={activeTab === 'purchased' ? colors.primary : colors.text.secondary} />
          <Text style={[styles.tabText, activeTab === 'purchased' && styles.activeTabText]}>
            My Library ({purchasedEbooks.length})
          </Text>
        </TouchableOpacity>
      </View>

      <SearchBar
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholder="Search books and guides..."
        style={styles.searchBar}
      />

      <FlatList
        data={getDisplayedEbooks()}
        renderItem={renderEBookItem}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={() => renderEmptyState()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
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
  tabContainer: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 16,
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 4,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 8,
  },
  activeTab: {
    backgroundColor: colors.primary + '20',
  },
  tabText: {
    ...typography.body,
    color: colors.text.secondary,
    fontWeight: '500',
  },
  activeTabText: {
    color: colors.primary,
    fontWeight: '600',
  },
  searchBar: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  listContainer: {
    padding: 20,
    paddingTop: 0,
  },
  row: {
    justifyContent: 'space-between',
  },
  ebookCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    marginBottom: 20,
    width: '48%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  ebookImage: {
    width: '100%',
    height: 180,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  premiumBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  premiumText: {
    color: '#FFD700',
    fontSize: 10,
    fontWeight: '600',
  },
  purchasedCard: {
    borderWidth: 2,
    borderColor: colors.accent.success + '40',
  },
  purchasedBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: colors.accent.success,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  purchasedText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
  },
  ebookContent: {
    padding: 12,
  },
  ebookTitle: {
    ...typography.h3,
    color: colors.text.primary,
    marginBottom: 8,
  },
  ebookDescription: {
    ...typography.bodySmall,
    color: colors.text.secondary,
    marginBottom: 12,
  },
  ebookMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  price: {
    ...typography.h3,
    color: colors.primary,
  },
  comparePrice: {
    ...typography.bodySmall,
    color: colors.text.secondary,
    textDecorationLine: 'line-through',
  },
  ownedText: {
    ...typography.bodySmall,
    color: colors.accent.success,
    fontWeight: '600',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    minWidth: 80,
    justifyContent: 'center',
  },
  purchaseButton: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  downloadButton: {
    backgroundColor: colors.primary,
  },
  purchaseText: {
    ...typography.bodySmall,
    color: colors.primary,
    fontWeight: '600',
  },
  downloadText: {
    ...typography.bodySmall,
    color: '#FFFFFF',
    fontWeight: '600',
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
  emptyState: {
    flex: 1,
    justifyContent: 'center',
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
    marginBottom: 20,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  retryButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  debugButton: {
    backgroundColor: colors.secondary,
  },
  retryText: {
    ...typography.body,
    color: colors.surface,
    fontWeight: '600',
  },
});
