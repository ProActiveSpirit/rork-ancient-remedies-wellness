import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, ChevronDown, ChevronUp } from 'lucide-react-native';
import colors from '@/constants/colors';
import typography from '@/constants/typography';
import ModernHeader from '@/components/ModernHeader';

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

const faqData: FAQItem[] = [
  {
    id: '1',
    category: 'General',
    question: 'What is Ancient Remedies?',
    answer: 'Ancient Remedies is a comprehensive wellness app that provides access to traditional healing knowledge, herbal remedies, wellness recipes, and expert guidance for natural health solutions.',
  },
  {
    id: '2',
    category: 'General',
    question: 'How do I get started?',
    answer: 'Simply create an account, explore our content categories, and start with our free articles and recipes. For premium content, consider upgrading to our subscription plan.',
  },
  {
    id: '3',
    category: 'Subscription',
    question: 'What does the premium subscription include?',
    answer: 'Premium subscribers get access to exclusive eBooks, advanced recipes, personalized recommendations, offline content, and priority customer support.',
  },
  {
    id: '4',
    category: 'Subscription',
    question: 'Can I cancel my subscription anytime?',
    answer: 'Yes, you can cancel your subscription at any time through your account settings or the app store. Your access will continue until the end of your current billing period.',
  },
  {
    id: '5',
    category: 'Content',
    question: 'Are the remedies safe to use?',
    answer: 'Our content is for educational purposes only. Always consult with a healthcare professional before trying new remedies, especially if you have medical conditions or take medications.',
  },
  {
    id: '6',
    category: 'Content',
    question: 'How often is new content added?',
    answer: 'We add new articles, recipes, and resources weekly. Premium subscribers get early access to new content and exclusive materials.',
  },
  {
    id: '7',
    category: 'Technical',
    question: 'Can I use the app offline?',
    answer: 'Premium subscribers can download content for offline viewing. Free users need an internet connection to access most features.',
  },
  {
    id: '8',
    category: 'Technical',
    question: 'Which devices are supported?',
    answer: 'Ancient Remedies is available on iOS and Android devices. We recommend the latest OS versions for the best experience.',
  },
  {
    id: '9',
    category: 'Account',
    question: 'How do I reset my password?',
    answer: 'Use the "Forgot Password" link on the login screen, or contact support if you need additional help accessing your account.',
  },
  {
    id: '10',
    category: 'Account',
    question: 'Can I share my account with family?',
    answer: 'Each account is for individual use. We offer family plans that allow multiple users while maintaining personalized experiences.',
  },
];

export default function FAQScreen() {
  const router = useRouter();
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = ['All', ...Array.from(new Set(faqData.map(item => item.category)))];

  const filteredFAQs = selectedCategory === 'All' 
    ? faqData 
    : faqData.filter(item => item.category === selectedCategory);

  const toggleExpanded = (id: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedItems(newExpanded);
  };

  const renderCategoryFilter = () => (
    <View style={styles.categoryFilter}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {categories.map((category) => (
          <TouchableOpacity
            key={category}
            style={[
              styles.categoryButton,
              selectedCategory === category && styles.categoryButtonActive,
            ]}
            onPress={() => setSelectedCategory(category)}
          >
            <Text
              style={[
                styles.categoryButtonText,
                selectedCategory === category && styles.categoryButtonTextActive,
              ]}
            >
              {category}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderFAQItem = (item: FAQItem) => {
    const isExpanded = expandedItems.has(item.id);

    return (
      <View key={item.id} style={styles.faqItem}>
        <TouchableOpacity
          style={styles.faqHeader}
          onPress={() => toggleExpanded(item.id)}
        >
          <Text style={styles.faqQuestion}>{item.question}</Text>
          {isExpanded ? (
            <ChevronUp size={20} color={colors.text.secondary} />
          ) : (
            <ChevronDown size={20} color={colors.text.secondary} />
          )}
        </TouchableOpacity>
        
        {isExpanded && (
          <View style={styles.faqAnswer}>
            <Text style={styles.faqAnswerText}>{item.answer}</Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <ModernHeader
        title="Frequently Asked Questions"
        leftAction={{
          icon: <ArrowLeft size={24} color={colors.text.primary} />,
          onPress: () => router.back(),
        }}
      />

      <View style={styles.content}>
        {renderCategoryFilter()}
        
        <ScrollView style={styles.faqList} showsVerticalScrollIndicator={false}>
          <View style={styles.faqContainer}>
            {filteredFAQs.map(renderFAQItem)}
          </View>
          
          <View style={styles.contactSection}>
            <Text style={styles.contactTitle}>Still have questions?</Text>
            <Text style={styles.contactSubtitle}>
              Contact our support team for personalized assistance
            </Text>
            <TouchableOpacity style={styles.contactButton}>
              <Text style={styles.contactButtonText}>Contact Support</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  categoryFilter: {
    marginBottom: 20,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 12,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  categoryButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryButtonText: {
    ...typography.caption,
    color: colors.text.secondary,
    fontWeight: '500',
  },
  categoryButtonTextActive: {
    color: '#FFFFFF',
  },
  faqList: {
    flex: 1,
  },
  faqContainer: {
    marginBottom: 32,
  },
  faqItem: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
  },
  faqHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
  },
  faqQuestion: {
    ...typography.body,
    color: colors.text.primary,
    fontWeight: '600',
    flex: 1,
    marginRight: 12,
  },
  faqAnswer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  faqAnswerText: {
    ...typography.body,
    color: colors.text.secondary,
    lineHeight: 22,
  },
  contactSection: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 20,
    backgroundColor: colors.surface,
    borderRadius: 16,
    marginBottom: 32,
  },
  contactTitle: {
    ...typography.h3,
    color: colors.text.primary,
    fontWeight: '600',
    marginBottom: 8,
  },
  contactSubtitle: {
    ...typography.body,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: 20,
  },
  contactButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  contactButtonText: {
    ...typography.button,
    color: '#FFFFFF',
  },
});
