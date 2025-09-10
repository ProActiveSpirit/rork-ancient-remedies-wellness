import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, FlatList, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { Search, Filter, Star, Grid, List, ShoppingCart as ShoppingCartIcon } from 'lucide-react-native';
import colors from '@/constants/colors';
import typography from '@/constants/typography';
import SearchBar from '@/components/SearchBar';
import Card from '@/components/Card';
import ProductCard from '@/components/ProductCard';
import ShoppingCartModal from '@/components/ShoppingCartModal';
import { useUserStore } from '@/hooks/useUserStore';
import { shopifyService } from '@/lib/shopifyService';
import { cartService } from '@/lib/cartService';
import { Product, ShoppingCart } from '@/types';
import { products as mockProducts } from '@/mocks/products';
import DebugApiButton from '@/components/DebugApiButton';

export default function StoreScreen() {
  const router = useRouter();
  const { user } = useUserStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showCartModal, setShowCartModal] = useState(false);
  const [cart, setCart] = useState<ShoppingCart | null>(null);
  const [cartCount, setCartCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadProducts();
    loadCategories();
    if (user) {
      initializeCart();
    }
  }, [user]);

  useEffect(() => {
    // Subscribe to cart changes
    const unsubscribe = cartService.subscribe((updatedCart) => {
      setCart(updatedCart);
      setCartCount(cartService.getItemCount());
    });

    return unsubscribe;
  }, []);

  const loadProducts = async () => {
    try {
      console.log('🛍️ Store: Starting to load products...');
      setLoading(true);

      console.log('📡 Store: Calling shopifyService.getStoreProducts...');
      const result = await shopifyService.getStoreProducts({ limit: 20 });

      console.log(`✅ Store: Received ${result.products.length} products from backend`);
      setProducts(result.products);
    } catch (error) {
      console.error('❌ Store: Error loading products:', error);
      console.log('🔄 Store: Falling back to mock data');
      // Fallback to mock data
      setProducts(mockProducts as Product[]);
    } finally {
      setLoading(false);
      console.log('🏁 Store: Product loading completed');
    }
  };

  const loadCategories = async () => {
    try {
      const categoriesData = await shopifyService.getStoreCategories();
      setCategories(categoriesData);
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  const initializeCart = async () => {
    if (user) {
      await cartService.initializeCart(user.id);
      setCart(cartService.getCart());
      setCartCount(cartService.getItemCount());
    }
  };

  const handleProductPress = (product: Product) => {
    router.push(`/product/${product.id}`);
  };

  const handleAddToCart = async (product: Product) => {
    if (!user) {
      Alert.alert('Sign In Required', 'Please sign in to add items to your cart');
      return;
    }

    try {
      const result = await cartService.addToCart(product);
      if (result.success) {
        Alert.alert('Added to Cart', `${product.name} has been added to your cart`);
      } else {
        Alert.alert('Error', result.error || 'Failed to add item to cart');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to add item to cart');
    }
  };

  const handleToggleFavorite = (product: Product) => {
    const newFavorites = new Set(favorites);
    if (favorites.has(product.id)) {
      newFavorites.delete(product.id);
    } else {
      newFavorites.add(product.id);
    }
    setFavorites(newFavorites);
    // TODO: Sync with backend
  };

  const handleCartPress = () => {
    setShowCartModal(true);
  };

  const handleCheckout = (cart: ShoppingCart) => {
    router.push('/checkout');
  };

  const handleSearchSubmit = async () => {
    if (searchQuery.trim()) {
      try {
        setLoading(true);
        const searchResults = await shopifyService.searchStoreProducts(searchQuery);
        setProducts(searchResults);
      } catch (error) {
        console.error('Error searching products:', error);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleCategoryFilter = async (category: string) => {
    setSelectedCategory(category);
    try {
      setLoading(true);
      const result = await shopifyService.getStoreProducts({
        limit: 20,
        category: category || undefined
      });
      setProducts(result.products);
    } catch (error) {
      console.error('Error filtering products:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderProductItem = ({ item }: { item: Product }) => (
    <ProductCard
      product={item}
      onPress={handleProductPress}
      onAddToCart={handleAddToCart}
      onToggleFavorite={handleToggleFavorite}
      isFavorited={favorites.has(item.id)}
      style={viewMode === 'grid' ? styles.gridItem : styles.listItem}
    />
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.headerTitle}>Store</Text>
          <TouchableOpacity 
            style={styles.cartButton}
            onPress={handleCartPress}
          >
            <ShoppingCartIcon size={24} color={colors.text.primary} />
            {cartCount > 0 && (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>{cartCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
        <View style={styles.searchContainer}>
          <SearchBar 
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search products..."
            onSubmit={handleSearchSubmit}
          />
        </View>
      </View>

      <View style={styles.filterContainer}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScroll}
        >
          <TouchableOpacity style={[styles.filterChip, styles.activeFilterChip]}>
            <Text style={[styles.filterText, styles.activeFilterText]}>All Products</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.filterChip}>
            <Text style={styles.filterText}>Supplements</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.filterChip}>
            <Text style={styles.filterText}>Herbs</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.filterChip}>
            <Text style={styles.filterText}>Essential Oils</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.filterChip}>
            <Text style={styles.filterText}>Books</Text>
          </TouchableOpacity>
        </ScrollView>
        <TouchableOpacity style={styles.filterButton}>
          <Filter size={20} color={colors.text.primary} />
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading products...</Text>
        </View>
      ) : filteredProducts.length > 0 ? (
        <FlatList
          data={filteredProducts}
          renderItem={renderProductItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.productList}
          showsVerticalScrollIndicator={false}
          numColumns={viewMode === 'grid' ? 2 : 1}
          key={viewMode} // Force re-render when view mode changes
          columnWrapperStyle={viewMode === 'grid' ? styles.productRow : undefined}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No products found</Text>
          <Text style={styles.emptySubtext}>
            {searchQuery ? 'Try adjusting your search terms' : 'Check back later for new products'}
          </Text>
        </View>
      )}

      {/* Shopping Cart Modal */}
      <ShoppingCartModal
        visible={showCartModal}
        onClose={() => setShowCartModal(false)}
        onCheckout={handleCheckout}
      />

      {/* Debug API Button - Remove before production */}
      <DebugApiButton position="bottom-left" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitle: {
    ...typography.h2,
  },
  cartButton: {
    position: 'relative',
    padding: 4,
  },
  cartBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: colors.secondary,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cartBadgeText: {
    ...typography.caption,
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 10,
  },
  searchContainer: {
    marginBottom: 16,
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 16,
    alignItems: 'center',
  },
  filterScroll: {
    paddingRight: 16,
  },
  filterChip: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginRight: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  activeFilterChip: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterText: {
    ...typography.bodySmall,
    color: colors.text.secondary,
  },
  activeFilterText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  filterButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  productList: {
    padding: 8,
  },
  productRow: {
    justifyContent: 'space-between',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    ...typography.body,
    color: colors.text.secondary,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 32,
  },
  emptyText: {
    ...typography.h4,
    marginBottom: 8,
  },
  emptySubtext: {
    ...typography.body,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  gridItem: {
    flex: 1,
    marginHorizontal: 4,
  },
  listItem: {
    marginHorizontal: 0,
  },
  productCard: {
    width: '48%',
    marginBottom: 16,
    overflow: 'hidden',
  },
  productImage: {
    width: '100%',
    height: 150,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  saleBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: colors.accent.error,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  saleText: {
    ...typography.caption,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  productContent: {
    padding: 12,
  },
  productName: {
    ...typography.body,
    fontWeight: '600',
    marginBottom: 4,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  ratingText: {
    ...typography.caption,
    color: colors.text.secondary,
    marginLeft: 4,
  },
  productDescription: {
    ...typography.caption,
    color: colors.text.secondary,
    marginBottom: 8,
  },
  priceContainer: {
    marginBottom: 12,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  price: {
    ...typography.body,
    fontWeight: '600',
    color: colors.primary,
  },
  originalPrice: {
    ...typography.caption,
    color: colors.text.secondary,
    textDecorationLine: 'line-through',
    marginRight: 8,
  },
  salePrice: {
    ...typography.body,
    fontWeight: '600',
    color: colors.accent.error,
  },
  addButton: {
    backgroundColor: colors.primary,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  addButtonText: {
    ...typography.button,
    color: '#FFFFFF',
    fontSize: 14,
  },
});