// =========================================================================
// CENTRAL OFFER & PARTNERSHIP CONFIG — Edit these values anytime
// =========================================================================
export const WHATSAPP_NUMBER = '201007176105'; // Egyptian format without '+'
export const REMAINING_SPOTS = 5; // Current available spots (out of TOTAL_SPOTS)
export const TOTAL_SPOTS = 5; // Total spots for Mansoura offer
export const OFFER_YOUTUBE_ID = 'GZLWx0KKRWg'; // YouTube Shorts ID (https://youtube.com/shorts/GZLWx0KKRWg)

/**
 * Builds a pre-filled WhatsApp click-to-chat URL using the central WHATSAPP_NUMBER.
 */
export function buildWhatsAppUrl(message: string): string {
  const cleanNumber = WHATSAPP_NUMBER.replace(/\D/g, '');
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}
