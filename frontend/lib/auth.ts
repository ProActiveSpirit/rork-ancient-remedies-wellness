import { supabase } from './supabase';
import { User, UserPreferences } from '@/types';
import * as WebBrowser from 'expo-web-browser';
import { config } from './config';

export interface AuthError {
  message: string;
  status?: number;
}

export interface SignUpData {
  email: string;
  password: string;
  name: string;
}

export interface SignInData {
  email: string;
  password: string;
}

export class AuthService {
  // Sign up with email and password
  static async signUp(data: SignUpData): Promise<{ user: User | null; error: AuthError | null }> {
    try {
      console.log("Signing up user:", data.email);
      // Use Supabase built-in authentication without email verification
      const { data: authData, error } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            name: data.name,
          },
          // Remove emailRedirectTo
        },
      });
      if (error) {
        console.error('Sign up error:', error);
        return { user: null, error: { message: error.message } };
      }
      if (authData.user) {
        // No email confirmation check, just create user profile
        const user = await this.getOrCreateUserProfile(authData.user);
        return { user, error: null };
      }
      return { user: null, error: { message: 'Sign up failed' } };
    } catch (error) {
      console.error('Sign up error:', error);
      return { user: null, error: { message: 'An unexpected error occurred' } };
    }
  }

  // Sign in with email and password
  static async signIn(data: SignInData): Promise<{ user: User | null; error: AuthError | null }> {
    try {
      console.log("Signing in user:", data.email);
      
      const { data: authData, error } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      });

      if (error) {
        console.error('Sign in error:', error);
        return { user: null, error: { message: error.message } };
      }

      if (authData.user) {
        // Check if email is confirmed
        if (!authData.user.email_confirmed_at) {
          return { 
            user: null, 
            error: { 
              message: 'Please verify your email address before signing in.',
              status: 401
            } 
          };
        }

        // Get or create user profile
        const user = await this.getOrCreateUserProfile(authData.user);
        return { user, error: null };
      }

      return { user: null, error: { message: 'Sign in failed' } };
    } catch (error) {
      console.error('Sign in error:', error);
      return { user: null, error: { message: 'An unexpected error occurred' } };
    }
  }

  // Sign in with Google OAuth
  static async signInWithGoogle(): Promise<{ user: User | null; error: AuthError | null }> {
    try {
      const redirectTo = config.urls.redirectTo;

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          },
        },
      });

      if (error) {
        console.error('Google sign in error:', error);
        return { user: null, error: { message: error.message } };
      }

      if (data.url) {
        const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
        
        if (result.type === 'success') {
          const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
          
          if (sessionError) {
            console.error('Session error:', sessionError);
            return { user: null, error: { message: sessionError.message } };
          }

          if (sessionData.session?.user) {
            return await this.handleOAuthUser(sessionData.session.user);
          }
        }
      }

      return { user: null, error: { message: 'Google sign in failed' } };
    } catch (error) {
      console.error('Google sign in error:', error);
      return { user: null, error: { message: 'An unexpected error occurred' } };
    }
  }

  // Sign in with Facebook OAuth
  static async signInWithFacebook(): Promise<{ user: User | null; error: AuthError | null }> {
    try {
      const redirectTo = config.urls.redirectTo;

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'facebook',
        options: {
          redirectTo,
        },
      });

      if (error) {
        console.error('Facebook sign in error:', error);
        return { user: null, error: { message: error.message } };
      }

      if (data.url) {
        const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
        
        if (result.type === 'success') {
          const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
          
          if (sessionError) {
            console.error('Session error:', sessionError);
            return { user: null, error: { message: sessionError.message } };
          }

          if (sessionData.session?.user) {
            return await this.handleOAuthUser(sessionData.session.user);
          }
        }
      }

      return { user: null, error: { message: 'Facebook sign in failed' } };
    } catch (error) {
      console.error('Facebook sign in error:', error);
      return { user: null, error: { message: 'An unexpected error occurred' } };
    }
  }

  // Reset password
  static async resetPassword(email: string): Promise<{ error: AuthError | null }> {
    try {
      console.log("Resetting password for:", email);
      
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${config.urls.redirectTo}/auth/reset-password`,
      });

      if (error) {
        console.error('Reset password error:', error);
        return { error: { message: error.message } };
      }

      return { error: null };
    } catch (error) {
      console.error('Reset password error:', error);
      return { error: { message: 'An unexpected error occurred' } };
    }
  }

  // Update password
  static async updatePassword(newPassword: string): Promise<{ error: AuthError | null }> {
    try {
      console.log("Updating password");
      
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        console.error('Update password error:', error);
        return { error: { message: error.message } };
      }

      return { error: null };
    } catch (error) {
      console.error('Update password error:', error);
      return { error: { message: 'An unexpected error occurred' } };
    }
  }

  // Resend email verification
  static async resendEmailVerification(email: string): Promise<{ error: AuthError | null }> {
    try {
      console.log("Resending email verification for:", email);
      
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: email,
        options: {
          emailRedirectTo: config.urls.redirectTo,
        },
      });

      if (error) {
        console.error('Resend email verification error:', error);
        return { error: { message: error.message } };
      }

      return { error: null };
    } catch (error) {
      console.error('Resend email verification error:', error);
      return { error: { message: 'An unexpected error occurred' } };
    }
  }

  // Check email verification status
  static async checkEmailVerification(): Promise<{ isVerified: boolean; error: AuthError | null }> {
    try {
      const { data: { user }, error } = await supabase.auth.getUser();
      
      if (error) {
        console.error('Check email verification error:', error);
        return { isVerified: false, error: { message: error.message } };
      }

      if (!user) {
        return { isVerified: false, error: { message: 'No user found' } };
      }

      return { isVerified: !!user.email_confirmed_at, error: null };
    } catch (error) {
      console.error('Check email verification error:', error);
      return { isVerified: false, error: { message: 'An unexpected error occurred' } };
    }
  }

  // Sign out
  static async signOut(): Promise<{ error: AuthError | null }> {
    try {
      console.log("🔄 AuthService.signOut called");

      const { error } = await supabase.auth.signOut();

      if (error) {
        console.error('❌ Sign out error:', error);
        return { error: { message: error.message } };
      }

      console.log("✅ AuthService.signOut completed");
      return { error: null };
    } catch (error) {
      console.error('❌ Sign out error:', error);
      return { error: { message: 'An unexpected error occurred' } };
    }
  }

  // Get current session
  static async getCurrentSession(): Promise<{ user: User | null; error: AuthError | null }> {
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (error) {
        console.error('Get session error:', error);
        return { user: null, error: { message: error.message } };
      }

      if (!session?.user) {
        return { user: null, error: null };
      }

      // Get or create user profile
      const user = await this.getOrCreateUserProfile(session.user);
      return { user, error: null };
    } catch (error) {
      console.error('Get session error:', error);
      return { user: null, error: { message: 'An unexpected error occurred' } };
    }
  }

  // Get or create user profile
  private static async getOrCreateUserProfile(authUser: any): Promise<User | null> {
    try {
      // Get user preferences (this will be created if it doesn't exist)
      const { data: preferences, error: preferencesError } = await supabase
        .from('user_preferences')
        .select('*')
        .eq('user_id', authUser.id)
        .single();

      if (preferencesError && preferencesError.code !== 'PGRST116') {
        console.error('Error getting user preferences:', preferencesError);
      }

      // If preferences don't exist, create them
      if (!preferences) {
        const { error: insertError } = await supabase
          .from('user_preferences')
          .insert({
            user_id: authUser.id,
            notifications: true,
            email_updates: false,
            dark_mode: false,
            language: 'en',
            points: 0,
            subscription_status: 'free',
          });

        if (insertError) {
          console.error('Error creating user preferences:', insertError);
        }
      }

      // Return user object using auth.users data
      const user: User = {
        id: authUser.id,
        name: authUser.user_metadata?.name || authUser.user_metadata?.full_name || 'User',
        email: authUser.email,
        points: preferences?.points || 0,
        joinedDate: preferences?.joined_date || new Date().toISOString(),
        subscriptionStatus: preferences?.subscription_status || 'free',
        preferences: preferences ? {
          notifications: preferences.notifications,
          emailUpdates: preferences.email_updates,
          darkMode: preferences.dark_mode,
          language: preferences.language,
        } : {
          notifications: true,
          emailUpdates: false,
          darkMode: false,
          language: 'en',
        },
      };

      return user;
    } catch (error) {
      console.error('Error getting user profile:', error);
      return null;
    }
  }

  // Handle OAuth user
  private static async handleOAuthUser(authUser: any): Promise<{ user: User | null; error: AuthError | null }> {
    try {
      const user = await this.getOrCreateUserProfile(authUser);
      
      if (!user) {
        return { user: null, error: { message: 'Failed to create user profile' } };
      }

      return { user, error: null };
    } catch (error) {
      console.error('Error handling OAuth user:', error);
      return { user: null, error: { message: 'An unexpected error occurred' } };
    }
  }

  // Update user preferences
  static async updatePreferences(userId: string, preferences: Partial<UserPreferences>): Promise<{ error: AuthError | null }> {
    try {
      const updateData: any = {};
      
      if (preferences.notifications !== undefined) updateData.notifications = preferences.notifications;
      if (preferences.emailUpdates !== undefined) updateData.email_updates = preferences.emailUpdates;
      if (preferences.darkMode !== undefined) updateData.dark_mode = preferences.darkMode;
      if (preferences.language !== undefined) updateData.language = preferences.language;

      const { error } = await supabase
        .from('user_preferences')
        .upsert({
          user_id: userId,
          ...updateData,
        });

      if (error) {
        console.error('Error updating preferences:', error);
        return { error: { message: error.message } };
      }

      return { error: null };
    } catch (error) {
      console.error('Error updating preferences:', error);
      return { error: { message: 'An unexpected error occurred' } };
    }
  }

  // Add points to user
  static async addPoints(userId: string, points: number): Promise<{ error: AuthError | null }> {
    try {
      const { error } = await supabase.rpc('add_user_points', {
        user_id: userId,
        points_to_add: points,
      });

      if (error) {
        console.error('Error adding points:', error);
        return { error: { message: error.message } };
      }

      return { error: null };
    } catch (error) {
      console.error('Error adding points:', error);
      return { error: { message: 'An unexpected error occurred' } };
    }
  }

  // Update subscription status
  static async updateSubscriptionStatus(userId: string, status: 'free' | 'premium'): Promise<{ error: AuthError | null }> {
    try {
      const { error } = await supabase
        .from('user_preferences')
        .upsert({
          user_id: userId,
          subscription_status: status,
        });

      if (error) {
        console.error('Error updating subscription status:', error);
        return { error: { message: error.message } };
      }

      return { error: null };
    } catch (error) {
      console.error('Error updating subscription status:', error);
      return { error: { message: 'An unexpected error occurred' } };
    }
  }
} 