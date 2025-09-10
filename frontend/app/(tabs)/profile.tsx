import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, Switch, TextInput, Image, FlatList, Modal, Pressable, Dimensions, StatusBar, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Settings, Award, Clock, Heart, LogOut, ChevronRight, Pencil, Camera, Check, CheckCircle, Star, Download, Bell, Globe, HelpCircle, Moon, Sun, XCircle, Crown, Shield, Zap, Users, Gift, TestTube } from 'lucide-react-native';
import colors from '@/constants/colors';
import typography from '@/constants/typography';
import Card from '@/components/Card';
import Avatar from '@/components/Avatar';
import { useUserStore } from '@/hooks/useUserStore';
import { useHealthProfile } from '@/hooks/useHealthProfile';
import * as ImagePicker from 'expo-image-picker';
import ProgressBar from '@/components/ProgressBar';
import { LinearGradient } from 'expo-linear-gradient';
import { AuthService } from '@/lib/auth';
import StripePayment from '@/components/StripePayment';
import TestingDashboard from '@/components/TestingDashboard';
import AuthPerformanceMonitor from '@/components/AuthPerformanceMonitor';
import { STRIPE_CONFIG } from '@/constants/stripe';
import { useAlert } from '@/contexts/AlertContext';
import { useAlertMigration } from '@/hooks/useAlertMigration';

const { width } = Dimensions.get('window');
const CARD_MAX_WIDTH = 340;
const CARD_GAP = 12;
const CARD_SIDE_PADDING = 12;
const CARD_WIDTH = Math.min(0.45 * width, CARD_MAX_WIDTH);
const CARD_MIN_HEIGHT = 500;

export default function ProfileScreen() {
  const router = useRouter();
  const searchParams = useLocalSearchParams();
  const { user, signOut, setUser } = useUserStore();
  const { showSuccess, showError, showInfo } = useAlert();

  // Enable Alert.alert migration to custom alerts
  useAlertMigration();
  const { profile, isCompleted } = useHealthProfile();
  const [editMode, setEditMode] = React.useState(false);
  const [editName, setEditName] = React.useState(user?.name || '');
  const [editEmail, setEditEmail] = React.useState(user?.email || '');
  const [editAvatar, setEditAvatar] = React.useState<string | undefined>(user?.avatar);
  const [isUpdatingTrial, setIsUpdatingTrial] = useState(false);
  const [isUpdatingPurchase, setIsUpdatingPurchase] = useState(false);
  const [showStripePayment, setShowStripePayment] = useState(false);
  const [showTestingDashboard, setShowTestingDashboard] = useState(false);
  const [showAuthMonitor, setShowAuthMonitor] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  // Handle payment success/cancel from Stripe redirect
  useEffect(() => {
    if (searchParams.payment === 'success') {
      console.log('🎉 Payment successful!', searchParams.session_id);
      showSuccess(
        'Payment Successful! 🎉',
        'Welcome to Premium! Your subscription is now active.',
        [
          {
            text: 'Great!',
            onPress: () => {
              // Update user to premium status
              if (user) {
                setUser({
                  ...user,
                  subscriptionStatus: 'premium'
                });
              }
              // Clear URL parameters
              router.replace('/profile');
            }
          }
        ]
      );
    } else if (searchParams.payment === 'cancelled') {
      console.log('❌ Payment cancelled');
      Alert.alert(
        'Payment Cancelled',
        'Your payment was cancelled. You can try again anytime.',
        [
          {
            text: 'OK',
            onPress: () => {
              // Clear URL parameters
              router.replace('/profile');
            }
          }
        ]
      );
    }
  }, [searchParams.payment, searchParams.session_id, user, setUser, router]);
  
  const handleEditProfile = () => setEditMode(true);
  const handleSaveProfile = () => {
    if (user) {
      useUserStore.getState().setUser({
        ...user,
        name: editName,
        email: editEmail,
        avatar: editAvatar,
      });
    }
    setEditMode(false);
  };

  const handleHealthProfile = () => {
    if (isCompleted) {
      // TODO: Create health profile view screen
      console.log('View health profile');
    } else {
      router.push('/onboarding');
    }
  };

  const handleRemedyLog = () => {
    router.push('/remedy-log');
  };

  const handleSubscription = () => {
    // TODO: Create subscription screen
    console.log('Navigate to subscription');
  };

  const handleReferrals = () => {
    // TODO: Create referrals screen
    console.log('Navigate to referrals');
  };

  const handleLogout = async () => {
    await signOut();
    // Small delay to ensure sign out state is fully processed
    await new Promise(resolve => setTimeout(resolve, 100));
    router.replace('/auth/signin');
  };

  const toggleNotifications = (value: boolean) => {
    // Handle notifications toggle
    console.log('Notifications:', value);
  };

  const handleNotifications = () => {
    router.push('/settings/notifications');
  };

  const handleDarkMode = () => {
    router.push('/settings/dark-mode');
  };

  const handleFontSize = () => {
    router.push('/settings/font-size');
  };

  const handleRegionLanguage = () => {
    router.push('/settings/region-language');
  };

  const handleHelpSupport = () => {
    router.push('/settings/help-support');
  };

  const handleSignOut = async () => {
    // Prevent multiple simultaneous sign out attempts
    if (isSigningOut) return;

    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            if (isSigningOut) return; // Double check to prevent multiple calls

            setIsSigningOut(true);
            try {
              console.log('🔄 Starting sign out process...');
              await signOut();
              console.log('✅ Sign out completed, waiting before navigation...');
              // Small delay to ensure sign out state is fully processed
              await new Promise(resolve => setTimeout(resolve, 100));
              console.log('🔄 Navigating to sign in page...');
              // Navigate to sign in page after successful sign out
              router.replace('/auth/signin');
              console.log('✅ Navigation to sign in page completed');
            } catch (error) {
              Alert.alert('Error', 'Failed to sign out. Please try again.');
            } finally {
              setIsSigningOut(false);
            }
          }
        }
      ]
    );
  };

  // Add avatar picker handler
  const handlePickAvatar = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled && result.assets && result.assets.length > 0) {
      setEditAvatar(result.assets[0].uri);
    }
  };

  const healthGoals = ['Sleep', 'Joint Pain', 'Immunity'];
  const activeGoals = 3;
  const totalGoals = 5;
  const savedRemedies = [
    { id: 1, name: 'Lavender & Lemon Balm Sleep Tonic', emoji: '🌿', image: null },
    { id: 2, name: 'Cinnamon & Green Tea Immunity Latte', emoji: '🍵', image: null },
    { id: 3, name: 'Lemon-Ginger Appetite Control Drink', emoji: '🍋', image: null },
  ];
  const reminders = [
    { id: 1, time: '7:00 AM', label: 'Lemon-Ginger Shot', icon: '☀️' },
    { id: 2, time: '9:00 PM', label: 'Tart Cherry Tea', icon: '🌙' },
  ];
  const orders = [
    { id: 1, name: 'Herbal Starter Kit', status: 'Delivered' },
    { id: 2, name: 'Detox eBook', status: 'In Progress' },
  ];
  const isPremium = false;

  const handleManageReminders = () => {
    router.push('/remedy-log?tab=reminders');
  };

  // Handle Start Trial
  const handleStartTrial = async () => {
    if (!user) {
      Alert.alert('Error', 'Please sign in to start a trial');
      return;
    }

    setIsUpdatingTrial(true);
    try {
      // Update subscription status in Supabase
      const { error } = await AuthService.updateSubscriptionStatus(user.id, 'premium');

      if (error) {
        Alert.alert('Error', error.message);
        return;
      }

      // Update local user state
      const updatedUser = {
        ...user,
        subscriptionStatus: 'premium' as const
      };
      setUser(updatedUser);

      Alert.alert(
        'Trial Started!', 
        'Your premium trial has been activated. Enjoy unlimited access to all features!',
        [{ text: 'OK' }]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to start trial. Please try again.');
    } finally {
      setIsUpdatingTrial(false);
    }
  };

  // Handle Purchase
  const handlePurchase = async () => {
    if (!user) {
      Alert.alert('Error', 'Please sign in to purchase premium');
      return;
    }

    // Show Stripe payment modal
    setShowStripePayment(true);
  };

  // Handle successful payment
  const handlePaymentSuccess = async (paymentResult: any) => {
    setIsUpdatingPurchase(true);
    try {
      // Update subscription status in Supabase
      const { error } = await AuthService.updateSubscriptionStatus(user!.id, 'premium');

      if (error) {
        Alert.alert('Error', error.message);
        return;
      }

      // Update local user state
      const updatedUser = {
        ...user!,
        subscriptionStatus: 'premium' as const
      };
      setUser(updatedUser);

      Alert.alert(
        'Purchase Successful!',
        'Your premium subscription has been activated. Enjoy unlimited access to all features!',
        [{ text: 'OK' }]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to activate subscription. Please contact support.');
    } finally {
      setIsUpdatingPurchase(false);
    }
  };

  // Handle payment error
  const handlePaymentError = (error: string) => {
    Alert.alert('Payment Failed', error);
  };

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor={colors.primary} />
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>

        {/* Enhanced User Profile Header */}
        <View style={styles.headerContainer}>
          <LinearGradient
            colors={[colors.primary, colors.quaternary]}
            style={styles.headerGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.headerContent}>
              {/* Avatar Section */}
              <View style={styles.avatarSection}>
                <TouchableOpacity
                  onPress={editMode ? handlePickAvatar : undefined}
                  activeOpacity={editMode ? 0.7 : 1}
                  style={styles.avatarContainer}
                >
                  <View style={styles.avatarWrapper}>
                    <Avatar
                      source={editAvatar ? { uri: editAvatar } : user?.avatar ? { uri: user.avatar } : undefined}
                      name={editName || user?.name || 'Guest'}
                      size={100}
                      style={styles.avatarImage}
                      borderColor={'#fff'}
                      backgroundColor={colors.primary}
                    />
                    {editMode && (
                      <View style={styles.cameraOverlay}>
                        <Camera size={20} color={'#fff'} />
                      </View>
                    )}
                  </View>
                </TouchableOpacity>

                {/* Subscription Status Badge */}
                {user?.subscriptionStatus === 'premium' && (
                  <View style={styles.premiumBadge}>
                    <Crown size={16} color={'#FFD700'} />
                    <Text style={styles.premiumBadgeText}>Premium</Text>
                  </View>
                )}
              </View>

              {/* User Info Section */}
              <View style={styles.userInfoSection}>
                {editMode ? (
                  <View style={styles.editForm}>
                    <TextInput
                      style={styles.editNameInput}
                      value={editName}
                      onChangeText={setEditName}
                      placeholder="Full Name"
                      placeholderTextColor="rgba(255,255,255,0.7)"
                    />
                    <TextInput
                      style={styles.editEmailInput}
                      value={editEmail}
                      onChangeText={setEditEmail}
                      placeholder="Email"
                      keyboardType="email-address"
                      placeholderTextColor="rgba(255,255,255,0.7)"
                    />
                  </View>
                ) : (
                  <View style={styles.userInfo}>
                    <Text style={styles.userName}>{user?.name || 'Guest'}</Text>
                    <Text style={styles.userEmail}>{user?.email || ''}</Text>
                    <Text style={styles.memberSince}>Member since {new Date().getFullYear()}</Text>
                  </View>
                )}

                {/* Edit Button */}
                <TouchableOpacity
                  onPress={editMode ? handleSaveProfile : handleEditProfile}
                  style={styles.editButton}
                >
                  {editMode ? (
                    <Check size={20} color={colors.primary} />
                  ) : (
                    <Pencil size={20} color={colors.primary} />
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </LinearGradient>
        </View>

        {/* Health Profile Section */}
        <View style={styles.section}>
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleContainer}>
                <Heart size={24} color={colors.primary} />
                <Text style={styles.sectionTitle}>My Wellness Journey</Text>
              </View>
              {isCompleted && (
                <View style={styles.completedBadge}>
                  <CheckCircle size={16} color={colors.primary} />
                  <Text style={styles.completedText}>Complete</Text>
                </View>
              )}
            </View>

            {isCompleted ? (
              <View style={styles.journeyContent}>
                <View style={styles.progressSection}>
                  <Text style={styles.progressLabel}>Health Goals Progress</Text>
                  <View style={styles.progressContainer}>
                    <ProgressBar
                      progress={activeGoals / totalGoals}
                      style={styles.progressBar}
                      color={colors.primary}
                    />
                    <Text style={styles.progressText}>{activeGoals}/{totalGoals} Active</Text>
                  </View>
                </View>

                <View style={styles.goalsContainer}>
                  <Text style={styles.goalsLabel}>Active Goals</Text>
                  <View style={styles.goalsList}>
                    {healthGoals.map((goal, index) => (
                      <View key={goal} style={styles.goalItem}>
                        <CheckCircle size={16} color={colors.primary} />
                        <Text style={styles.goalText}>{goal}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </View>
            ) : (
              <View style={styles.incompleteProfile}>
                <View style={styles.incompleteIcon}>
                  <Heart size={32} color={colors.text.secondary} />
                </View>
                <Text style={styles.incompleteTitle}>Complete Your Health Profile</Text>
                <Text style={styles.incompleteDescription}>
                  Get personalized recommendations and track your wellness journey
                </Text>
                <TouchableOpacity style={styles.completeButton} onPress={handleHealthProfile}>
                  <Text style={styles.completeButtonText}>Start Assessment</Text>
                  <ChevronRight size={20} color={'#fff'} />
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>

        {/* My Saved Remedies */}
        {/* <View style={styles.section}>
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleContainer}>
                <Heart size={24} color={colors.primary} />
                <Text style={styles.sectionTitle}>My Saved Remedies</Text>
              </View>
              <Text style={styles.itemCount}>{savedRemedies.length} saved</Text>
            </View>

            <View style={styles.remediesGrid}>
              {savedRemedies.map(item => (
                <TouchableOpacity key={item.id} style={styles.remedyCard}>
                  <Text style={styles.remedyEmoji}>{item.emoji}</Text>
                  <Text style={styles.remedyName} numberOfLines={2}>{item.name}</Text>
                </TouchableOpacity>
              ))}
              {savedRemedies.length === 0 && (
                <View style={styles.emptyState}>
                  <Heart size={32} color={colors.text.secondary} />
                  <Text style={styles.emptyStateText}>No saved remedies yet</Text>
                  <Text style={styles.emptyStateSubtext}>Start exploring to save your favorites</Text>
                </View>
              )}
            </View>
          </View>
        </View> */}

        {/* Activity & Reminders */}
        {/* <View style={styles.section}>
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleContainer}>
                <Clock size={24} color={colors.primary} />
                <Text style={styles.sectionTitle}>Activity & Reminders</Text>
              </View>
            </View>

            <View style={styles.activityContainer}>
              <View style={styles.activitySection}>
                <Text style={styles.activityLabel}>Upcoming Reminders</Text>
                {reminders.length > 0 ? (
                  <View style={styles.remindersList}>
                    {reminders.slice(0, 3).map(rem => (
                      <View key={rem.id} style={styles.reminderItem}>
                        <View style={styles.reminderIcon}>
                          <Text style={styles.reminderEmoji}>{rem.icon}</Text>
                        </View>
                        <View style={styles.reminderContent}>
                          <Text style={styles.reminderTime}>{rem.time}</Text>
                          <Text style={styles.reminderLabel}>{rem.label}</Text>
                        </View>
                      </View>
                    ))}
                  </View>
                ) : (
                  <Text style={styles.noReminders}>No reminders set</Text>
                )}

                <TouchableOpacity style={styles.manageButton} onPress={handleManageReminders}>
                  <Text style={styles.manageButtonText}>Manage Reminders</Text>
                  <ChevronRight size={16} color={colors.primary} />
                </TouchableOpacity>
              </View>

              <View style={styles.activitySection}>
                <Text style={styles.activityLabel}>Recent Orders</Text>
                {orders.length > 0 ? (
                  <View style={styles.ordersList}>
                    {orders.slice(0, 3).map(order => (
                      <View key={order.id} style={styles.orderItem}>
                        <Download size={18} color={colors.primary} />
                        <View style={styles.orderContent}>
                          <Text style={styles.orderName}>{order.name}</Text>
                          <View style={[
                            styles.orderStatus,
                            order.status === 'Delivered' ? styles.statusDelivered : styles.statusInProgress
                          ]}>
                            <Text style={styles.orderStatusText}>{order.status}</Text>
                          </View>
                        </View>
                      </View>
                    ))}
                  </View>
                ) : (
                  <Text style={styles.noOrders}>No orders yet</Text>
                )}

                <TouchableOpacity style={styles.manageButton}>
                  <Text style={styles.manageButtonText}>View All Orders</Text>
                  <ChevronRight size={16} color={colors.primary} />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View> */}

        {/* Subscription Section */}
        {/* {user?.subscriptionStatus !== 'premium' && (
          <View style={styles.section}>
            <View style={styles.subscriptionCard}>
              <LinearGradient
                colors={[colors.primary, colors.quaternary]}
                style={styles.subscriptionGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <View style={styles.subscriptionHeader}>
                  <Crown size={28} color={'#FFD700'} />
                  <Text style={styles.subscriptionTitle}>Upgrade to Premium</Text>
                  <Text style={styles.subscriptionSubtitle}>Unlock the full potential of your wellness journey</Text>
                </View>

                <View style={styles.featuresGrid}>
                  <View style={styles.featureItem}>
                    <Zap size={20} color={'#fff'} />
                    <Text style={styles.featureText}>Unlimited AI Consultations</Text>
                  </View>
                  <View style={styles.featureItem}>
                    <Shield size={20} color={'#fff'} />
                    <Text style={styles.featureText}>Complete Recipe Library</Text>
                  </View>
                  <View style={styles.featureItem}>
                    <Gift size={20} color={'#fff'} />
                    <Text style={styles.featureText}>Free Shipping</Text>
                  </View>
                  <View style={styles.featureItem}>
                    <Users size={20} color={'#fff'} />
                    <Text style={styles.featureText}>Premium Community</Text>
                  </View>
                </View>

                <View style={styles.pricingContainer}>
                  <Text style={styles.priceText}>$6.95</Text>
                  <Text style={styles.priceSubtext}>per month</Text>
                </View>

                <TouchableOpacity
                  style={styles.upgradeButton}
                  onPress={handlePurchase}
                  disabled={isUpdatingPurchase}
                >
                  <Text style={styles.upgradeButtonText}>
                    {isUpdatingPurchase ? 'Processing...' : 'Upgrade Now'}
                  </Text>
                  <Crown size={20} color={colors.primary} />
                </TouchableOpacity>
              </LinearGradient>
            </View>
          </View>
        )} */}

        {/* Current Subscription Status */}
        {user?.subscriptionStatus === 'premium' && (
          <View style={styles.section}>
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionTitleContainer}>
                  <Crown size={24} color={'#FFD700'} />
                  <Text style={styles.sectionTitle}>Premium Membership</Text>
                </View>
                <View style={styles.activeBadge}>
                  <Text style={styles.activeText}>Active</Text>
                </View>
              </View>

              <View style={styles.subscriptionDetails}>
                <Text style={styles.subscriptionInfo}>You're enjoying all premium features!</Text>
                <View style={styles.benefitsList}>
                  <View style={styles.benefitItem}>
                    <CheckCircle size={16} color={colors.primary} />
                    <Text style={styles.benefitText}>Unlimited AI consultations</Text>
                  </View>
                  <View style={styles.benefitItem}>
                    <CheckCircle size={16} color={colors.primary} />
                    <Text style={styles.benefitText}>Complete recipe library access</Text>
                  </View>
                  <View style={styles.benefitItem}>
                    <CheckCircle size={16} color={colors.primary} />
                    <Text style={styles.benefitText}>Free shipping on all orders</Text>
                  </View>
                </View>
              </View>
            </View>
          </View>
        )}

        {/* Settings & Support */}
        <View style={styles.section}>
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleContainer}>
                <Settings size={24} color={colors.primary} />
                <Text style={styles.sectionTitle}>Settings & Support</Text>
              </View>
            </View>

            <View style={styles.settingsContainer}>
              <View style={styles.settingsGroup}>
                {/* <Text style={styles.settingsGroupTitle}>Preferences</Text> */}
                {/* <TouchableOpacity style={styles.settingsItem} onPress={handleNotifications}>
                  <View style={styles.settingsItemLeft}>
                    <Bell size={20} color={colors.primary} />
                    <Text style={styles.settingsItemText}>Notifications</Text>
                  </View>
                  <ChevronRight size={20} color={colors.text.secondary} />
                </TouchableOpacity> */}

                <TouchableOpacity style={styles.settingsItem} onPress={handleDarkMode}>
                  <View style={styles.settingsItemLeft}>
                    <Moon size={20} color={colors.primary} />
                    <Text style={styles.settingsItemText}>Dark Mode</Text>
                  </View>
                  <ChevronRight size={20} color={colors.text.secondary} />
                </TouchableOpacity>

                <TouchableOpacity style={styles.settingsItem} onPress={handleRegionLanguage}>
                  <View style={styles.settingsItemLeft}>
                    <Globe size={20} color={colors.primary} />
                    <Text style={styles.settingsItemText}>Region & Language</Text>
                  </View>
                  <ChevronRight size={20} color={colors.text.secondary} />
                </TouchableOpacity>
              </View>

              <View style={styles.settingsGroup}>
                <Text style={styles.settingsGroupTitle}>Support</Text>
                <TouchableOpacity style={styles.settingsItem} onPress={handleHelpSupport}>
                  <View style={styles.settingsItemLeft}>
                    <HelpCircle size={20} color={colors.primary} />
                    <Text style={styles.settingsItemText}>Help Center</Text>
                  </View>
                  <ChevronRight size={20} color={colors.text.secondary} />
                </TouchableOpacity>

                {/* <TouchableOpacity
                  style={styles.settingsItem}
                  onPress={() => setShowTestingDashboard(true)}
                >
                  <View style={styles.settingsItemLeft}>
                    <TestTube size={20} color={colors.primary} />
                    <Text style={styles.settingsItemText}>Testing Dashboard</Text>
                  </View>
                  <ChevronRight size={20} color={colors.text.secondary} />
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.settingsItem}
                  onPress={() => setShowAuthMonitor(!showAuthMonitor)}
                >
                  <View style={styles.settingsItemLeft}>
                    <Zap size={20} color={colors.accent.info} />
                    <Text style={styles.settingsItemText}>Auth Performance Monitor</Text>
                  </View>
                  <ChevronRight size={20} color={colors.text.secondary} />
                </TouchableOpacity> */}

                <TouchableOpacity
                  style={[styles.settingsItem, isSigningOut && styles.disabledItem]}
                  onPress={handleSignOut}
                  disabled={isSigningOut}
                >
                  <View style={styles.settingsItemLeft}>
                    <LogOut size={20} color={isSigningOut ? colors.text.secondary : colors.accent.error} />
                    <Text style={[
                      styles.settingsItemText,
                      { color: isSigningOut ? colors.text.secondary : colors.accent.error }
                    ]}>
                      {isSigningOut ? 'Signing Out...' : 'Sign Out'}
                    </Text>
                  </View>
                  <ChevronRight size={20} color={colors.text.secondary} />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>

        {/* Footer */}
        {/* <View style={styles.footer}>
          <Text style={styles.version}>Ancient Remedies v1.0.0</Text>
          <Text style={styles.footerText}>Made with ❤️ for your wellness journey</Text>
        </View> */}
      </ScrollView>

    {/* Stripe Payment Modal */}
    <StripePayment
      visible={showStripePayment}
      onClose={() => setShowStripePayment(false)}
      onSuccess={handlePaymentSuccess}
      onError={handlePaymentError}
      customerEmail={user?.email || ''}
      amount={STRIPE_CONFIG.plans.premium.monthlyPrice}
      planName={STRIPE_CONFIG.plans.premium.name}
      planPrice={STRIPE_CONFIG.plans.premium.monthlyPriceDisplay}
    />

    {/* Testing Dashboard Modal */}
    <Modal
      visible={showTestingDashboard}
      animationType="slide"
      presentationStyle="fullScreen"
    >
      <TestingDashboard
        visible={showTestingDashboard}
        onClose={() => setShowTestingDashboard(false)}
      />
    </Modal>

    {/* Auth Performance Monitor */}
    {/* <AuthPerformanceMonitor
      visible={showAuthMonitor}
      onToggle={() => setShowAuthMonitor(!showAuthMonitor)}
    /> */}
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },

  // Header Styles
  headerContainer: {
    marginBottom: 24,
  },
  headerGradient: {
    paddingTop: 60,
    paddingBottom: 32,
    paddingHorizontal: 24,
  },
  headerContent: {
    alignItems: 'center',
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 20,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatarWrapper: {
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  avatarImage: {
    borderWidth: 4,
    borderColor: '#fff',
  },
  cameraOverlay: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: 20,
    padding: 8,
    borderWidth: 2,
    borderColor: '#fff',
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 12,
  },
  premiumBadgeText: {
    color: '#FFD700',
    fontWeight: 'bold',
    marginLeft: 6,
    fontSize: 14,
  },
  userInfoSection: {
    alignItems: 'center',
    width: '100%',
  },
  editForm: {
    width: '100%',
    alignItems: 'center',
  },
  editNameInput: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
    width: '85%',
    shadowColor: 'rgba(0,0,0,0.3)',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  editEmailInput: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingVertical: 12,
    paddingHorizontal: 16,
    width: '85%',
    shadowColor: 'rgba(0,0,0,0.3)',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  userInfo: {
    alignItems: 'center',
  },
  userName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
    marginBottom: 8,
  },
  memberSince: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
  },
  editButton: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: '#fff',
    borderRadius: 25,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  // Section Styles
  section: {
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  sectionCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text.primary,
    marginLeft: 12,
  },
  completedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${colors.primary}15`,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  completedText: {
    color: colors.primary,
    fontWeight: '600',
    marginLeft: 6,
    fontSize: 12,
  },
  activeBadge: {
    backgroundColor: `${colors.primary}15`,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  activeText: {
    color: colors.primary,
    fontWeight: '600',
    fontSize: 12,
  },
  itemCount: {
    color: colors.text.secondary,
    fontSize: 14,
    fontWeight: '500',
  },
  // Health Profile Styles
  journeyContent: {
    marginTop: 8,
  },
  progressSection: {
    marginBottom: 20,
  },
  progressLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 12,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressBar: {
    flex: 1,
    marginRight: 16,
    height: 8,
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
  },
  goalsContainer: {
    marginTop: 8,
  },
  goalsLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 12,
  },
  goalsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  goalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${colors.primary}10`,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 8,
  },
  goalText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.primary,
    marginLeft: 6,
  },
  incompleteProfile: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  incompleteIcon: {
    marginBottom: 16,
  },
  incompleteTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text.primary,
    marginBottom: 8,
  },
  incompleteDescription: {
    fontSize: 14,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
  },
  completeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
  },
  completeButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    marginRight: 8,
  },
  // Subscription Styles
  subscriptionCard: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  subscriptionGradient: {
    padding: 24,
  },
  subscriptionHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  subscriptionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 12,
    marginBottom: 8,
  },
  subscriptionSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    lineHeight: 22,
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '48%',
    marginBottom: 16,
  },
  featureText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
    flex: 1,
  },
  pricingContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  priceText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#fff',
  },
  priceSubtext: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
  },
  upgradeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 25,
  },
  upgradeButtonText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 8,
  },
  subscriptionDetails: {
    marginTop: 8,
  },
  subscriptionInfo: {
    fontSize: 16,
    color: colors.text.primary,
    marginBottom: 16,
    fontWeight: '500',
  },
  benefitsList: {
    gap: 12,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  benefitText: {
    fontSize: 14,
    color: colors.text.secondary,
    marginLeft: 12,
  },
  // Remedies Styles
  remediesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  remedyCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    width: '48%',
    minHeight: 80,
  },
  remedyEmoji: {
    fontSize: 24,
    marginBottom: 8,
  },
  remedyName: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.text.primary,
    textAlign: 'center',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 32,
    width: '100%',
  },
  emptyStateText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.secondary,
    marginTop: 12,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: colors.text.secondary,
    marginTop: 4,
  },

  // Activity Styles
  activityContainer: {
    gap: 24,
  },
  activitySection: {
    marginBottom: 8,
  },
  activityLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 12,
  },
  remindersList: {
    gap: 12,
    marginBottom: 16,
  },
  reminderItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: 12,
    borderRadius: 12,
  },
  reminderIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: `${colors.primary}15`,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  reminderEmoji: {
    fontSize: 18,
  },
  reminderContent: {
    flex: 1,
  },
  reminderTime: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
  },
  reminderLabel: {
    fontSize: 12,
    color: colors.text.secondary,
    marginTop: 2,
  },
  noReminders: {
    fontSize: 14,
    color: colors.text.secondary,
    fontStyle: 'italic',
    marginBottom: 16,
  },
  manageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: `${colors.primary}10`,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  manageButtonText: {
    color: colors.primary,
    fontWeight: '600',
    marginRight: 4,
  },
  // Orders Styles
  ordersList: {
    gap: 12,
    marginBottom: 16,
  },
  orderItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: 12,
    borderRadius: 12,
  },
  orderContent: {
    flex: 1,
    marginLeft: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  orderName: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text.primary,
    flex: 1,
  },
  orderStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusDelivered: {
    backgroundColor: `${colors.primary}15`,
  },
  statusInProgress: {
    backgroundColor: '#FFF3CD',
  },
  orderStatusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  noOrders: {
    fontSize: 14,
    color: colors.text.secondary,
    fontStyle: 'italic',
    marginBottom: 16,
  },

  // Settings Styles
  settingsContainer: {
    gap: 24,
  },
  settingsGroup: {
    gap: 4,
  },
  settingsGroupTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.secondary,
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  settingsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  settingsItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingsItemText: {
    fontSize: 16,
    color: colors.text.primary,
    marginLeft: 16,
    fontWeight: '500',
  },
  disabledItem: {
    opacity: 0.6,
  },
  // Footer Styles
  footer: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 20,
  },
  version: {
    fontSize: 12,
    color: colors.text.secondary,
    marginBottom: 4,
  },
  footerText: {
    fontSize: 12,
    color: colors.text.secondary,
    textAlign: 'center',
  },
});