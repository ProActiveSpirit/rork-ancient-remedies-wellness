import { AppState, AppStateStatus } from 'react-native';
import { feedService } from './feedService';
import { contentManager } from './contentManager';
import { FeedItem } from '@/types';

/**
 * Background Update Service
 * 
 * Handles automatic content updates, background refresh, and change detection.
 * This service ensures users always have the latest content without manual intervention.
 */

type UpdateListener = (newContent: FeedItem[], hasChanges: boolean) => void;
type ErrorListener = (error: Error) => void;

class BackgroundUpdateService {
  private updateInterval: NodeJS.Timeout | null = null;
  private appStateSubscription: any = null;
  private updateListeners: UpdateListener[] = [];
  private errorListeners: ErrorListener[] = [];
  private lastContentHash: string = '';
  private isRunning: boolean = false;
  private updateIntervalMs: number = 30 * 60 * 1000; // 10 minutes default

  constructor() {
    this.setupAppStateListener();
  }

  /**
   * Start the background update service
   */
  start(intervalMinutes: number = 30): void {
    if (this.isRunning) {
      console.log('Background update service already running');
      return;
    }

    this.updateIntervalMs = intervalMinutes * 60 * 1000;
    this.isRunning = true;

    // Initial content load
    this.performUpdate();

    // Set up periodic updates
    this.updateInterval = setInterval(() => {
      this.performUpdate();
    }, this.updateIntervalMs);

    console.log(`Background update service started with ${intervalMinutes} minute intervals`);
  }

  /**
   * Stop the background update service
   */
  stop(): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }

    this.isRunning = false;
    console.log('Background update service stopped');
  }

  /**
   * Add listener for content updates
   */
  addUpdateListener(listener: UpdateListener): void {
    this.updateListeners.push(listener);
  }

  /**
   * Remove update listener
   */
  removeUpdateListener(listener: UpdateListener): void {
    this.updateListeners = this.updateListeners.filter(l => l !== listener);
  }

  /**
   * Add listener for errors
   */
  addErrorListener(listener: ErrorListener): void {
    this.errorListeners.push(listener);
  }

  /**
   * Remove error listener
   */
  removeErrorListener(listener: ErrorListener): void {
    this.errorListeners = this.errorListeners.filter(l => l !== listener);
  }

  /**
   * Force an immediate update
   */
  async forceUpdate(): Promise<void> {
    await this.performUpdate(true);
  }

  /**
   * Check if service is running
   */
  isServiceRunning(): boolean {
    return this.isRunning;
  }

  /**
   * Get current update interval in minutes
   */
  getUpdateInterval(): number {
    return this.updateIntervalMs / (60 * 1000);
  }

  /**
   * Set new update interval
   */
  setUpdateInterval(minutes: number): void {
    this.updateIntervalMs = minutes * 60 * 1000;
    
    if (this.isRunning) {
      // Restart with new interval
      this.stop();
      this.start(minutes);
    }
  }

  /**
   * Perform content update
   */
  private async performUpdate(force: boolean = false): Promise<void> {
    try {
      // Get fresh content
      const newContent = await feedService.getAllFeedContent(force);
      
      // Calculate content hash to detect changes
      const newHash = this.calculateContentHash(newContent);
      const hasChanges = newHash !== this.lastContentHash;

      if (hasChanges || force) {
        this.lastContentHash = newHash;
        
        // Notify listeners
        this.updateListeners.forEach(listener => {
          try {
            listener(newContent, hasChanges);
          } catch (error) {
            console.error('Error in update listener:', error);
          }
        });

        console.log(`Content updated: ${newContent.length} items, changes: ${hasChanges}`);
      } else {
        console.log('No content changes detected');
      }

    } catch (error) {
      console.error('Background update failed:', error);
      
      // Notify error listeners
      this.errorListeners.forEach(listener => {
        try {
          listener(error as Error);
        } catch (listenerError) {
          console.error('Error in error listener:', listenerError);
        }
      });
    }
  }

  /**
   * Calculate hash of content for change detection
   */
  private calculateContentHash(content: FeedItem[]): string {
    // Create a simple hash based on content IDs and published dates
    const hashData = content
      .map(item => `${item.id}-${item.publishedDate}`)
      .sort()
      .join('|');
    
    // Simple hash function
    let hash = 0;
    for (let i = 0; i < hashData.length; i++) {
      const char = hashData.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    
    return hash.toString();
  }

  /**
   * Setup app state listener for foreground/background transitions
   */
  private setupAppStateListener(): void {
    this.appStateSubscription = AppState.addEventListener(
      'change',
      this.handleAppStateChange.bind(this)
    );
  }

  /**
   * Handle app state changes
   */
  private handleAppStateChange(nextAppState: AppStateStatus): void {
    if (nextAppState === 'active' && this.isRunning) {
      // App came to foreground, perform immediate update
      console.log('App became active, performing immediate content update');
      this.performUpdate();
    }
  }

  /**
   * Get service statistics
   */
  getStats(): {
    isRunning: boolean;
    intervalMinutes: number;
    listenersCount: number;
    lastContentHash: string;
  } {
    return {
      isRunning: this.isRunning,
      intervalMinutes: this.getUpdateInterval(),
      listenersCount: this.updateListeners.length,
      lastContentHash: this.lastContentHash,
    };
  }

  /**
   * Cleanup resources
   */
  cleanup(): void {
    this.stop();
    
    if (this.appStateSubscription) {
      this.appStateSubscription.remove();
      this.appStateSubscription = null;
    }

    this.updateListeners = [];
    this.errorListeners = [];
  }
}

// Export singleton instance
export const backgroundUpdateService = new BackgroundUpdateService();

/**
 * Hook for using background updates in React components
 */
export const useBackgroundUpdates = () => {
  if (!React) {
    console.warn('React not available for useBackgroundUpdates hook');
    return {
      isRunning: false,
      lastUpdate: null,
      error: null,
      forceUpdate: async () => {},
      startService: () => {},
      stopService: () => {},
      stats: { isRunning: false, intervalMinutes: 0, listenersCount: 0, lastContentHash: '' },
    };
  }

  const [isRunning, setIsRunning] = React.useState(backgroundUpdateService.isServiceRunning());
  const [lastUpdate, setLastUpdate] = React.useState<Date | null>(null);
  const [error, setError] = React.useState<Error | null>(null);

  React.useEffect(() => {
    const updateListener: UpdateListener = (newContent, hasChanges) => {
      if (hasChanges) {
        setLastUpdate(new Date());
        setError(null);
      }
    };

    const errorListener: ErrorListener = (error) => {
      setError(error);
    };

    backgroundUpdateService.addUpdateListener(updateListener);
    backgroundUpdateService.addErrorListener(errorListener);

    // Start service if not running
    if (!backgroundUpdateService.isServiceRunning()) {
      backgroundUpdateService.start();
      setIsRunning(true);
    }

    return () => {
      backgroundUpdateService.removeUpdateListener(updateListener);
      backgroundUpdateService.removeErrorListener(errorListener);
    };
  }, []);

  const forceUpdate = React.useCallback(async () => {
    await backgroundUpdateService.forceUpdate();
  }, []);

  const startService = React.useCallback((intervalMinutes?: number) => {
    backgroundUpdateService.start(intervalMinutes);
    setIsRunning(true);
  }, []);

  const stopService = React.useCallback(() => {
    backgroundUpdateService.stop();
    setIsRunning(false);
  }, []);

  return {
    isRunning,
    lastUpdate,
    error,
    forceUpdate,
    startService,
    stopService,
    stats: backgroundUpdateService.getStats(),
  };
};

// Note: React import for the hook
let React: any = null;
try {
  React = require('react');
} catch (error) {
  console.warn('React not available for background update hook');
}
