import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { Book, Video, Coffee, Search, Filter } from 'lucide-react-native';
import colors from '@/constants/colors';
import typography from '@/constants/typography';
import TabBar from '@/components/TabBar';
import Card from '@/components/Card';
import EbookCard from '@/components/EbookCard';
import EbookPurchaseModal from '@/components/EbookPurchaseModal';
import SearchBar from '@/components/SearchBar';
import { useUserStore } from '@/hooks/useUserStore';
import { ebookService } from '@/lib/ebookService';
import { Ebook, EbookAccess } from '@/types';
import { ebooks as mockEbooks } from '@/mocks/ebooks';
import { webinars } from '@/mocks/webinars';
import { recipes } from '@/mocks/recipes';

type ResourceTab = 'ebooks' | 'webinars' | 'recipes';

export default function ResourcesScreen() {
  const router = useRouter();
  const { user } = useUserStore();
  const [activeTab, setActiveTab] = useState<ResourceTab>('ebooks');
  const [ebooks, setEbooks] = useState<Ebook[]>([]);
  const [ebookAccess, setEbookAccess] = useState<EbookAccess[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEbook, setSelectedEbook] = useState<Ebook | null>(null);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [loading, setLoading] = useState(false);

  // Load eBooks and user access on component mount
  useEffect(() => {
    loadEbooks();
    if (user) {
      loadUserEbookAccess();
    }
  }, [user]);

  const loadEbooks = async () => {
    try {
      setLoading(true);
      const ebooksData = await ebookService.getEbooks();
      setEbooks(ebooksData);
    } catch (error) {
      console.error('Error loading eBooks:', error);
      // Fallback to mock data
      setEbooks(mockEbooks);
    } finally {
      setLoading(false);
    }
  };

  const loadUserEbookAccess = async () => {
    if (!user) return;

    try {
      const accessData = await ebookService.getUserEbookAccess(user.id);
      setEbookAccess(accessData);
    } catch (error) {
      console.error('Error loading eBook access:', error);
    }
  };

  const tabs = [
    { key: 'ebooks', title: 'eBooks', icon: <Book size={16} color={activeTab === 'ebooks' ? colors.primary : colors.text.secondary} /> },
    { key: 'webinars', title: 'Webinars', icon: <Video size={16} color={activeTab === 'webinars' ? colors.primary : colors.text.secondary} /> },
    { key: 'recipes', title: 'Recipes', icon: <Coffee size={16} color={activeTab === 'recipes' ? colors.primary : colors.text.secondary} /> },
  ];

  const handleTabPress = (tabKey: string) => {
    setActiveTab(tabKey as ResourceTab);
  };

  const handleEbookPress = (ebook: Ebook) => {
    const access = ebookAccess.find(a => a.ebookId === ebook.id);
    if (access?.hasAccess) {
      // User has access, navigate to reader
      router.push(`/ebook/${ebook.id}`);
    } else {
      // Show purchase options
      setSelectedEbook(ebook);
      setShowPurchaseModal(true);
    }
  };

  const handleEbookPurchase = (ebook: Ebook) => {
    setSelectedEbook(ebook);
    setShowPurchaseModal(true);
  };

  const handleEbookPreview = async (ebook: Ebook) => {
    try {
      const result = await ebookService.getEbookPreview(ebook.id);
      if (result.success && result.previewUrl) {
        router.push(`/ebook/${ebook.id}/preview`);
      } else {
        Alert.alert('Preview Not Available', result.error || 'Preview is not available for this eBook');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load preview');
    }
  };

  const handleEbookDownload = async (ebook: Ebook) => {
    try {
      const result = await ebookService.downloadEbook(ebook.id);
      if (result.success) {
        Alert.alert('Download Started', 'Your eBook download has started');
      } else {
        Alert.alert('Download Failed', result.error || 'Failed to download eBook');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to download eBook');
    }
  };

  const handlePurchaseSuccess = (ebook: Ebook) => {
    // Reload user access after successful purchase
    loadUserEbookAccess();
  };

  const handleSubscriptionUpgrade = () => {
    router.push('/profile'); // Navigate to profile where subscription upgrade is handled
  };

  const handleWebinarPress = (id: string) => {
    router.push(`/webinar/${id}`);
  };

  const handleRecipePress = (id: string) => {
    router.push(`/recipe/${id}`);
  };

  const handleSearchSubmit = async () => {
    if (searchQuery.trim() && activeTab === 'ebooks') {
      try {
        setLoading(true);
        const searchResults = await ebookService.searchEbooks(searchQuery);
        setEbooks(searchResults);
      } catch (error) {
        console.error('Error searching eBooks:', error);
      } finally {
        setLoading(false);
      }
    }
  };

  const filteredEbooks = ebooks.filter(ebook =>
    ebook.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    ebook.author?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderEbooks = () => (
    <View style={styles.ebooksContainer}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSubmit={handleSearchSubmit}
          placeholder="Search eBooks..."
          style={styles.searchBar}
        />
      </View>

      {/* eBooks List */}
      <View style={styles.ebooksList}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading eBooks...</Text>
          </View>
        ) : filteredEbooks.length > 0 ? (
          filteredEbooks.map((ebook) => {
            const access = ebookAccess.find(a => a.ebookId === ebook.id);
            return (
              <EbookCard
                key={ebook.id}
                ebook={ebook}
                access={access}
                onPress={handleEbookPress}
                onPurchase={handleEbookPurchase}
                onPreview={handleEbookPreview}
                onDownload={handleEbookDownload}
              />
            );
          })
        ) : (
          <View style={styles.emptyContainer}>
            <Book size={48} color={colors.text.secondary} />
            <Text style={styles.emptyTitle}>No eBooks Found</Text>
            <Text style={styles.emptyDescription}>
              {searchQuery ? 'Try adjusting your search terms' : 'Check back later for new content'}
            </Text>
          </View>
        )}
      </View>
    </View>
  );

  const renderWebinars = () => (
    <View style={styles.resourcesContainer}>
      {webinars.map((webinar) => (
        <Card key={webinar.id} style={styles.webinarCard}>
          <TouchableOpacity onPress={() => handleWebinarPress(webinar.id)}>
            <Image 
              source={{ uri: webinar.image }} 
              style={styles.webinarImage}
              contentFit="cover"
            />
            <View style={styles.webinarContent}>
              <Text style={styles.webinarTitle} numberOfLines={2}>
                {webinar.title}
              </Text>
              <Text style={styles.webinarPresenter}>
                with {webinar.presenter}
              </Text>
              <View style={styles.webinarMeta}>
                <Text style={styles.webinarDate}>
                  {new Date(webinar.date).toLocaleDateString()} • {webinar.duration} min
                </Text>
                {webinar.isPremium && (
                  <View style={styles.premiumBadge}>
                    <Text style={styles.premiumText}>Premium</Text>
                  </View>
                )}
              </View>
            </View>
          </TouchableOpacity>
        </Card>
      ))}
    </View>
  );

  const renderRecipes = () => (
    <View style={styles.resourcesContainer}>
      {recipes.map((recipe) => (
        <Card key={recipe.id} style={styles.recipeCard}>
          <TouchableOpacity onPress={() => handleRecipePress(recipe.id)}>
            <Image 
              source={{ uri: recipe.image }} 
              style={styles.recipeImage}
              contentFit="cover"
            />
            <View style={styles.recipeContent}>
              <Text style={styles.recipeTitle} numberOfLines={2}>
                {recipe.title}
              </Text>
              <View style={styles.recipeMeta}>
                <Text style={styles.recipeTime}>
                  {recipe.prepTime + recipe.cookTime} min • {recipe.difficulty}
                </Text>
                {recipe.isPremium && (
                  <View style={styles.premiumBadge}>
                    <Text style={styles.premiumText}>Premium</Text>
                  </View>
                )}
              </View>
              <Text style={styles.recipeDescription} numberOfLines={2}>
                {recipe.description}
              </Text>
            </View>
          </TouchableOpacity>
        </Card>
      ))}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Resources</Text>
        <TabBar 
          tabs={tabs} 
          activeTab={activeTab} 
          onTabPress={handleTabPress} 
        />
      </View>
      
      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === 'ebooks' && renderEbooks()}
        {activeTab === 'webinars' && renderWebinars()}
        {activeTab === 'recipes' && renderRecipes()}
      </ScrollView>

      {/* eBook Purchase Modal */}
      <EbookPurchaseModal
        visible={showPurchaseModal}
        ebook={selectedEbook}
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
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  headerTitle: {
    ...typography.h2,
    marginBottom: 16,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  // Enhanced eBooks styles
  ebooksContainer: {
    flex: 1,
  },
  searchContainer: {
    marginBottom: 16,
  },
  searchBar: {
    backgroundColor: colors.surface,
  },
  ebooksList: {
    flex: 1,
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
  },
  emptyTitle: {
    ...typography.h4,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyDescription: {
    ...typography.body,
    color: colors.text.secondary,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
  resourcesContainer: {
    paddingVertical: 16,
    gap: 20,
  },
  ebookCard: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: 12,
    overflow: 'hidden',
    height: 160,
  },
  ebookCover: {
    width: 110,
    height: '100%',
  },
  ebookContent: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
  },
  ebookTitle: {
    ...typography.h4,
    marginBottom: 4,
  },
  ebookAuthor: {
    ...typography.bodySmall,
    color: colors.text.secondary,
    marginBottom: 8,
  },
  ebookMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ebookPages: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  ebookPrice: {
    ...typography.body,
    fontWeight: '600',
    color: colors.primary,
  },
  webinarCard: {
    overflow: 'hidden',
  },
  webinarImage: {
    width: '100%',
    height: 180,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  webinarContent: {
    padding: 16,
  },
  webinarTitle: {
    ...typography.h4,
    marginBottom: 4,
  },
  webinarPresenter: {
    ...typography.bodySmall,
    color: colors.text.secondary,
    marginBottom: 8,
  },
  webinarMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  webinarDate: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  recipeCard: {
    overflow: 'hidden',
  },
  recipeImage: {
    width: '100%',
    height: 180,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  recipeContent: {
    padding: 16,
  },
  recipeTitle: {
    ...typography.h4,
    marginBottom: 4,
  },
  recipeMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  recipeTime: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  recipeDescription: {
    ...typography.body,
    color: colors.text.secondary,
  },
  premiumBadge: {
    backgroundColor: colors.secondary,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  premiumText: {
    ...typography.caption,
    color: '#FFFFFF',
    fontWeight: '600',
  },
});