import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Image } from 'react-native';
import { Clock, User, Tag, Star, ShoppingBag, Megaphone, BookOpen } from 'lucide-react-native';
import { FeedItem } from '@/types';
import colors from '@/constants/colors';
import { useDynamicTypography } from '@/hooks/useDynamicTypography';

interface FeedCardProps {
  item: FeedItem;
  onPress: (item: FeedItem) => void;
  style?: any;
}

/**
 * FeedCard Component
 * 
 * Displays different types of content (articles, product launches, announcements, recipes)
 * in a unified card format with appropriate icons and styling for each type.
 */
export default function FeedCard({ item, onPress, style }: FeedCardProps) {
  const dynamicTypography = useDynamicTypography();

  const getTypeIcon = () => {
    const iconProps = { size: 16, color: colors.text.secondary };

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
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
      });
    }
  };

  const getPriorityStyle = () => {
    if (item.type === 'announcement' && (item as any).priority === 'high') {
      return {
        borderLeftWidth: 4,
        borderLeftColor: colors.error,
      };
    }
    return {};
  };

  return (
    <TouchableOpacity 
      style={[styles.card, getPriorityStyle(), style]} 
      onPress={() => onPress(item)}
      activeOpacity={0.7}
    >
      {/* Content Type Header */}
      <View style={styles.header}>
        <View style={[styles.typeContainer, { backgroundColor: `${getTypeColor()}15` }]}>
          {getTypeIcon()}
          <Text style={[styles.typeText, { color: getTypeColor() }]}>
            {getTypeLabel()}
          </Text>
        </View>
        
        {item.isPremium && (
          <View style={styles.premiumBadge}>
            <Star size={12} color={colors.warning} fill={colors.warning} />
            <Text style={styles.premiumText}>Premium</Text>
          </View>
        )}
      </View>

      {/* Main Content */}
      <View style={styles.content}>
        {/* Image */}
        <Image source={{ uri: item.image }} style={styles.image} />
        
        {/* Text Content */}
        <View style={styles.textContent}>
          <Text style={[styles.title, dynamicTypography.h4]} numberOfLines={2}>
            {item.title}
          </Text>
          
          <Text style={[styles.excerpt, dynamicTypography.bodySmall]} numberOfLines={3}>
            {item.excerpt}
          </Text>

          {/* Price for product launches */}
          {item.type === 'product_launch' && item.price && (
            <View style={styles.priceContainer}>
              {item.salePrice && (
                <Text style={styles.originalPrice}>${item.salePrice}</Text>
              )}
              <Text style={styles.price}>${item.price}</Text>
            </View>
          )}

          {/* Tags */}
          {item.tags.length > 0 && (
            <View style={styles.tagsContainer}>
              {item.tags.slice(0, 3).map((tag, index) => (
                <View key={index} style={styles.tag}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
              {item.tags.length > 3 && (
                <Text style={styles.moreTagsText}>+{item.tags.length - 3}</Text>
              )}
            </View>
          )}
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <View style={styles.metaContainer}>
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
              <Text style={[styles.metaText, dynamicTypography.caption]}>
                {item.readTime} min read
              </Text>
            </View>
          )}
        </View>


      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingBottom: 8,
  },
  typeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  typeText: {
    marginLeft: 4,
    fontSize: 12,
    fontWeight: '600',
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${colors.accent.warning}15`,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  premiumText: {
    marginLeft: 4,
    fontSize: 12,
    fontWeight: '600',
    color: colors.warning,
  },
  content: {
    flexDirection: 'row',
    paddingHorizontal: 16,
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginRight: 12,
  },
  textContent: {
    flex: 1,
  },
  title: {
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 4,
  },
  excerpt: {
    color: colors.text.secondary,
    marginBottom: 8,
    lineHeight: 18,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  price: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.accent.success,
  },
  originalPrice: {
    fontSize: 14,
    color: colors.text.secondary,
    textDecorationLine: 'line-through',
    marginRight: 8,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  tag: {
    backgroundColor: colors.background,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginRight: 4,
    marginBottom: 2,
  },
  tagText: {
    fontSize: 10,
    color: colors.text.secondary,
  },
  moreTagsText: {
    fontSize: 10,
    color: colors.text.secondary,
    fontStyle: 'italic',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingTop: 8,
  },
  metaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  metaText: {
    marginLeft: 4,
    color: colors.text.secondary,
  },

});
