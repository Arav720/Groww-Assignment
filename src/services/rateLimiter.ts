import { RateLimitInfo } from '../types/api';
import { getStorageItem, setStorageItem, STORAGE_KEYS } from '../store/mmkv';
import { API_CONFIG } from '../constants/api';

class RateLimiter {
  private getRateLimitInfo(): RateLimitInfo {
    const stored = getStorageItem<RateLimitInfo>(STORAGE_KEYS.RATE_LIMIT_DATA);
    const now = Date.now();
    
    if (!stored) {
      return {
        count: 0,
        resetTime: now + 60000, // 1 minute from now
        dailyCount: 0,
        dailyResetTime: now + 86400000, // 24 hours from now
      };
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

    return stored;
  }

  private saveRateLimitInfo(info: RateLimitInfo): void {
    setStorageItem(STORAGE_KEYS.RATE_LIMIT_DATA, info);
  }

  canMakeRequest(): { allowed: boolean; waitTime?: number; reason?: string } {
    const info = this.getRateLimitInfo();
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

  recordRequest(): void {
    const info = this.getRateLimitInfo();
    info.count += 1;
    info.dailyCount += 1;
    this.saveRateLimitInfo(info);
  }

  getRemainingRequests(): { perMinute: number; daily: number } {
    const info = this.getRateLimitInfo();
    return {
      perMinute: Math.max(0, API_CONFIG.RATE_LIMITS.FREE_TIER.REQUESTS_PER_MINUTE - info.count),
      daily: Math.max(0, API_CONFIG.RATE_LIMITS.FREE_TIER.REQUESTS_PER_DAY - info.dailyCount),
    };
  }

  getNextResetTime(): { perMinute: number; daily: number } {
    const info = this.getRateLimitInfo();
    return {
      perMinute: info.resetTime,
      daily: info.dailyResetTime,
    };
  }

  // Method to add artificial delay between requests
  async throttleRequest(): Promise<void> {
    const THROTTLE_DELAY = 20000; // 20 seconds between requests (3 per minute to be very safe)
    return new Promise(resolve => setTimeout(resolve, THROTTLE_DELAY));
  }
}

export const rateLimiter = new RateLimiter();