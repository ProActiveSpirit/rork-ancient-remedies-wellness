import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL!,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!,
  Platform.OS === 'web'
    ? {} // use default (localStorage)
    : { auth: { storage: AsyncStorage } }
);

export { supabase };

// Database types
export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          name: string;
          avatar_url?: string;
          points: number;
          joined_date: string;
          subscription_status: 'free' | 'premium';
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          name: string;
          avatar_url?: string;
          points?: number;
          joined_date?: string;
          subscription_status?: 'free' | 'premium';
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          name?: string;
          avatar_url?: string;
          points?: number;
          joined_date?: string;
          subscription_status?: 'free' | 'premium';
          created_at?: string;
          updated_at?: string;
        };
      };
      user_preferences: {
        Row: {
          id: string;
          user_id: string;
          notifications: boolean;
          email_updates: boolean;
          dark_mode: boolean;
          language: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          notifications?: boolean;
          email_updates?: boolean;
          dark_mode?: boolean;
          language?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          notifications?: boolean;
          email_updates?: boolean;
          dark_mode?: boolean;
          language?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      health_profiles: {
        Row: {
          id: string;
          user_id: string;
          age?: number;
          gender?: string;
          height?: number;
          weight?: number;
          health_goals: string[];
          dietary_restrictions: string[];
          allergies: string[];
          health_concerns: string[];
          activity_level?: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
          sleep_quality?: 'poor' | 'fair' | 'good' | 'excellent';
          stress_level?: 'low' | 'moderate' | 'high';
          completed_at: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          age?: number;
          gender?: string;
          height?: number;
          weight?: number;
          health_goals?: string[];
          dietary_restrictions?: string[];
          allergies?: string[];
          health_concerns?: string[];
          activity_level?: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
          sleep_quality?: 'poor' | 'fair' | 'good' | 'excellent';
          stress_level?: 'low' | 'moderate' | 'high';
          completed_at?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          age?: number;
          gender?: string;
          height?: number;
          weight?: number;
          health_goals?: string[];
          dietary_restrictions?: string[];
          allergies?: string[];
          health_concerns?: string[];
          activity_level?: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
          sleep_quality?: 'poor' | 'fair' | 'good' | 'excellent';
          stress_level?: 'low' | 'moderate' | 'high';
          completed_at?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      remedy_logs: {
        Row: {
          id: string;
          user_id: string;
          remedy_id: string;
          remedy_type: 'recipe' | 'supplement' | 'practice';
          date: string;
          notes?: string;
          rating?: number;
          symptoms: string[];
          effectiveness?: 'poor' | 'fair' | 'good' | 'excellent';
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          remedy_id: string;
          remedy_type: 'recipe' | 'supplement' | 'practice';
          date?: string;
          notes?: string;
          rating?: number;
          symptoms?: string[];
          effectiveness?: 'poor' | 'fair' | 'good' | 'excellent';
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          remedy_id?: string;
          remedy_type?: 'recipe' | 'supplement' | 'practice';
          date?: string;
          notes?: string;
          rating?: number;
          symptoms?: string[];
          effectiveness?: 'poor' | 'fair' | 'good' | 'excellent';
          created_at?: string;
          updated_at?: string;
        };
      };
      ai_conversations: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      ai_messages: {
        Row: {
          id: string;
          conversation_id: string;
          role: 'user' | 'assistant' | 'system';
          content: string;
          timestamp: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          conversation_id: string;
          role: 'user' | 'assistant' | 'system';
          content: string;
          timestamp?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          conversation_id?: string;
          role?: 'user' | 'assistant' | 'system';
          content?: string;
          timestamp?: string;
          created_at?: string;
        };
      };
    };
  };
}; 