import { Injectable } from '@angular/core';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    gtag_report_conversion?: (url?: string) => boolean;
  }
}

@Injectable({ providedIn: 'root' })
export class SiteAnalyticsService {
  event(name: string, params?: Record<string, string | number | boolean>): void {
    if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
    window.gtag('event', name, params ?? {});
  }

  clickWhatsApp(
    placement: string,
    url: string,
    useAdsConversion = false,
    extra?: Record<string, string>,
  ): void {
    this.event('click_whatsapp_cta', { placement, ...extra });
    if (useAdsConversion && typeof window.gtag_report_conversion === 'function') {
      window.gtag_report_conversion(url);
      return;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  viewPricingSection(): void {
    this.event('view_pricing_section');
  }

  selectJourneyCard(journeyId: string): void {
    this.event('select_journey_card', { journey_id: journeyId });
  }

  generateLeadForm(necessidade: string): void {
    this.event('generate_lead_form', { necessidade });
  }

  clickClientPortal(placement: string): void {
    this.event('click_client_portal', { placement });
  }
}