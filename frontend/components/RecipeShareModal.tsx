import React, { useState } from 'react';
import { StyleSheet, View, Text, Modal, TouchableOpacity, ScrollView, Alert, Share } from 'react-native';
import { Image } from 'expo-image';
import { X, Share2, Instagram, Facebook, Twitter, MessageCircle, Link, Copy } from 'lucide-react-native';
import colors from '@/constants/colors';
import typography from '@/constants/typography';
import { Recipe } from '@/types';
import { recipeService } from '@/lib/recipeService';
import * as Clipboard from 'expo-clipboard';

interface RecipeShareModalProps {
  visible: boolean;
  recipe: Recipe | null;
  onClose: () => void;
}

export default function RecipeShareModal({
  visible,
  recipe,
  onClose
}: RecipeShareModalProps) {
  const [isSharing, setIsSharing] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);

  if (!recipe) return null;

  const shareOptions = [
    {
      id: 'instagram',
      name: 'Instagram',
      icon: <Instagram size={24} color="#E4405F" />,
      color: '#E4405F'
    },
    {
      id: 'facebook',
      name: 'Facebook',
      icon: <Facebook size={24} color="#1877F2" />,
      color: '#1877F2'
    },
    {
      id: 'twitter',
      name: 'Twitter',
      icon: <Twitter size={24} color="#1DA1F2" />,
      color: '#1DA1F2'
    },
    {
      id: 'whatsapp',
      name: 'WhatsApp',
      icon: <MessageCircle size={24} color="#25D366" />,
      color: '#25D366'
    },
    {
      id: 'link',
      name: 'Copy Link',
      icon: <Link size={24} color={colors.primary} />,
      color: colors.primary
    }
  ];

  const generateShareContent = (platform: string) => {
    const baseText = `Check out this amazing recipe: ${recipe.title}`;
    const hashtags = recipe.tags.map(tag => `#${tag.replace(/\s+/g, '')}`).join(' ');
    const cookingTime = recipe.prepTime + recipe.cookTime;
    
    switch (platform) {
      case 'instagram':
        return {
          text: `${baseText}\n\n🍽️ Prep: ${recipe.prepTime}min | Cook: ${recipe.cookTime}min\n👥 Serves: ${recipe.servings}\n\n${hashtags} #AncientRemedies #HealthyEating #Recipe`,
          url: shareUrl || `https://ancientremedies.app/recipe/${recipe.id}`
        };
      case 'facebook':
        return {
          text: `${baseText}\n\nPrep time: ${recipe.prepTime} minutes\nCook time: ${recipe.cookTime} minutes\nServes: ${recipe.servings}\n\n${recipe.description}`,
          url: shareUrl || `https://ancientremedies.app/recipe/${recipe.id}`
        };
      case 'twitter':
        return {
          text: `${baseText} 🍽️\n\n⏱️ ${cookingTime}min total | 👥 Serves ${recipe.servings}\n\n${hashtags.slice(0, 3)} #Recipe`,
          url: shareUrl || `https://ancientremedies.app/recipe/${recipe.id}`
        };
      case 'whatsapp':
        return {
          text: `${baseText}\n\n🍽️ Total time: ${cookingTime} minutes\n👥 Serves: ${recipe.servings}\n\n${recipe.description}\n\nTry it here: ${shareUrl || `https://ancientremedies.app/recipe/${recipe.id}`}`,
          url: shareUrl || `https://ancientremedies.app/recipe/${recipe.id}`
        };
      default:
        return {
          text: baseText,
          url: shareUrl || `https://ancientremedies.app/recipe/${recipe.id}`
        };
    }
  };

  const handleShare = async (platform: string) => {
    setIsSharing(true);
    
    try {
      // Generate shareable link if not already created
      if (!shareUrl) {
        const result = await recipeService.createRecipeShare(recipe.id, platform);
        if (result.success && result.shareUrl) {
          setShareUrl(result.shareUrl);
        }
      }

      const shareContent = generateShareContent(platform);

      if (platform === 'link') {
        // Copy link to clipboard
        await Clipboard.setStringAsync(shareContent.url);
        Alert.alert('Link Copied!', 'The recipe link has been copied to your clipboard.');
      } else {
        // Use native share functionality
        const shareOptions = {
          message: shareContent.text,
          url: shareContent.url,
          title: recipe.title
        };

        const result = await Share.share(shareOptions);
        
        if (result.action === Share.sharedAction) {
          Alert.alert('Shared!', 'Recipe shared successfully.');
        }
      }
    } catch (error) {
      console.error('Error sharing recipe:', error);
      Alert.alert('Share Failed', 'Unable to share the recipe. Please try again.');
    } finally {
      setIsSharing(false);
    }
  };

  const handleCopyRecipe = async () => {
    try {
      const recipeText = `${recipe.title}\n\nIngredients:\n${recipe.ingredients.map(ing => `• ${ing.amount} ${ing.unit} ${ing.name}`).join('\n')}\n\nInstructions:\n${recipe.instructions.map((inst, index) => `${index + 1}. ${inst.instruction}`).join('\n')}\n\nPrep: ${recipe.prepTime}min | Cook: ${recipe.cookTime}min | Serves: ${recipe.servings}`;
      
      await Clipboard.setStringAsync(recipeText);
      Alert.alert('Recipe Copied!', 'The full recipe has been copied to your clipboard.');
    } catch (error) {
      Alert.alert('Copy Failed', 'Unable to copy the recipe.');
    }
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
          <Text style={styles.headerTitle}>Share Recipe</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <X size={24} color={colors.text.primary} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Recipe Preview */}
          <View style={styles.recipePreview}>
            <Image 
              source={{ uri: recipe.image }} 
              style={styles.recipeImage}
              contentFit="cover"
            />
            <View style={styles.recipeInfo}>
              <Text style={styles.recipeTitle} numberOfLines={2}>
                {recipe.title}
              </Text>
              <Text style={styles.recipeDescription} numberOfLines={2}>
                {recipe.description}
              </Text>
              
              <View style={styles.recipeMeta}>
                <View style={styles.metaItem}>
                  <Text style={styles.metaLabel}>Prep</Text>
                  <Text style={styles.metaValue}>{recipe.prepTime}min</Text>
                </View>
                <View style={styles.metaItem}>
                  <Text style={styles.metaLabel}>Cook</Text>
                  <Text style={styles.metaValue}>{recipe.cookTime}min</Text>
                </View>
                <View style={styles.metaItem}>
                  <Text style={styles.metaLabel}>Serves</Text>
                  <Text style={styles.metaValue}>{recipe.servings}</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Share Options */}
          <View style={styles.shareSection}>
            <Text style={styles.sectionTitle}>Share to Social Media</Text>
            <View style={styles.shareGrid}>
              {shareOptions.map((option) => (
                <TouchableOpacity
                  key={option.id}
                  style={styles.shareOption}
                  onPress={() => handleShare(option.id)}
                  disabled={isSharing}
                >
                  <View style={[styles.shareIcon, { backgroundColor: `${option.color}15` }]}>
                    {option.icon}
                  </View>
                  <Text style={styles.shareLabel}>{option.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Additional Options */}
          <View style={styles.additionalSection}>
            <Text style={styles.sectionTitle}>More Options</Text>
            
            <TouchableOpacity style={styles.additionalOption} onPress={handleCopyRecipe}>
              <Copy size={20} color={colors.primary} />
              <Text style={styles.additionalText}>Copy Full Recipe</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.additionalOption} 
              onPress={() => handleShare('native')}
            >
              <Share2 size={20} color={colors.primary} />
              <Text style={styles.additionalText}>More Sharing Options</Text>
            </TouchableOpacity>
          </View>

          {/* Share Preview */}
          {shareUrl && (
            <View style={styles.previewSection}>
              <Text style={styles.sectionTitle}>Share Link</Text>
              <View style={styles.linkPreview}>
                <Text style={styles.linkText} numberOfLines={1}>
                  {shareUrl}
                </Text>
                <TouchableOpacity 
                  style={styles.copyButton}
                  onPress={() => handleShare('link')}
                >
                  <Copy size={16} color={colors.primary} />
                </TouchableOpacity>
              </View>
            </View>
          )}
        </ScrollView>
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
  recipePreview: {
    flexDirection: 'row',
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  recipeImage: {
    width: 100,
    height: 100,
    borderRadius: 8,
  },
  recipeInfo: {
    flex: 1,
    marginLeft: 16,
  },
  recipeTitle: {
    ...typography.h4,
    marginBottom: 4,
  },
  recipeDescription: {
    ...typography.body,
    color: colors.text.secondary,
    marginBottom: 12,
    lineHeight: 18,
  },
  recipeMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metaItem: {
    alignItems: 'center',
  },
  metaLabel: {
    ...typography.caption,
    color: colors.text.secondary,
    fontSize: 10,
  },
  metaValue: {
    ...typography.body,
    fontWeight: '600',
    marginTop: 2,
  },
  shareSection: {
    paddingVertical: 20,
  },
  sectionTitle: {
    ...typography.h4,
    marginBottom: 16,
  },
  shareGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  shareOption: {
    width: '18%',
    alignItems: 'center',
    marginBottom: 16,
  },
  shareIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  shareLabel: {
    ...typography.caption,
    textAlign: 'center',
    fontSize: 10,
  },
  additionalSection: {
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  additionalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: colors.surface,
    borderRadius: 8,
    marginBottom: 8,
  },
  additionalText: {
    ...typography.body,
    marginLeft: 12,
  },
  previewSection: {
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  linkPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  linkText: {
    ...typography.body,
    flex: 1,
    color: colors.text.secondary,
  },
  copyButton: {
    padding: 8,
  },
});
