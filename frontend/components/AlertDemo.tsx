import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  CheckCircle,
  XCircle,
  AlertTriangle,
  Info,
  ShoppingCart,
  Heart,
  Star,
  Gift,
} from 'lucide-react-native';
import colors from '../constants/colors';
import typography from '../constants/typography';

const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};
import { useAlert } from '../contexts/AlertContext';

const AlertDemo: React.FC = () => {
  const {
    showAlert,
    showToast,
    showSuccess,
    showError,
    showWarning,
    showInfo,
    showCartAlert,
    showSuccessToast,
    showErrorToast,
    showWarningToast,
    showInfoToast,
    showCartToast,
  } = useAlert();

  const alertTypes = [
    {
      title: 'Success Alert',
      icon: <CheckCircle size={20} color="#10B981" />,
      gradient: ['#10B981', '#059669'],
      onPress: () => showSuccess('Success!', 'Your action was completed successfully.'),
    },
    {
      title: 'Error Alert',
      icon: <XCircle size={20} color="#EF4444" />,
      gradient: ['#EF4444', '#DC2626'],
      onPress: () => showError('Error!', 'Something went wrong. Please try again.'),
    },
    {
      title: 'Warning Alert',
      icon: <AlertTriangle size={20} color="#F59E0B" />,
      gradient: ['#F59E0B', '#D97706'],
      onPress: () => showWarning('Warning!', 'Please review your action before proceeding.'),
    },
    {
      title: 'Info Alert',
      icon: <Info size={20} color="#3B82F6" />,
      gradient: ['#3B82F6', '#2563EB'],
      onPress: () => showInfo('Information', 'Here is some important information for you.'),
    },
    {
      title: 'Cart Alert',
      icon: <ShoppingCart size={20} color="#8B5CF6" />,
      gradient: ['#8B5CF6', '#7C3AED'],
      onPress: () => showCartAlert('Added to Cart!', 'Your item has been added to the cart.'),
    },
    {
      title: 'Heart Alert',
      icon: <Heart size={20} color="#EC4899" />,
      gradient: ['#EC4899', '#DB2777'],
      onPress: () => showAlert({
        title: 'Added to Favorites!',
        message: 'This item has been added to your favorites.',
        type: 'heart',
        autoClose: true,
      }),
    },
    {
      title: 'Star Alert',
      icon: <Star size={20} color="#F59E0B" />,
      gradient: ['#F59E0B', '#D97706'],
      onPress: () => showAlert({
        title: 'Rated!',
        message: 'Thank you for rating this item.',
        type: 'star',
        autoClose: true,
      }),
    },
    {
      title: 'Gift Alert',
      icon: <Gift size={20} color="#10B981" />,
      gradient: ['#10B981', '#059669'],
      onPress: () => showAlert({
        title: 'Gift Received!',
        message: 'You have received a special gift.',
        type: 'gift',
        autoClose: true,
      }),
    },
  ];

  const toastTypes = [
    {
      title: 'Success Toast',
      icon: <CheckCircle size={16} color="#10B981" />,
      gradient: ['#10B981', '#059669'],
      onPress: () => showSuccessToast('Success! Action completed.'),
    },
    {
      title: 'Error Toast',
      icon: <XCircle size={16} color="#EF4444" />,
      gradient: ['#EF4444', '#DC2626'],
      onPress: () => showErrorToast('Error! Something went wrong.'),
    },
    {
      title: 'Warning Toast',
      icon: <AlertTriangle size={16} color="#F59E0B" />,
      gradient: ['#F59E0B', '#D97706'],
      onPress: () => showWarningToast('Warning! Please be careful.'),
    },
    {
      title: 'Info Toast',
      icon: <Info size={16} color="#3B82F6" />,
      gradient: ['#3B82F6', '#2563EB'],
      onPress: () => showInfoToast('Info: Here is some information.'),
    },
    {
      title: 'Cart Toast',
      icon: <ShoppingCart size={16} color="#8B5CF6" />,
      gradient: ['#8B5CF6', '#7C3AED'],
      onPress: () => showCartToast('Added to cart successfully!'),
    },
  ];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Alert Modals</Text>
        <Text style={styles.sectionDescription}>
          Beautiful modal alerts with animations and custom styling
        </Text>
        
        <View style={styles.grid}>
          {alertTypes.map((alert, index) => (
            <TouchableOpacity
              key={index}
              style={styles.demoButton}
              onPress={alert.onPress}
            >
              <LinearGradient
                colors={alert.gradient}
                style={styles.buttonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                {alert.icon}
                <Text style={styles.buttonText}>{alert.title}</Text>
              </LinearGradient>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Toast Notifications</Text>
        <Text style={styles.sectionDescription}>
          Quick toast notifications that appear at the top or bottom
        </Text>
        
        <View style={styles.grid}>
          {toastTypes.map((toast, index) => (
            <TouchableOpacity
              key={index}
              style={styles.demoButton}
              onPress={toast.onPress}
            >
              <LinearGradient
                colors={toast.gradient}
                style={styles.buttonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                {toast.icon}
                <Text style={styles.buttonText}>{toast.title}</Text>
              </LinearGradient>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Custom Alerts</Text>
        <Text style={styles.sectionDescription}>
          Advanced alerts with custom buttons and actions
        </Text>
        
        <TouchableOpacity
          style={styles.demoButton}
          onPress={() => showAlert({
            title: 'Confirm Action',
            message: 'Are you sure you want to proceed with this action?',
            type: 'warning',
            buttons: [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Delete', style: 'destructive', onPress: () => showErrorToast('Item deleted') },
              { text: 'Confirm', style: 'primary', onPress: () => showSuccessToast('Action confirmed') },
            ],
          })}
        >
          <LinearGradient
            colors={['#6366F1', '#4F46E5']}
            style={styles.buttonGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <AlertTriangle size={20} color="#FFFFFF" />
            <Text style={styles.buttonText}>Multi-Button Alert</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.lg,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    ...typography.h2,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  sectionDescription: {
    ...typography.body,
    color: colors.text.secondary,
    marginBottom: spacing.lg,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  demoButton: {
    flex: 1,
    minWidth: '45%',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: spacing.sm,
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    gap: spacing.xs,
  },
  buttonText: {
    ...typography.button,
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 12,
  },
});

export default AlertDemo;
