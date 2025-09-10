import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { ArrowLeft, Download, Eye, Star, Crown, Book, Share2 } from 'lucide-react-native';
import colors from '@/constants/colors';
import typography from '@/constants/typography';
import { useUserStore } from '@/hooks/useUserStore';
import { ebookService } from '@/lib/ebookService';
import EbookPurchaseModal from '@/components/EbookPurchaseModal';
import { Ebook, EbookAccess } from '@/types';

export default function EbookDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useUserStore();
  
  const [ebook, setEbook] = useState<Ebook | null>(null);
  const [access, setAccess] = useState<EbookAccess | null>(null);
  const [loading, setLoading] = useState(true);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);

  useEffect(() => {
    if (id) {
      loadEbook();
      if (user) {
        checkAccess();
      }
    }
  }, [id, user]);

  const loadEbook = async () => {
    try {
      setLoading(true);
      const ebookData = await ebookService.getEbook(id!);
      if (ebookData) {
        setEbook(ebookData);
      } else {
        Alert.alert('eBook Not Found', 'The requested eBook could not be found.');
        router.back();
      }
    } catch (error) {
      console.error('Error loading eBook:', error);
      Alert.alert('Error', 'Failed to load eBook. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const checkAccess = async () => {
    if (!user || !id) return;
    
    try {
      const accessData = await ebookService.checkEbookAccess(user.id, id);
      setAccess(accessData);
    } catch (error) {
      console.error('Error checking eBook access:', error);
    }
  };

  const handlePurchase = () => {
    if (!user) {
      Alert.alert('Sign In Required', 'Please sign in to purchase this eBook');
      return;
    }
    setShowPurchaseModal(true);
  };

  const handlePurchaseSuccess = () => {
    // Refresh access after successful purchase
    checkAccess();
    Alert.alert('Purchase Successful!', 'You now have access to this eBook.');
  };

  const handleSubscriptionUpgrade = () => {
    router.push('/profile'); // Navigate to profile where subscription upgrade is handled
  };

  const handleDownload = async () => {
    if (!ebook) return;
    
    try {
      const result = await ebookService.downloadEbook(ebook.id);
      if (result.success) {
        Alert.alert('Download Started', 'Your eBook download has started.');
      } else {
        Alert.alert('Download Failed', result.error || 'Failed to download eBook');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to download eBook');
    }
  };

  const handlePreview = async () => {
    if (!ebook) return;
    
    try {
      const result = await ebookService.getEbookPreview(ebook.id);
      if (result.success && result.previewUrl) {
        // Navigate to preview screen or open preview
        router.push(`/ebook/${ebook.id}/preview`);
      } else {
        Alert.alert('Preview Not Available', result.error || 'Preview is not available for this eBook');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load preview');
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading eBook...</Text>
      </View>
    );
  }

  if (!ebook) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>eBook not found</Text>
      </View>
    );
  }

  const hasAccess = access?.hasAccess || false;
  const isPremiumUser = user?.subscriptionStatus === 'premium';

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color={colors.text.primary} />
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.shareButton}>
          <Share2 size={24} color={colors.text.secondary} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* eBook Cover and Info */}
        <View style={styles.ebookHeader}>
          <Image 
            source={{ uri: ebook.coverImage }} 
            style={styles.coverImage}
            contentFit="cover"
          />
          
          <View style={styles.ebookInfo}>
            <View style={styles.titleRow}>
              <Text style={styles.ebookTitle}>{ebook.title}</Text>
              {ebook.isPremium && (
                <View style={styles.premiumBadge}>
                  <Crown size={16} color="#FFD700" />
                  <Text style={styles.premiumText}>Premium</Text>
                </View>
              )}
            </View>
            
            <Text style={styles.author}>by {ebook.author}</Text>
            
            <View style={styles.metadata}>
              <View style={styles.metaItem}>
                <Text style={styles.metaLabel}>Pages</Text>
                <Text style={styles.metaValue}>{ebook.pageCount}</Text>
              </View>
              
              {ebook.rating && (
                <View style={styles.metaItem}>
                  <Star size={14} color={colors.secondary} fill={colors.secondary} />
                  <Text style={styles.ratingText}>
                    {ebook.rating.toFixed(1)} ({ebook.reviewCount || 0})
                  </Text>
                </View>
              )}
              
              <View style={styles.metaItem}>
                <Text style={styles.metaLabel}>Category</Text>
                <Text style={styles.metaValue}>{ebook.category}</Text>
              </View>
            </View>
            
            <Text style={styles.price}>${ebook.price.toFixed(2)}</Text>
          </View>
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.description}>{ebook.description}</Text>
        </View>

        {/* Tags */}
        {ebook.tags && ebook.tags.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Topics</Text>
            <View style={styles.tagsContainer}>
              {ebook.tags.map((tag, index) => (
                <View key={index} style={styles.tag}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.actions}>
          {hasAccess ? (
            <TouchableOpacity style={styles.downloadButton} onPress={handleDownload}>
              <Download size={20} color="#FFFFFF" />
              <Text style={styles.downloadButtonText}>Download eBook</Text>
            </TouchableOpacity>
          ) : (
            <>
              <TouchableOpacity style={styles.previewButton} onPress={handlePreview}>
                <Eye size={20} color={colors.primary} />
                <Text style={styles.previewButtonText}>Preview</Text>
              </TouchableOpacity>
              
              {ebook.isPremium && isPremiumUser ? (
                <TouchableOpacity style={styles.downloadButton} onPress={handleDownload}>
                  <Crown size={20} color="#FFFFFF" />
                  <Text style={styles.downloadButtonText}>Access with Premium</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity style={styles.purchaseButton} onPress={handlePurchase}>
                  <Book size={20} color="#FFFFFF" />
                  <Text style={styles.purchaseButtonText}>
                    {ebook.isPremium ? 'Get Premium Access' : `Buy for $${ebook.price.toFixed(2)}`}
                  </Text>
                </TouchableOpacity>
              )}
            </>
          )}
        </View>
      </ScrollView>

      {/* Purchase Modal */}
      <EbookPurchaseModal
        visible={showPurchaseModal}
        ebook={ebook}
        onClose={() => setShowPurchaseModal(false)}
        onPurchaseSuccess={handlePurchaseSuccess}
        onSubscriptionUpgrade={handleSubscriptionUpgrade}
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
  },
  loadingText: {
    ...typography.body,
    color: colors.text.secondary,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    ...typography.body,
    color: colors.text.secondary,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  backButton: {
    padding: 8,
  },
  shareButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  ebookHeader: {
    flexDirection: 'row',
    paddingVertical: 20,
  },
  coverImage: {
    width: 120,
    height: 180,
    borderRadius: 8,
  },
  ebookInfo: {
    flex: 1,
    marginLeft: 16,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  ebookTitle: {
    ...typography.h2,
    flex: 1,
    marginRight: 8,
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
  author: {
    ...typography.body,
    color: colors.text.secondary,
    marginBottom: 12,
  },
  metadata: {
    marginBottom: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  metaLabel: {
    ...typography.caption,
    color: colors.text.secondary,
    marginRight: 8,
  },
  metaValue: {
    ...typography.caption,
    fontWeight: '600',
  },
  ratingText: {
    ...typography.caption,
    color: colors.text.secondary,
    marginLeft: 4,
  },
  price: {
    ...typography.h3,
    color: colors.primary,
    fontWeight: '600',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    ...typography.h3,
    marginBottom: 12,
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
    backgroundColor: colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  tagText: {
    ...typography.caption,
    color: colors.primary,
  },
  actions: {
    paddingVertical: 20,
    gap: 12,
  },
  downloadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
  },
  downloadButtonText: {
    ...typography.button,
    color: '#FFFFFF',
    marginLeft: 8,
  },
  previewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  previewButtonText: {
    ...typography.button,
    color: colors.primary,
    marginLeft: 8,
  },
  purchaseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.secondary,
    paddingVertical: 16,
    borderRadius: 12,
  },
  purchaseButtonText: {
    ...typography.button,
    color: '#FFFFFF',
    marginLeft: 8,
  },
});
