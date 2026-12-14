import { Injectable, inject } from '@angular/core';
import { SiteAnalyticsService } from './site-analytics.service';
import { HERO_COPY } from './site.constants';

export type HeroAbVariant = 'a' | 'b';
export type WhatsAppAbVariant = 'direct' | 'selector';

const STORAGE_HERO = 'contfy_ab_hero_v1';
const STORAGE_WA = 'contfy_ab_whatsapp_v1';

@Injectable({ providedIn: 'root' })
export class SiteAbService {
  private readonly analytics = inject(SiteAnalyticsService);

  readonly heroVariant: HeroAbVariant;
  readonly whatsappVariant: WhatsAppAbVariant;

  constructor() {
    this.heroVariant = this.loadOrAssign(STORAGE_HERO, ['a', 'b']);
    this.whatsappVariant = this.loadOrAssign(STORAGE_WA, ['direct', 'selector']);
    if (typeof sessionStorage !== 'undefined' && !sessionStorage.getItem('contfy_ab_logged')) {
      this.analytics.event('ab_exposure', {
        hero_variant: this.heroVariant,
        whatsapp_variant: this.whatsappVariant,
      });
      sessionStorage.setItem('contfy_ab_logged', '1');
    }
  }

  heroHeadline(): string {
    return this.heroVariant === 'b' ? HERO_COPY.headlineVariantB : HERO_COPY.headline;
  }

  /** Variante B no mobile: mini-seletor antes do WhatsApp no hero. */
  useWhatsAppSelector(): boolean {
    if (typeof window === 'undefined') return false;
    if (this.whatsappVariant !== 'selector') return false;
    return window.matchMedia('(max-width: 900px)').matches;
  }

  private loadOrAssign<T extends string>(key: string, options: readonly [T, T]): T {
    if (typeof localStorage === 'undefined') return options[0];
    const saved = localStorage.getItem(key) as T | null;
    if (saved && options.includes(saved)) return saved;
    const picked = options[Math.random() < 0.5 ? 0 : 1];
    localStorage.setItem(key, picked);
    return picked;
  }
}