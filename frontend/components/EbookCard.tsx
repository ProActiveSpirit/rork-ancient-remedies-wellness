import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { Book, Download, Eye, Star, Crown } from 'lucide-react-native';
import colors from '@/constants/colors';
import typography from '@/constants/typography';
import { Ebook, EbookAccess } from '@/types';

interface EbookCardProps {
  ebook: Ebook;
  access?: EbookAccess;
  onPress: (ebook: Ebook) => void;
  onPurchase?: (ebook: Ebook) => void;
  onPreview?: (ebook: Ebook) => void;
  onDownload?: (ebook: Ebook) => void;
  style?: any;
}

export default function EbookCard({
  ebook,
  access,
  onPress,
  onPurchase,
  onPreview,
  onDownload,
  style
}: EbookCardProps) {
  const hasAccess = access?.hasAccess || false;
  const isPurchased = access?.accessType === 'purchased';
  const isSubscriptionAccess = access?.accessType === 'subscription';

  const handleMainPress = () => {
    onPress(ebook);
  };

  const handleActionPress = (e: any) => {
    e.stopPropagation();
    
    if (hasAccess && onDownload) {
      onDownload(ebook);
    } else if (onPurchase && !ebook.isPremium) {
      onPurchase(ebook);
    } else if (onPreview) {
      onPreview(ebook);
    }
  };

  const getActionButton = () => {
    if (hasAccess) {
      return {
        text: 'Download',
        icon: <Download size={16} color="#FFFFFF" />,
        style: styles.downloadButton
      };
    }
    
    if (ebook.isPremium) {
      return {
        text: 'Premium Only',
        icon: <Crown size={16} color="#FFD700" />,
        style: styles.premiumButton
      };
    }
    
    return {
      text: `Buy $${ebook.price.toFixed(2)}`,
      icon: <Book size={16} color="#FFFFFF" />,
      style: styles.purchaseButton
    };
  };

  const actionButton = getActionButton();

  return (
    <TouchableOpacity 
      style={[styles.container, style]}
      onPress={handleMainPress}
      activeOpacity={0.7}
    >
      <View style={styles.coverContainer}>
        <Image 
          source={{ uri: ebook.coverImage }} 
          style={styles.cover}
          contentFit="cover"
        />
        
        {/* Access indicator */}
        {hasAccess && (
          <View style={styles.accessBadge}>
            {isPurchased ? (
              <Download size={14} color="#FFFFFF" />
            ) : (
              <Crown size={14} color="#FFD700" />
            )}
          </View>
        )}
        
        {/* Premium badge */}
        {ebook.isPremium && !hasAccess && (
          <View style={styles.premiumBadge}>
            <Crown size={12} color="#FFD700" />
            <Text style={styles.premiumText}>Premium</Text>
          </View>
        )}
      </View>
      
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {ebook.title}
        </Text>
        
        <Text style={styles.author} numberOfLines={1}>
          by {ebook.author}
        </Text>
        
        <Text style={styles.description} numberOfLines={2}>
          {ebook.description}
        </Text>
        
        <View style={styles.metadata}>
          <View style={styles.metaRow}>
            <Text style={styles.pages}>{ebook.pageCount} pages</Text>
            {ebook.rating && (
              <View style={styles.rating}>
                <Star size={12} color={colors.secondary} fill={colors.secondary} />
                <Text style={styles.ratingText}>
                  {ebook.rating.toFixed(1)}
                </Text>
              </View>
            )}
          </View>
          
          {ebook.category && (
            <Text style={styles.category}>{ebook.category}</Text>
          )}
        </View>
        
        <View style={styles.actions}>
          {/* Preview button */}
          {onPreview && (
            <TouchableOpacity 
              style={styles.previewButton}
              onPress={(e) => {
                e.stopPropagation();
                onPreview(ebook);
              }}
            >
              <Eye size={14} color={colors.primary} />
              <Text style={styles.previewText}>Preview</Text>
            </TouchableOpacity>
          )}
          
          {/* Main action button */}
          <TouchableOpacity 
            style={[styles.actionButton, actionButton.style]}
            onPress={handleActionPress}
            disabled={ebook.isPremium && !hasAccess}
          >
            {actionButton.icon}
            <Text style={styles.actionText}>{actionButton.text}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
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
  coverContainer: {
    position: 'relative',
    width: 120,
    height: 180,
  },
  cover: {
    width: '100%',
    height: '100%',
  },
  accessBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: colors.primary,
    borderRadius: 12,
    padding: 4,
  },
  premiumBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 3,
    flexDirection: 'row',
    alignItems: 'center',
  },
  premiumText: {
    ...typography.caption,
    color: '#FFD700',
    fontSize: 10,
    fontWeight: '600',
    marginLeft: 2,
  },
  content: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
  },
  title: {
    ...typography.h4,
    fontSize: 16,
    marginBottom: 4,
    lineHeight: 20,
  },
  author: {
    ...typography.bodySmall,
    color: colors.text.secondary,
    marginBottom: 6,
  },
  description: {
    ...typography.caption,
    color: colors.text.secondary,
    lineHeight: 16,
    marginBottom: 8,
  },
  metadata: {
    marginBottom: 12,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  pages: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    ...typography.caption,
    color: colors.text.secondary,
    marginLeft: 2,
  },
  category: {
    ...typography.caption,
    color: colors.primary,
    fontSize: 10,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  previewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 6,
    backgroundColor: colors.surface,
  },
  previewText: {
    ...typography.caption,
    color: colors.primary,
    marginLeft: 4,
    fontSize: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    flex: 1,
    marginLeft: 8,
    justifyContent: 'center',
  },
  downloadButton: {
    backgroundColor: colors.primary,
  },
  purchaseButton: {
    backgroundColor: colors.secondary,
  },
  premiumButton: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#FFD700',
  },
  actionText: {
    ...typography.button,
    fontSize: 12,
    marginLeft: 4,
    color: '#FFFFFF',
  },
});
