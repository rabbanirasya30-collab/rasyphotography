/** Ubah nomor lokal/internasional menjadi format wa.me (digit saja, awalan kode negara). */
export function normalizePhone(raw: string): string {
  let d = raw.replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith('0')) d = '62' + d.slice(1);
  else if (d.startsWith('8')) d = '62' + d;
  return d;
}

export function isValidPhone(raw: string): boolean {
  const d = normalizePhone(raw);
  return d.length >= 10 && d.length <= 15;
}

export function formatPhoneDisplay(normalized: string): string {
  return normalized ? `+${normalized}` : '';
}
