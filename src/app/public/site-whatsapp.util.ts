import { SITE } from './site.constants';

export const WHATSAPP_PRESETS = {
  geral: `Olá! Gostaria de falar com a equipe Contfy sobre contabilidade para minha empresa.`,
  troca: `Olá! Já tenho empresa e quero trocar de contador para a Contfy.`,
  abertura: `Olá! Quero abrir uma empresa e entender como funciona o pacote de R$ 900 com taxas inclusas.`,
  migracaoMei: `Olá! Sou MEI e preciso migrar minha empresa para ME/LTDA.`,
  foraSimples: `Olá! Preciso de contabilidade fora do Simples Nacional e gostaria de uma proposta.`,
} as const;

export type WhatsAppPresetKey = keyof typeof WHATSAPP_PRESETS;

export function buildWhatsAppUrl(text?: string, _placement?: string): string {
  const message = text ?? WHATSAPP_PRESETS.geral;
  return `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(message)}`;
}