import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { HealthProfile } from '@/types';
import { HealthProfileService, HealthProfileData } from '@/lib/healthProfile';
import { useUserStore } from './useUserStore';

interface HealthProfileState {
  profile: HealthProfile | null;
  isCompleted: boolean;
  isLoading: boolean;
  error: string | null;
  currentStep: number;
  answers: Record<string, any>;
  setProfile: (profile: HealthProfile) => void;
  resetProfile: () => void;
  setCurrentStep: (step: number) => void;
  setAnswer: (questionId: string, answer: any) => void;
  completeProfile: () => Promise<{ success: boolean; error?: string }>;
  loadProfile: () => Promise<void>;
  clearError: () => void;
}

export const useHealthProfile = create<HealthProfileState>()(
  persist(
    (set, get) => ({
      profile: null,
      isCompleted: false,
      isLoading: false,
      error: null,
      currentStep: 0,
      answers: {},
      
      setProfile: (profile) => set({ profile, isCompleted: true }),
      
      resetProfile: () => set({ 
        profile: null, 
        isCompleted: false, 
        currentStep: 0, 
        answers: {},
        error: null
      }),
      
      setCurrentStep: (step) => set({ currentStep: step }),
      
      setAnswer: (questionId, answer) => {
        const currentAnswers = get().answers;
        set({ 
          answers: { 
            ...currentAnswers, 
            [questionId]: answer 
          } 
        });
      },
      
      completeProfile: async () => {
        const answers = get().answers;
        const { user } = useUserStore.getState();
        
        if (!user) {
          return { success: false, error: 'User not authenticated' };
        }

        set({ isLoading: true, error: null });

        try {
          const profileData: HealthProfileData = {
            age: answers.age,
            gender: answers.gender,
            health_concerns: answers.health_concerns || [],
            ingredient_types: answers.ingredient_types,
            lifestyle: answers.lifestyle,
            motivation: answers.motivation,
            prep_time: answers.prep_time,
            remedies_before: answers.remedies_before,
            symptoms_often: answers.symptoms_often || [],
            wake_feeling: answers.wake_feeling,
          };
          const { profile, error } = await HealthProfileService.saveHealthProfile(user.id, profileData);
          
          if (error) {
            set({ error, isLoading: false });
            return { success: false, error };
          }

          if (profile) {
            set({ 
              profile,
              isCompleted: true,
              isLoading: false,
              error: null
            });
            return { success: true };
          }

          set({ isLoading: false });
          return { success: false, error: 'Failed to save profile' };
        } catch (error) {
          const errorMessage = 'An unexpected error occurred';
          set({ error: errorMessage, isLoading: false });
          return { success: false, error: errorMessage };
        }
      },

      loadProfile: async () => {
        const { user } = useUserStore.getState();
        
        if (!user) {
          set({ profile: null, isCompleted: false });
          return;
        }

        set({ isLoading: true, error: null });

        try {
          const { profile, error } = await HealthProfileService.getHealthProfile(user.id);
          
          if (error) {
            set({ error, isLoading: false });
            return;
          }

          if (profile) {
            set({ 
              profile, 
              isCompleted: true,
              isLoading: false,
              error: null
            });
          } else {
            set({ 
              profile: null, 
              isCompleted: false,
              isLoading: false,
              error: null
            });
          }
        } catch (error) {
          set({ 
            error: 'Failed to load profile',
            isLoading: false 
          });
        }
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'health-profile-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        profile: state.profile,
        isCompleted: state.isCompleted,
        currentStep: state.currentStep,
        answers: state.answers,
      }),
    }
  )
);