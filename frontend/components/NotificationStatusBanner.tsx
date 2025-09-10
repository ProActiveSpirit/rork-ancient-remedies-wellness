import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { X, Bell, BellOff, Info } from 'lucide-react-native';
import { notificationService } from '@/lib/notificationService';
import colors from '@/constants/colors';
import { useAlertMigration } from '@/hooks/useAlertMigration';

/**
 * Notification Status Banner
 * 
 * Shows a dismissible banner when notifications are not available in Expo Go,
 * providing users with information about the limitation and how to enable notifications.
 */
export default function NotificationStatusBanner() {
  const [visible, setVisible] = useState(false);
  const [notificationStatus, setNotificationStatus] = useState<any>(null);

  // Enable Alert.alert migration to custom alerts
  useAlertMigration();

  useEffect(() => {
    // Check notification status
    const status = notificationService.getStatus();
    setNotificationStatus(status);
    
    // Show banner if notifications are not available and we're in Expo Go
    if (!status.available && status.isExpoGo) {
      setVisible(true);
    }
  }, []);

  const handleDismiss = () => {
    setVisible(false);
  };

  const handleLearnMore = () => {
    Alert.alert(
      '🔔 Notification Information',
      'Push notifications are not supported in Expo Go with SDK 53+.\n\n' +
      'Your app will still:\n' +
      '• ✅ Update content automatically\n' +
      '• ✅ Show new articles and products\n' +
      '• ✅ Log important updates to console\n\n' +
      'To enable push notifications:\n' +
      '• Create a development build\n' +
      '• Use: npx expo run:android\n' +
      '• Or use EAS Build for production',
      [
        { text: 'Got it', style: 'default' },
        { text: 'Dismiss Banner', onPress: handleDismiss, style: 'cancel' }
      ]
    );
  };

  if (!visible || !notificationStatus) {
    return null;
  }

  return (
    <View style={styles.banner}>
      <View style={styles.iconContainer}>
        <BellOff size={20} color={colors.warning} />
      </View>
      
      {/* <View style={styles.content}>
        <Text style={styles.title}>Notifications Limited</Text>
        <Text style={styles.message}>
          Push notifications are disabled in Expo Go. Your app still works normally!
        </Text>
      </View> */}

      <View style={styles.actions}>
        <TouchableOpacity 
          style={styles.infoButton}
          onPress={handleLearnMore}
        >
          <Info size={16} color={colors.primary} />
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.dismissButton}
          onPress={handleDismiss}
        >
          <X size={16} color={colors.text.secondary} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.warning + '15', // 15% opacity
    borderColor: colors.warning + '30',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    margin: 16,
    marginBottom: 8,
  },
  iconContainer: {
    marginRight: 12,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 2,
  },
  message: {
    fontSize: 12,
    color: colors.text.secondary,
    lineHeight: 16,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 8,
  },
  infoButton: {
    padding: 4,
    marginRight: 8,
  },
  dismissButton: {
    padding: 4,
  },
});
