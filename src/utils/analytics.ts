/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Analytics helpers for GA4.
 * All gtag calls are deferred to the next task so click handlers can paint
 * first (INP-friendly). Navigation / WhatsApp open must not wait on tracking.
 */

declare global {
  interface Window {
    gtag?: (
      command: 'event' | 'config' | 'set' | 'js',
      action: string | Date,
      params?: Record<string, any>
    ) => void;
    dataLayer?: any[];
  }
}

/**
 * Dispatch a GA4 event without blocking the current interaction.
 * Uses setTimeout(0) so the browser can paint / navigate first (INP).
 */
export function trackEvent(eventName: string, params?: Record<string, any>): void {
  if (typeof window === 'undefined') return;

  const send = () => {
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, params);
    }
  };

  // Defer off the interaction critical path
  setTimeout(send, 0);
}

/**
 * Helper to track CTA clicks with standard 'click_cta' and 'button_name' parameter.
 */
export function trackCtaClick(
  buttonName: string,
  locationOrParams?: string | Record<string, any>,
  extraParams?: Record<string, any>
): void {
  const params: Record<string, any> = {
    button_name: buttonName,
  };

  if (typeof locationOrParams === 'string') {
    params.cta_location = locationOrParams;
    if (extraParams) {
      Object.assign(params, extraParams);
    }
  } else if (typeof locationOrParams === 'object' && locationOrParams !== null) {
    Object.assign(params, locationOrParams);
  }

  trackEvent('click_cta', params);
}

/**
 * Tracks WhatsApp CTA clicks across the site (Lead generation & engagement).
 */
export function trackWhatsAppClick(
  location: string,
  message?: string,
  extraParams?: Record<string, any>
): void {
  trackEvent('click_cta', {
    button_name: `whatsapp_${location}`,
    cta_location: location,
    message_preview: message ? message.slice(0, 100) : undefined,
    method: 'whatsapp',
    ...extraParams,
  });

  trackEvent('contact_whatsapp', {
    event_category: 'engagement',
    event_label: location,
    cta_location: location,
    message_preview: message ? message.slice(0, 100) : undefined,
    method: 'whatsapp',
    ...extraParams,
  });

  trackEvent('generate_lead', {
    event_category: 'leads',
    event_label: location,
    lead_type: 'whatsapp',
    cta_location: location,
    ...extraParams,
  });
}

/**
 * Tracks Instagram outbound link clicks.
 */
export function trackInstagramClick(location: string): void {
  trackEvent('click_cta', {
    button_name: `instagram_${location}`,
    cta_location: location,
    network: 'instagram',
  });

  trackEvent('social_click', {
    event_category: 'social',
    network: 'instagram',
    event_label: location,
    cta_location: location,
  });
}

/**
 * Tracks inquiries on haute couture collection pieces.
 */
export function trackCollectionInquiry(itemName: string, category: string): void {
  trackWhatsAppClick('collection', `Consulta por pieza: ${itemName}`, {
    item_name: itemName,
    item_category: category,
  });
}

/**
 * Tracks inquiries on catalog products (Trucadoras, Suspensores, etc.).
 */
export function trackCatalogInquiry(productName: string, productId?: string): void {
  trackEvent('click_cta', {
    button_name: `catalog_item_${productId || productName.toLowerCase().replace(/\s+/g, '_')}`,
    item_name: productName,
  });

  trackWhatsAppClick('catalog', `Consulta por producto: ${productName}`, {
    item_name: productName,
    item_id: productId,
  });
}

/**
 * Tracks inquiries on custom services (Alta costura, confección, vestuario).
 */
export function trackServiceInquiry(serviceTitle: string, serviceNumber: string): void {
  trackEvent('click_cta', {
    button_name: `service_${serviceNumber}_${serviceTitle.toLowerCase().replace(/\s+/g, '_')}`,
    service_title: serviceTitle,
    service_number: serviceNumber,
  });

  trackWhatsAppClick('services', `Consulta por servicio: ${serviceTitle}`, {
    service_title: serviceTitle,
    service_number: serviceNumber,
  });
}

