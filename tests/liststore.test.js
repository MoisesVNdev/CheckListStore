import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import {
  canConvertUnits,
  computePurchaseEntry,
  convertQuantity,
  getCompatibleUnits,
} from '../src/data/units.js';
import { buildDemoState } from '../src/data/demoSeed.js';
import { buildWhatsAppListText } from '../src/utils/format.js';
import {
  getDefaultState,
  getProductPriceInfo,
  parseImportedBackup,
} from '../src/utils/storage.js';

test('Conversão de unidades de massa e volume (g <-> kg, ml <-> L)', () => {
  assert.equal(canConvertUnits('g', 'kg'), true);
  assert.equal(canConvertUnits('ml', 'L'), true);
  assert.equal(canConvertUnits('un', 'kg'), false);

  assert.equal(convertQuantity(300, 'g', 'kg'), 0.3);
  assert.equal(convertQuantity(1.5, 'L', 'ml'), 1500);

  const massUnits = getCompatibleUnits('kg').map((u) => u.id);
  assert.deepEqual(massUnits.sort(), ['g', 'kg']);
});

test('Cálculo de compra normalizada (3x 300g a R$ 5,00 em produto kg)', () => {
  const result = computePurchaseEntry({
    packCount: 3,
    packSize: 300,
    packUnit: 'g',
    pricePerPack: 5,
    productUnit: 'kg',
  });

  assert.equal(result.addedInProductUnit, 0.9);
  assert.equal(result.totalPaid, 15);
  assert.equal(result.normalizedUnitPrice, 16.67);
});

test('Preço de referência: último vs menor e tendência de subida/descida', () => {
  const product = {
    id: 'p1',
    unit: 'kg',
    preferredStoreId: 'at',
    priceHistory: [
      { id: '1', date: '2026-10-01T10:00:00Z', storeId: 'at', unitPrice: 10.0 },
      { id: '2', date: '2026-11-01T10:00:00Z', storeId: 'as', unitPrice: 8.5 },
      { id: '3', date: '2026-12-01T10:00:00Z', storeId: 'at', unitPrice: 9.2 },
    ],
  };

  const lastInfo = getProductPriceInfo(product, 'last', null);
  assert.equal(lastInfo.refPrice, 9.2);
  assert.equal(lastInfo.refStoreId, 'at');
  assert.equal(lastInfo.trend, 'up'); // subiu de 8.50 para 9.20

  const lowestInfo = getProductPriceInfo(product, 'lowest', null);
  assert.equal(lowestInfo.refPrice, 8.5);
  assert.equal(lowestInfo.refStoreId, 'as');

  const atOnly = getProductPriceInfo(product, 'last', 'at');
  assert.equal(atOnly.refPrice, 9.2);
  assert.equal(atOnly.trend, 'down'); // no AT caiu de 10.00 para 9.20
});

test('Geração de texto para WhatsApp e validação de backup JSON', () => {
  const text = buildWhatsAppListText({
    items: [
      { name: 'Batata', currentQty: 1, minQty: 3, unit: 'kg', preferredStoreId: 'at', profileId: 'casa' },
    ],
    storeMap: { at: { id: 'at', code: 'AT', name: 'Atacadão' } },
    profileMap: { casa: { id: 'casa', name: 'Casa' } },
    unified: true,
  });

  assert.match(text, /Batata/);
  assert.match(text, /2 kg/);
  assert.match(text, /\[Atacadão\]/);
  assert.match(text, /\(Casa\)/);

  const def = getDefaultState();
  assert.equal(def.profiles.length, 1);
  assert.equal(def.profiles[0].name, 'Casa');

  assert.throws(() => parseImportedBackup('{"invalido": true}'));
});

test('Massa de dados Demo: 5 mercados, lista extensa e histórico de >= 3 meses', () => {
  const demo = buildDemoState();

  assert.equal(demo.stores.length, 5);
  for (const store of demo.stores) {
    assert.ok(store.code.length >= 2 && store.code.length <= 3);
  }

  assert.ok(demo.profiles.length >= 3);
  assert.ok(demo.products.length >= 50);
  assert.ok(demo.receipts.length >= 10);

  const dates = demo.receipts.map((r) => new Date(r.date).getTime());
  const oldest = Math.min(...dates);
  const newest = Math.max(...dates);
  const spanDays = (newest - oldest) / (1000 * 60 * 60 * 24);
  assert.ok(spanDays >= 85, `Esperado >= 85 dias de histórico, obtido ${spanDays.toFixed(1)}`);
});

test('Catálogo de ícones tem >= 340 ícones e >= 30 em cada categoria principal', () => {
  const icons = JSON.parse(readFileSync(new URL('../src/data/iconsData.json', import.meta.url), 'utf8'));
  const entries = Object.values(icons);
  for (const e of entries) {
    assert.ok(existsSync(new URL(`../public/icons3d/${e.file}.webp`, import.meta.url)), `Imagem faltando para o ícone ${e.id}: ${e.file}.webp`);
  }
  assert.ok(entries.length >= 340, `Esperado >= 340 ícones, obtido ${entries.length}`);

  const counts = {};
  for (const e of entries) {
    counts[e.category] = (counts[e.category] || 0) + 1;
  }
  for (const required of ['frutas', 'verduras', 'carnes', 'frios', 'padaria', 'mercearia', 'bebidas', 'embalagens', 'higiene', 'limpeza']) {
    assert.ok((counts[required] || 0) >= 30, `Categoria ${required} tem apenas ${counts[required] || 0} ícones`);
  }
});

test('Migração: dados salvos com a chave antiga (Rastro) continuam aparecendo', async () => {
  const store = new Map();
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
  };
  const legacy = getDefaultState();
  legacy.products = [{ id: 'p1', profileId: 'casa', name: 'Arroz', unit: 'kg', currentQty: 1, minQty: 2 }];
  store.set('rastro_app_state_v1', JSON.stringify(legacy));

  const { loadState, saveState } = await import('../src/utils/storage.js');
  const loaded = loadState();
  assert.equal(loaded.products.length, 1);
  assert.equal(loaded.products[0].name, 'Arroz');

  saveState(loaded);
  assert.ok(store.has('liststore_app_state_v1'));
  delete globalThis.localStorage;
});

test('Tema: quem usava a cor padrão antiga migra para o Bloco de Notas, escolhas manuais são mantidas', async () => {
  const { migrateSettings } = await import('../src/utils/storage.js');
  assert.equal(migrateSettings({ paletteId: 'esmeralda' }).paletteId, 'bloco');
  assert.equal(migrateSettings({ paletteId: 'oceano' }).paletteId, 'oceano');
  assert.equal(migrateSettings({ paletteId: 'esmeralda', themeRev: 2 }).paletteId, 'esmeralda');
  assert.equal(getDefaultState().settings.paletteId, 'bloco');
});

test('parseDecimal entende vírgula, ponto e valores em reais', async () => {
  const { parseDecimal, toInputDecimal } = await import('../src/utils/format.js');
  assert.equal(parseDecimal('1,5'), 1.5);
  assert.equal(parseDecimal('1.5'), 1.5);
  assert.equal(parseDecimal('1.234,56'), 1234.56);
  assert.equal(parseDecimal('R$ 3,90'), 3.9);
  assert.equal(parseDecimal(''), 0);
  assert.equal(parseDecimal('abc'), 0);
  assert.equal(toInputDecimal(0.3), '0,3');
  assert.equal(toInputDecimal(2), '2');
});

test('Compra aceita valores digitados com vírgula (teclado brasileiro)', () => {
  const r = computePurchaseEntry({ packCount: '3', packSize: '300', packUnit: 'g', pricePerPack: '5,00', productUnit: 'kg' });
  assert.equal(r.totalPaid, 15);
  assert.equal(r.addedInProductUnit, 0.9);
  const r2 = computePurchaseEntry({ packCount: '1,5', packSize: 1, packUnit: 'kg', pricePerPack: '10', productUnit: 'kg' });
  assert.equal(r2.totalPaid, 15);
});

// ---------- v3: arquivo de lista e divisão de gastos ----------
import { buildListFile, parseListFile } from '../src/utils/listFile.js';
import { computeSplit, buildSplitMessage } from '../src/utils/split.js';

test('Arquivo de lista: exporta só o que falta, sem preços, e importa de volta', () => {
  const profile = { id: 'p1', name: 'Casa Açaí' };
  const products = [
    { id: 'a', profileId: 'p1', name: 'Arroz', category: 'mercearia', icon: 'rice', unit: 'kg', minQty: 5, currentQty: 2, preferredStoreId: 's1', priceHistory: [{ unitPrice: 9 }] },
    { id: 'b', profileId: 'p1', name: 'Sal', category: 'mercearia', icon: 'salt', unit: 'kg', minQty: 1, currentQty: 3 },
    { id: 'c', profileId: 'outro', name: 'Outro perfil', category: 'frutas', icon: 'banana', unit: 'kg', minQty: 1, currentQty: 0 },
  ];
  const file = buildListFile({ profile, products, stores: [{ id: 's1', name: 'Atacadão' }], mode: 'falta' });
  assert.equal(file.count, 1);
  assert.match(file.filename, /^lista-casa-acai\.json$/);
  assert.ok(!file.text.includes('priceHistory') && !file.text.includes('unitPrice'));
  const back = parseListFile(file.text);
  assert.equal(back.items[0].name, 'Arroz');
  assert.equal(back.items[0].minQty, 3);
  assert.equal(back.items[0].currentQty, 0);
  assert.equal(back.items[0].store, 'Atacadão');
});

test('Arquivo de lista: rejeita arquivo inválido e limpa campos perigosos', () => {
  assert.throws(() => parseListFile('não é json'));
  assert.throws(() => parseListFile(JSON.stringify({ app: 'Outro', kind: 'list', items: [] })));
  const dirty = JSON.stringify({
    app: 'List Store', kind: 'list', name: '  Teste  ',
    items: [
      { name: '<img src=x onerror=alert(1)>', category: 'xxx', icon: 'nao_existe', unit: 'zzz', minQty: -5, currentQty: 'abc' },
      { name: 'Arroz', category: 'mercearia', icon: 'rice', unit: 'kg', minQty: 2, currentQty: 0 },
      { name: 'arroz', category: 'mercearia', icon: 'rice', unit: 'kg', minQty: 9, currentQty: 0 },
    ],
  });
  const r = parseListFile(dirty, { validIcons: new Set(['rice']) });
  assert.equal(r.name, 'Teste');
  assert.equal(r.items.length, 2); // duplicado (arroz) removido
  assert.equal(r.items[0].category, 'outros');
  assert.equal(r.items[0].icon, 'basket');
  assert.equal(r.items[0].unit, 'un');
  assert.equal(r.items[0].minQty, 1);
  assert.equal(r.items[0].currentQty, 0);
});

test('Divisão: quem pagou mais recebe, quem pagou menos paga, e a soma fecha', () => {
  const participants = [{ id: 'a', name: 'Ana' }, { id: 'b', name: 'Beto' }, { id: 'c', name: 'Carla' }];
  const expenses = [
    { id: '1', amount: 90, paidBy: 'a' },
    { id: '2', amount: 30, paidBy: 'b' },
  ];
  const r = computeSplit({ participants, expenses });
  assert.equal(r.assigned, 120);
  assert.equal(r.perPerson, 40);
  const bal = Object.fromEntries(r.balances.map((b) => [b.id, b.balance]));
  assert.deepEqual(bal, { a: 50, b: -10, c: -40 });
  const paidTotal = r.transfers.reduce((s, t) => s + t.amount, 0);
  assert.equal(paidTotal, 50);
  assert.ok(r.transfers.every((t) => t.to === 'a'));
});

test('Divisão: centavos que sobram não somem e gasto sem pagador fica pendente', () => {
  const participants = [{ id: 'a', name: 'Ana' }, { id: 'b', name: 'Beto' }, { id: 'c', name: 'Carla' }];
  const r = computeSplit({
    participants,
    expenses: [{ id: '1', amount: 100, paidBy: 'a' }, { id: '2', amount: 50, paidBy: null }, { id: '3', amount: 30, paidBy: 'b', sharedWith: ['a', 'b'] }],
  });
  assert.equal(r.pendingCount, 1);
  assert.equal(r.pendingTotal, 50);
  const sum = r.balances.reduce((s, b) => s + Math.round(b.balance * 100), 0);
  assert.equal(sum, 0, 'a soma dos saldos precisa fechar em zero');
  const msg = buildSplitMessage({ eventName: 'Churrasco', split: r, pixKey: 'ana@email.com' });
  assert.match(msg, /Acerto — Churrasco/);
  assert.match(msg, /Pix: ana@email.com/);
  assert.match(msg, /Faltam 1 gasto/);
});

test('lista pronta de evento escala pela quantidade de pessoas', async () => {
  const { EVENT_PRESETS, buildEventItems } = await import('../src/data/presets.js');
  const { default: icons } = await import('../src/data/iconsData.json', { with: { type: 'json' } });
  const churrasco = EVENT_PRESETS.find((p) => p.id === 'churrasco');
  const items = buildEventItems(churrasco, 20, () => 0.1);
  const picanha = items.find((i) => i.name.startsWith('Picanha'));
  assert.equal(picanha.minQty, 5); // 0,25 kg × 20
  assert.equal(picanha.currentQty, 0);
  assert.ok(items.every((i) => i.minQty > 0));
  for (const p of EVENT_PRESETS) for (const it of p.items) assert.ok(icons[it.icon], `ícone ${it.icon} existe`);
  // número de pessoas inválido não quebra
  assert.ok(buildEventItems(churrasco, 0).every((i) => i.minQty > 0));
});

test('data do evento e perfil de evento normalizado', async () => {
  const { formatEventDate, isPastEvent } = await import('../src/utils/format.js');
  const { normalizeProfile } = await import('../src/utils/storage.js');
  assert.equal(formatEventDate('2026-12-24'), '24/12/2026');
  assert.equal(formatEventDate('lixo'), '');
  const now = new Date(2026, 11, 20);
  assert.equal(isPastEvent('2026-12-19', now), true);
  assert.equal(isPastEvent('2026-12-20', now), false);
  const p = normalizeProfile({ id: 'a', name: 'X', kind: 'event', event: { participants: 'x', expenses: [{ id: '1' }, null] } });
  assert.deepEqual(p.event.participants, []);
  assert.equal(p.event.expenses.length, 1);
  assert.equal(normalizeProfile({ id: 'b', name: 'Y' }).kind, undefined);
});

test('sugestão de unidade pelo nome e grupos de unidades', async () => {
  const { suggestUnit, unitName, UNIT_GROUPS, UNIT_MAP } = await import('../src/data/units.js');
  assert.equal(suggestUnit('Leite integral'), 'L');
  assert.equal(suggestUnit('Ovos'), 'dz');
  assert.equal(suggestUnit('Arroz'), 'kg');
  assert.equal(suggestUnit('Café'), 'pct');
  assert.equal(suggestUnit('xyz'), null);
  assert.equal(unitName('kg'), 'Quilograma');
  const all = UNIT_GROUPS.flatMap((g) => g.units);
  assert.deepEqual([...all].sort(), Object.keys(UNIT_MAP).sort()); // nenhuma unidade fica de fora
});

test('catálogo de ícones: poucas imagens repetidas entre produtos diferentes', () => {
  const data = JSON.parse(readFileSync(new URL('../src/data/iconsData.json', import.meta.url), 'utf8'));
  const files = Object.values(data).map((v) => v.file);
  const unique = new Set(files).size;
  assert.ok(unique >= 310, `imagens únicas: ${unique}`);
});
