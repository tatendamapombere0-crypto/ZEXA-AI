export const ECOCASH_CONFIG = {
  merchantCode: '304918',
  merchantName: 'ZEXA Education',
  supportWhatsappNumber: '263717713396',
  shortDialCode: '*151*2*2#'
} as const;

export function formatEcoCashUssd(
  amountUsd: number,
  merchantCode: string = ECOCASH_CONFIG.merchantCode
): string {
  const cleanAmount = Math.max(1, Math.round(amountUsd));
  return `*151*2*2*${merchantCode}*${cleanAmount}#`;
}

export function formatEcoCashTelUri(
  amountUsd: number,
  merchantCode: string = ECOCASH_CONFIG.merchantCode
): string {
  const cleanAmount = Math.max(1, Math.round(amountUsd));
  return `tel:*151*2*2*${merchantCode}*${cleanAmount}%23`;
}

export interface WhatsAppProofParams {
  reference: string;
  amountUsd: number;
  levelLabel: string;
  termName: string;
  studentEmail: string;
  deviceDate: string;
}

export function buildWhatsAppProofUrl(params: WhatsAppProofParams): string {
  const lines = [
    'Hello ZEXA AI Support, I have sent my EcoCash payment and attached my proof of payment.',
    `Reference: ${params.reference}`,
    `Amount: $${params.amountUsd.toFixed(0)} USD`,
    `Level: ${params.levelLabel}`,
    `Term: ${params.termName}`,
    `Account: ${params.studentEmail}`,
    `Device Date: ${params.deviceDate}`,
    'Please send my Activation Code.'
  ];
  return `https://wa.me/${ECOCASH_CONFIG.supportWhatsappNumber}?text=${encodeURIComponent(
    lines.join('\n')
  )}`;
}
