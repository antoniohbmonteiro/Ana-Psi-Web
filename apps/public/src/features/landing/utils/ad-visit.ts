export const AD_WHATSAPP_MESSAGE =
  'Olá, Ana! Vi seu anúncio e quero marcar uma primeira sessão. Quais horários você tem?';

const adClickParams = ['gclid', 'gbraid', 'wbraid'] as const;

// O Google Ads acrescenta um destes parâmetros ao endereço quando a visita vem de um anúncio.
export function isAdVisit(search: string) {
  const params = new URLSearchParams(search);

  return adClickParams.some((name) => params.has(name));
}
