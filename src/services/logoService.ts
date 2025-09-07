import { LOGO_API } from '../constants/api';

class LogoService {
  private logoCache = new Map<string, string>();

  getLogoUrl(symbol: string): string {
    if (this.logoCache.has(symbol)) {
      return this.logoCache.get(symbol)!;
    }

    const domain = LOGO_API.SYMBOL_TO_DOMAIN[symbol as keyof typeof LOGO_API.SYMBOL_TO_DOMAIN];
    if (domain) {
      const logoUrl = `${LOGO_API.BASE_URL}/${domain}`;
      this.logoCache.set(symbol, logoUrl);
      return logoUrl;
    }

    // Fallback to a generic stock icon or placeholder
    const fallbackUrl = `https://via.placeholder.com/40x40/3B82F6/FFFFFF?text=${symbol}`;
    this.logoCache.set(symbol, fallbackUrl);
    return fallbackUrl;
  }

  preloadLogos(symbols: string[]): void {
    symbols.forEach(symbol => this.getLogoUrl(symbol));
  }

  clearCache(): void {
    this.logoCache.clear();
  }
}

export const logoService = new LogoService();
