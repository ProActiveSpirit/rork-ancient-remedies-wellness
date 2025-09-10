import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Dimensions,
  Platform,
  ToastAndroid,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image } from 'expo-image';
import {
  ShoppingCart,
  Star,
  Crown,
  Tag,
  Package,
  CheckCircle,
} from 'lucide-react-native';
import colors from '@/constants/colors';
import typography from '@/constants/typography';
import { shopifyService } from '@/lib/shopifyService';
import { StripeService } from '@/lib/stripeService';
import { useUserStore } from '@/hooks/useUserStore';
import { Product } from '@/types';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { cartService } from '@/lib/cartService';
import CartAlert from '@/components/CartAlert';
import PurchaseService from '@/services/PurchaseService';


const { width: screenWidth } = Dimensions.get('window');

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useUserStore();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedVariant, setSelectedVariant] = useState<any>(null);
  const [isPurchased, setIsPurchased] = useState(false);

  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showCartAlert, setShowCartAlert] = useState(false);
  const [paymentInProgress, setPaymentInProgress] = useState(false);

  const stripeService = StripeService.getInstance();



  // Cross-platform toast function
  const showToast = (message: string) => {
    if (Platform.OS === 'android') {
      ToastAndroid.show(message, ToastAndroid.SHORT);
    } else {
      // For iOS, use a simple alert as fallback
      Alert.alert('', message, [{ text: 'OK' }], { cancelable: true });
    }
  };

  useEffect(() => {
    console.log("🔍 Product ID from params:", id);
    if (id) {
      loadProduct();
      checkPurchaseStatus();
    } else {
      console.log("❌ No product ID provided");
      setLoading(false);
    }
  }, [id, user]);

  const checkPurchaseStatus = async () => {
    if (!user || !id) {
      setIsPurchased(false);
      return;
    }

    try {
      const purchaseService = PurchaseService.getInstance();
      const result = await purchaseService.checkOwnership(id, selectedVariant?.id);

      if (result.success && result.data) {
        setIsPurchased(result.data.owned || false);
      } else {
        setIsPurchased(false);
      }
    } catch (error) {
      console.error('Error checking purchase status:', error);
      setIsPurchased(false);
    }
  };

  const loadProduct = async () => {
    try {
      setLoading(true);
      console.log('🔍 Loading product with ID:', id);
      console.log('🔍 ID type:', typeof id);

      if (!id) {
        console.error('❌ No product ID provided');
        Alert.alert('Error', 'No product ID provided.');
        router.back();
        return;
      }

      // Get the product from Shopify API
      console.log('📡 Calling shopifyService.getStoreProduct...');
      const productData = await shopifyService.getStoreProduct(id);
      console.log('📦 Raw product data received:', productData);

      if (productData) {
        console.log('✅ Product data structure:', {
          id: productData.id,
          name: productData.name,
          price: productData.price,
          images: productData.images?.length || 0,
          variants: productData.variants?.length || 0
        });

        setProduct(productData);
        console.log('✅ Product state set successfully');

        // Set default variant if available
        if (productData.variants && productData.variants.length > 0) {
          setSelectedVariant(productData.variants[0]);
          console.log('✅ Default variant set:', productData.variants[0]);
        }

        // Check purchase status after product is loaded
        if (user) {
          checkPurchaseStatus();
        }
      } else {
        console.error('❌ No product data returned from API');
        Alert.alert('Product Not Found', 'The requested product could not be found.');
        router.back();
      }
    } catch (error) {
      console.error('❌ Error loading product:', error);
      console.error('❌ Error details:', JSON.stringify(error, null, 2));
      Alert.alert('Error', 'Failed to load product. Please try again.');
    } finally {
      setLoading(false);
      console.log('🏁 Loading finished, loading state set to false');
    }
  };

  const handleAddToCart = async () => {
    if (!product) return;

    try {
      console.log('🛒 Adding to cart:', {
        productId: product.id,
        variant: selectedVariant
      });

      // Initialize cart if user is logged in
      if (user?.id) {
        await cartService.initializeCart(user.id);
      }
 
      // Add to cart (default quantity of 1)
      const result = await cartService.addToCart(product, selectedVariant, 1);
 
      if (result.success) {
         // Show custom cart alert
        setShowCartAlert(true);
      } else {
        showToast(result.error || 'Failed to add product to cart');
      }

    } catch (error) {
      console.error('❌ Error adding to cart:', error);
      showToast('Failed to add product to cart. Please try again.');
    }
  };

  const handleBuyNow = async () => {
    if (!product) {
      console.error('❌ No product available for buy now');
      return;
    }



    // Check if user is authenticated
    if (!user || !user.email) {
      Alert.alert(
        'Sign In Required',
        'Please sign in to purchase products.',
        [
          {
            text: 'Sign In',
            onPress: () => router.push('/auth/signin')
          },
          {
            text: 'Cancel',
            style: 'cancel'
          }
        ]
      );
      return;
    }

    try {
      console.log('💳 Stripe payment started:', {
        productId: product.id,
        productName: product.name,
        variant: selectedVariant,
        userEmail: user.email
      });

      setPaymentInProgress(true);

      // Validate inventory before proceeding
      // const inventoryValidation = await stripeService.validateInventory(
      //   product.id,
      //   quantity,
      //   selectedVariant?.id
      // );

      // if (!inventoryValidation.success) {
      //   showToast(inventoryValidation.error || 'Inventory validation failed');
      //   setPaymentInProgress(false);
      //   return;
      // }

      // if (inventoryValidation.availableQuantity !== undefined &&
      //     inventoryValidation.availableQuantity < quantity) {
      //   Alert.alert(
      //     'Insufficient Stock',
      //     `Only ${inventoryValidation.availableQuantity} items available. Please adjust your quantity.`,
      //     [{ text: 'OK', onPress: () => setPaymentInProgress(false) }]
      //   );
      //   return;
      // }

      // showToast('Preparing Stripe checkout...');

      // Calculate total price (quantity is always 1)
      const unitPrice = getCurrentPrice();
      const totalPrice = unitPrice;

      console.log('💰 Payment details:', {
        unitPrice,
        quantity: 1,
        totalPrice,
        productName: product.name
      });

      // Store purchase details for post-payment processing
      const purchaseDetails = {
        productId: product.id,
        productName: product.name,
        quantity: 1,
        amount: totalPrice,
        variantId: selectedVariant?.id,
        timestamp: new Date().toISOString(),
        userEmail: user.email
      };

      // Store with user email and timestamp for retrieval on success page
      const purchaseKey = `purchase_${user.email}_${Date.now()}`;
      await AsyncStorage.setItem(purchaseKey, JSON.stringify(purchaseDetails));
      console.log('💾 Stored purchase details with key:', purchaseKey);

      // Create Stripe checkout session and redirect
      console.log('🔄 Creating Stripe checkout session...');
      await stripeService.redirectToProductCheckout(
        product.name,
        unitPrice,
        1,
        user.email,
        product.id,
        selectedVariant?.id
      );

      console.log('✅ Redirected to Stripe checkout');

      // Show success message to user
      showToast('Redirecting to secure checkout...');

    } catch (error) {
      console.error('❌ Error with Stripe payment:', error);

      // Provide more specific error messages
      let errorMessage = 'Failed to create payment session. Please try again.';
      if (error instanceof Error) {
        if (error.message.includes('network') || error.message.includes('connection')) {
          errorMessage = 'Network error. Please check your connection and try again.';
        } else if (error.message.includes('email')) {
          errorMessage = 'Invalid email address. Please check your account settings.';
        }
      }

      showToast(errorMessage);
    } finally {
      // Reset payment state after a short delay to allow for redirect
      setTimeout(() => {
        setPaymentInProgress(false);
      }, 1000);
    }
  };

  const getCurrentPrice = () => {
    if (selectedVariant && selectedVariant.price) {
      return selectedVariant.price;
    }
    return product?.salePrice || product?.price || 0;
  };

  const getOriginalPrice = () => {
    if (selectedVariant && selectedVariant.compareAtPrice) {
      return selectedVariant.compareAtPrice;
    }
    if (product?.salePrice && product?.salePrice < product?.price) {
      return product.price;
    }
    return null;
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <View style={styles.loadingContent}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading product...</Text>
        </View>
      </View>
    );
  }

  if (!product) {
    console.log('🚫 Product is null, showing not found screen');
    return (
      <View style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Product not found</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Product Images */}
        <View style={styles.imageContainer}>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            style={styles.imageScrollView}
            onMomentumScrollEnd={(event) => {
              const index = Math.round(event.nativeEvent.contentOffset.x / screenWidth);
              setCurrentImageIndex(index);
            }}
          >
            {product.images && product.images.length > 0 ? (
              product.images.map((image, index) => (
                <Image
                  key={index}
                  source={{ uri: image }}
                  style={styles.productImage}
                  contentFit="cover"
                  // Explicitly prevent any borders or outlines
                  allowDownscaling={true}
                  cachePolicy="memory-disk"
                />
              ))
            ) : (
              <View style={styles.placeholderImage}>
                <Package size={64} color={colors.text.secondary} />
                <Text style={styles.placeholderText}>No Image Available</Text>
              </View>
            )}
          </ScrollView>
          
          {/* Image Indicators */}
          {product.images && product.images.length > 1 && (
            <View style={styles.imageIndicators}>
              {product.images.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.indicator,
                    index === currentImageIndex && styles.activeIndicator
                  ]}
                />
              ))}
            </View>
          )}
        </View>

        {/* Product Info */}
        <View style={styles.productInfo}>
          <View style={styles.titleRow}>
            <Text style={styles.productTitle}>{product.name}</Text>
            {product.isRecommended && (
              <View style={styles.premiumBadge}>
                <Crown size={16} color="#FFD700" />
                <Text style={styles.premiumText}>Recommended</Text>
              </View>
            )}
          </View>

          {/* Price */}
          <View style={styles.priceContainer}>
            <Text style={styles.currentPrice}>${getCurrentPrice().toFixed(2)}</Text>
            {getOriginalPrice() && (
              <Text style={styles.originalPrice}>${getOriginalPrice()!.toFixed(2)}</Text>
            )}
          </View>

          {/* Rating */}
          {product.rating > 0 && (
            <View style={styles.ratingContainer}>
              <View style={styles.stars}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={16}
                    color={star <= product.rating ? colors.accent.warning : colors.border}
                    fill={star <= product.rating ? colors.accent.warning : 'transparent'}
                  />
                ))}
              </View>
              <Text style={styles.ratingText}>
                {product.rating.toFixed(1)} ({product.reviewCount || 0} reviews)
              </Text>
            </View>
          )}


          {/* Variants Selection */}
          {product.variants && product.variants.length > 1 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Options</Text>
              <View style={styles.variantsContainer}>
                {product.variants.map((variant) => (
                  <TouchableOpacity
                    key={variant.id}
                    style={[
                      styles.variantButton,
                      selectedVariant?.id === variant.id && styles.selectedVariant
                    ]}
                    onPress={() => setSelectedVariant(variant)}
                  >
                    <Text style={[
                      styles.variantText,
                      selectedVariant?.id === variant.id && styles.selectedVariantText
                    ]}>
                      {variant.title}
                    </Text>
                    {variant.price !== product.price && (
                      <Text style={styles.variantPrice}>
                        ${variant.price.toFixed(2)}
                      </Text>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}



          {/* Description */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.description}>{product.description}</Text>
          </View>

          {/* Tags */}
          {product.tags && product.tags.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Tags</Text>
              <View style={styles.tagsContainer}>
                {product.tags.map((tag, index) => (
                  <View key={index} style={styles.tag}>
                    <Tag size={12} color={colors.primary} />
                    <Text style={styles.tagText}>{tag}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Additional Info */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Product Details</Text>
            <View style={styles.detailsContainer}>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Category:</Text>
                <Text style={styles.detailValue}>{product.category}</Text>
              </View>
              {product.vendor && (
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Brand:</Text>
                  <Text style={styles.detailValue}>{product.vendor}</Text>
                </View>
              )}
              {product.weight && (
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Weight:</Text>
                  <Text style={styles.detailValue}>{product.weight}g</Text>
                </View>
              )}
            </View>
          </View>


        </View>

        {/* Bottom Spacing */}
        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Fixed Bottom Actions */}
      <View style={styles.bottomActions}>
        {!isPurchased ? (
          <TouchableOpacity
            style={styles.addToCartButton}
            onPress={handleAddToCart}
          >
            <ShoppingCart size={20} color="#FFFFFF" />
            <Text style={styles.addToCartText}>
              Add to Cart
            </Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.purchasedContainer}>
            <CheckCircle size={20} color={colors.accent.success} />
            <Text style={styles.purchasedText}>
              Already Purchased
            </Text>
          </View>
        )}

        {/* <TouchableOpacity
          style={[
            styles.buyNowButton,
            (!product.inStock || paymentInProgress) && styles.disabledButton
          ]}
          onPress={handleBuyNow}
          disabled={!product.inStock || paymentInProgress}
        >
          {paymentInProgress ? (
            <View style={styles.buttonContent}>
              <ActivityIndicator size="small" color="#FFFFFF" style={{ marginRight: 8 }} />
              <Text style={styles.buyNowText}>Opening Checkout...</Text>
            </View>
          ) : (
            <Text style={styles.buyNowText}>
              {product.inStock ? 'Buy Now' : 'Out of Stock'}
            </Text>
          )}
        </TouchableOpacity> */}
      </View>

      {/* Custom Cart Alert */}
      <CartAlert
        visible={showCartAlert}
        productName={product?.name || ''}
        productImage={product?.images?.[0]}
        productPrice={selectedVariant?.price ? parseFloat(selectedVariant.price) : undefined}
        onContinueShopping={() => {}}
        onViewCart={() => {
          // setShowCartAlert(false);
          router.push('/(tabs)/cart');
        }}
        onClose={() => setShowCartAlert(false)}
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
    backgroundColor: colors.background,
  },
  loadingContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    ...typography.body,
    color: colors.text.secondary,
    marginTop: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    ...typography.h3,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  content: {
    flex: 1,
  },
  imageContainer: {
    position: 'relative',
    borderWidth: 0,
    borderColor: 'transparent',
    outline: 'none',
  },
  imageScrollView: {
    borderWidth: 0,
    borderColor: 'transparent',
    outline: 'none',
    // Remove any focus/press visual feedback
    ...(Platform.OS === 'web' && {
      outline: 'none',
      border: 'none',
    }),
  },
  productImage: {
    width: screenWidth,
    height: 300,
    backgroundColor: colors.surface,
    borderWidth: 0,
    borderColor: 'transparent',
    outline: 'none',
    // Remove any focus/press visual feedback
    ...(Platform.OS === 'web' && {
      outline: 'none',
      border: 'none',
    }),
  },
  placeholderImage: {
    width: screenWidth,
    height: 300,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    ...typography.body,
    color: colors.text.secondary,
    marginTop: 8,
  },
  imageIndicators: {
    position: 'absolute',
    bottom: 16,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
  activeIndicator: {
    backgroundColor: colors.primary,
  },
  productInfo: {
    padding: 24,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  productTitle: {
    ...typography.h2,
    flex: 1,
    marginRight: 12,
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  premiumText: {
    ...typography.caption,
    color: '#FFD700',
    marginLeft: 4,
    fontWeight: '600',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  currentPrice: {
    ...typography.h2,
    color: colors.primary,
    fontWeight: '700',
  },
  originalPrice: {
    ...typography.body,
    color: colors.text.secondary,
    textDecorationLine: 'line-through',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  stars: {
    flexDirection: 'row',
    gap: 2,
  },
  ratingText: {
    ...typography.bodySmall,
    color: colors.text.secondary,
  },
  stockContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 8,
  },
  stockIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  stockText: {
    ...typography.bodySmall,
    color: colors.text.secondary,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    ...typography.h3,
    marginBottom: 12,
    fontWeight: '600',
  },
  variantsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  variantButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  selectedVariant: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  variantText: {
    ...typography.bodySmall,
    color: colors.text.primary,
  },
  selectedVariantText: {
    color: '#FFFFFF',
  },
  variantPrice: {
    ...typography.caption,
    color: colors.text.secondary,
    marginTop: 2,
  },

  description: {
    ...typography.body,
    lineHeight: 24,
    color: colors.text.secondary,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  tagText: {
    ...typography.caption,
    color: colors.primary,
  },
  detailsContainer: {
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailLabel: {
    ...typography.body,
    color: colors.text.secondary,
  },
  detailValue: {
    ...typography.body,
    color: colors.text.primary,
    fontWeight: '500',
  },

  bottomSpacing: {
    height: 100, // Space for fixed bottom actions
  },
  bottomActions: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    padding: 16,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: 12,
  },
  addToCartButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  addToCartText: {
    ...typography.button,
    color: '#FFFFFF',
  },
  buyNowButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.secondary,
    paddingVertical: 16,
    borderRadius: 12,
  },
  buyNowText: {
    ...typography.button,
    color: '#FFFFFF',
  },
  disabledButton: {
    backgroundColor: colors.text.light,
    opacity: 0.6,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  purchasedContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.accent.success,
  },
  purchasedText: {
    ...typography.button,
    color: colors.accent.success,
    marginLeft: 8,
  },
});
