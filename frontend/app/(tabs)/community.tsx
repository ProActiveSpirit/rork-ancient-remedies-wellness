import React from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { MessageCircle, Users, Search } from 'lucide-react-native';
import colors from '@/constants/colors';
import typography from '@/constants/typography';
import Card from '@/components/Card';
import SearchBar from '@/components/SearchBar';
import { forumCategories } from '@/mocks/forumCategories';

export default function CommunityScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = React.useState('');

  const handleCategoryPress = (id: string) => {
    router.push(`/forum/category/${id}`);
  };

  const handleSearchSubmit = () => {
    if (searchQuery.trim()) {
      router.push(`/forum/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Community</Text>
        <View style={styles.searchContainer}>
          <SearchBar 
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search discussions..."
            onSubmit={handleSearchSubmit}
          />
        </View>
      </View>

      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.statsContainer}>
          <Card style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <Users size={24} color={colors.primary} />
            </View>
            <Text style={styles.statValue}>2,547</Text>
            <Text style={styles.statLabel}>Members</Text>
          </Card>
          <Card style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <MessageCircle size={24} color={colors.primary} />
            </View>
            <Text style={styles.statValue}>1,382</Text>
            <Text style={styles.statLabel}>Discussions</Text>
          </Card>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Forum Categories</Text>
          <View style={styles.categoriesContainer}>
            {forumCategories.map((category) => (
              <TouchableOpacity 
                key={category.id} 
                style={styles.categoryCard}
                onPress={() => handleCategoryPress(category.id)}
              >
                <View style={styles.categoryHeader}>
                  <Text style={styles.categoryName}>{category.name}</Text>
                  <Text style={styles.topicCount}>{category.topicCount} topics</Text>
                </View>
                <Text style={styles.categoryDescription} numberOfLines={2}>
                  {category.description}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Active Discussions</Text>
            <TouchableOpacity>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>
          
          <Card style={styles.discussionCard}>
            <View style={styles.discussionHeader}>
              <View style={styles.discussionCategory}>
                <Text style={styles.discussionCategoryText}>Herbal Remedies</Text>
              </View>
              <Text style={styles.discussionTime}>2 hours ago</Text>
            </View>
            <Text style={styles.discussionTitle}>
              Best herbs for seasonal allergies?
            </Text>
            <View style={styles.discussionMeta}>
              <Text style={styles.discussionAuthor}>by Sarah Johnson</Text>
              <Text style={styles.discussionStats}>24 replies • 86 views</Text>
            </View>
          </Card>

          <Card style={styles.discussionCard}>
            <View style={styles.discussionHeader}>
              <View style={styles.discussionCategory}>
                <Text style={styles.discussionCategoryText}>Digestive Health</Text>
              </View>
              <Text style={styles.discussionTime}>5 hours ago</Text>
            </View>
            <Text style={styles.discussionTitle}>
              Has anyone tried intermittent fasting for gut health?
            </Text>
            <View style={styles.discussionMeta}>
              <Text style={styles.discussionAuthor}>by Michael Chen</Text>
              <Text style={styles.discussionStats}>18 replies • 72 views</Text>
            </View>
          </Card>

          <Card style={styles.discussionCard}>
            <View style={styles.discussionHeader}>
              <View style={styles.discussionCategory}>
                <Text style={styles.discussionCategoryText}>Recipe Sharing</Text>
              </View>
              <Text style={styles.discussionTime}>Yesterday</Text>
            </View>
            <Text style={styles.discussionTitle}>
              Anti-inflammatory smoothie recipes
            </Text>
            <View style={styles.discussionMeta}>
              <Text style={styles.discussionAuthor}>by Emily Williams</Text>
              <Text style={styles.discussionStats}>32 replies • 124 views</Text>
            </View>
          </Card>
        </View>
      </ScrollView>

      <View style={styles.floatingButtonContainer}>
        <TouchableOpacity 
          style={styles.floatingButton}
          onPress={() => router.push('/forum/new-topic')}
        >
          <MessageCircle size={24} color="#FFFFFF" />
          <Text style={styles.floatingButtonText}>New Discussion</Text>
        </TouchableOpacity>
      </View>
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
  searchContainer: {
    marginBottom: 16,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    marginHorizontal: 4,
    padding: 16,
    alignItems: 'center',
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: `${colors.primary}15`,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statValue: {
    ...typography.h3,
    marginBottom: 4,
  },
  statLabel: {
    ...typography.bodySmall,
    color: colors.text.secondary,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    ...typography.h3,
    marginBottom: 16,
  },
  viewAllText: {
    ...typography.button,
    color: colors.primary,
  },
  categoriesContainer: {
    gap: 12,
  },
  categoryCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryName: {
    ...typography.h4,
  },
  topicCount: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  categoryDescription: {
    ...typography.body,
    color: colors.text.secondary,
  },
  discussionCard: {
    marginBottom: 12,
    padding: 16,
  },
  discussionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  discussionCategory: {
    backgroundColor: `${colors.primary}15`,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  discussionCategoryText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  discussionTime: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  discussionTitle: {
    ...typography.body,
    fontWeight: '600',
    marginBottom: 8,
  },
  discussionMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  discussionAuthor: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  discussionStats: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  floatingButtonContainer: {
    position: 'absolute',
    bottom: 24,
    right: 24,
  },
  floatingButton: {
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 24,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  floatingButtonText: {
    ...typography.button,
    color: '#FFFFFF',
    marginLeft: 8,
  },
});