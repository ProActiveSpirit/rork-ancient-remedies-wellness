import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { apiClient } from '@/lib/apiClient';
import colors from '@/constants/colors';
import typography from '@/constants/typography';

interface AuthPerformanceMonitorProps {
  visible?: boolean;
  onToggle?: () => void;
}

export default function AuthPerformanceMonitor({ 
  visible = false, 
  onToggle 
}: AuthPerformanceMonitorProps) {
  const [authStatus, setAuthStatus] = useState<any>(null);
  const [performanceMetrics, setPerformanceMetrics] = useState<any>(null);
  const [refreshCount, setRefreshCount] = useState(0);

  useEffect(() => {
    if (visible) {
      updateMetrics();
      const interval = setInterval(updateMetrics, 2000); // Update every 2 seconds
      return () => clearInterval(interval);
    }
  }, [visible]);

  const updateMetrics = () => {
    const status = apiClient.getAuthStatus();
    const metrics = apiClient.getPerformanceMetrics();
    setAuthStatus(status);
    setPerformanceMetrics(metrics);
    setRefreshCount(prev => prev + 1);
  };

  const handleForceRefresh = async () => {
    console.log('🔄 Force refreshing authentication...');
    await apiClient.forceRefreshAuth();
    updateMetrics();
  };

  const handleClearCache = async () => {
    console.log('🧹 Clearing auth cache...');
    await apiClient.clearAuthCache();
    updateMetrics();
  };

  const formatTime = (ms: number) => {
    if (ms < 1000) return `${ms}ms`;
    if (ms < 60000) return `${Math.round(ms / 1000)}s`;
    return `${Math.round(ms / 60000)}m`;
  };

  const getStatusColor = (isValid: boolean) => {
    return isValid ? colors.accent.success : colors.accent.error;
  };

  if (!visible) {
    return (
      <TouchableOpacity style={styles.toggleButton} onPress={onToggle}>
        <Text style={styles.toggleText}>📊</Text>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.container}>
      {/* <View style={styles.header}>
        <Text style={styles.title}>Auth Performance Monitor</Text>
        <TouchableOpacity onPress={onToggle} style={styles.closeButton}>
          <Text style={styles.closeText}>✕</Text>
        </TouchableOpacity>
      </View> */}

      {authStatus && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Authentication Status</Text>
          <View style={styles.statusGrid}>
            <View style={styles.statusItem}>
              <Text style={styles.statusLabel}>Authenticated</Text>
              <Text style={[styles.statusValue, { color: getStatusColor(authStatus.isAuthenticated) }]}>
                {authStatus.isAuthenticated ? '✅' : '❌'}
              </Text>
            </View>
            
            <View style={styles.statusItem}>
              <Text style={styles.statusLabel}>Cache Source</Text>
              <Text style={styles.statusValue}>{authStatus.cacheSource || 'none'}</Text>
            </View>
            
            <View style={styles.statusItem}>
              <Text style={styles.statusLabel}>Token Valid</Text>
              <Text style={[styles.statusValue, { color: getStatusColor(authStatus.tokenValid) }]}>
                {authStatus.tokenValid ? '✅' : '❌'}
              </Text>
            </View>
            
            <View style={styles.statusItem}>
              <Text style={styles.statusLabel}>Session Cache</Text>
              <Text style={[styles.statusValue, { color: getStatusColor(authStatus.sessionCacheValid) }]}>
                {authStatus.sessionCacheValid ? '✅' : '❌'}
              </Text>
            </View>
            
            <View style={styles.statusItem}>
              <Text style={styles.statusLabel}>Fallback</Text>
              <Text style={[styles.statusValue, { color: getStatusColor(authStatus.fallbackSessionValid) }]}>
                {authStatus.fallbackSessionValid ? '✅' : '❌'}
              </Text>
            </View>
          </View>
        </View>
      )}

      {performanceMetrics && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Performance Metrics</Text>
          <View style={styles.metricsContainer}>
            <Text style={styles.metricText}>
              Last Supabase Call: {formatTime(performanceMetrics.timeSinceLastSupabaseCall)} ago
            </Text>
            <Text style={styles.metricText}>
              Cache Hit Rate: {performanceMetrics.cacheHitRate}
            </Text>
            <Text style={styles.metricText}>
              Recommendation: {performanceMetrics.recommendedAction}
            </Text>
            <Text style={styles.metricText}>
              Refreshes: {refreshCount}
            </Text>
          </View>
        </View>
      )}

      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionButton} onPress={handleForceRefresh}>
          <Text style={styles.actionText}>Force Refresh</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton} onPress={handleClearCache}>
          <Text style={styles.actionText}>Clear Cache</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton} onPress={updateMetrics}>
          <Text style={styles.actionText}>Update</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 100,
    right: 10,
    width: 300,
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 1000,
  },
  toggleButton: {
    position: 'absolute',
    top: 100,
    right: 10,
    width: 40,
    height: 40,
    backgroundColor: colors.primary,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
  toggleText: {
    fontSize: 18,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    ...typography.h4,
    color: colors.text.primary,
    fontWeight: '600',
  },
  closeButton: {
    padding: 4,
  },
  closeText: {
    fontSize: 16,
    color: colors.text.secondary,
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    ...typography.bodySmall,
    color: colors.text.secondary,
    fontWeight: '600',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  statusGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  statusItem: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: colors.surface,
    padding: 8,
    borderRadius: 6,
  },
  statusLabel: {
    ...typography.bodySmall,
    color: colors.text.secondary,
    fontSize: 10,
  },
  statusValue: {
    ...typography.bodySmall,
    fontWeight: '600',
    marginTop: 2,
  },
  metricsContainer: {
    gap: 4,
  },
  metricText: {
    ...typography.bodySmall,
    color: colors.text.primary,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    backgroundColor: colors.primary,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignItems: 'center',
  },
  actionText: {
    ...typography.bodySmall,
    color: colors.background,
    fontWeight: '600',
    fontSize: 10,
  },
});
