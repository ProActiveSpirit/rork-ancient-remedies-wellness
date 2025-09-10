import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  SafeAreaView,
  Animated
} from 'react-native';
import { useRouter } from 'expo-router';
import { Send, Bot, AlertTriangle, Crown, BookOpen, ShoppingBag, MessageCircle } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import colors from '@/constants/colors';
import typography from '@/constants/typography';
import { useAIAssistantStore } from '@/hooks/useAIAssistantStore';
import { useUserStore } from '@/hooks/useUserStore';
import { AIMessage } from '@/types';
import { aiService } from '@/lib/aiService';
import TypingIndicator from '@/components/TypingIndicator';

export default function RemedAIScreen() {
  const router = useRouter();
  const { user } = useUserStore();
  const { messages, addMessage, fetchMessages } = useAIAssistantStore();
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showTypingIndicator, setShowTypingIndicator] = useState(false);
  const [dailyQueryCount, setDailyQueryCount] = useState(0);
  const [showDisclaimer, setShowDisclaimer] = useState(true);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const flatListRef = useRef<FlatList>(null);
  const inputRef = useRef<TextInput>(null);
  const focusAnimation = useRef(new Animated.Value(0)).current;

  // Load messages on mount
  useEffect(() => {
    fetchMessages();
  }, []);

  // Auto-scroll when typing indicator shows or messages change
  useEffect(() => {
    if (showTypingIndicator) {
      // Scroll to show typing indicator immediately
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 50);
    }
  }, [showTypingIndicator]);

  // Auto-scroll when messages are updated
  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages.length]);

  const handleSend = async () => {
    if (!message.trim() || isLoading) return;

    const messageContent = message.trim();
    console.log('🚀 Starting handleSend with message:', messageContent);

    // Check query limits for free users
    const isPremium = user?.subscriptionStatus === 'premium';
    const dailyLimit = isPremium ? Infinity : 10; // Free users get 10 queries per day

    if (dailyQueryCount >= dailyLimit) {
      // Show upgrade prompt for free users who hit limit
      const upgradeMessage: Omit<AIMessage, 'id'> = {
        role: 'assistant',
        content: `You've reached your daily limit of ${dailyLimit} questions. Upgrade to Premium for unlimited AI guidance and access to our complete wellness library.`,
        timestamp: new Date().toISOString(),
        isUpgradePrompt: true,
      };
      await addMessage(upgradeMessage);
      return;
    }

    // Check for medical/diagnostic queries and add compliance response
    const medicalKeywords = ['diagnose', 'diagnosis', 'disease', 'illness', 'sick', 'pain', 'hurt', 'medicine', 'medication', 'prescription', 'doctor', 'hospital'];
    const containsMedicalQuery = medicalKeywords.some(keyword =>
      messageContent.toLowerCase().includes(keyword)
    );

    // Clear input and set loading states immediately
    setMessage('');
    setIsLoading(true);
    setShowTypingIndicator(true); // Show typing indicator immediately

    // Increment query count
    setDailyQueryCount(prev => prev + 1);

    // Create user message
    const userMessage: Omit<AIMessage, 'id'> = {
      role: 'user',
      content: messageContent,
      timestamp: new Date().toISOString(),
    };

    try {
      console.log('📝 Adding user message to store...');
      // Add user message immediately
      await addMessage(userMessage);

      console.log('🤖 Calling AI service...');
      // Keep typing indicator visible during AI processing
      await aiService.chat(messageContent);

      console.log('✅ AI response received, refreshing messages...');
      // Refresh messages to get the AI response
      await fetchMessages();

      // Add compliance disclaimer for medical queries
      if (containsMedicalQuery) {
        const disclaimerMessage: Omit<AIMessage, 'id'> = {
          role: 'assistant',
          content: '⚠️ **Medical Disclaimer**: This information is for educational purposes only and should not replace professional medical advice. Please consult with a healthcare provider for medical concerns.',
          timestamp: new Date().toISOString(),
          isDisclaimer: true,
        };
        await addMessage(disclaimerMessage);
      }

      // Add resource recommendations
      const resourceMessage: Omit<AIMessage, 'id'> = {
        role: 'assistant',
        content: '📚 **Learn More**: Check out our eBooks and recipes for detailed guidance on this topic.',
        timestamp: new Date().toISOString(),
        isResourceRecommendation: true,
      };
      await addMessage(resourceMessage);

      console.log('✅ Messages refreshed successfully');

    } catch (error) {
      console.error('❌ Error in handleSend:', error);

      // Add error message to chat
      const errorMessage: Omit<AIMessage, 'id'> = {
        role: 'assistant',
        content: 'Sorry, I\'m having trouble connecting to the server. Please check your internet connection and try again.',
        timestamp: new Date().toISOString(),
      };

      try {
        await addMessage(errorMessage);
      } catch (addError) {
        console.error('❌ Error adding error message:', addError);
      }
    } finally {
      // Hide typing indicator and loading state
      setIsLoading(false);
      setShowTypingIndicator(false);
    }
  };

  // Input focus handlers
  const handleInputFocus = () => {
    setIsInputFocused(true);
    Animated.timing(focusAnimation, {
      toValue: 1,
      duration: 200,
      useNativeDriver: false,
    }).start();
  };

  const handleInputBlur = () => {
    setIsInputFocused(false);
    Animated.timing(focusAnimation, {
      toValue: 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  };

  const renderMessage = ({ item }: { item: AIMessage }) => {
    const isUser = item.role === 'user';
    const isSystem = item.role === 'system';
    const isDisclaimer = (item as any).isDisclaimer;
    const isUpgradePrompt = (item as any).isUpgradePrompt;
    const isResourceRecommendation = (item as any).isResourceRecommendation;

    if (isSystem) return null;

    return (
      <View
        style={[
          styles.messageContainer,
          isUser ? styles.userMessageContainer : styles.aiMessageContainer,
          isDisclaimer && styles.disclaimerContainer,
          isUpgradePrompt && styles.upgradePromptContainer,
          isResourceRecommendation && styles.resourceContainer,
        ]}
      >
        {!isUser && (
          <View style={styles.avatarContainer}>
            <Bot size={20} color="#FFFFFF" />
          </View>
        )}
        <View 
          style={[
            styles.messageBubble,
            isUser ? styles.userMessageBubble : styles.aiMessageBubble,
          ]}
        >
          <Text style={[
            styles.messageText,
            isUser ? styles.userMessageText : styles.aiMessageText
          ]}>
            {item.content}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>RemedAI Assistant</Text>
        {/* {user?.subscriptionStatus !== 'premium' && (
          <View style={styles.queryCounter}>
            <Text style={styles.queryCounterText}>
              {dailyQueryCount}/10 daily queries
            </Text>
            <TouchableOpacity
              style={styles.upgradeButton}
              onPress={() => router.push('/profile')}
            >
              <Crown size={16} color="#FFD700" />
              <Text style={styles.upgradeButtonText}>Upgrade</Text>
            </TouchableOpacity>
          </View>
        )} */}
      </View>

      {/* {showDisclaimer && (
        <View style={styles.disclaimerBanner}>
          <AlertTriangle size={20} color={colors.accent.warning} />
          <Text style={styles.disclaimerText}>
            For educational purposes only. Not medical advice.
          </Text>
          <TouchableOpacity
            style={styles.dismissButton}
            onPress={() => setShowDisclaimer(false)}
          >
            <Text style={styles.dismissButtonText}>Got it</Text>
          </TouchableOpacity>
        </View>
      )} */}

      <LinearGradient
        colors={['rgba(122, 139, 94, 0.1)', 'rgba(255, 255, 255, 0)']}
        style={styles.headerGradient}
      />
      {messages.length > 0 || showTypingIndicator ? (
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messagesContainer}
          ListFooterComponent={() => (
            showTypingIndicator ? (
              <TypingIndicator style={styles.typingIndicator} />
            ) : null
          )}
          onContentSizeChange={() => {
            // Auto-scroll when content size changes
            setTimeout(() => {
              flatListRef.current?.scrollToEnd({ animated: true });
            }, 50);
          }}
          onLayout={() => {
            // Auto-scroll on initial layout
            setTimeout(() => {
              flatListRef.current?.scrollToEnd({ animated: true });
            }, 50);
          }}
          showsVerticalScrollIndicator={false}
          maintainVisibleContentPosition={{
            minIndexForVisible: 0,
            autoscrollToTopThreshold: 10,
          }}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyLogoContainer}>
            <Bot size={48} color={colors.primary} />
          </View>
          <Text style={styles.emptyTitle}>Welcome to RemedAI</Text>
          <Text style={styles.emptyText}>
            Your personal guide to natural healing and ancient remedies. Ask me anything about herbs, 
            traditional medicine, nutrition, or wellness practices from Ancient Remedies.
          </Text>
        </View>
      )}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <Animated.View style={[
          styles.inputContainer,
          {
            transform: [{
              scale: focusAnimation.interpolate({
                inputRange: [0, 1],
                outputRange: [1, 1.02],
              })
            }]
          }
        ]}>
          <Animated.View style={[
            styles.inputWrapper,
            {
              borderColor: focusAnimation.interpolate({
                inputRange: [0, 1],
                outputRange: [colors.border, colors.primary],
              }),
              shadowOpacity: focusAnimation.interpolate({
                inputRange: [0, 1],
                outputRange: [0.12, 0.2],
              }),
            }
          ]}>
            <View style={styles.inputIconContainer}>
              <MessageCircle
                size={20}
                color={isInputFocused ? colors.primary : colors.text.secondary}
              />
            </View>
            <TextInput
              ref={inputRef}
              style={[
                styles.input,
                isInputFocused && styles.inputFocused
              ]}
              value={message}
              onChangeText={setMessage}
              onFocus={handleInputFocus}
              onBlur={handleInputBlur}
              placeholder="Ask about natural remedies, wellness..."
              placeholderTextColor={colors.text.light}
              multiline
              maxLength={500}
              textAlignVertical="top"
            />
            {message.length > 0 && (
              <View style={styles.characterCounter}>
                <Text style={styles.characterCounterText}>
                  {message.length}/500
                </Text>
              </View>
            )}
          </Animated.View>

          {/* Send Button Row */}
          <View style={styles.sendButtonContainer}>
            <TouchableOpacity
              style={[
                styles.sendButton,
                (!message.trim() || isLoading) && styles.sendButtonDisabled,
                message.trim() && !isLoading && styles.sendButtonActive,
              ]}
              onPress={handleSend}
              disabled={!message.trim() || isLoading}
            >
              {isLoading ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="small" color="#FFFFFF" />
                  <Text style={styles.sendButtonText}>Thinking...</Text>
                </View>
              ) : (
                <View style={styles.loadingContainer}>
                  <Send size={20} color="#FFFFFF" />
                  <Text style={styles.sendButtonText}>Ask RemedAI</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </SafeAreaView>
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
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
  },
  headerTitle: {
    ...typography.h2,
  },
  headerGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 100,
    zIndex: -1,
  },
  messagesContainer: {
    padding: 16,
    paddingBottom: 24,
  },
  messageContainer: {
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  userMessageContainer: {
    justifyContent: 'flex-end',
  },
  aiMessageContainer: {
    justifyContent: 'flex-start',
  },
  avatarContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 8,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  messageBubble: {
    maxWidth: '80%',
    padding: 12,
    borderRadius: 16,
  },
  userMessageBubble: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: 4,
  },
  aiMessageBubble: {
    backgroundColor: colors.surface,
    borderBottomLeftRadius: 4,
  },
  messageText: {
    ...typography.body,
  },
  userMessageText: {
    color: '#FFFFFF',
  },
  aiMessageText: {
    color: colors.text.primary,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  emptyLogoContainer: {
    marginBottom: 16,
    backgroundColor: colors.surface,
    borderRadius: 32,
    padding: 16,
  },
  emptyTitle: {
    ...typography.h3,
    color: colors.primary,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyText: {
    ...typography.body,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  inputContainer: {
    padding: 20,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    shadowColor: colors.shadow,
    shadowOffset: {
      width: 0,
      height: -2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: colors.card,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: colors.border,
    paddingHorizontal: 4,
    paddingVertical: 4,
    shadowColor: colors.shadow,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
    marginBottom: 12,
  },
  sendButtonContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputIconContainer: {
    paddingLeft: 16,
    paddingRight: 8,
    paddingBottom: 12,
    justifyContent: 'flex-end',
  },
  input: {
    flex: 1,
    minHeight: 48,
    maxHeight: 120,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: 'transparent',
    color: colors.text.primary,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '400',
  },
  inputFocused: {
    color: colors.text.primary,
  },
  characterCounter: {
    paddingRight: 12,
    paddingBottom: 8,
    justifyContent: 'flex-end',
  },
  characterCounterText: {
    ...typography.caption,
    color: colors.text.light,
    fontSize: 11,
  },
  sendButton: {
    backgroundColor: colors.primary,
    borderRadius: 24,
    paddingHorizontal: 32,
    paddingVertical: 14,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: colors.primary,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
    minWidth: 120,
  },
  sendButtonActive: {
    backgroundColor: colors.primary,
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
    transform: [{ scale: 1.02 }],
  },
  sendButtonDisabled: {
    opacity: 0.4,
    backgroundColor: colors.text.light,
    shadowOpacity: 0.1,
    transform: [{ scale: 1 }],
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  typingIndicator: {
    marginBottom: 8,
  },
  queryCounter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  queryCounterText: {
    ...typography.caption,
    color: colors.text.secondary,
    marginRight: 8,
  },
  upgradeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  upgradeButtonText: {
    ...typography.caption,
    color: '#FFD700',
    marginLeft: 4,
    fontWeight: '600',
  },
  disclaimerBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.accent.warning + '20',
    padding: 12,
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.accent.warning + '40',
  },
  disclaimerText: {
    ...typography.caption,
    color: colors.text.secondary,
    flex: 1,
    marginLeft: 8,
  },
  dismissButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  dismissButtonText: {
    ...typography.caption,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  disclaimerContainer: {
    backgroundColor: colors.accent.warning + '20',
    borderWidth: 1,
    borderColor: colors.accent.warning + '40',
  },
  upgradePromptContainer: {
    backgroundColor: '#FFD700' + '20',
    borderWidth: 1,
    borderColor: '#FFD700' + '40',
  },
  resourceContainer: {
    backgroundColor: colors.primary + '20',
    borderWidth: 1,
    borderColor: colors.primary + '40',
  },
});