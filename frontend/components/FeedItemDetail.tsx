import React, { useState } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  Image, 
  Dimensions,
  Modal,
  SafeAreaView,
  Linking
} from 'react-native';
import { 
  X, 
  Clock, 
  User, 
  Tag, 
  Star, 
  ShoppingBag, 
  Megaphone, 
  BookOpen,
  ExternalLink,
  ChevronLeft,
  ChevronRight
} from 'lucide-react-native';
import { FeedItem } from '@/types';
import colors from '@/constants/colors';
import { useDynamicTypography } from '@/hooks/useDynamicTypography';
import HTMLContentRenderer from '@/components/HTMLContentRenderer';

const { width: screenWidth } = Dimensions.get('window');

interface FeedItemDetailProps {
  item: FeedItem | null;
  visible: boolean;
  onClose: () => void;
}

/**
 * FeedItemDetail Component
 * 
 * Displays detailed view of feed items with:
 * - Image gallery for multiple images
 * - Full content with HTML rendering
 * - Complete metadata (author, date, tags, pricing)
 * - External links for products
 */
export default function FeedItemDetail({ item, visible, onClose }: FeedItemDetailProps) {
  const dynamicTypography = useDynamicTypography();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  if (!item) return null;

  const images = item.images && item.images.length > 0 ? item.images : [item.image];

  const getTypeIcon = () => {
    const iconProps = { size: 20, color: colors.text.secondary };
    
    switch (item.type) {
      case 'articles':
        return <BookOpen {...iconProps} />;
      case 'products':
        return <ShoppingBag {...iconProps} />;
      case 'news':
        return <Megaphone {...iconProps} />;
      case 'recipes':
        return <BookOpen {...iconProps} />;
      default:
        return <BookOpen {...iconProps} />;
    }
  };

  const getTypeLabel = () => {
    switch (item.type) {
      case 'articles':
        return 'Article';
      case 'products':
        return 'Product';
      case 'news':
        return 'News';
      case 'recipes':
        return 'Recipe';
      default:
        return 'Content';
    }
  };

  const getTypeColor = () => {
    switch (item.type) {
      case 'articles':
        return colors.primary;
      case 'products':
        return colors.accent.success;
      case 'news':
        return colors.accent.warning;
      case 'recipes':
        return colors.secondary;
      default:
        return colors.primary;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const handleExternalLink = async () => {
    if (item.productUrl) {
      try {
        await Linking.openURL(item.productUrl);
      } catch (error) {
        console.error('Error opening external link:', error);
      }
    }
  };

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  // Remove the renderContent function as we now use HTMLContentRenderer

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <X size={24} color={colors.text.primary} />
          </TouchableOpacity>
          
          <View style={styles.typeContainer}>
            {getTypeIcon()}
            <Text style={[styles.typeLabel, dynamicTypography.caption, { color: getTypeColor() }]}>
              {getTypeLabel()}
            </Text>
          </View>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Image Gallery */}
          <View style={styles.imageContainer}>
            <Image 
              source={{ uri: images[currentImageIndex] }} 
              style={styles.image}
              resizeMode="cover"
            />
            
            {images.length > 1 && (
              <>
                <TouchableOpacity style={styles.prevButton} onPress={prevImage}>
                  <ChevronLeft size={24} color={colors.surface} />
                </TouchableOpacity>
                
                <TouchableOpacity style={styles.nextButton} onPress={nextImage}>
                  <ChevronRight size={24} color={colors.surface} />
                </TouchableOpacity>
                
                <View style={styles.imageIndicator}>
                  <Text style={styles.imageCounter}>
                    {currentImageIndex + 1} / {images.length}
                  </Text>
                </View>
              </>
            )}
          </View>

          {/* Content */}
          <View style={styles.contentContainer}>
            {/* Title */}
            <Text style={[styles.title, dynamicTypography.h2]}>
              {item.title}
            </Text>

            {/* Metadata */}
            <View style={styles.metadataContainer}>
              {item.author && (
                <View style={styles.metaItem}>
                  <User size={14} color={colors.text.secondary} />
                  <Text style={[styles.metaText, dynamicTypography.caption]}>
                    {item.author}
                  </Text>
                </View>
              )}
              
              <View style={styles.metaItem}>
                <Clock size={14} color={colors.text.secondary} />
                <Text style={[styles.metaText, dynamicTypography.caption]}>
                  {formatDate(item.publishedDate)}
                </Text>
              </View>

              {item.readTime && (
                <View style={styles.metaItem}>
                  <Clock size={14} color={colors.text.secondary} />
                  <Text style={[styles.metaText, dynamicTypography.caption]}>
                    {item.readTime} min read
                  </Text>
                </View>
              )}
            </View>

            {/* Premium Badge */}
            {item.isPremium && (
              <View style={styles.premiumBadge}>
                <Star size={12} color={colors.accent.warning} fill={colors.accent.warning} />
                <Text style={styles.premiumText}>Premium Content</Text>
              </View>
            )}

            {/* Price (for products) */}
            {item.type === 'products' && item.price && (
              <View style={styles.priceContainer}>
                {item.salePrice && (
                  <Text style={styles.originalPrice}>${item.salePrice}</Text>
                )}
                <Text style={styles.price}>${item.price}</Text>
                
                {item.productUrl && (
                  <TouchableOpacity style={styles.externalLinkButton} onPress={handleExternalLink}>
                    <ExternalLink size={16} color={colors.primary} />
                    <Text style={styles.externalLinkText}>View Product</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}

            {/* Content */}
            <View style={styles.bodyContainer}>
              {item.content ? (
                <HTMLContentRenderer
                  htmlContent={item.content}
                  baseStyle={[styles.body, dynamicTypography.body]}
                />
              ) : (
                <Text style={[styles.body, dynamicTypography.body]}>
                  {item.excerpt}
                </Text>
              )}
            </View>

            {/* Tags */}
            {item.tags && item.tags.length > 0 && (
              <View style={styles.tagsContainer}>
                <View style={styles.tagsHeader}>
                  <Tag size={14} color={colors.text.secondary} />
                  <Text style={[styles.tagsLabel, dynamicTypography.caption]}>Tags</Text>
                </View>
                <View style={styles.tagsWrapper}>
                  {item.tags.map((tag, index) => (
                    <View key={index} style={styles.tag}>
                      <Text style={styles.tagText}>{tag}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  closeButton: {
    padding: 8,
  },
  typeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typeLabel: {
    marginLeft: 6,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  imageContainer: {
    position: 'relative',
    height: 250,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  prevButton: {
    position: 'absolute',
    left: 16,
    top: '50%',
    transform: [{ translateY: -12 }],
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
    padding: 8,
  },
  nextButton: {
    position: 'absolute',
    right: 16,
    top: '50%',
    transform: [{ translateY: -12 }],
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
    padding: 8,
  },
  imageIndicator: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  imageCounter: {
    color: colors.surface,
    fontSize: 12,
    fontWeight: '600',
  },
  contentContainer: {
    padding: 20,
  },
  title: {
    color: colors.text.primary,
    marginBottom: 16,
    lineHeight: 28,
  },
  metadataContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
    gap: 16,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    marginLeft: 6,
    color: colors.text.secondary,
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${colors.accent.warning}15`,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    alignSelf: 'flex-start',
    marginBottom: 16,
  },
  premiumText: {
    marginLeft: 6,
    fontSize: 12,
    fontWeight: '600',
    color: colors.accent.warning,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    flexWrap: 'wrap',
    gap: 12,
  },
  price: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.accent.success,
  },
  originalPrice: {
    fontSize: 18,
    color: colors.text.secondary,
    textDecorationLine: 'line-through',
  },
  externalLinkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  externalLinkText: {
    marginLeft: 6,
    color: colors.surface,
    fontWeight: '600',
  },
  bodyContainer: {
    marginBottom: 24,
  },
  body: {
    color: colors.text.primary,
    lineHeight: 24,
  },
  tagsContainer: {
    marginTop: 8,
  },
  tagsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  tagsLabel: {
    marginLeft: 6,
    color: colors.text.secondary,
    fontWeight: '600',
  },
  tagsWrapper: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    backgroundColor: colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tagText: {
    fontSize: 12,
    color: colors.text.secondary,
  },
});
