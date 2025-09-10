import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import colors from '@/constants/colors';
import typography from '@/constants/typography';
import Button from '@/components/Button';
import Input from '@/components/Input';
import { useUserStore } from '@/hooks/useUserStore';

const { width, height } = Dimensions.get('window');

export default function ForgotPasswordScreen() {
  const { resetPassword, isLoading, error, clearError } = useUserStore();
  const [email, setEmail] = useState('');
  const [emailSent, setEmailSent] = useState(false);
  const [errors, setErrors] = useState<{ email?: string }>({});

  const validateForm = () => {
    const newErrors: { email?: string } = {};

    if (!email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Please enter a valid email';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleResetPassword = async () => {
    if (!validateForm()) return;

    clearError();
    const result = await resetPassword(email);
    
    if (result.success) {
      setEmailSent(true);
    } else {
      Alert.alert('Error', result.error || 'Failed to send reset email. Please try again.');
    }
  };

  const handleResendEmail = async () => {
    clearError();
    const result = await resetPassword(email);
    
    if (result.success) {
      Alert.alert('Success', 'Reset email sent again!');
    } else {
      Alert.alert('Error', result.error || 'Failed to send reset email. Please try again.');
    }
  };

  if (emailSent) {
    return (
      <KeyboardAvoidingView 
        style={styles.container} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <LinearGradient
          colors={[colors.surface, colors.background]}
          style={styles.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <ScrollView 
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Header */}
            <View style={styles.header}>
              <TouchableOpacity 
                style={styles.backButton}
                onPress={() => router.back()}
              >
                <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
              </TouchableOpacity>
              
              <View style={styles.logoContainer}>
                <View style={styles.logoCircle}>
                  <Ionicons name="leaf" size={32} color={colors.primary} />
                </View>
              </View>
            </View>

            {/* Success Content */}
            <View style={styles.successContainer}>
              <View style={styles.successIcon}>
                <Ionicons name="checkmark-circle" size={64} color={colors.primary} />
              </View>
              
              <Text style={styles.successTitle}>Check Your Email</Text>
              <Text style={styles.successSubtitle}>
                We've sent a password reset link to:
              </Text>
              <Text style={styles.emailText}>{email}</Text>
              
              <Text style={styles.instructionsText}>
                Click the link in the email to reset your password. The link will expire in 1 hour.
              </Text>

              <View style={styles.actionButtons}>
                <Button
                  title="Resend Email"
                  onPress={handleResendEmail}
                  loading={isLoading}
                  style={styles.resendButton}
                  variant="outline"
                />
                
                <Button
                  title="Back to Sign In"
                  onPress={() => router.push('/auth/signin')}
                  style={styles.backToSignInButton}
                />
              </View>
            </View>
          </ScrollView>
        </LinearGradient>
      </KeyboardAvoidingView>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <LinearGradient
        colors={[colors.surface, colors.background]}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity 
              style={styles.backButton}
              onPress={() => router.back()}
            >
              <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
            </TouchableOpacity>
            
            <View style={styles.logoContainer}>
              <View style={styles.logoCircle}>
                <Ionicons name="leaf" size={32} color={colors.primary} />
              </View>
            </View>
          </View>

          {/* Content */}
          <View style={styles.contentContainer}>
            <View style={styles.iconContainer}>
              <Ionicons name="lock-open" size={64} color={colors.primary} />
            </View>
            
            <Text style={styles.title}>Forgot Password?</Text>
            <Text style={styles.subtitle}>
              No worries! Enter your email address and we'll send you a link to reset your password.
            </Text>

            {/* Form */}
            <View style={styles.formContainer}>
              <Input
                label="Email Address"
                placeholder="Enter your email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                leftIcon={<Ionicons name="mail-outline" size={20} color={colors.text.secondary} />}
                error={errors.email}
              />

              <Button
                title="Send Reset Link"
                onPress={handleResetPassword}
                loading={isLoading}
                style={styles.resetButton}
              />
            </View>

            {/* Back to Sign In */}
            <View style={styles.backToSignInContainer}>
              <Text style={styles.backToSignInText}>Remember your password? </Text>
              <TouchableOpacity onPress={() => router.push('/auth/signin')}>
                <Text style={styles.backToSignInLink}>Sign In</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 40,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
  },
  logoContainer: {
    flex: 1,
    alignItems: 'center',
  },
  logoCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 12,
    elevation: 5,
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainer: {
    marginBottom: 32,
  },
  title: {
    ...typography.h1,
    textAlign: 'center',
    marginBottom: 16,
  },
  subtitle: {
    ...typography.body,
    textAlign: 'center',
    color: colors.text.secondary,
    marginBottom: 40,
    paddingHorizontal: 20,
  },
  formContainer: {
    width: '100%',
    marginBottom: 32,
  },
  resetButton: {
    marginTop: 24,
  },
  backToSignInContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backToSignInText: {
    ...typography.bodySmall,
    color: colors.text.secondary,
  },
  backToSignInLink: {
    ...typography.bodySmall,
    color: colors.primary,
    fontWeight: '600',
  },
  // Success state styles
  successContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  successIcon: {
    marginBottom: 32,
  },
  successTitle: {
    ...typography.h1,
    textAlign: 'center',
    marginBottom: 16,
  },
  successSubtitle: {
    ...typography.body,
    textAlign: 'center',
    color: colors.text.secondary,
    marginBottom: 8,
  },
  emailText: {
    ...typography.body,
    textAlign: 'center',
    color: colors.primary,
    fontWeight: '600',
    marginBottom: 24,
  },
  instructionsText: {
    ...typography.bodySmall,
    textAlign: 'center',
    color: colors.text.secondary,
    marginBottom: 40,
    lineHeight: 20,
  },
  actionButtons: {
    width: '100%',
    gap: 16,
  },
  resendButton: {
    marginBottom: 8,
  },
  backToSignInButton: {
    marginTop: 8,
  },
}); 