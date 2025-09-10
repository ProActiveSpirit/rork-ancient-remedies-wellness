import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { debugCompleteApiFlow, testNetworkConnectivity } from '@/utils/debugApiFlow';

/**
 * Debug API Button Component
 * 
 * Add this component to any screen to debug API connectivity
 * Remove this component before production deployment
 */

interface DebugApiButtonProps {
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  visible?: boolean;
}

export const DebugApiButton: React.FC<DebugApiButtonProps> = ({ 
  position = 'bottom-right',
  visible = true 
}) => {
  if (!visible || !__DEV__) {
    return null;
  }

  const handleDebugPress = async () => {
    console.log('🔍 === DEBUG API BUTTON PRESSED ===');
    await debugCompleteApiFlow();
  };

  const handleNetworkTest = async () => {
    console.log('🌐 === NETWORK TEST BUTTON PRESSED ===');
    await testNetworkConnectivity();
  };

  const positionStyle = {
    'top-left': { top: 50, left: 20 },
    'top-right': { top: 50, right: 20 },
    'bottom-left': { bottom: 50, left: 20 },
    'bottom-right': { bottom: 50, right: 20 },
  }[position];

  return (
    <View style={[styles.container, positionStyle]}>
      <TouchableOpacity 
        style={[styles.button, styles.debugButton]} 
        onPress={handleDebugPress}
      >
        <Text style={styles.buttonText}>🔍 Debug API</Text>
      </TouchableOpacity>
      
      <TouchableOpacity 
        style={[styles.button, styles.networkButton]} 
        onPress={handleNetworkTest}
      >
        <Text style={styles.buttonText}>🌐 Test Network</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    zIndex: 9999,
    gap: 8,
  },
  button: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    minWidth: 100,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  debugButton: {
    backgroundColor: '#FF6B6B',
  },
  networkButton: {
    backgroundColor: '#4ECDC4',
  },
  buttonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
});

export default DebugApiButton;
