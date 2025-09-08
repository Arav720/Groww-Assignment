import { RateLimitInfo } from '../types/api';
import { getStorageItem, setStorageItem, STORAGE_KEYS } from '../store/mmkv';
import { API_CONFIG } from '../constants/api';

class RateLimiter {
  private cachedRateLimitInfo: RateLimitInfo | null = null;
  private lastCacheTime: number = 0;
  private readonly CACHE_DURATION = 5000; // Cache for 5 seconds

  private async getRateLimitInfo(): Promise<RateLimitInfo> {
    const now = Date.now();
    
    // Use cached data if available and recent
    if (this.cachedRateLimitInfo && (now - this.lastCacheTime) < this.CACHE_DURATION) {
      return this.cachedRateLimitInfo;
    }

    const stored = await getStorageItem<RateLimitInfo>(STORAGE_KEYS.RATE_LIMIT_DATA);
    
    if (!stored) {
      this.cachedRateLimitInfo = {
        count: 0,
        resetTime: now + 60000, // 1 minute from now
        dailyCount: 0,
        dailyResetTime: now + 86400000, // 24 hours from now
      };
      this.lastCacheTime = now;
      return this.cachedRateLimitInfo;
    }

    // Reset counters if time has passed
    if (now >= stored.resetTime) {
      stored.count = 0;
      stored.resetTime = now + 60000;
    }

    if (now >= stored.dailyResetTime) {
      stored.dailyCount = 0;
      stored.dailyResetTime = now + 86400000;
    }

    this.cachedRateLimitInfo = stored;
    this.lastCacheTime = now;
    return stored;
  }

  private async saveRateLimitInfo(info: RateLimitInfo): Promise<void> {
    this.cachedRateLimitInfo = info;
    this.lastCacheTime = Date.now();
    await setStorageItem(STORAGE_KEYS.RATE_LIMIT_DATA, info);
  }

  async canMakeRequest(): Promise<{ allowed: boolean; waitTime?: number; reason?: string }> {
    const info = await this.getRateLimitInfo();
    const now = Date.now();

    // Check daily limit
    if (info.dailyCount >= API_CONFIG.RATE_LIMITS.FREE_TIER.REQUESTS_PER_DAY) {
      return {
        allowed: false,
        waitTime: info.dailyResetTime - now,
        reason: 'Daily limit exceeded',
      };
    }

    // Check per-minute limit
    if (info.count >= API_CONFIG.RATE_LIMITS.FREE_TIER.REQUESTS_PER_MINUTE) {
      return {
        allowed: false,
        waitTime: info.resetTime - now,
        reason: 'Rate limit exceeded',
      };
    }

    return { allowed: true };
  }

  async recordRequest(): Promise<void> {
    const info = await this.getRateLimitInfo();
    info.count += 1;
    info.dailyCount += 1;
    await this.saveRateLimitInfo(info);
  }

  async getRemainingRequests(): Promise<{ perMinute: number; daily: number }> {
    const info = await this.getRateLimitInfo();
    return {
      perMinute: Math.max(0, API_CONFIG.RATE_LIMITS.FREE_TIER.REQUESTS_PER_MINUTE - info.count),
      daily: Math.max(0, API_CONFIG.RATE_LIMITS.FREE_TIER.REQUESTS_PER_DAY - info.dailyCount),
    };
  }

  async getNextResetTime(): Promise<{ perMinute: number; daily: number }> {
    const info = await this.getRateLimitInfo();
    return {
      perMinute: info.resetTime,
      daily: info.dailyResetTime,
    };
  }

  // Method to add artificial delay between requests
  async throttleRequest(): Promise<void> {
    const THROTTLE_DELAY = 30000; // 30 seconds between requests (2 per minute to be very safe)
    return new Promise(resolve => setTimeout(resolve, THROTTLE_DELAY));
  }
}

export const rateLimiter = new RateLimiter();