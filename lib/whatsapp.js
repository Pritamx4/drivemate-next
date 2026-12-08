/**
 * Normalizes a phone number into digits-only international format (91 + 10 digits for India).
 */
export function formatWhatsAppNumber(rawPhone) {
  const digits = String(rawPhone || '').replace(/\D/g, '').replace(/^0+/, '');
  if (!digits) return '';
  return digits.length === 10 ? `91${digits}` : digits;
}

/**
 * Builds an api.whatsapp.com/send URL with digits-only international phone number
 * and an encoded pre-filled message.
 */
export function buildWhatsAppWebUrl(rawPhone, text = '') {
  const waPhone = formatWhatsAppNumber(rawPhone);
  if (!waPhone) return '';

  const params = new URLSearchParams({
    phone: waPhone,
    text,
    type: 'phone_number',
    app_absent: '0',
  });

  return `https://api.whatsapp.com/send/?${params.toString()}`;
}
