import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { Calendar, Crown, Clock } from 'lucide-react-native';
import colors from '@/constants/colors';
import typography from '@/constants/typography';
import { useUserStore } from '@/hooks/useUserStore';
import { recipeService } from '@/lib/recipeService';

interface WeeklyFreeRecipeTrackerProps {
  onUpgradePress?: () => void;
  style?: any;
}

export default function WeeklyFreeRecipeTracker({
  onUpgradePress,
  style
}: WeeklyFreeRecipeTrackerProps) {
  const { user } = useUserStore();
  const [weeklyFreeUsed, setWeeklyFreeUsed] = useState(false);
  const [daysUntilReset, setDaysUntilReset] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      checkWeeklyFreeStatus();
    }
  }, [user]);

  const checkWeeklyFreeStatus = async () => {
    if (!user) return;

    try {
      setLoading(true);
      
      // Check if user has used their weekly free recipe
      const weeklyFreeRecipe = await recipeService.getWeeklyFreeRecipe(user.id);
      setWeeklyFreeUsed(!!weeklyFreeRecipe);
      
      // Calculate days until reset (assuming weekly reset on Sundays)
      const now = new Date();
      const dayOfWeek = now.getDay(); // 0 = Sunday, 1 = Monday, etc.
      const daysUntilSunday = dayOfWeek === 0 ? 7 : 7 - dayOfWeek;
      setDaysUntilReset(daysUntilSunday);
      
    } catch (error) {
      console.error('Error checking weekly free status:', error);
    } finally {
      setLoading(false);
    }
  };

  const isPremiumUser = user?.subscriptionStatus === 'premium';

  if (loading || isPremiumUser) {
    return null; // Don't show for premium users or while loading
  }

  return (
    <View style={[styles.container, style]}>
      <View style={styles.header}>
        <Calendar size={20} color={colors.primary} />
        <Text style={styles.title}>Weekly Free Recipe</Text>
      </View>
      
      <View style={styles.content}>
        {weeklyFreeUsed ? (
          <View style={styles.usedContainer}>
            <Text style={styles.usedText}>
              You've used your free recipe this week
            </Text>
            <View style={styles.resetInfo}>
              <Clock size={14} color={colors.text.secondary} />
              <Text style={styles.resetText}>
                Resets in {daysUntilReset} day{daysUntilReset !== 1 ? 's' : ''}
              </Text>
            </View>
          </View>
        ) : (
          <View style={styles.availableContainer}>
            <Text style={styles.availableText}>
              You have 1 free premium recipe this week
            </Text>
            <Text style={styles.availableSubtext}>
              Choose wisely or upgrade for unlimited access
            </Text>
          </View>
        )}
        
        {onUpgradePress && (
          <TouchableOpacity style={styles.upgradeButton} onPress={onUpgradePress}>
            <Crown size={16} color="#FFFFFF" />
            <Text style={styles.upgradeButtonText}>
              Upgrade to Premium
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    ...typography.h4,
    marginLeft: 8,
  },
  content: {
    gap: 12,
  },
  usedContainer: {
    alignItems: 'center',
  },
  usedText: {
    ...typography.body,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: 8,
  },
  resetInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  resetText: {
    ...typography.caption,
    color: colors.text.secondary,
    marginLeft: 4,
  },
  availableContainer: {
    alignItems: 'center',
  },
  availableText: {
    ...typography.body,
    color: colors.primary,
    textAlign: 'center',
    fontWeight: '600',
    marginBottom: 4,
  },
  availableSubtext: {
    ...typography.caption,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  upgradeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.secondary,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  upgradeButtonText: {
    ...typography.button,
    color: '#FFFFFF',
    marginLeft: 6,
    fontSize: 14,
  },
});
