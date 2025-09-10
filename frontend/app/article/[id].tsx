import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Linking,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { Calendar, User, Tag, Share2, ExternalLink, Heart } from 'lucide-react-native';
import { shopifyService } from '@/lib/shopifyService';
import { FeedItem } from '@/types';
import colors from '@/constants/colors';
import typography from '@/constants/typography';
import ModernHeader from '@/components/ModernHeader';
import HTMLContentRenderer from '@/components/HTMLContentRenderer';

export default function ArticleDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [article, setArticle] = useState<FeedItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFavorited, setIsFavorited] = useState(false);

  useEffect(() => {
    if (id) {
      loadArticle();
    }
  }, [id]);

  const loadArticle = async () => {
    try {
      setLoading(true);
      // For now, we'll get articles and find the one with matching ID
      // In a real app, you'd have a getArticle(id) method
      const articles = await shopifyService.getBlogPosts(50);
      const foundArticle = articles.find(a => a.id === id);
      
      if (foundArticle) {
        setArticle(foundArticle);
      } else {
        Alert.alert('Article Not Found', 'The requested article could not be found.');
        router.back();
      }
    } catch (error) {
      console.error('Error loading article:', error);
      Alert.alert('Error', 'Failed to load article. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    if (!article) return;
    
    try {
      // In a real app, you'd use React Native's Share API
      Alert.alert('Share Article', `Share: ${article.title}`);
    } catch (error) {
      console.error('Error sharing article:', error);
    }
  };

  const handleFavorite = () => {
    setIsFavorited(!isFavorited);
    // In a real app, you'd save this to user preferences
  };

  const handleOpenExternal = () => {
    if (article?.url) {
      Linking.openURL(article.url);
    }
  };

  // Remove the stripHtml function as we now use HTMLContentRenderer

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ModernHeader title="Article" />
        <View style={styles.loadingContent}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading article...</Text>
        </View>
      </View>
    );
  }

  if (!article) {
    return (
      <View style={styles.container}>
        <ModernHeader title="Article Not Found" />
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Article not found</Text>
        </View>
      </View>
    );
  }

  const rightHeaderComponent = (
    <View style={styles.headerActions}>
      <TouchableOpacity onPress={handleFavorite} style={styles.actionButton}>
        <Heart
          size={24}
          color={isFavorited ? colors.accent.error : colors.text.secondary}
          fill={isFavorited ? colors.accent.error : 'none'}
        />
      </TouchableOpacity>
      <TouchableOpacity onPress={handleShare} style={styles.actionButton}>
        <Share2 size={24} color={colors.text.secondary} />
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <ModernHeader
        title="Article"
        // rightComponent={rightHeaderComponent}
      />
      
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Article Image */}
        {article.image && (
          <Image
            source={{
              uri: article.image || 'https://via.placeholder.com/400x280?text=Article'
            }}
            style={styles.articleImage}
            contentFit="cover"
            placeholder="https://via.placeholder.com/400x280?text=Loading..."
            transition={200}
          />
        )}

        {/* Article Content */}
        <View style={styles.articleContent}>
          <Text style={styles.articleTitle}>{article.title}</Text>

          {/* Article Meta */}
          <View style={styles.metaContainer}>
            <View style={styles.metaRow}>
              <Calendar size={16} color={colors.text.secondary} />
              <Text style={styles.metaText}>
                {new Date(article.publishedDate).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </Text>
            </View>
            
            {article.author && (
              <View style={styles.metaRow}>
                <User size={16} color={colors.text.secondary} />
                <Text style={styles.metaText}>{article.author}</Text>
              </View>
            )}
          </View>

          {/* Article Body */}
          <View style={styles.articleBodyContainer}>
            {article.content ? (
              <HTMLContentRenderer
                htmlContent={article.content}
                baseStyle={styles.articleBody}
              />
            ) : (
              <Text style={styles.articleBody}>{article.excerpt}</Text>
            )}
          </View>

          {/* Tags */}
          {article.tags && article.tags.length > 0 && (
            <View style={styles.tagsContainer}>
              <View style={styles.tagsHeader}>
                <Tag size={16} color={colors.text.secondary} />
                <Text style={styles.tagsTitle}>Tags</Text>
              </View>
              <View style={styles.tagsWrapper}>
                {article.tags.map((tag, index) => (
                  <View key={index} style={styles.tag}>
                    <Text style={styles.tagText}>{tag}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* External Link */}
          {/* {article.url && (
            <TouchableOpacity style={styles.externalLink} onPress={handleOpenExternal}>
              <ExternalLink size={20} color={colors.primary} />
              <Text style={styles.externalLinkText}>Read Full Article</Text>
            </TouchableOpacity>
          )} */}
        </View>
      </ScrollView>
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
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  actionButton: {
    padding: 8,
    borderRadius: 20,
  },
  articleImage: {
    width: '100%',
    height: 280,
    backgroundColor: colors.surface,
  },
  articleContent: {
    padding: 24,
  },
  articleTitle: {
    ...typography.h1,
    color: colors.text.primary,
    marginBottom: 20,
    lineHeight: 32,
  },
  metaContainer: {
    marginBottom: 24,
    gap: 12,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  metaText: {
    ...typography.body,
    color: colors.text.secondary,
  },
  articleBodyContainer: {
    marginBottom: 32,
  },
  articleBody: {
    ...typography.body,
    color: colors.text.primary,
    lineHeight: 26,
  },
  tagsContainer: {
    marginBottom: 32,
  },
  tagsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  tagsTitle: {
    ...typography.h4,
    color: colors.text.primary,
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
    ...typography.bodySmall,
    color: colors.text.secondary,
  },
  externalLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginTop: 16,
  },
  externalLinkText: {
    ...typography.body,
    color: colors.background,
    fontWeight: '600',
  },
});
