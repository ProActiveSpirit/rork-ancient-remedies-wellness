import { useEffect } from 'react';
import { Alert } from 'react-native';
import { useAlert } from '@/contexts/AlertContext';

/**
 * Hook to replace React Native Alert.alert with custom alerts
 * This provides a seamless migration path for existing code
 */
export const useAlertMigration = () => {
  const { showAlert } = useAlert();

  useEffect(() => {
    // Store the original Alert.alert function
    const originalAlert = Alert.alert;

    // Replace Alert.alert with our custom implementation
    Alert.alert = (title: string, message?: string, buttons?: any[], options?: any) => {
      // Convert React Native alert buttons to our format
      const customButtons = buttons?.map(button => ({
        text: button.text || 'OK',
        onPress: button.onPress,
        style: button.style || 'default'
      }));

      showAlert({
        title,
        message: message || '',
        buttons: customButtons,
        showCloseButton: !buttons || buttons.length === 0,
      });
    };

    // Cleanup function to restore original Alert.alert
    return () => {
      Alert.alert = originalAlert;
    };
  }, [showAlert]);
};

export default useAlertMigration;
