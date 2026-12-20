/**
 * Converte texto digitado no celular em número.
 * Aceita "1,5", "1.5", "1.234,56" e "R$ 3,90".
 */
export function parseDecimal(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  let str = String(value ?? '').replace(/[^0-9.,-]/g, '');
  if (!str) return 0;
  const lastComma = str.lastIndexOf(',');
  const lastDot = str.lastIndexOf('.');
  if (lastComma > -1 && lastDot > -1) {
    // o último separador é o decimal
    if (lastComma > lastDot) str = str.replace(/\./g, '').replace(',', '.');
    else str = str.replace(/,/g, '');
  } else if (lastComma > -1) {
    str = str.replace(',', '.');
  }
  const num = parseFloat(str);
  return Number.isFinite(num) ? num : 0;
}

/** Número para exibir num campo de texto (vírgula decimal, sem zeros sobrando). */
export function toInputDecimal(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '';
  return String(Math.round(num * 1000) / 1000).replace('.', ',');
}

export function formatCurrency(value) {
  const num = Number(value) || 0;
  return num.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export function formatQty(value, unit = '') {
  const num = Number(value) || 0;
  const formatted = num.toLocaleString('pt-BR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 3,
  });
  return unit ? `${formatted} ${unit}` : formatted;
}

export function formatDateShort(isoString) {
  if (!isoString) return '';
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
  });
}

export function formatDateTime(isoString) {
  if (!isoString) return '';
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function buildWhatsAppListText({ items, storeMap, profileMap, unified }) {
  if (!items.length) return '';

  const lines = ['*Lista de Compras — List Store*', ''];
  items.forEach((item) => {
    const needed = Math.max(0, (item.minQty || 0) - (item.currentQty || 0));
    const qtyText = needed > 0 ? formatQty(needed, item.unit) : `extra (${item.unit})`;
    const store = item.preferredStoreId ? storeMap[item.preferredStoreId] : null;
    const storeTag = store ? ` [${store.name}]` : '';
    const profileTag = unified && profileMap[item.profileId] ? ` (${profileMap[item.profileId].name})` : '';
    lines.push(`☐ ${item.name} — *${qtyText}*${storeTag}${profileTag}`);
  });

  return lines.join('\n');
}

/** "2026-12-24" -> "24/12/2026" (sem fuso, para não andar um dia). */
export function formatEventDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  return m ? `${m[3]}/${m[2]}/${m[1]}` : '';
}

/** O evento já passou (depois do dia dele)? */
export function isPastEvent(iso, now = new Date()) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if (!m) return false;
  const day = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return day < today;
}
