import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
} from 'react-native';
import { apiClient } from '@/lib/apiClient';
import { autoLogoutService } from '@/lib/autoLogoutService';
import { useUserStore } from '@/hooks/useUserStore';
import { useManualLogout, useLogoutStatus } from '@/hooks/useAuthRedirect';
import colors from '@/constants/colors';
import typography from '@/constants/typography';

/**
 * JWT Expiration Test Component
 * 
 * This component provides testing utilities for JWT expiration handling.
 * Use this component to test and demonstrate the automatic logout functionality.
 * 
 * ⚠️ This component should only be used in development/testing environments.
 */

interface TestResult {
  test: string;
  status: 'success' | 'error' | 'pending';
  message: string;
  timestamp: string;
}

export default function JWTExpirationTest() {
  const { isAuthenticated, user } = useUserStore();
  const { triggerManualLogout } = useManualLogout();
  const { isHandlingLogout } = useLogoutStatus();
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [isRunningTests, setIsRunningTests] = useState(false);

  const addTestResult = (test: string, status: 'success' | 'error' | 'pending', message: string) => {
    const result: TestResult = {
      test,
      status,
      message,
      timestamp: new Date().toLocaleTimeString()
    };
    setTestResults(prev => [result, ...prev]);
  };

  const clearTestResults = () => {
    setTestResults([]);
  };

  const testAuthStatus = async () => {
    addTestResult('Auth Status Check', 'pending', 'Checking authentication status...');
    
    try {
      const authStatus = apiClient.getAuthStatus();
      const statusMessage = `
        Authenticated: ${authStatus.isAuthenticated}
        Token Cached: ${authStatus.tokenCached}
        Token Valid: ${authStatus.tokenValid}
        Cache Source: ${authStatus.cacheSource}
        Expires At: ${authStatus.expiresAt ? new Date(authStatus.expiresAt).toLocaleString() : 'N/A'}
      `;
      
      addTestResult('Auth Status Check', 'success', statusMessage);
    } catch (error) {
      addTestResult('Auth Status Check', 'error', `Error: ${error}`);
    }
  };

  const testAPICall = async () => {
    addTestResult('API Call Test', 'pending', 'Making test API call...');
    
    try {
      const response = await apiClient.get('/shopify/test/connection');
      
      if (response.success) {
        addTestResult('API Call Test', 'success', 'API call successful');
      } else {
        addTestResult('API Call Test', 'error', `API call failed: ${response.error}`);
      }
    } catch (error: any) {
      if (error.isJWTExpired) {
        addTestResult('API Call Test', 'success', 'JWT expiration detected and handled correctly');
      } else {
        addTestResult('API Call Test', 'error', `API call error: ${error.error || error.message}`);
      }
    }
  };

  const testManualLogout = async () => {
    addTestResult('Manual Logout Test', 'pending', 'Triggering manual logout...');
    
    try {
      await triggerManualLogout();
      addTestResult('Manual Logout Test', 'success', 'Manual logout completed');
    } catch (error) {
      addTestResult('Manual Logout Test', 'error', `Manual logout failed: ${error}`);
    }
  };

  const testAutoLogout = async () => {
    addTestResult('Auto Logout Test', 'pending', 'Triggering automatic logout...');
    
    try {
      await autoLogoutService.handleAutomaticLogout();
      addTestResult('Auto Logout Test', 'success', 'Automatic logout completed');
    } catch (error) {
      addTestResult('Auto Logout Test', 'error', `Automatic logout failed: ${error}`);
    }
  };

  const simulateJWTExpiration = async () => {
    addTestResult('JWT Expiration Simulation', 'pending', 'Simulating JWT expiration...');
    
    try {
      // Clear auth cache to simulate expired tokens
      await apiClient.clearAuthCache(true);
      
      // Try to make an API call that should trigger expiration handling
      await testAPICall();
      
      addTestResult('JWT Expiration Simulation', 'success', 'JWT expiration simulation completed');
    } catch (error) {
      addTestResult('JWT Expiration Simulation', 'error', `Simulation failed: ${error}`);
    }
  };

  const runAllTests = async () => {
    setIsRunningTests(true);
    clearTestResults();
    
    addTestResult('Test Suite', 'pending', 'Starting comprehensive JWT expiration tests...');
    
    try {
      await testAuthStatus();
      await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second
      
      await testAPICall();
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      await simulateJWTExpiration();
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      addTestResult('Test Suite', 'success', 'All tests completed');
    } catch (error) {
      addTestResult('Test Suite', 'error', `Test suite failed: ${error}`);
    } finally {
      setIsRunningTests(false);
    }
  };

  const getStatusColor = (status: 'success' | 'error' | 'pending') => {
    switch (status) {
      case 'success': return colors.accent.success;
      case 'error': return colors.accent.error;
      case 'pending': return colors.accent.warning;
      default: return colors.text.secondary;
    }
  };

  if (!isAuthenticated) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>JWT Expiration Test</Text>
        <Text style={styles.subtitle}>Please sign in to test JWT expiration handling</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>JWT Expiration Test</Text>
      <Text style={styles.subtitle}>Test automatic logout and JWT expiration handling</Text>
      
      <View style={styles.userInfo}>
        <Text style={styles.userText}>Logged in as: {user?.name || user?.email}</Text>
        <Text style={styles.statusText}>
          Status: {isHandlingLogout ? 'Handling Logout' : 'Active'}
        </Text>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity 
          style={[styles.button, styles.primaryButton]} 
          onPress={runAllTests}
          disabled={isRunningTests}
        >
          <Text style={styles.buttonText}>
            {isRunningTests ? 'Running Tests...' : 'Run All Tests'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.button} onPress={testAuthStatus}>
          <Text style={styles.buttonText}>Check Auth Status</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.button} onPress={testAPICall}>
          <Text style={styles.buttonText}>Test API Call</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.button} onPress={simulateJWTExpiration}>
          <Text style={styles.buttonText}>Simulate JWT Expiration</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.button, styles.dangerButton]} 
          onPress={testManualLogout}
        >
          <Text style={styles.buttonText}>Manual Logout</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.button} onPress={clearTestResults}>
          <Text style={styles.buttonText}>Clear Results</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.resultsContainer}>
        <Text style={styles.resultsTitle}>Test Results</Text>
        {testResults.length === 0 ? (
          <Text style={styles.noResults}>No test results yet</Text>
        ) : (
          testResults.map((result, index) => (
            <View key={index} style={styles.resultItem}>
              <View style={styles.resultHeader}>
                <Text style={styles.resultTest}>{result.test}</Text>
                <Text style={[styles.resultStatus, { color: getStatusColor(result.status) }]}>
                  {result.status.toUpperCase()}
                </Text>
              </View>
              <Text style={styles.resultMessage}>{result.message}</Text>
              <Text style={styles.resultTimestamp}>{result.timestamp}</Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: colors.background,
  },
  title: {
    ...typography.h2,
    color: colors.text.primary,
    marginBottom: 8,
  },
  subtitle: {
    ...typography.body,
    color: colors.text.secondary,
    marginBottom: 16,
  },
  userInfo: {
    backgroundColor: colors.surface,
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  userText: {
    ...typography.bodySmall,
    color: colors.text.primary,
  },
  statusText: {
    ...typography.caption,
    color: colors.text.secondary,
    marginTop: 4,
  },
  buttonContainer: {
    marginBottom: 24,
  },
  button: {
    backgroundColor: colors.surface,
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: colors.primary,
  },
  dangerButton: {
    backgroundColor: colors.accent.error,
  },
  buttonText: {
    ...typography.button,
    color: colors.text.primary,
  },
  resultsContainer: {
    flex: 1,
  },
  resultsTitle: {
    ...typography.h3,
    color: colors.text.primary,
    marginBottom: 12,
  },
  noResults: {
    ...typography.body,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: 24,
  },
  resultItem: {
    backgroundColor: colors.surface,
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  resultTest: {
    ...typography.bodySmall,
    fontWeight: 'bold',
    color: colors.text.primary,
  },
  resultStatus: {
    ...typography.caption,
    fontWeight: 'bold',
  },
  resultMessage: {
    ...typography.caption,
    color: colors.text.secondary,
    marginBottom: 4,
  },
  resultTimestamp: {
    ...typography.caption,
    color: colors.text.secondary,
    fontSize: 10,
  },
});
