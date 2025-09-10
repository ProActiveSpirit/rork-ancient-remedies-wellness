import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { Star, ShoppingCart, Heart } from 'lucide-react-native';
import colors from '@/constants/colors';
import typography from '@/constants/typography';
import { Product } from '@/types';

interface ProductCardProps {
  product: Product;
  onPress: (product: Product) => void;
  onAddToCart?: (product: Product) => void;
  onToggleFavorite?: (product: Product) => void;
  isFavorited?: boolean;
  style?: any;
}

export default function ProductCard({
  product,
  onPress,
  onAddToCart,
  onToggleFavorite,
  isFavorited = false,
  style
}: ProductCardProps) {
  const handleMainPress = () => {
    onPress(product);
  };

  const handleAddToCart = (e: any) => {
    e.stopPropagation();
    if (onAddToCart) {
      onAddToCart(product);
    }
  };

  const handleToggleFavorite = (e: any) => {
    e.stopPropagation();
    if (onToggleFavorite) {
      onToggleFavorite(product);
    }
  };

  const formatPrice = (price: number) => {
    return `$${price.toFixed(2)}`;
  };

  const hasDiscount = product.salePrice && product.salePrice < product.price;
  const discountPercentage = hasDiscount 
    ? Math.round(((product.price - product.salePrice!) / product.price) * 100)
    : 0;

  return (
    <TouchableOpacity 
      style={[styles.container, style]}
      onPress={handleMainPress}
      activeOpacity={0.7}
    >
      <View style={styles.imageContainer}>
        <Image 
          source={{ uri: product.images[0] || 'https://via.placeholder.com/200' }} 
          style={styles.productImage}
          contentFit="cover"
        />
        
        {/* Discount Badge */}
        {hasDiscount && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>-{discountPercentage}%</Text>
          </View>
        )}
        
        {/* Stock Status */}
        {!product.inStock && (
          <View style={styles.outOfStockOverlay}>
            <Text style={styles.outOfStockText}>Out of Stock</Text>
          </View>
        )}
        
        {/* Favorite Button */}
        {onToggleFavorite && (
          <TouchableOpacity 
            style={styles.favoriteButton}
            onPress={handleToggleFavorite}
          >
            <Heart 
              size={20} 
              color={isFavorited ? colors.accent.error : colors.text.secondary}
              fill={isFavorited ? colors.accent.error : 'none'}
            />
          </TouchableOpacity>
        )}
      </View>
      
      <View style={styles.content}>
        <Text style={styles.productName} numberOfLines={2}>
          {product.name}
        </Text>
        
        <Text style={styles.vendor} numberOfLines={1}>
          {product.vendor}
        </Text>
        
        <Text style={styles.description} numberOfLines={2}>
          {product.description}
        </Text>
        
        {/* Rating */}
        {product.rating && product.reviewCount > 0 && (
          <View style={styles.ratingContainer}>
            <View style={styles.rating}>
              <Star size={12} color={colors.secondary} fill={colors.secondary} />
              <Text style={styles.ratingText}>
                {product.rating.toFixed(1)}
              </Text>
            </View>
            <Text style={styles.reviewCount}>
              ({product.reviewCount} reviews)
            </Text>
          </View>
        )}
        
        {/* Price */}
        <View style={styles.priceContainer}>
          <View style={styles.priceRow}>
            {hasDiscount ? (
              <>
                <Text style={styles.salePrice}>
                  {formatPrice(product.salePrice!)}
                </Text>
                <Text style={styles.originalPrice}>
                  {formatPrice(product.price)}
                </Text>
              </>
            ) : (
              <Text style={styles.price}>
                {formatPrice(product.price)}
              </Text>
            )}
          </View>
          
          {/* Stock Info */}
          {product.inStock && product.stockQuantity <= 5 && (
            <Text style={styles.lowStockText}>
              Only {product.stockQuantity} left!
            </Text>
          )}
        </View>
        
        {/* Add to Cart Button */}
        {onAddToCart && (
          <TouchableOpacity 
            style={[
              styles.addToCartButton,
              !product.inStock && styles.disabledButton
            ]}
            onPress={handleAddToCart}
            disabled={!product.inStock}
          >
            <ShoppingCart size={16} color="#FFFFFF" />
            <Text style={styles.addToCartText}>
              {product.inStock ? 'Add to Cart' : 'Out of Stock'}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.card,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  imageContainer: {
    position: 'relative',
    height: 200,
  },
  productImage: {
    width: '100%',
    height: '100%',
  },
  discountBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: colors.accent.error,
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 3,
  },
  discountText: {
    ...typography.caption,
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
  },
  outOfStockOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  outOfStockText: {
    ...typography.body,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  favoriteButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 16,
    padding: 6,
  },
  content: {
    padding: 12,
  },
  productName: {
    ...typography.h4,
    marginBottom: 4,
    lineHeight: 20,
  },
  vendor: {
    ...typography.caption,
    color: colors.text.secondary,
    marginBottom: 6,
  },
  description: {
    ...typography.caption,
    color: colors.text.secondary,
    lineHeight: 16,
    marginBottom: 8,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 8,
  },
  ratingText: {
    ...typography.caption,
    color: colors.text.secondary,
    marginLeft: 2,
  },
  reviewCount: {
    ...typography.caption,
    color: colors.text.secondary,
    fontSize: 10,
  },
  priceContainer: {
    marginBottom: 12,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  price: {
    ...typography.h4,
    color: colors.primary,
    fontWeight: '600',
  },
  salePrice: {
    ...typography.h4,
    color: colors.accent.error,
    fontWeight: '600',
    marginRight: 8,
  },
  originalPrice: {
    ...typography.body,
    color: colors.text.secondary,
    textDecorationLine: 'line-through',
  },
  lowStockText: {
    ...typography.caption,
    color: colors.accent.warning,
    fontSize: 10,
    fontWeight: '600',
  },
  addToCartButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: 10,
    borderRadius: 8,
  },
  disabledButton: {
    backgroundColor: colors.text.secondary,
    opacity: 0.6,
  },
  addToCartText: {
    ...typography.button,
    color: '#FFFFFF',
    marginLeft: 6,
    fontSize: 14,
  },
});
