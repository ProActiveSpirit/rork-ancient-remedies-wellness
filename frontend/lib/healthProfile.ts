import { supabase } from './supabase';
import { HealthProfile } from '@/types';

export interface HealthProfileData {
  after_meals?: string;
  age?: string;
  gender?: string;
  health_concerns?: string[];
  ingredient_types?: string;
  lifestyle?: string;
  motivation?: string;
  prep_time?: string;
  remedies_before?: string;
  symptoms_often?: string[];
  wake_feeling?: string;
}

export class HealthProfileService {
  // Create or update health profile
  static async saveHealthProfile(
    userId: string, 
    profileData: HealthProfileData
  ): Promise<{ profile: HealthProfile | null; error: string | null }> {
    try {
      // Check if profile already exists
      const { data: existingProfile } = await supabase
        .from('health_profiles')
        .select('id')
        .eq('user_id', userId)
        .single();

      const profilePayload = {
        after_meals: profileData.after_meals,
        age: profileData.age,
        gender: profileData.gender,
        health_concerns: profileData.health_concerns,
        ingredient_types: profileData.ingredient_types,
        lifestyle: profileData.lifestyle,
        motivation: profileData.motivation,
        prep_time: profileData.prep_time,
        remedies_before: profileData.remedies_before,
        symptoms_often: profileData.symptoms_often,
        wake_feeling: profileData.wake_feeling,
        user_id: userId,
        completed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      let result;

      if (existingProfile) {
        // Update existing profile
        const { data, error } = await supabase
          .from('health_profiles')
          .update(profilePayload)
          .eq('user_id', userId)
          .select()
          .single();

        if (error) {
          return { profile: null, error: error.message };
        }

        result = data;
      } else {
        // Create new profile
        const { data, error } = await supabase
          .from('health_profiles')
          .insert(profilePayload)
          .select()
          .single();

        if (error) {
          return { profile: null, error: error.message };
        }

        result = data;
      }

      const profile: HealthProfile = {
        id: result.id,
        userId: result.user_id,
        after_meals: result.after_meals,
        age: result.age,
        gender: result.gender,
        health_concerns: result.health_concerns,
        ingredient_types: result.ingredient_types,
        lifestyle: result.lifestyle,
        motivation: result.motivation,
        prep_time: result.prep_time,
        remedies_before: result.remedies_before,
        symptoms_often: result.symptoms_often,
        wake_feeling: result.wake_feeling,
        completedAt: result.completed_at,
        createdAt: result.created_at,
        updatedAt: result.updated_at,
      };

      return { profile, error: null };
    } catch (error) {
      return { profile: null, error: 'An unexpected error occurred' };
    }
  }

  // Get health profile by user ID
  static async getHealthProfile(userId: string): Promise<{ profile: HealthProfile | null; error: string | null }> {
    try {
      const { data, error } = await supabase
        .from('health_profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          // No profile found
          return { profile: null, error: null };
        }
        return { profile: null, error: error.message };
      }

      const profile: HealthProfile = {
        id: data.id,
        userId: data.user_id,
        after_meals: data.after_meals,
        age: data.age,
        gender: data.gender,
        health_concerns: data.health_concerns,
        ingredient_types: data.ingredient_types,
        lifestyle: data.lifestyle,
        motivation: data.motivation,
        prep_time: data.prep_time,
        remedies_before: data.remedies_before,
        symptoms_often: data.symptoms_often,
        wake_feeling: data.wake_feeling,
        completedAt: data.completed_at,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
      };

      return { profile, error: null };
    } catch (error) {
      return { profile: null, error: 'An unexpected error occurred' };
    }
  }

  // Delete health profile
  static async deleteHealthProfile(userId: string): Promise<{ error: string | null }> {
    try {
      const { error } = await supabase
        .from('health_profiles')
        .delete()
        .eq('user_id', userId);

      return { error: error ? error.message : null };
    } catch (error) {
      return { error: 'An unexpected error occurred' };
    }
  }

  // Check if health profile is completed
  static async isProfileCompleted(userId: string): Promise<{ isCompleted: boolean; error: string | null }> {
    try {
      const { data, error } = await supabase
        .from('health_profiles')
        .select('completed_at')
        .eq('user_id', userId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          // No profile found
          return { isCompleted: false, error: null };
        }
        return { isCompleted: false, error: error.message };
      }

      return { isCompleted: !!data.completed_at, error: null };
    } catch (error) {
      return { isCompleted: false, error: 'An unexpected error occurred' };
    }
  }
} 