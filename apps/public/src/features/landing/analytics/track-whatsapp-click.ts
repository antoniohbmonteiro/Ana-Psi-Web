import { getAnalyticsInstance } from '@/lib/firebase/analytics';

type WhatsappLocation = 'header' | 'hero' | 'about' | 'faq' | 'final_cta' | 'floating_button';

type TrackWhatsappClickParams = {
  location: WhatsappLocation;
  label?: string;
};

// Um registro por visita: cliques repetidos da mesma pessoa inflavam as
// conversões do Google Ads e ensinavam a campanha a buscar o público errado.
let hasTrackedClick = false;

export function trackWhatsappClick({ location, label }: TrackWhatsappClickParams) {
  if (hasTrackedClick) {
    return;
  }

  hasTrackedClick = true;

  void getAnalyticsInstance()
    .then(async (analytics) => {
      if (!analytics) {
        return;
      }

      const { logEvent } = await import('firebase/analytics');

      logEvent(analytics, 'whatsapp_click', {
        location,
        ...(label ? { label } : {}),
      });
    })
    .catch(() => {
      // no-op: tracking should never block navigation
    });
}
