/**
 * Performance tests for optimized authentication system
 * Run with: npm test -- apiClient.performance.test.ts
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiClient } from '../apiClient';

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

// Mock Supabase
jest.mock('../supabase', () => ({
  supabase: {
    auth: {
      getSession: jest.fn(),
    },
  },
}));

describe('ApiClient Performance Optimizations', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Reset AsyncStorage mocks
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
    (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);
    (AsyncStorage.removeItem as jest.Mock).mockResolvedValue(undefined);
  });

  describe('Multi-layer caching', () => {
    test('should use memory cache for fastest access', async () => {
      // Setup: Create a valid token in memory cache
      const mockToken = 'valid-token-123';
      const expiresAt = Date.now() + 60 * 60 * 1000; // 1 hour from now
      
      // Simulate having a cached token
      (apiClient as any).cachedToken = {
        token: mockToken,
        expiresAt,
        refreshToken: 'refresh-123'
      };

      const startTime = Date.now();
      const token = await (apiClient as any).getAuthToken();
      const endTime = Date.now();

      expect(token).toBe(mockToken);
      expect(endTime - startTime).toBeLessThan(10); // Should be very fast
      expect(AsyncStorage.getItem).not.toHaveBeenCalled(); // Should not hit storage
    });

    test('should fall back to session cache when memory cache is invalid', async () => {
      // Setup: No memory cache, but valid session cache
      (apiClient as any).cachedToken = null;
      
      const mockSessionCache = {
        token: 'session-token-456',
        expiresAt: Date.now() + 60 * 60 * 1000,
        lastRefresh: Date.now() - 10 * 60 * 1000, // 10 minutes ago
        source: 'supabase'
      };

      (AsyncStorage.getItem as jest.Mock).mockImplementation((key) => {
        if (key === 'apiClient_sessionCache') {
          return Promise.resolve(JSON.stringify(mockSessionCache));
        }
        return Promise.resolve(null);
      });

      // Initialize from storage
      await (apiClient as any).initializeFromStorage();

      const token = await (apiClient as any).getAuthToken();
      
      expect(token).toBe('session-token-456');
      expect(AsyncStorage.getItem).toHaveBeenCalledWith('apiClient_sessionCache');
    });

    test('should use fallback session when other caches fail', async () => {
      // Setup: No memory or session cache, but valid fallback
      (apiClient as any).cachedToken = null;
      (apiClient as any).sessionCache = null;
      
      const mockFallbackSession = {
        isValid: true,
        token: 'fallback-token-789',
        expiresAt: Date.now() + 30 * 60 * 1000, // 30 minutes
        userId: 'user-123'
      };

      (AsyncStorage.getItem as jest.Mock).mockImplementation((key) => {
        if (key === 'apiClient_fallbackSession') {
          return Promise.resolve(JSON.stringify(mockFallbackSession));
        }
        return Promise.resolve(null);
      });

      // Initialize from storage
      await (apiClient as any).initializeFromStorage();

      const token = await (apiClient as any).getAuthToken();
      
      expect(token).toBe('fallback-token-789');
    });
  });

  describe('Rate limiting', () => {
    test('should throttle Supabase calls', async () => {
      // Setup: Recent Supabase call
      (apiClient as any).lastSupabaseCall = Date.now() - 10000; // 10 seconds ago
      (apiClient as any).supabaseCallThreshold = 30000; // 30 seconds

      // Mock fallback session
      (apiClient as any).fallbackSession = {
        isValid: true,
        token: 'fallback-token',
        expiresAt: Date.now() + 30 * 60 * 1000
      };

      const token = await (apiClient as any).smartRefreshToken();
      
      // Should use fallback instead of calling Supabase
      expect(token).toBe('fallback-token');
    });

    test('should allow Supabase calls after threshold', async () => {
      // Setup: Old Supabase call
      (apiClient as any).lastSupabaseCall = Date.now() - 60000; // 1 minute ago
      (apiClient as any).supabaseCallThreshold = 30000; // 30 seconds

      // Mock successful Supabase response
      const mockSession = {
        data: {
          session: {
            access_token: 'new-supabase-token',
            refresh_token: 'refresh-token',
            user: { id: 'user-123', email: 'test@example.com' }
          }
        }
      };

      const { supabase } = require('../supabase');
      supabase.auth.getSession.mockResolvedValue(mockSession);

      const token = await (apiClient as any).smartRefreshToken();
      
      expect(token).toBe('new-supabase-token');
      expect(supabase.auth.getSession).toHaveBeenCalled();
    });
  });

  describe('Performance metrics', () => {
    test('should track authentication status correctly', () => {
      // Setup various cache states
      (apiClient as any).cachedToken = {
        token: 'memory-token',
        expiresAt: Date.now() + 60 * 60 * 1000
      };

      (apiClient as any).sessionCache = {
        token: 'session-token',
        expiresAt: Date.now() + 60 * 60 * 1000,
        lastRefresh: Date.now() - 10 * 60 * 1000
      };

      const status = apiClient.getAuthStatus();

      expect(status.isAuthenticated).toBe(true);
      expect(status.tokenCached).toBe(true);
      expect(status.tokenValid).toBe(true);
      expect(status.cacheSource).toBe('memory');
    });

    test('should provide performance recommendations', () => {
      // Setup: Old Supabase call
      (apiClient as any).lastSupabaseCall = Date.now() - 2 * 60 * 60 * 1000; // 2 hours ago

      const metrics = apiClient.getPerformanceMetrics();

      expect(metrics.timeSinceLastSupabaseCall).toBeGreaterThan(60 * 60 * 1000); // > 1 hour
      expect(metrics.recommendedAction).toContain('refresh');
    });
  });

  describe('Cache management', () => {
    test('should clear all caches on logout', async () => {
      // Setup: Populate all caches
      (apiClient as any).cachedToken = { token: 'test' };
      (apiClient as any).sessionCache = { token: 'test' };
      (apiClient as any).fallbackSession = { token: 'test' };

      await apiClient.clearAuthCache();

      expect((apiClient as any).cachedToken).toBeNull();
      expect((apiClient as any).sessionCache).toBeNull();
      expect((apiClient as any).fallbackSession).toBeNull();
      expect(AsyncStorage.removeItem).toHaveBeenCalledTimes(3);
    });

    test('should initialize from storage on startup', async () => {
      const mockData = {
        sessionCache: { token: 'stored-session' },
        fallbackSession: { token: 'stored-fallback' },
        lastSupabaseCall: '1234567890'
      };

      (AsyncStorage.getItem as jest.Mock).mockImplementation((key) => {
        if (key === 'apiClient_sessionCache') {
          return Promise.resolve(JSON.stringify(mockData.sessionCache));
        }
        if (key === 'apiClient_fallbackSession') {
          return Promise.resolve(JSON.stringify(mockData.fallbackSession));
        }
        if (key === 'apiClient_lastSupabaseCall') {
          return Promise.resolve(mockData.lastSupabaseCall);
        }
        return Promise.resolve(null);
      });

      await (apiClient as any).initializeFromStorage();

      expect((apiClient as any).sessionCache).toEqual(mockData.sessionCache);
      expect((apiClient as any).fallbackSession).toEqual(mockData.fallbackSession);
      expect((apiClient as any).lastSupabaseCall).toBe(1234567890);
    });
  });

  describe('Token validation', () => {
    test('should validate tokens with buffer time', () => {
      const now = Date.now();
      const bufferTime = 5 * 60 * 1000; // 5 minutes

      // Token expiring in 10 minutes (should be valid)
      const validToken = {
        token: 'valid',
        expiresAt: now + 10 * 60 * 1000
      };

      // Token expiring in 3 minutes (should be invalid due to buffer)
      const invalidToken = {
        token: 'invalid',
        expiresAt: now + 3 * 60 * 1000
      };

      expect((apiClient as any).isTokenValid(validToken)).toBe(true);
      expect((apiClient as any).isTokenValid(invalidToken)).toBe(false);
    });

    test('should validate session cache with age limits', () => {
      const now = Date.now();

      // Recent session cache (should be valid)
      const validSessionCache = {
        token: 'valid',
        expiresAt: now + 60 * 60 * 1000, // 1 hour
        lastRefresh: now - 10 * 60 * 1000 // 10 minutes ago
      };

      // Old session cache (should be invalid)
      const invalidSessionCache = {
        token: 'invalid',
        expiresAt: now + 60 * 60 * 1000, // 1 hour
        lastRefresh: now - 25 * 60 * 60 * 1000 // 25 hours ago
      };

      expect((apiClient as any).isSessionCacheValid(validSessionCache)).toBe(true);
      expect((apiClient as any).isSessionCacheValid(invalidSessionCache)).toBe(false);
    });
  });
});
