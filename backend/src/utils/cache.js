/**
 * Simple in-memory cache utility
 * In production, replace with Redis or similar
 */

class MemoryCache {
  constructor() {
    this.cache = new Map();
    this.timers = new Map();
    
    console.log('💾 Memory cache initialized');
  }

  /**
   * Set a value in cache with TTL
   * @param {string} key - Cache key
   * @param {any} value - Value to cache
   * @param {number} ttlSeconds - Time to live in seconds
   */
  async set(key, value, ttlSeconds = 300) {
    try {
      // Clear existing timer if any
      if (this.timers.has(key)) {
        clearTimeout(this.timers.get(key));
      }

      // Set the value
      this.cache.set(key, {
        value,
        timestamp: Date.now(),
        ttl: ttlSeconds * 1000
      });

      // Set expiration timer
      const timer = setTimeout(() => {
        this.delete(key);
      }, ttlSeconds * 1000);

      this.timers.set(key, timer);
      
      console.log(`💾 Cached: ${key} (TTL: ${ttlSeconds}s)`);
      return true;
      
    } catch (error) {
      console.error('❌ Cache set error:', error);
      return false;
    }
  }

  /**
   * Get a value from cache
   * @param {string} key - Cache key
   * @returns {any|null} Cached value or null if not found/expired
   */
  async get(key) {
    try {
      const item = this.cache.get(key);
      
      if (!item) {
        return null;
      }

      // Check if expired
      const now = Date.now();
      if (now - item.timestamp > item.ttl) {
        this.delete(key);
        return null;
      }

      console.log(`💾 Cache hit: ${key}`);
      return item.value;
      
    } catch (error) {
      console.error('❌ Cache get error:', error);
      return null;
    }
  }

  /**
   * Delete a value from cache
   * @param {string} key - Cache key
   */
  async delete(key) {
    try {
      // Clear timer
      if (this.timers.has(key)) {
        clearTimeout(this.timers.get(key));
        this.timers.delete(key);
      }

      // Delete from cache
      const deleted = this.cache.delete(key);
      
      if (deleted) {
        console.log(`💾 Cache deleted: ${key}`);
      }
      
      return deleted;
      
    } catch (error) {
      console.error('❌ Cache delete error:', error);
      return false;
    }
  }

  /**
   * Clear all cache
   */
  async clear() {
    try {
      // Clear all timers
      for (const timer of this.timers.values()) {
        clearTimeout(timer);
      }
      
      this.cache.clear();
      this.timers.clear();
      
      console.log('💾 Cache cleared');
      return true;
      
    } catch (error) {
      console.error('❌ Cache clear error:', error);
      return false;
    }
  }

  /**
   * Get cache statistics
   */
  async stats() {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys()),
      memory: process.memoryUsage()
    };
  }

  /**
   * Check if key exists in cache
   * @param {string} key - Cache key
   */
  async has(key) {
    const item = this.cache.get(key);
    
    if (!item) {
      return false;
    }

    // Check if expired
    const now = Date.now();
    if (now - item.timestamp > item.ttl) {
      this.delete(key);
      return false;
    }

    return true;
  }
}

// Create singleton instance
const cache = new MemoryCache();

module.exports = cache;
