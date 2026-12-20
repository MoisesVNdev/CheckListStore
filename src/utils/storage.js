const STORAGE_KEY = 'liststore_app_state_v1';
// Chave usada pelo protótipo antigo (Rastro). Lida uma vez para migrar os dados.
const LEGACY_STORAGE_KEYS = ['rastro_app_state_v1'];

function readRawState() {
  const current = localStorage.getItem(STORAGE_KEY);
  if (current) return current;
  for (const key of LEGACY_STORAGE_KEYS) {
    const legacy = localStorage.getItem(key);
    if (legacy) return legacy;
  }
  return null;
}

export function createId(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function getDefaultState() {
  return {
    version: 1,
    profiles: [{ id: 'casa', name: 'Casa' }],
    activeProfileId: 'casa',
    stores: [],
    products: [],
    cartDraft: {},
    receipts: [],
    settings: {
      themeMode: 'light',
      paletteId: 'bloco',
      priceRefMode: 'last', // 'last' | 'lowest'
      unifiedShoppingList: false,
      cartCheckMode: 'confirm', // 'confirm' (marca e confirma em lote) | 'direct'
      themeRev: 2,
    },
  };
}

/** Perfil de evento sempre com todos os campos (backups antigos ou editados à mão). */
export function normalizeProfile(p) {
  if (!p || p.kind !== 'event') return p;
  const ev = p.event && typeof p.event === 'object' ? p.event : {};
  const list = (v) => (Array.isArray(v) ? v : []);
  return {
    ...p,
    event: {
      date: typeof ev.date === 'string' ? ev.date : '',
      people: Number(ev.people) > 0 ? Number(ev.people) : 0,
      participants: list(ev.participants).filter((x) => x && x.id && x.name),
      expenses: list(ev.expenses).filter((x) => x && x.id),
      pixKey: typeof ev.pixKey === 'string' ? ev.pixKey : '',
    },
  };
}

export function loadState() {
  try {
    const raw = readRawState();
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw);
    const defaults = getDefaultState();

    const profiles =
      Array.isArray(parsed.profiles) && parsed.profiles.length > 0
        ? parsed.profiles.map(normalizeProfile)
        : defaults.profiles;

    const activeExists = profiles.some((p) => p.id === parsed.activeProfileId);

    return {
      ...defaults,
      ...parsed,
      profiles,
      activeProfileId: activeExists ? parsed.activeProfileId : profiles[0].id,
      stores: Array.isArray(parsed.stores) ? parsed.stores : [],
      products: Array.isArray(parsed.products) ? parsed.products : [],
      cartDraft: parsed.cartDraft && typeof parsed.cartDraft === 'object' ? parsed.cartDraft : {},
      receipts: Array.isArray(parsed.receipts) ? parsed.receipts : [],
      settings: migrateSettings({
        ...defaults.settings,
        ...(parsed.settings || {}),
      }),
    };
  } catch {
    return getDefaultState();
  }
}

/**
 * v1.0: a cor padrão passou a ser o amarelo "Bloco de Notas".
 * Quem ainda estava na cor padrão antiga (esmeralda) migra uma única vez.
 */
export function migrateSettings(settings) {
  if (settings.themeRev >= 2) return settings;
  return {
    ...settings,
    paletteId: settings.paletteId === 'esmeralda' ? 'bloco' : settings.paletteId,
    themeRev: 2,
  };
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function exportStateJson(state) {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      app: 'List Store',
      version: 1,
      data: state,
    },
    null,
    2
  );
}

export function parseImportedBackup(jsonText) {
  const parsed = JSON.parse(jsonText);
  const candidate = parsed?.data ? parsed.data : parsed;
  if (!candidate || !Array.isArray(candidate.profiles) || !Array.isArray(candidate.products)) {
    throw new Error('Arquivo de backup inválido.');
  }
  const defaults = getDefaultState();
  const profiles = candidate.profiles.length > 0 ? candidate.profiles.map(normalizeProfile) : defaults.profiles;
  return {
    ...defaults,
    ...candidate,
    profiles,
    activeProfileId: profiles.some((p) => p.id === candidate.activeProfileId)
      ? candidate.activeProfileId
      : profiles[0].id,
    settings: migrateSettings({
      ...defaults.settings,
      ...(candidate.settings || {}),
    }),
  };
}

/**
 * Retorna informações de preço de referência e variação (subiu / baixou)
 * para um produto, considerando o modo escolhido ('last' ou 'lowest')
 * e opcionalmente filtrando por supermercado.
 */
export function getProductPriceInfo(product, priceRefMode = 'last', filterStoreId = null) {
  const history = Array.isArray(product.priceHistory) ? product.priceHistory : [];
  if (history.length === 0) {
    return {
      refPrice: null,
      refStoreId: product.preferredStoreId || null,
      trend: null, // 'up' | 'down' | 'same' | null
      lastPrice: null,
      lowestPrice: null,
    };
  }

  const scoped =
    filterStoreId && history.some((h) => h.storeId === filterStoreId)
      ? history.filter((h) => h.storeId === filterStoreId)
      : history;

  const lastEntry = scoped[scoped.length - 1];
  const prevEntry = scoped.length >= 2 ? scoped[scoped.length - 2] : null;

  let lowestEntry = scoped[0];
  for (const entry of scoped) {
    if (entry.unitPrice < lowestEntry.unitPrice) {
      lowestEntry = entry;
    }
  }

  const chosen = priceRefMode === 'lowest' ? lowestEntry : lastEntry;

  let trend = null;
  if (prevEntry && lastEntry.unitPrice !== prevEntry.unitPrice) {
    trend = lastEntry.unitPrice < prevEntry.unitPrice ? 'down' : 'up';
  }

  return {
    refPrice: chosen.unitPrice,
    refStoreId: chosen.storeId || null,
    trend,
    lastPrice: lastEntry.unitPrice,
    lowestPrice: lowestEntry.unitPrice,
  };
}
