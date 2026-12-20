import { CATEGORIES } from '../data/categories.js';
import { UNIT_MAP, roundQty } from '../data/units.js';

const MAX_ITEMS = 500;
const MAX_NAME = 80;
const CATEGORY_IDS = new Set(CATEGORIES.map((c) => c.id));

function slugify(text) {
  return (
    String(text || 'lista')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'lista'
  );
}

/**
 * Monta o arquivo de uma lista para mandar pelo WhatsApp.
 * mode 'falta' = só o que precisa comprar (quem recebe começa com estoque 0);
 * mode 'tudo' = todos os produtos do perfil, com estoque e mínimo.
 * Preços e histórico nunca vão no arquivo.
 */
export function buildListFile({ profile, products, stores = [], mode = 'falta' }) {
  const storeName = Object.fromEntries(stores.map((s) => [s.id, s.name]));
  const mine = products.filter((p) => p.profileId === profile.id);
  const items = mine
    .filter((p) => mode === 'tudo' || p.currentQty < p.minQty || p.manualBuy)
    .map((p) => {
      const missing = Math.max(0, roundQty((p.minQty || 0) - (p.currentQty || 0)));
      const buyNow = mode === 'falta';
      return {
        name: p.name,
        category: p.category,
        icon: p.icon,
        unit: p.unit,
        minQty: buyNow ? Math.max(missing, 1) : p.minQty,
        currentQty: buyNow ? 0 : p.currentQty,
        store: p.preferredStoreId ? storeName[p.preferredStoreId] || null : null,
      };
    });

  const payload = {
    app: 'List Store',
    kind: 'list',
    version: 1,
    exportedAt: new Date().toISOString(),
    name: profile.name,
    mode,
    ...(profile.event?.date ? { eventDate: profile.event.date } : {}),
    items,
  };
  return {
    filename: `lista-${slugify(profile.name)}.json`,
    text: JSON.stringify(payload, null, 2),
    count: items.length,
  };
}

function num(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 && n < 1e7 ? roundQty(n) : fallback;
}

/**
 * Lê um arquivo recebido (não confiável): valida o formato e limpa cada campo.
 * validIcons: conjunto com os ids de ícone existentes.
 */
export function parseListFile(text, { validIcons = null } = {}) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('Este arquivo não é uma lista do List Store.');
  }
  if (!data || data.app !== 'List Store' || data.kind !== 'list' || !Array.isArray(data.items)) {
    throw new Error('Este arquivo não é uma lista do List Store.');
  }
  if (data.items.length > MAX_ITEMS) {
    throw new Error(`A lista tem itens demais (máximo ${MAX_ITEMS}).`);
  }
  const items = [];
  const seen = new Set();
  for (const raw of data.items) {
    if (!raw || typeof raw.name !== 'string') continue;
    const name = raw.name.trim().slice(0, MAX_NAME);
    const key = name.toLowerCase();
    if (!name || seen.has(key)) continue;
    seen.add(key);
    items.push({
      name,
      category: CATEGORY_IDS.has(raw.category) ? raw.category : 'outros',
      icon: typeof raw.icon === 'string' && (!validIcons || validIcons.has(raw.icon)) ? raw.icon : 'basket',
      unit: UNIT_MAP[raw.unit] ? raw.unit : 'un',
      minQty: num(raw.minQty, 1),
      currentQty: num(raw.currentQty, 0),
      store: typeof raw.store === 'string' ? raw.store.trim().slice(0, 60) || null : null,
    });
  }
  if (items.length === 0) throw new Error('A lista está vazia.');
  const name = typeof data.name === 'string' && data.name.trim() ? data.name.trim().slice(0, 40) : 'Lista recebida';
  const eventDate = typeof data.eventDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data.eventDate) ? data.eventDate : null;
  return { name, items, eventDate };
}
