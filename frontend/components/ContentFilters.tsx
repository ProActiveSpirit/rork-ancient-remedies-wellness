import React, { useState } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  TouchableOpacity, 
  Modal, 
  ScrollView,
  Switch
} from 'react-native';
import { X, Filter, Calendar, Tag, Star } from 'lucide-react-native';
import { FeedItem } from '@/types';
import colors from '@/constants/colors';
import { useDynamicTypography } from '@/hooks/useDynamicTypography';

interface ContentFiltersProps {
  visible: boolean;
  onClose: () => void;
  onApplyFilters: (filters: FilterOptions) => void;
  currentFilters: FilterOptions;
}

export interface FilterOptions {
  contentTypes: FeedItem['type'][];
  sources: ('local' | 'shopify')[];
  showPremiumOnly: boolean;
  dateRange: 'all' | 'today' | 'week' | 'month';
  tags: string[];
}

const defaultFilters: FilterOptions = {
  contentTypes: ['article', 'product_launch', 'announcement', 'recipe'],
  sources: ['local', 'shopify'],
  showPremiumOnly: false,
  dateRange: 'all',
  tags: [],
};

/**
 * ContentFilters Component
 * 
 * Provides advanced filtering options for the feed content.
 * Allows users to filter by content type, source, premium status, date range, and tags.
 */
export default function ContentFilters({ 
  visible, 
  onClose, 
  onApplyFilters, 
  currentFilters 
}: ContentFiltersProps) {
  const [filters, setFilters] = useState<FilterOptions>(currentFilters);
  const dynamicTypography = useDynamicTypography();

  const contentTypeOptions = [
    { key: 'article', label: 'Articles', icon: '📖' },
    { key: 'product_launch', label: 'Product Launches', icon: '🚀' },
    { key: 'announcement', label: 'Announcements', icon: '📢' },
    { key: 'recipe', label: 'Recipes', icon: '🍯' },
  ];

  const sourceOptions = [
    { key: 'shopify', label: 'Shopify Content', icon: '🛍️' },
    { key: 'local', label: 'Local Content', icon: '📱' },
  ];

  const dateRangeOptions = [
    { key: 'all', label: 'All Time' },
    { key: 'today', label: 'Today' },
    { key: 'week', label: 'This Week' },
    { key: 'month', label: 'This Month' },
  ];

  const popularTags = [
    'turmeric', 'anti-inflammatory', 'immunity', 'gut health', 
    'adaptogens', 'stress relief', 'herbs', 'nutrition',
    'featured', 'premium', 'new-launch'
  ];

  const handleContentTypeToggle = (type: FeedItem['type']) => {
    setFilters(prev => ({
      ...prev,
      contentTypes: prev.contentTypes.includes(type)
        ? prev.contentTypes.filter(t => t !== type)
        : [...prev.contentTypes, type]
    }));
  };

  const handleSourceToggle = (source: 'local' | 'shopify') => {
    setFilters(prev => ({
      ...prev,
      sources: prev.sources.includes(source)
        ? prev.sources.filter(s => s !== source)
        : [...prev.sources, source]
    }));
  };

  const handleTagToggle = (tag: string) => {
    setFilters(prev => ({
      ...prev,
      tags: prev.tags.includes(tag)
        ? prev.tags.filter(t => t !== tag)
        : [...prev.tags, tag]
    }));
  };

  const handleApply = () => {
    onApplyFilters(filters);
    onClose();
  };

  const handleReset = () => {
    setFilters(defaultFilters);
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (filters.contentTypes.length < 4) count++;
    if (filters.sources.length < 2) count++;
    if (filters.showPremiumOnly) count++;
    if (filters.dateRange !== 'all') count++;
    if (filters.tags.length > 0) count++;
    return count;
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Filter size={24} color={colors.primary} />
            <Text style={[styles.title, dynamicTypography.h2]}>Filters</Text>
            {getActiveFiltersCount() > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{getActiveFiltersCount()}</Text>
              </View>
            )}
          </View>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <X size={24} color={colors.text.primary} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Content Types */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, dynamicTypography.h3]}>Content Types</Text>
            <View style={styles.optionsGrid}>
              {contentTypeOptions.map((option) => (
                <TouchableOpacity
                  key={option.key}
                  style={[
                    styles.optionCard,
                    filters.contentTypes.includes(option.key as FeedItem['type']) && styles.selectedOption
                  ]}
                  onPress={() => handleContentTypeToggle(option.key as FeedItem['type'])}
                >
                  <Text style={styles.optionIcon}>{option.icon}</Text>
                  <Text style={[
                    styles.optionLabel,
                    filters.contentTypes.includes(option.key as FeedItem['type']) && styles.selectedOptionLabel
                  ]}>
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Sources */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, dynamicTypography.h3]}>Content Sources</Text>
            <View style={styles.optionsGrid}>
              {sourceOptions.map((option) => (
                <TouchableOpacity
                  key={option.key}
                  style={[
                    styles.optionCard,
                    filters.sources.includes(option.key as 'local' | 'shopify') && styles.selectedOption
                  ]}
                  onPress={() => handleSourceToggle(option.key as 'local' | 'shopify')}
                >
                  <Text style={styles.optionIcon}>{option.icon}</Text>
                  <Text style={[
                    styles.optionLabel,
                    filters.sources.includes(option.key as 'local' | 'shopify') && styles.selectedOptionLabel
                  ]}>
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Premium Content */}
          <View style={styles.section}>
            <View style={styles.switchRow}>
              <View style={styles.switchLabel}>
                <Star size={20} color={colors.warning} />
                <Text style={[styles.sectionTitle, dynamicTypography.h3]}>Premium Content Only</Text>
              </View>
              <Switch
                value={filters.showPremiumOnly}
                onValueChange={(value) => setFilters(prev => ({ ...prev, showPremiumOnly: value }))}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={filters.showPremiumOnly ? colors.surface : colors.text.secondary}
              />
            </View>
          </View>

          {/* Date Range */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, dynamicTypography.h3]}>Date Range</Text>
            <View style={styles.dateRangeContainer}>
              {dateRangeOptions.map((option) => (
                <TouchableOpacity
                  key={option.key}
                  style={[
                    styles.dateRangeOption,
                    filters.dateRange === option.key && styles.selectedDateRange
                  ]}
                  onPress={() => setFilters(prev => ({ ...prev, dateRange: option.key as any }))}
                >
                  <Calendar size={16} color={
                    filters.dateRange === option.key ? colors.surface : colors.text.secondary
                  } />
                  <Text style={[
                    styles.dateRangeLabel,
                    filters.dateRange === option.key && styles.selectedDateRangeLabel
                  ]}>
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Tags */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, dynamicTypography.h3]}>Popular Tags</Text>
            <View style={styles.tagsContainer}>
              {popularTags.map((tag) => (
                <TouchableOpacity
                  key={tag}
                  style={[
                    styles.tagChip,
                    filters.tags.includes(tag) && styles.selectedTag
                  ]}
                  onPress={() => handleTagToggle(tag)}
                >
                  <Tag size={12} color={
                    filters.tags.includes(tag) ? colors.surface : colors.text.secondary
                  } />
                  <Text style={[
                    styles.tagLabel,
                    filters.tags.includes(tag) && styles.selectedTagLabel
                  ]}>
                    {tag}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </ScrollView>

        {/* Footer */}
        <View style={styles.footer}>
          <TouchableOpacity style={styles.resetButton} onPress={handleReset}>
            <Text style={styles.resetButtonText}>Reset</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.applyButton} onPress={handleApply}>
            <Text style={styles.applyButtonText}>Apply Filters</Text>
          </TouchableOpacity>
        </View>
      </View>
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
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    marginLeft: 8,
    fontWeight: '600',
    color: colors.text.primary,
  },
  badge: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginLeft: 8,
  },
  badgeText: {
    color: colors.surface,
    fontSize: 12,
    fontWeight: '600',
  },
  closeButton: {
    padding: 4,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 12,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: colors.surface,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  selectedOption: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  optionIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  optionLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.text.secondary,
    textAlign: 'center',
  },
  selectedOptionLabel: {
    color: colors.surface,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  switchLabel: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateRangeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  dateRangeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  selectedDateRange: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  dateRangeLabel: {
    marginLeft: 4,
    fontSize: 14,
    color: colors.text.secondary,
  },
  selectedDateRangeLabel: {
    color: colors.surface,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tagChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  selectedTag: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  tagLabel: {
    marginLeft: 4,
    fontSize: 12,
    color: colors.text.secondary,
  },
  selectedTagLabel: {
    color: colors.surface,
  },
  footer: {
    flexDirection: 'row',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: 12,
  },
  resetButton: {
    flex: 1,
    backgroundColor: colors.surface,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  resetButtonText: {
    color: colors.text.primary,
    fontWeight: '600',
  },
  applyButton: {
    flex: 2,
    backgroundColor: colors.primary,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  applyButtonText: {
    color: colors.surface,
    fontWeight: '600',
  },
});
