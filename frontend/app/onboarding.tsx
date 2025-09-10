import React, { useState, useEffect, useMemo } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, SafeAreaView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import colors from '@/constants/colors';
import typography from '@/constants/typography';
import Button from '@/components/Button';
import ProgressBar from '@/components/ProgressBar';
import Input from '@/components/Input';
import { useHealthProfile } from '@/hooks/useHealthProfile';
import { useUserStore } from '@/hooks/useUserStore';
import { healthQuizQuestions, QuizQuestion } from '@/mocks/healthQuiz';

export default function OnboardingScreen() {
  const router = useRouter();
  const { currentStep, setCurrentStep, setAnswer, answers, completeProfile, isLoading, error, clearError } = useHealthProfile();
  const { user } = useUserStore();
  const [questions] = useState(healthQuizQuestions);
  const [beforeAfterStatus, setBeforeAfterStatus] = useState<{ [questionId: string]: 'before' | 'after' | null }>({});
  
  const currentQuestion = questions[currentStep];
  const progress = (currentStep + 1) / questions.length;
  
  const handleNext = async () => {
    // If on the last screen (ingredient_types), log all answers and submit
    if (currentQuestion.id === 'ingredient_types') {
      console.log('All answers:', answers);
      clearError();
      const result = await completeProfile();
      
      if (result.success) {
        Alert.alert(
          'Profile Complete!',
          'Your health profile has been saved successfully.',
          [{ text: 'OK', onPress: () => router.replace('/(tabs)') }]
        );
      } else {
        Alert.alert('Error', result.error || 'Failed to save profile. Please try again.');
      }
      return;
    }
    
    if (currentStep < questions.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      clearError();
      const result = await completeProfile();
      
      if (result.success) {
        Alert.alert(
          'Profile Complete!',
          'Your health profile has been saved successfully.',
          [{ text: 'OK', onPress: () => router.replace('/(tabs)') }]
        );
      } else {
        Alert.alert('Error', result.error || 'Failed to save profile. Please try again.');
      }
    }
  };
  
  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    } else {
      router.back();
    }
  };
  
  const handleSingleSelect = (questionId: string, optionId: string) => {
    setAnswer(questionId, optionId);
    // If on the last screen (ingredient_types), do not auto-advance
    if (currentQuestion.id === 'ingredient_types') {
      return;
    }
    // Auto-advance for non-multi-select
    if (currentStep < questions.length - 1) {
      setTimeout(() => setCurrentStep(currentStep + 1), 200);
    } else {
      setTimeout(async () => {
        clearError();
        const result = await completeProfile();
        
        if (result.success) {
          Alert.alert(
            'Profile Complete!',
            'Your health profile has been saved successfully.',
            [{ text: 'OK', onPress: () => router.replace('/(tabs)') }]
          );
        } else {
          Alert.alert('Error', result.error || 'Failed to save profile. Please try again.');
        }
      }, 200);
    }
  };
  
  const handleMultiSelect = (questionId: string, optionId: string) => {
    const currentSelections = answers[questionId] || [];
    
    if (optionId === 'none') {
      // If 'none' is selected, clear all other selections
      setAnswer(questionId, ['none']);
      return;
    }
    
    // If any other option is selected, remove 'none' if it exists
    let newSelections = [...currentSelections];
    
    if (newSelections.includes('none')) {
      newSelections = newSelections.filter(id => id !== 'none');
    }
    
    // Toggle the selected option
    if (newSelections.includes(optionId)) {
      newSelections = newSelections.filter(id => id !== optionId);
    } else {
      newSelections.push(optionId);
    }
    
    setAnswer(questionId, newSelections);
  };
  
  const handleSliderChange = (questionId: string, value: number) => {
    setAnswer(questionId, value);
  };
  
  const isNextDisabled = () => {
    if (!currentQuestion.required) return false;
    
    const answer = answers[currentQuestion.id];
    
    if (currentQuestion.type === 'multiple') {
      return !answer || answer.length === 0;
    }
    
    return answer === undefined || answer === null || answer === '';
  };
  
  const handleStatusSelect = (status: 'before' | 'after') => {
    setBeforeAfterStatus((prev) => ({ ...prev, [currentQuestion.id]: status }));
    if (status === 'before' && currentStep > 0) {
      setCurrentStep(currentStep - 1);
    } else if (status === 'after' && currentStep < questions.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  // Check if user is authenticated
  useEffect(() => {
    if (!user) {
      Alert.alert(
        'Authentication Required',
        'Please sign in to complete your health profile.',
        [{ text: 'OK', onPress: () => router.replace('/(tabs)') }]
      );
    }
  }, [user, router]);

  // Show error if any
  useEffect(() => {
    if (error) {
      Alert.alert('Error', error);
    }
  }, [error]);
  
  const renderQuestion = () => {
    const { id, question, type, options, min, max, step } = currentQuestion;
    const answer = answers[id];
    
    switch (type) {
      case 'single':
        return (
          <View style={styles.optionsContainer}>
            {options?.map((option) => (
              <TouchableOpacity
                key={option.id}
                style={[
                  styles.optionButton,
                  answer === option.id && styles.optionButtonSelected,
                ]}
                onPress={() => handleSingleSelect(id, option.id)}
              >
                <Text
                  style={[
                    styles.optionText,
                    answer === option.id && styles.optionTextSelected,
                  ]}
                >
                  {option.label}
                </Text>
                {answer === option.id && (
                  <Check size={20} color="#FFFFFF" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        );
        
      case 'multiple':
        return (
          <View style={styles.optionsContainer}>
            {options?.map((option) => {
              const isSelected = answer && answer.includes(option.id);
              return (
                <TouchableOpacity
                  key={option.id}
                  style={[
                    styles.optionButton,
                    isSelected && styles.optionButtonSelected,
                  ]}
                  onPress={() => handleMultiSelect(id, option.id)}
                >
                  <Text
                    style={[
                      styles.optionText,
                      isSelected && styles.optionTextSelected,
                    ]}
                  >
                    {option.label}
                  </Text>
                  {isSelected && (
                    <Check size={20} color="#FFFFFF" />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        );
        
      case 'slider':
        return (
          <View style={styles.sliderContainer}>
            <Input
              label={`${min} - ${max} ${currentQuestion.unit || ''}`}
              keyboardType="numeric"
              value={answer ? answer.toString() : ''}
              onChangeText={(text) => {
                const value = parseInt(text);
                if (!isNaN(value) && value >= (min || 0) && value <= (max || 100)) {
                  handleSliderChange(id, value);
                }
              }}
            />
          </View>
        );
        
      case 'text':
        return (
          <View style={styles.textInputContainer}>
            <Input
              label="Your answer"
              value={answer || ''}
              onChangeText={(text) => setAnswer(id, text)}
              multiline
            />
          </View>
        );
        
      default:
        return null;
    }
  };
  
  const completedQuestions = useMemo(() => Object.keys(answers).length, [answers]);
  
  const handleAnswerSelect = (option: string) => {
    const newAnswers = { ...answers };
    const currentAnswer = newAnswers[currentQuestion.id];

    if (currentQuestion.type === 'single') {
      newAnswers[currentQuestion.id] = option;
      if (currentStep < questions.length - 1) {
        setTimeout(() => setCurrentStep(currentStep + 1), 300);
      } else {
        completeProfile();
        router.replace('/');
      }
    } else if (currentQuestion.type === 'multiple') {
      // ... existing code ...
    }
    setAnswer(currentQuestion.id, newAnswers[currentQuestion.id]);
  };
  
  const handleSubmit = () => {
    // ... existing code ...
  };
  
  // useEffect(() => {
  //   const timers = [];
  //   const isSubmitting = false;

  //   // if (isSubmitting) {
  //   //   // ... existing code ...
  //   // }

  //   return () => timers.forEach(clearTimeout);
  // }, [isSubmitting, router]);
  
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.statusButtonRowTop}>
        <TouchableOpacity
          style={[styles.statusButton, beforeAfterStatus[currentQuestion.id] === 'before' && styles.statusButtonSelected]}
          onPress={() => handleStatusSelect('before')}
        >
          <Text style={[styles.statusButtonText, beforeAfterStatus[currentQuestion.id] === 'before' && styles.statusButtonTextSelected]}>Before</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.statusButton, beforeAfterStatus[currentQuestion.id] === 'after' && styles.statusButtonSelected]}
          onPress={() => handleStatusSelect('after')}
        >
          <Text style={[styles.statusButtonText, beforeAfterStatus[currentQuestion.id] === 'after' && styles.statusButtonTextSelected]}>After</Text>
        </TouchableOpacity>
      </View>
      <ScrollView 
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.topSection}>
          <Text style={styles.stepText}>{currentStep + 1}</Text>
          <Text style={styles.questionText}>{currentQuestion.question}</Text>
          {currentQuestion.description && (
            <Text style={styles.questionDescription}>{currentQuestion.description}</Text>
          )}
          <ProgressBar progress={progress} style={styles.progressBar} />
        </View>
        {renderQuestion()}
        <View style={styles.footerSpacer} />
      </ScrollView>
      <View style={styles.footer}>
        <Button
          title={currentStep === questions.length - 1 ? "Submit" : "Next"}
          onPress={handleNext}
          disabled={isNextDisabled() || isLoading}
          loading={isLoading}
          style={styles.nextButton}
        />
      </View>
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
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingTop: 16,
    paddingBottom: 8,
    backgroundColor: colors.background,
  },
  backButton: {
    padding: 10,
    marginRight: 8,
  },
  progressContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  progressText: {
    ...typography.caption,
    color: colors.text.secondary,
    marginTop: 2,
    textAlign: 'right',
    fontSize: 12,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  topSection: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 16,
    marginTop: 24,
  },
  stepText: {
    fontSize: 32,
    color: colors.primary,
    fontWeight: 'bold',
    marginBottom: 4,
    textAlign: 'center',
  },
  questionText: {
    ...typography.h2,
    fontWeight: 'bold',
    color: colors.text.primary,
    textAlign: 'center',
    marginBottom: 8,
    fontSize: 28,
    lineHeight: 36,
  },
  questionDescription: {
    ...typography.body,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: 16,
    fontSize: 16,
    lineHeight: 22,
  },
  progressBar: {
    width: '100%',
    height: 8,
    borderRadius: 4,
    marginBottom: 24,
    backgroundColor: colors.surface,
  },
  footerSpacer: {
    height: 80,
  },
  optionsContainer: {
    width: '100%',
    gap: 10,
    marginBottom: 16,
    alignItems: 'center',
  },
  optionButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    marginBottom: 8,
    width: '90%',
    minHeight: 48,
  },
  optionButtonSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  optionText: {
    ...typography.body,
    color: colors.text.primary,
    fontSize: 16,
    textAlign: 'center',
    flex: 1,
  },
  optionTextSelected: {
    color: '#FFFFFF',
  },
  sliderContainer: {
    marginTop: 12,
    width: '100%',
    alignItems: 'center',
  },
  textInputContainer: {
    marginTop: 12,
    width: '100%',
    alignItems: 'center',
  },
  footer: {
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 10,
  },
  nextButton: {
    width: '100%',
    borderRadius: 24,
    paddingVertical: 16,
  },
  statusButtonRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    gap: 16,
  },
  statusButton: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: '#fff',
    paddingVertical: 8,
    paddingHorizontal: 28,
    marginHorizontal: 4,
  },
  statusButtonSelected: {
    backgroundColor: colors.primary,
  },
  statusButtonText: {
    color: colors.primary,
    fontWeight: '600',
    fontSize: 16,
  },
  statusButtonTextSelected: {
    color: '#fff',
  },
  statusButtonRowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 24,
    marginTop: 74,
    marginBottom: 8,
    zIndex: 20,
  },
});