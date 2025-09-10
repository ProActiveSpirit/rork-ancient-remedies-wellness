import React, { useState } from 'react';
import { StyleSheet, View, Text, Modal, TouchableOpacity, ScrollView } from 'react-native';
import { Image } from 'expo-image';
import { X, CreditCard, Crown, Download, Star } from 'lucide-react-native';
import colors from '@/constants/colors';
import typography from '@/constants/typography';
import { Ebook } from '@/types';
import { useUserStore } from '@/hooks/useUserStore';
import StripePayment from './StripePayment';
import { useAlert } from '@/contexts/AlertContext';

interface EbookPurchaseModalProps {
  visible: boolean;
  ebook: Ebook | null;
  onClose: () => void;
  onPurchaseSuccess: (ebook: Ebook) => void;
  onSubscriptionUpgrade: () => void;
}

export default function EbookPurchaseModal({
  visible,
  ebook,
  onClose,
  onPurchaseSuccess,
  onSubscriptionUpgrade
}: EbookPurchaseModalProps) {
  const { user } = useUserStore();
  const { showSuccess, showError } = useAlert();
  const [showStripePayment, setShowStripePayment] = useState(false);
  const [purchaseOption, setPurchaseOption] = useState<'individual' | 'subscription'>('individual');

  if (!ebook) return null;

  const isPremiumUser = user?.subscriptionStatus === 'premium';

  const handleIndividualPurchase = async () => {
    if (!user || !ebook) return;

    setPurchaseOption('individual');

    try {
      // Create payment intent for this specific eBook
      const { ebookService } = await import('@/lib/ebookService');
      const paymentResult = await ebookService.createEbookPaymentIntent(ebook.id, user.id);

      if (paymentResult.success) {
        setShowStripePayment(true);
      } else {
        Alert.alert('Payment Error', paymentResult.error || 'Unable to process payment');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to initialize payment');
    }
  };

  const handleSubscriptionUpgrade = () => {
    onClose();
    onSubscriptionUpgrade();
  };

  const handlePaymentSuccess = (paymentResult: any) => {
    setShowStripePayment(false);
    onPurchaseSuccess(ebook);
    onClose();

    showSuccess(
      'Purchase Successful!',
      `You now have access to "${ebook.title}". You can download it from your library.`
    );
  };

  const handlePaymentError = (error: string) => {
    showError('Payment Failed', error);
  };

  return (
    <>
      <Modal
        visible={visible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={onClose}
      >
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Purchase eBook</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <X size={24} color={colors.text.primary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {/* eBook Preview */}
            <View style={styles.ebookPreview}>
              <Image 
                source={{ uri: ebook.coverImage }} 
                style={styles.coverImage}
                contentFit="cover"
              />
              <View style={styles.ebookInfo}>
                <Text style={styles.ebookTitle} numberOfLines={2}>
                  {ebook.title}
                </Text>
                <Text style={styles.ebookAuthor}>by {ebook.author}</Text>
                
                <View style={styles.ebookMeta}>
                  <Text style={styles.pages}>{ebook.pageCount} pages</Text>
                  {ebook.rating && (
                    <View style={styles.rating}>
                      <Star size={14} color={colors.secondary} fill={colors.secondary} />
                      <Text style={styles.ratingText}>
                        {ebook.rating.toFixed(1)} ({ebook.reviewCount || 0})
                      </Text>
                    </View>
                  )}
                </View>
                
                <Text style={styles.description} numberOfLines={3}>
                  {ebook.description}
                </Text>
              </View>
            </View>

            {/* Purchase Options */}
            <View style={styles.purchaseOptions}>
              <Text style={styles.sectionTitle}>Choose Your Option</Text>
              
              {/* Individual Purchase Option */}
              <TouchableOpacity 
                style={[
                  styles.optionCard,
                  purchaseOption === 'individual' && styles.selectedOption
                ]}
                onPress={() => setPurchaseOption('individual')}
              >
                <View style={styles.optionHeader}>
                  <CreditCard size={20} color={colors.primary} />
                  <Text style={styles.optionTitle}>Buy This eBook</Text>
                  <Text style={styles.optionPrice}>${ebook.price.toFixed(2)}</Text>
                </View>
                <Text style={styles.optionDescription}>
                  One-time purchase • Lifetime access • Download anytime
                </Text>
                <View style={styles.optionFeatures}>
                  <View style={styles.feature}>
                    <Download size={14} color={colors.primary} />
                    <Text style={styles.featureText}>Unlimited downloads</Text>
                  </View>
                  <View style={styles.feature}>
                    <Text style={styles.featureText}>• Offline reading</Text>
                  </View>
                  <View style={styles.feature}>
                    <Text style={styles.featureText}>• No expiration</Text>
                  </View>
                </View>
              </TouchableOpacity>

              {/* Subscription Option */}
              <TouchableOpacity 
                style={[
                  styles.optionCard,
                  styles.subscriptionCard,
                  purchaseOption === 'subscription' && styles.selectedOption
                ]}
                onPress={() => setPurchaseOption('subscription')}
              >
                <View style={styles.optionHeader}>
                  <Crown size={20} color="#FFD700" />
                  <Text style={styles.optionTitle}>Premium Subscription</Text>
                  <Text style={styles.optionPrice}>$6.95/mo</Text>
                </View>
                <Text style={styles.optionDescription}>
                  {isPremiumUser ? 'You already have access!' : 'Access ALL eBooks + Premium Features'}
                </Text>
                <View style={styles.optionFeatures}>
                  <View style={styles.feature}>
                    <Text style={styles.featureText}>• Unlimited eBook library</Text>
                  </View>
                  <View style={styles.feature}>
                    <Text style={styles.featureText}>• Premium recipes & content</Text>
                  </View>
                  <View style={styles.feature}>
                    <Text style={styles.featureText}>• AI wellness consultations</Text>
                  </View>
                  <View style={styles.feature}>
                    <Text style={styles.featureText}>• Cancel anytime</Text>
                  </View>
                </View>
              </TouchableOpacity>
            </View>

            {/* Action Buttons */}
            <View style={styles.actions}>
              {isPremiumUser ? (
                <View style={styles.premiumMessage}>
                  <Crown size={24} color="#FFD700" />
                  <Text style={styles.premiumText}>
                    You have premium access to this eBook!
                  </Text>
                </View>
              ) : (
                <>
                  {purchaseOption === 'individual' ? (
                    <TouchableOpacity 
                      style={styles.purchaseButton}
                      onPress={handleIndividualPurchase}
                    >
                      <CreditCard size={20} color="#FFFFFF" />
                      <Text style={styles.purchaseButtonText}>
                        Buy for ${ebook.price.toFixed(2)}
                      </Text>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity 
                      style={styles.subscriptionButton}
                      onPress={handleSubscriptionUpgrade}
                    >
                      <Crown size={20} color="#FFFFFF" />
                      <Text style={styles.subscriptionButtonText}>
                        Upgrade to Premium
                      </Text>
                    </TouchableOpacity>
                  )}
                </>
              )}
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* Stripe Payment Modal */}
      <StripePayment
        visible={showStripePayment}
        onClose={() => setShowStripePayment(false)}
        onSuccess={handlePaymentSuccess}
        onError={handlePaymentError}
        customerEmail={user?.email || ''}
        amount={Math.round(ebook.price * 100)} // Convert to cents
        planName={`eBook: ${ebook.title}`}
        planPrice={`$${ebook.price.toFixed(2)}`}
      />
    </>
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
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    ...typography.h3,
  },
  closeButton: {
    padding: 4,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  ebookPreview: {
    flexDirection: 'row',
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  coverImage: {
    width: 100,
    height: 150,
    borderRadius: 8,
  },
  ebookInfo: {
    flex: 1,
    marginLeft: 16,
  },
  ebookTitle: {
    ...typography.h4,
    marginBottom: 4,
  },
  ebookAuthor: {
    ...typography.body,
    color: colors.text.secondary,
    marginBottom: 8,
  },
  ebookMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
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
    marginLeft: 4,
  },
  description: {
    ...typography.body,
    color: colors.text.secondary,
    lineHeight: 20,
  },
  purchaseOptions: {
    paddingVertical: 20,
  },
  sectionTitle: {
    ...typography.h4,
    marginBottom: 16,
  },
  optionCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedOption: {
    borderColor: colors.primary,
  },
  subscriptionCard: {
    backgroundColor: colors.surface,
  },
  optionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  optionTitle: {
    ...typography.h4,
    flex: 1,
    marginLeft: 8,
  },
  optionPrice: {
    ...typography.h4,
    color: colors.primary,
  },
  optionDescription: {
    ...typography.body,
    color: colors.text.secondary,
    marginBottom: 12,
  },
  optionFeatures: {
    gap: 4,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featureText: {
    ...typography.caption,
    color: colors.text.secondary,
    marginLeft: 4,
  },
  actions: {
    paddingVertical: 20,
  },
  premiumMessage: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
  },
  premiumText: {
    ...typography.body,
    color: colors.text.primary,
    marginLeft: 8,
    textAlign: 'center',
  },
  purchaseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
  },
  purchaseButtonText: {
    ...typography.button,
    color: '#FFFFFF',
    marginLeft: 8,
  },
  subscriptionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.secondary,
    paddingVertical: 16,
    borderRadius: 12,
  },
  subscriptionButtonText: {
    ...typography.button,
    color: '#FFFFFF',
    marginLeft: 8,
  },
});
