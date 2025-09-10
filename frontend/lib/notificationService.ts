import { Platform } from 'react-native';
import { FeedItem } from '@/types';
import Constants from 'expo-constants';

// Check if we're running in Expo Go (improved detection)
const isExpoGo = Constants.executionEnvironment === 'storeClient' ||
                 Constants.appOwnership === 'expo' ||
                 __DEV__ === true; // In development, assume Expo Go

// Conditional import for expo-notifications
let Notifications: any = null;

interface NotificationCapabilities {
  available: boolean;
  reason: string;
  canSchedule: boolean;
  canReceivePush: boolean;
}

// Check notification capabilities
function checkNotificationCapabilities(): NotificationCapabilities {
  // Always check if we're in Expo Go first
  if (isExpoGo) {
    console.log('🔔 Running in Expo Go - Push notifications disabled');
    return {
      available: false,
      reason: 'Push notifications are not supported in Expo Go with SDK 53+. Use a development build for full notification support.',
      canSchedule: false,  // Disable all notifications in Expo Go to prevent errors
      canReceivePush: false
    };
  }

  try {
    // Try to load expo-notifications only if not in Expo Go
    Notifications = require('expo-notifications');

    // Additional check to see if the module loaded correctly
    if (!Notifications || typeof Notifications.getPermissionsAsync !== 'function') {
      throw new Error('expo-notifications module did not load correctly');
    }

    return {
      available: true,
      reason: 'Notifications fully supported',
      canSchedule: true,
      canReceivePush: true
    };
  } catch (error: any) {
    console.warn('🔔 expo-notifications not available:', error?.message || 'Unknown error');
    return {
      available: false,
      reason: `expo-notifications not available: ${error?.message || 'Unknown error'}`,
      canSchedule: false,
      canReceivePush: false
    };
  }
}

const notificationCapabilities = checkNotificationCapabilities();

/**
 * Notification Service
 * 
 * Handles push notifications for important announcements and content updates.
 * Integrates with the background update service to notify users of new content.
 */

// Configure notification behavior (only if notifications are available and not in Expo Go)
if (Notifications && notificationCapabilities.available && !isExpoGo) {
  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });
    console.log('🔔 Notification handler configured');
  } catch (error) {
    console.warn('🔔 Failed to configure notification handler:', error);
  }
}

class NotificationService {
  private isInitialized: boolean = false;
  private notificationPermission: boolean = false;
  private capabilities: NotificationCapabilities = notificationCapabilities;

  /**
   * Initialize the notification service
   */
  async initialize(): Promise<boolean> {
    // Check if notifications are available
    if (!this.capabilities.available) {
      console.warn('🔔 Notification Service Status:');
      console.warn(`   Reason: ${this.capabilities.reason}`);

      if (isExpoGo) {
        console.warn('💡 To enable push notifications:');
        console.warn('   1. Create a development build: npx expo run:android');
        console.warn('   2. Or use EAS Build: npx eas build --platform android');
        console.warn('   3. Install the development build on your device');
        console.warn('   📖 Learn more: https://docs.expo.dev/develop/development-builds/introduction/');
      }

      // Mark as initialized but with limited functionality
      this.isInitialized = true;
      this.notificationPermission = false;
      return false;
    }

    if (!Notifications) {
      console.warn('expo-notifications package not available');
      return false;
    }

    try {
      // Request permissions
      const permission = await this.requestPermissions();
      this.notificationPermission = permission;

      if (permission) {
        // Configure notification categories
        await this.setupNotificationCategories();
        this.isInitialized = true;
        console.log('✅ Notification service initialized successfully');
        return true;
      } else {
        console.warn('⚠️ Notification permissions denied');
        this.isInitialized = true; // Still mark as initialized
        return false;
      }
    } catch (error) {
      console.error('❌ Failed to initialize notification service:', error);
      this.isInitialized = true; // Mark as initialized to prevent repeated attempts
      return false;
    }
  }

  /**
   * Request notification permissions
   */
  private async requestPermissions(): Promise<boolean> {
    if (!Notifications) {
      return false;
    }

    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        console.log('Notification permission not granted');
        return false;
      }

      // For Android, set up notification channel
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'Ancient Remedies',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#FF231F7C',
        });

        await Notifications.setNotificationChannelAsync('announcements', {
          name: 'Important Announcements',
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#FF231F7C',
        });
      }

      return true;
    } catch (error) {
      console.error('Error requesting notification permissions:', error);
      return false;
    }
  }

  /**
   * Setup notification categories for different types of content
   */
  private async setupNotificationCategories(): Promise<void> {
    try {
      await Notifications.setNotificationCategoryAsync('announcement', [
        {
          identifier: 'view',
          buttonTitle: 'View',
          options: { opensAppToForeground: true },
        },
        {
          identifier: 'dismiss',
          buttonTitle: 'Dismiss',
          options: { opensAppToForeground: false },
        },
      ]);

      await Notifications.setNotificationCategoryAsync('product_launch', [
        {
          identifier: 'view_product',
          buttonTitle: 'View Product',
          options: { opensAppToForeground: true },
        },
        {
          identifier: 'dismiss',
          buttonTitle: 'Later',
          options: { opensAppToForeground: false },
        },
      ]);
    } catch (error) {
      console.error('Error setting up notification categories:', error);
    }
  }

  /**
   * Send notification for new content
   */
  async notifyNewContent(items: FeedItem[]): Promise<void> {
    if (!this.isInitialized) {
      console.log('Notification service not initialized');
      return;
    }

    // Filter for important content
    const importantItems = items.filter(item =>
      item.type === 'announcement' ||
      (item.type === 'product_launch' && item.tags.includes('featured')) ||
      item.tags.includes('urgent') ||
      item.tags.includes('important')
    );

    if (importantItems.length === 0) {
      return;
    }

    // Check if notifications are actually available
    if (!this.capabilities.available || !Notifications || !this.notificationPermission) {
      // Log the important content that would have been notified
      console.log('📱 New important content available (notifications disabled in Expo Go):');
      importantItems.slice(0, 3).forEach(item => {
        console.log(`   • ${this.getNotificationTitle(item)}: ${item.title}`);
      });

      if (items.length > 5) {
        console.log(`   • Plus ${items.length - 3} more new items`);
      }
      return;
    }

    // Send notifications for important items
    for (const item of importantItems.slice(0, 3)) { // Limit to 3 notifications
      await this.sendItemNotification(item);
    }

    // If there are many new items, send a summary notification
    if (items.length > 5) {
      await this.sendSummaryNotification(items.length);
    }
  }

  /**
   * Send notification for a specific item
   */
  private async sendItemNotification(item: FeedItem): Promise<void> {
    if (!Notifications) {
      return;
    }

    try {
      const notification: any = {
        content: {
          title: this.getNotificationTitle(item),
          body: item.excerpt,
          data: {
            itemId: item.id,
            type: item.type,
            url: item.type === 'product_launch' ? item.productUrl : undefined,
          },
          categoryIdentifier: item.type === 'product_launch' ? 'product_launch' : 'announcement',
        },
        trigger: null, // Send immediately
      };

      await Notifications.scheduleNotificationAsync(notification);
      console.log(`Notification sent for ${item.type}: ${item.title}`);
    } catch (error) {
      console.error('Error sending item notification:', error);
    }
  }

  /**
   * Send summary notification for multiple new items
   */
  private async sendSummaryNotification(count: number): Promise<void> {
    try {
      const notification: any = {
        content: {
          title: 'New Content Available',
          body: `${count} new articles, products, and announcements are waiting for you!`,
          data: {
            type: 'summary',
            count,
          },
        },
        trigger: null,
      };

      await Notifications.scheduleNotificationAsync(notification);
      console.log(`Summary notification sent for ${count} items`);
    } catch (error) {
      console.error('Error sending summary notification:', error);
    }
  }

  /**
   * Get appropriate notification title based on content type
   */
  private getNotificationTitle(item: FeedItem): string {
    switch (item.type) {
      case 'announcement':
        if (item.tags.includes('urgent')) {
          return '🚨 Urgent Announcement';
        }
        return '📢 New Announcement';
      case 'product_launch':
        return '🚀 New Product Launch';
      case 'article':
        return '📖 New Article';
      case 'recipe':
        return '🍯 New Recipe';
      default:
        return '✨ New Content';
    }
  }

  /**
   * Schedule a reminder notification
   */
  async scheduleReminder(
    title: string,
    body: string,
    triggerDate: Date,
    data?: any
  ): Promise<string | null> {
    if (!this.isInitialized || !this.notificationPermission) {
      return null;
    }

    try {
      const identifier = await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data,
        },
        trigger: {
          date: triggerDate,
        },
      });

      console.log(`Reminder scheduled for ${triggerDate.toISOString()}`);
      return identifier;
    } catch (error) {
      console.error('Error scheduling reminder:', error);
      return null;
    }
  }

  /**
   * Cancel a scheduled notification
   */
  async cancelNotification(identifier: string): Promise<void> {
    try {
      await Notifications.cancelScheduledNotificationAsync(identifier);
      console.log(`Notification ${identifier} cancelled`);
    } catch (error) {
      console.error('Error cancelling notification:', error);
    }
  }

  /**
   * Cancel all scheduled notifications
   */
  async cancelAllNotifications(): Promise<void> {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      console.log('All notifications cancelled');
    } catch (error) {
      console.error('Error cancelling all notifications:', error);
    }
  }

  /**
   * Get notification permission status
   */
  async getPermissionStatus(): Promise<string> {
    if (!Notifications) {
      return 'unavailable';
    }

    try {
      const { status } = await Notifications.getPermissionsAsync();
      return status;
    } catch (error) {
      console.error('Error getting permission status:', error);
      return 'unknown';
    }
  }

  /**
   * Check if notifications are enabled
   */
  isEnabled(): boolean {
    return this.isInitialized && this.notificationPermission;
  }

  /**
   * Get service statistics
   */
  getStats(): {
    initialized: boolean;
    hasPermission: boolean;
    platform: string;
  } {
    return {
      initialized: this.isInitialized,
      hasPermission: this.notificationPermission,
      platform: Platform.OS,
    };
  }

  /**
   * Test notification (for debugging)
   */
  async sendTestNotification(): Promise<void> {
    if (!this.isInitialized || !this.notificationPermission) {
      console.log('Cannot send test notification: service not initialized or no permission');
      return;
    }

    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Test Notification',
          body: 'This is a test notification from Ancient Remedies app',
          data: { test: true },
        },
        trigger: null,
      });

      console.log('Test notification sent');
    } catch (error) {
      console.error('Error sending test notification:', error);
    }
  }

  /**
   * Get notification service status for diagnostics
   */
  getStatus(): {
    initialized: boolean;
    available: boolean;
    hasPermission: boolean;
    capabilities: NotificationCapabilities;
    isExpoGo: boolean;
    notificationsModule: boolean;
    executionEnvironment: string | undefined;
    appOwnership: string | undefined;
    isDev: boolean;
  } {
    return {
      initialized: this.isInitialized,
      available: this.capabilities.available,
      hasPermission: this.notificationPermission,
      capabilities: this.capabilities,
      isExpoGo: isExpoGo,
      notificationsModule: !!Notifications,
      executionEnvironment: Constants.executionEnvironment,
      appOwnership: Constants.appOwnership,
      isDev: __DEV__,
    };
  }
}

// Export singleton instance
export const notificationService = new NotificationService();

/**
 * Hook for handling notification responses
 */
export const useNotificationResponse = (
  onNotificationResponse: (response: any) => void
) => {
  React.useEffect(() => {
    if (!Notifications) {
      console.warn('Notifications not available for response handling');
      return;
    }

    const subscription = Notifications.addNotificationResponseReceivedListener(onNotificationResponse);
    return () => subscription.remove();
  }, [onNotificationResponse]);
};

// Note: React import for the hook
import React from 'react';
