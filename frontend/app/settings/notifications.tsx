import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Switch, SafeAreaView } from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { ArrowLeft, Bell, Clock, Star, MessageCircle, ShoppingCart } from 'lucide-react-native';
import colors from '@/constants/colors';
import typography from '@/constants/typography';
import { useSettingsStore } from '@/hooks/useSettingsStore';

export default function NotificationsScreen() {
  const router = useRouter();
  const { notifications, updateNotification } = useSettingsStore();

  const notificationItems = [
    {
      key: 'general' as keyof typeof notifications,
      title: 'General Notifications',
      description: 'App updates and important announcements',
      icon: <Bell size={20} color={colors.primary} />,
    },
    {
      key: 'reminders' as keyof typeof notifications,
      title: 'Remedy Reminders',
      description: 'Daily reminders for your health routines',
      icon: <Clock size={20} color={colors.primary} />,
    },
    {
      key: 'newRecipes' as keyof typeof notifications,
      title: 'New Recipes',
      description: 'Get notified when new healing recipes are added',
      icon: <Star size={20} color={colors.primary} />,
    },
    {
      key: 'healthTips' as keyof typeof notifications,
      title: 'Health Tips',
      description: 'Weekly wellness tips and advice',
      icon: <MessageCircle size={20} color={colors.primary} />,
    },
    {
      key: 'communityUpdates' as keyof typeof notifications,
      title: 'Community Updates',
      description: 'Updates from the wellness community',
      icon: <MessageCircle size={20} color={colors.primary} />,
    },
    {
      key: 'storeOffers' as keyof typeof notifications,
      title: 'Store Offers',
      description: 'Special offers and discounts on products',
      icon: <ShoppingCart size={20} color={colors.primary} />,
    },
    {
      key: 'aiAssistant' as keyof typeof notifications,
      title: 'AI Assistant',
      description: 'Updates and tips from RemedAI',
      icon: <MessageCircle size={20} color={colors.primary} />,
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen 
        options={{
          title: 'Notifications',
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()}>
              <ArrowLeft size={24} color={colors.text.primary} />
            </TouchableOpacity>
          ),
        }} 
      />

      <View style={styles.content}>
        <Text style={styles.description}>
          Choose which notifications you'd like to receive to stay updated with your wellness journey.
        </Text>

        <View style={styles.settingsList}>
          {notificationItems.map((item) => (
            <View key={item.key} style={styles.settingItem}>
              <View style={styles.settingContent}>
                <View style={styles.settingIcon}>
                  {item.icon}
                </View>
                <View style={styles.settingText}>
                  <Text style={styles.settingTitle}>{item.title}</Text>
                  <Text style={styles.settingDescription}>{item.description}</Text>
                </View>
              </View>
              <Switch
                value={notifications[item.key]}
                onValueChange={(value) => updateNotification(item.key, value)}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={notifications[item.key] ? '#FFFFFF' : '#FFFFFF'}
              />
            </View>
          ))}
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Notification Schedule</Text>
          <Text style={styles.infoText}>
            Notifications are sent at optimal times to avoid disrupting your day. 
            You can customize this in your device settings.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  description: {
    ...typography.body,
    color: colors.text.secondary,
    marginBottom: 24,
    lineHeight: 22,
  },
  settingsList: {
    marginBottom: 24,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 0,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  settingContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  settingText: {
    flex: 1,
  },
  settingTitle: {
    ...typography.body,
    fontWeight: '600',
    marginBottom: 4,
  },
  settingDescription: {
    ...typography.caption,
    color: colors.text.secondary,
    lineHeight: 18,
  },
  infoCard: {
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  infoTitle: {
    ...typography.body,
    fontWeight: '600',
    marginBottom: 8,
  },
  infoText: {
    ...typography.caption,
    color: colors.text.secondary,
    lineHeight: 18,
  },
}); 