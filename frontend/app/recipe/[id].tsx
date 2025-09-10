import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { ArrowLeft, Clock, Users, ChefHat, Share2, Heart, BookOpen, Crown, Play, Pause, RotateCcw, Volume2 } from 'lucide-react-native';
import colors from '@/constants/colors';
import typography from '@/constants/typography';
import { useUserStore } from '@/hooks/useUserStore';
import { recipeService } from '@/lib/recipeService';
import RecipeTimer from '@/components/RecipeTimer';
import RecipeTextToSpeech from '@/components/RecipeTextToSpeech';
import RecipeShareModal from '@/components/RecipeShareModal';
import { Recipe, RecipeAccess } from '@/types';

export default function RecipeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useUserStore();
  
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [access, setAccess] = useState<RecipeAccess | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [timers, setTimers] = useState<{ [stepIndex: number]: { remaining: number; isActive: boolean; duration: number } }>({});
  const [showShareModal, setShowShareModal] = useState(false);
  const [isFavorited, setIsFavorited] = useState(false);
  const [activeTimers, setActiveTimers] = useState<Set<number>>(new Set());
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechStep, setSpeechStep] = useState<number | null>(null);

  useEffect(() => {
    if (id) {
      loadRecipe();
      if (user) {
        checkRecipeAccess();
        loadRecipeProgress();
      }
    }
  }, [id, user]);

  const loadRecipe = async () => {
    try {
      setLoading(true);
      const recipeData = await recipeService.getRecipe(id!);
      if (recipeData) {
        setRecipe(recipeData);
      } else {
        Alert.alert('Recipe Not Found', 'The requested recipe could not be found.');
        router.back();
      }
    } catch (error) {
      console.error('Error loading recipe:', error);
      Alert.alert('Error', 'Failed to load recipe. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const checkRecipeAccess = async () => {
    if (!user || !id) return;
    
    try {
      const accessData = await recipeService.checkRecipeAccess(user.id, id);
      setAccess(accessData);
      
      // If user doesn't have access to premium recipe, show access options
      if (!accessData.hasAccess && recipe?.isPremium) {
        showAccessOptions();
      }
    } catch (error) {
      console.error('Error checking recipe access:', error);
    }
  };

  const loadRecipeProgress = async () => {
    if (!id) return;
    
    try {
      const progress = await recipeService.getRecipeProgress(id);
      if (progress) {
        setCurrentStep(progress.currentStep);
        setCompletedSteps(progress.completedSteps);
        setTimers(progress.timers);
      }
    } catch (error) {
      console.error('Error loading recipe progress:', error);
    }
  };

  const saveProgress = async () => {
    if (!id) return;
    
    try {
      await recipeService.saveRecipeProgress(id, {
        currentStep,
        timers,
        completedSteps
      });
    } catch (error) {
      console.error('Error saving recipe progress:', error);
    }
  };

  const showAccessOptions = () => {
    const isPremiumUser = user?.subscriptionStatus === 'premium';

    if (isPremiumUser) {
      // Premium users get immediate access
      setAccess({
        recipeId: recipe!.id,
        hasAccess: true,
        accessType: 'premium'
      });
      return;
    }

    Alert.alert(
      'Premium Recipe',
      'This recipe requires a premium subscription or you can use your weekly free recipe access.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Use Weekly Free', onPress: claimWeeklyFree },
        { text: 'Upgrade to Premium', onPress: () => router.push('/profile') }
      ]
    );
  };

  const claimWeeklyFree = async () => {
    if (!user || !id) return;

    try {
      const result = await recipeService.claimWeeklyFreeRecipe(user.id, id);
      if (result.success) {
        setAccess(result.access || null);
        Alert.alert(
          'Success!',
          'You now have access to this recipe for the week. Enjoy cooking!',
          [{ text: 'Start Cooking', onPress: () => setCurrentStep(0) }]
        );
      } else {
        Alert.alert(
          'Unable to Claim',
          result.error || 'You may have already used your weekly free recipe. Upgrade to Premium for unlimited access.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Upgrade to Premium', onPress: () => router.push('/profile') }
          ]
        );
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to claim weekly free recipe.');
    }
  };

  const handleStepChange = (stepIndex: number) => {
    setCurrentStep(stepIndex);
    saveProgress();
  };

  const handleStepComplete = (stepIndex: number) => {
    if (!completedSteps.includes(stepIndex)) {
      setCompletedSteps([...completedSteps, stepIndex]);
      saveProgress();
    }
  };

  const handleTimerUpdate = (stepIndex: number, remaining: number, isActive: boolean, duration?: number) => {
    setTimers(prev => ({
      ...prev,
      [stepIndex]: {
        remaining,
        isActive,
        duration: duration || prev[stepIndex]?.duration || remaining
      }
    }));

    // Update active timers set
    setActiveTimers(prev => {
      const newSet = new Set(prev);
      if (isActive) {
        newSet.add(stepIndex);
      } else {
        newSet.delete(stepIndex);
      }
      return newSet;
    });

    saveProgress();
  };

  const startTimer = (stepIndex: number, duration: number) => {
    handleTimerUpdate(stepIndex, duration, true, duration);
  };

  const pauseTimer = (stepIndex: number) => {
    const timer = timers[stepIndex];
    if (timer) {
      handleTimerUpdate(stepIndex, timer.remaining, false, timer.duration);
    }
  };

  const resetTimer = (stepIndex: number) => {
    const timer = timers[stepIndex];
    if (timer) {
      handleTimerUpdate(stepIndex, timer.duration, false, timer.duration);
    }
  };

  const handleTextToSpeech = (stepIndex: number, text: string) => {
    if (isSpeaking && speechStep === stepIndex) {
      // Stop speaking
      setIsSpeaking(false);
      setSpeechStep(null);
    } else {
      // Start speaking
      setIsSpeaking(true);
      setSpeechStep(stepIndex);
      // TTS implementation would go here
    }
  };

  const handleShare = () => {
    setShowShareModal(true);
  };

  const handleFavorite = () => {
    setIsFavorited(!isFavorited);
    // TODO: Implement favorite functionality
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading recipe...</Text>
      </View>
    );
  }

  if (!recipe) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Recipe not found</Text>
      </View>
    );
  }

  // Check if user has access
  const hasAccess = access?.hasAccess || !recipe.isPremium;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color={colors.text.primary} />
        </TouchableOpacity>
        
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
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Recipe Image */}
        <Image 
          source={{ uri: recipe.image }} 
          style={styles.recipeImage}
          contentFit="cover"
        />

        {/* Recipe Info */}
        <View style={styles.recipeInfo}>
          <View style={styles.titleRow}>
            <Text style={styles.recipeTitle}>{recipe.title}</Text>
            {recipe.isPremium && (
              <View style={styles.premiumBadge}>
                <Crown size={16} color="#FFD700" />
                <Text style={styles.premiumText}>Premium</Text>
              </View>
            )}
          </View>
          
          <Text style={styles.recipeDescription}>{recipe.description}</Text>
          
          <View style={styles.recipeMeta}>
            <View style={styles.metaItem}>
              <Clock size={16} color={colors.text.secondary} />
              <Text style={styles.metaText}>{recipe.prepTime + recipe.cookTime} min</Text>
            </View>
            <View style={styles.metaItem}>
              <Users size={16} color={colors.text.secondary} />
              <Text style={styles.metaText}>{recipe.servings} servings</Text>
            </View>
            <View style={styles.metaItem}>
              <ChefHat size={16} color={colors.text.secondary} />
              <Text style={styles.metaText}>{recipe.difficulty}</Text>
            </View>
          </View>
        </View>

        {hasAccess ? (
          <>
            {/* Text-to-Speech Controls */}
            <RecipeTextToSpeech
              instructions={recipe.instructions}
              currentStep={currentStep}
              onStepChange={handleStepChange}
            />

            {/* Ingredients */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Ingredients</Text>
              {recipe.ingredients.map((ingredient, index) => (
                <View key={index} style={styles.ingredientItem}>
                  <Text style={styles.ingredientText}>
                    {ingredient.amount} {ingredient.unit} {ingredient.name}
                  </Text>
                </View>
              ))}
            </View>

            {/* Instructions with Timers */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Instructions</Text>
              {recipe.instructions.map((instruction, index) => (
                <View key={index} style={styles.instructionContainer}>
                  <View style={[
                    styles.instructionItem,
                    currentStep === index && styles.currentInstruction,
                    completedSteps.includes(index) && styles.completedInstruction
                  ]}>
                    <View style={styles.stepNumber}>
                      <Text style={styles.stepNumberText}>{index + 1}</Text>
                    </View>
                    <View style={styles.instructionContent}>
                      <Text style={styles.instructionText}>{instruction.instruction}</Text>

                      {/* Interactive Controls */}
                      <View style={styles.instructionControls}>
                        {/* Timer Controls */}
                        {instruction.duration && (
                          <View style={styles.timerControls}>
                            <Text style={styles.timerDuration}>
                              {Math.floor(instruction.duration / 60)}:{(instruction.duration % 60).toString().padStart(2, '0')}
                            </Text>
                            <View style={styles.timerButtons}>
                              {!timers[index]?.isActive ? (
                                <TouchableOpacity
                                  style={styles.timerButton}
                                  onPress={() => startTimer(index, instruction.duration)}
                                >
                                  <Play size={16} color={colors.primary} />
                                </TouchableOpacity>
                              ) : (
                                <TouchableOpacity
                                  style={styles.timerButton}
                                  onPress={() => pauseTimer(index)}
                                >
                                  <Pause size={16} color={colors.primary} />
                                </TouchableOpacity>
                              )}
                              <TouchableOpacity
                                style={styles.timerButton}
                                onPress={() => resetTimer(index)}
                              >
                                <RotateCcw size={16} color={colors.text.secondary} />
                              </TouchableOpacity>
                            </View>
                            {timers[index] && (
                              <Text style={styles.timerRemaining}>
                                {Math.floor(timers[index].remaining / 60)}:{(timers[index].remaining % 60).toString().padStart(2, '0')} left
                              </Text>
                            )}
                          </View>
                        )}

                        {/* Text-to-Speech Control */}
                        <TouchableOpacity
                          style={[
                            styles.ttsButton,
                            isSpeaking && speechStep === index && styles.ttsButtonActive
                          ]}
                          onPress={() => handleTextToSpeech(index, instruction.instruction)}
                        >
                          <Volume2 size={16} color={isSpeaking && speechStep === index ? '#FFFFFF' : colors.primary} />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </>
        ) : (
          <View style={styles.accessDenied}>
            <BookOpen size={48} color={colors.text.secondary} />
            <Text style={styles.accessTitle}>Premium Recipe</Text>
            <Text style={styles.accessDescription}>
              This recipe requires a premium subscription or you can use your weekly free recipe access.
            </Text>
            <TouchableOpacity style={styles.accessButton} onPress={showAccessOptions}>
              <Text style={styles.accessButtonText}>Get Access</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Share Modal */}
      <RecipeShareModal
        visible={showShareModal}
        recipe={recipe}
        onClose={() => setShowShareModal(false)}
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
  headerActions: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: 8,
    marginLeft: 8,
  },
  content: {
    flex: 1,
  },
  recipeImage: {
    width: '100%',
    height: 250,
  },
  recipeInfo: {
    padding: 16,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  recipeTitle: {
    ...typography.h2,
    flex: 1,
    marginRight: 12,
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
  recipeDescription: {
    ...typography.body,
    color: colors.text.secondary,
    marginBottom: 16,
    lineHeight: 20,
  },
  recipeMeta: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    ...typography.body,
    marginLeft: 4,
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    ...typography.h3,
    marginBottom: 16,
  },
  ingredientItem: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  ingredientText: {
    ...typography.body,
  },
  instructionContainer: {
    marginBottom: 16,
  },
  instructionItem: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: colors.card,
    borderRadius: 12,
    marginBottom: 8,
  },
  currentInstruction: {
    borderWidth: 2,
    borderColor: colors.primary,
  },
  completedInstruction: {
    backgroundColor: colors.surface,
    opacity: 0.7,
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  stepNumberText: {
    ...typography.body,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  instructionContent: {
    flex: 1,
  },
  instructionText: {
    ...typography.body,
    lineHeight: 20,
    marginBottom: 8,
  },
  instructionControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timerControls: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  timerDuration: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
    marginRight: 8,
  },
  timerButtons: {
    flexDirection: 'row',
    marginRight: 8,
  },
  timerButton: {
    padding: 6,
    marginRight: 4,
    backgroundColor: colors.surface,
    borderRadius: 6,
  },
  timerRemaining: {
    ...typography.caption,
    color: colors.text.secondary,
    fontStyle: 'italic',
  },
  ttsButton: {
    padding: 8,
    backgroundColor: colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  ttsButtonActive: {
    backgroundColor: colors.primary,
  },
  accessDenied: {
    alignItems: 'center',
    padding: 32,
    margin: 16,
    backgroundColor: colors.card,
    borderRadius: 12,
  },
  accessTitle: {
    ...typography.h3,
    marginTop: 16,
    marginBottom: 8,
  },
  accessDescription: {
    ...typography.body,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  accessButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  accessButtonText: {
    ...typography.button,
    color: '#FFFFFF',
  },
});
