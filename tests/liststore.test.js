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
  assert.match(text, /\[AT\]/);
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
