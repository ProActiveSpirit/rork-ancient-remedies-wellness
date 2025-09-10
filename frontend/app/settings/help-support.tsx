import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, SafeAreaView, ScrollView, Linking } from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { ArrowLeft, HelpCircle } from 'lucide-react-native';
import colors from '@/constants/colors';
import { useDynamicTypography } from '@/hooks/useDynamicTypography';

export default function HelpSupportScreen() {
  const router = useRouter();
  const dynamicTypography = useDynamicTypography();

  // Add state for expanded FAQs
  const [expandedFaqs, setExpandedFaqs] = useState<number[]>([]);

  const faqItems = [
    {
      question: 'What Makes "Ancient Remedies" Different from Other Herbal Books?',
      answer: 'Unlike other herbal books that list remedies in isolation, "Synergistic Herbal Remedies" dives deep into the power of herb combinations that amplify each other\'s effects. This means you get more potent results with smaller doses, all explained through simple, everyday language. No guesswork, just pure, effective natural healing.',
    },
    {
      question: 'Do I Need Special Equipment to Prepare the Remedies?',
      answer: 'No special equipment needed! If you have a few kitchen basics like a pot, spoon, and strainer, you\'re all set. We believe in keeping wellness accessible, so we\'ve designed most of our remedies to be as straightforward as preparing a cup of tea.',
    },
    {
      question: 'How Quickly Can I Expect to See Results from the Remedies?',
      answer: 'Many users report feeling better within days of starting their herbal routine, but it\'s important to remember that everyone\'s body is different and we cannot guarantee results.',
    },
    {
      question: 'Can These Remedies Help with Common Conditions?',
      answer: 'Absolutely. Our book is packed with remedies targeting common conditions like arthritis, insomnia, digestion issues, blood pressure, heart health, and more.',
    },
    {
      question: 'Will I Be Able to Find the Herbs Needed for These Remedies Easily?',
      answer: 'While some herbs are a bit more obscure, we\'ve designed our remedies with accessibility in mind. Most herbs we recommend can be found at your local grocery store, health food shop, or even in your backyard!',
    },
    {
      question: 'Is the Book Suitable for Beginners?',
      answer: 'Absolutely! The book is designed to be user-friendly and accessible to people of all skill levels, from beginners to experienced herbalists. With step-by-step instructions and vivid images, you\'ll quickly build your herbal knowledge and skills.',
    },
    {
      question: 'How soon will I receive my copy of Ancient Remedies Revived?',
      answer: 'The book will be shipped to you as soon as your order is processed. We deliver to the United States, UK, Canada, and Australia. Delivery times may vary depending on your location, but you can expect to receive your copy within 3-7 business days.',
    },
    {
      question: 'How do I access the bonus eBooks?',
      answer: 'The bonus eBooks are available as digital downloads, which you\'ll receive access to immediately after purchasing "Ancient Remedies Revived". They can be read on any device that supports PDF files.',
    },
    {
      question: 'Can I use the remedies in the book alongside conventional medical treatments?',
      answer: 'Many of the remedies in the book can be used in conjunction with conventional treatments. However, it\'s always recommended to consult your healthcare provider before combining herbal remedies with prescription medications or other treatments.',
    },
  ];

  // Toggle expand/collapse for FAQ
  const handleToggleFaq = (index: number) => {
    setExpandedFaqs((prev) =>
      prev.includes(index)
        ? prev.filter((i) => i !== index)
        : [...prev, index]
    );
  };


  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen 
        options={{
          title: 'Help & Support',
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()}>
              <ArrowLeft size={24} color={colors.text.primary} />
            </TouchableOpacity>
          ),
        }} 
      />

      <View style={styles.content}>
        <ScrollView showsVerticalScrollIndicator={false}>

          {/* FAQ Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, dynamicTypography.body]}>Frequently Asked Questions</Text>
            </View>
            <View style={styles.faqList}>
              {faqItems.map((item, index) => (
                <View key={index} style={styles.faqItem}>
                  <TouchableOpacity onPress={() => handleToggleFaq(index)}>
                    <Text style={[styles.faqQuestion, dynamicTypography.body]}>{item.question}</Text>
                  </TouchableOpacity>
                  {expandedFaqs.includes(index) && (
                    <Text style={[styles.faqAnswer, dynamicTypography.caption]}>{item.answer}</Text>
                  )}
                </View>
              ))}
            </View>
          </View>

          {/* Support Options */}
          {/* <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <MessageCircle size={20} color={colors.primary} />
              <Text style={[styles.sectionTitle, dynamicTypography.body]}>Get Support</Text>
            </View>
            <View style={styles.supportList}>
              {supportOptions.map((option, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.supportItem}
                  onPress={option.action}
                >
                  <View style={styles.supportIcon}>
                    {option.icon}
                  </View>
                  <View style={styles.supportContent}>
                    <Text style={[styles.supportTitle, dynamicTypography.body]}>{option.title}</Text>
                    <Text style={[styles.supportDescription, dynamicTypography.caption]}>{option.description}</Text>
                  </View>
                  <ExternalLink size={16} color={colors.text.secondary} />
                </TouchableOpacity>
              ))}
            </View>
          </View> */}

          {/* Resources */}
          {/* <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <BookOpen size={20} color={colors.primary} />
              <Text style={[styles.sectionTitle, dynamicTypography.body]}>Helpful Resources</Text>
            </View>
            <View style={styles.resourcesList}>
              {resources.map((resource, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.resourceItem}
                  onPress={() => Linking.openURL(resource.url)}
                >
                  <View style={styles.resourceContent}>
                    <Text style={[styles.resourceTitle, dynamicTypography.body]}>{resource.title}</Text>
                    <Text style={[styles.resourceDescription, dynamicTypography.caption]}>{resource.description}</Text>
                  </View>
                  <ExternalLink size={16} color={colors.text.secondary} />
                </TouchableOpacity>
              ))}
            </View>
          </View> */}

          {/* <View style={styles.infoCard}>
            <Text style={[styles.infoTitle, dynamicTypography.body]}>App Version</Text>
            <Text style={[styles.infoText, dynamicTypography.caption]}>Ancient Remedies v1.0.0</Text>
            <Text style={[styles.infoSubtext, dynamicTypography.caption]}>
              Thank you for being part of our wellness community!
            </Text>
          </View> */}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  description: {
    color: colors.text.secondary,
    marginBottom: 24,
    lineHeight: 22,
    fontSize: 20, // Increased font size
  },
  section: {
    marginTop: 48,
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontWeight: '600',
    marginLeft: 8,
  },
  faqList: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    overflow: 'hidden',
  },
  faqItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  faqQuestion: {
    fontWeight: '600',
    marginBottom: 8,
  },
  faqAnswer: {
    color: colors.text.secondary,
    lineHeight: 18,
  },
  supportList: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    overflow: 'hidden',
  },
  supportItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  supportIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  supportContent: {
    flex: 1,
  },
  supportTitle: {
    fontWeight: '600',
    marginBottom: 4,
  },
  supportDescription: {
    color: colors.text.secondary,
  },
  resourcesList: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    overflow: 'hidden',
  },
  resourceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  resourceContent: {
    flex: 1,
  },
  resourceTitle: {
    fontWeight: '600',
    marginBottom: 4,
  },
  resourceDescription: {
    color: colors.text.secondary,
  },
  infoCard: {
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  infoTitle: {
    fontWeight: '600',
    marginBottom: 4,
  },
  infoText: {
    color: colors.text.secondary,
    marginBottom: 8,
  },
  infoSubtext: {
    color: colors.text.secondary,
    textAlign: 'center',
  },
}); 