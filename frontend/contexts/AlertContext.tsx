import React, { createContext, useContext, useState, ReactNode } from 'react';
import CustomAlert, { AlertButton } from '../components/CustomAlert';
import CustomToast from '../components/CustomToast';

export interface AlertOptions {
  title: string;
  message: string;
  type?: 'success' | 'error' | 'warning' | 'info' | 'cart' | 'heart' | 'star' | 'gift';
  buttons?: AlertButton[];
  autoClose?: boolean;
  autoCloseDelay?: number;
  showCloseButton?: boolean;
  customIcon?: React.ReactNode;
}

export interface ToastOptions {
  message: string;
  type?: 'success' | 'error' | 'warning' | 'info' | 'cart' | 'heart' | 'star' | 'gift';
  duration?: number;
  position?: 'top' | 'bottom';
  showCloseButton?: boolean;
  customIcon?: React.ReactNode;
}

interface AlertContextType {
  showAlert: (options: AlertOptions) => void;
  showToast: (options: ToastOptions) => void;
  hideAlert: () => void;
  hideToast: () => void;
  
  // Convenience methods
  showSuccess: (title: string, message: string, buttons?: AlertButton[]) => void;
  showError: (title: string, message: string, buttons?: AlertButton[]) => void;
  showWarning: (title: string, message: string, buttons?: AlertButton[]) => void;
  showInfo: (title: string, message: string, buttons?: AlertButton[]) => void;
  showCartAlert: (title: string, message: string, buttons?: AlertButton[]) => void;
  
  // Toast convenience methods
  showSuccessToast: (message: string) => void;
  showErrorToast: (message: string) => void;
  showWarningToast: (message: string) => void;
  showInfoToast: (message: string) => void;
  showCartToast: (message: string) => void;
}

const AlertContext = createContext<AlertContextType | undefined>(undefined);

interface AlertProviderProps {
  children: ReactNode;
}

export const AlertProvider: React.FC<AlertProviderProps> = ({ children }) => {
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertOptions, setAlertOptions] = useState<AlertOptions>({
    title: '',
    message: '',
  });

  const [toastVisible, setToastVisible] = useState(false);
  const [toastOptions, setToastOptions] = useState<ToastOptions>({
    message: '',
  });

  const showAlert = (options: AlertOptions) => {
    setAlertOptions(options);
    setAlertVisible(true);
  };

  const hideAlert = () => {
    setAlertVisible(false);
  };

  const showToast = (options: ToastOptions) => {
    setToastOptions(options);
    setToastVisible(true);
  };

  const hideToast = () => {
    setToastVisible(false);
  };

  // Convenience methods for alerts
  const showSuccess = (title: string, message: string, buttons?: AlertButton[]) => {
    showAlert({
      title,
      message,
      type: 'success',
      buttons,
      autoClose: !buttons || buttons.length === 0,
      autoCloseDelay: 2500,
    });
  };

  const showError = (title: string, message: string, buttons?: AlertButton[]) => {
    showAlert({
      title,
      message,
      type: 'error',
      buttons,
    });
  };

  const showWarning = (title: string, message: string, buttons?: AlertButton[]) => {
    showAlert({
      title,
      message,
      type: 'warning',
      buttons,
    });
  };

  const showInfo = (title: string, message: string, buttons?: AlertButton[]) => {
    showAlert({
      title,
      message,
      type: 'info',
      buttons,
    });
  };

  const showCartAlert = (title: string, message: string, buttons?: AlertButton[]) => {
    showAlert({
      title,
      message,
      type: 'cart',
      buttons,
      autoClose: !buttons || buttons.length === 0,
      autoCloseDelay: 2500,
    });
  };

  // Convenience methods for toasts
  const showSuccessToast = (message: string) => {
    showToast({
      message,
      type: 'success',
      duration: 3000,
    });
  };

  const showErrorToast = (message: string) => {
    showToast({
      message,
      type: 'error',
      duration: 4000,
    });
  };

  const showWarningToast = (message: string) => {
    showToast({
      message,
      type: 'warning',
      duration: 3500,
    });
  };

  const showInfoToast = (message: string) => {
    showToast({
      message,
      type: 'info',
      duration: 3000,
    });
  };

  const showCartToast = (message: string) => {
    showToast({
      message,
      type: 'cart',
      duration: 2500,
    });
  };

  const contextValue: AlertContextType = {
    showAlert,
    showToast,
    hideAlert,
    hideToast,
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
  };

  return (
    <AlertContext.Provider value={contextValue}>
      {children}
      
      {/* Alert Modal */}
      <CustomAlert
        visible={alertVisible}
        title={alertOptions.title}
        message={alertOptions.message}
        type={alertOptions.type}
        buttons={alertOptions.buttons}
        onClose={hideAlert}
        autoClose={alertOptions.autoClose}
        autoCloseDelay={alertOptions.autoCloseDelay}
        showCloseButton={alertOptions.showCloseButton}
        customIcon={alertOptions.customIcon}
      />

      {/* Toast Notification */}
      <CustomToast
        visible={toastVisible}
        message={toastOptions.message}
        type={toastOptions.type}
        duration={toastOptions.duration}
        onHide={hideToast}
        position={toastOptions.position}
        showCloseButton={toastOptions.showCloseButton}
        customIcon={toastOptions.customIcon}
      />
    </AlertContext.Provider>
  );
};

export const useAlert = (): AlertContextType => {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error('useAlert must be used within an AlertProvider');
  }
  return context;
};

// Legacy compatibility - for easy migration from React Native Alert
export const Alert = {
  alert: (title: string, message?: string, buttons?: AlertButton[]) => {
    // This will be replaced by the context when used within the provider
    console.warn('Alert.alert called outside of AlertProvider context');
  },
};

// Hook to replace Alert.alert with context-aware version
export const useAlertReplacer = () => {
  const { showAlert } = useAlert();
  
  // Replace the global Alert.alert
  React.useEffect(() => {
    Alert.alert = (title: string, message?: string, buttons?: AlertButton[]) => {
      showAlert({
        title,
        message: message || '',
        buttons,
      });
    };
  }, [showAlert]);
};

export default AlertContext;
