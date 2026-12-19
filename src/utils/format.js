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
    const storeTag = store ? ` [${store.code}]` : '';
    const profileTag = unified && profileMap[item.profileId] ? ` (${profileMap[item.profileId].name})` : '';
    lines.push(`☐ ${item.name} — *${qtyText}*${storeTag}${profileTag}`);
  });

  return lines.join('\n');
}
