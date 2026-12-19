import { parseDecimal } from '../utils/format.js';

export const UNITS = [
  { id: 'kg', label: 'Quilograma (kg)', short: 'kg', family: 'mass', factorToBase: 1000, step: 0.1 },
  { id: 'g', label: 'Grama (g)', short: 'g', family: 'mass', factorToBase: 1, step: 50 },
  { id: 'L', label: 'Litro (L)', short: 'L', family: 'volume', factorToBase: 1000, step: 0.5 },
  { id: 'ml', label: 'Mililitro (ml)', short: 'ml', family: 'volume', factorToBase: 1, step: 50 },
  { id: 'un', label: 'Unidade (un)', short: 'un', family: 'count', factorToBase: 1, step: 1 },
  { id: 'pct', label: 'Pacote (pct)', short: 'pct', family: 'count', factorToBase: 1, step: 1 },
  { id: 'cx', label: 'Caixa (cx)', short: 'cx', family: 'count', factorToBase: 1, step: 1 },
  { id: 'fardo', label: 'Fardo (fardo)', short: 'fardo', family: 'count', factorToBase: 1, step: 1 },
  { id: 'dz', label: 'Dúzia (dz)', short: 'dz', family: 'count', factorToBase: 1, step: 1 },
  { id: 'lata', label: 'Lata (lata)', short: 'lata', family: 'count', factorToBase: 1, step: 1 },
  { id: 'frasco', label: 'Frasco (frasco)', short: 'frasco', family: 'count', factorToBase: 1, step: 1 },
  { id: 'rolo', label: 'Rolo (rolo)', short: 'rolo', family: 'count', factorToBase: 1, step: 1 },
  { id: 'bandeja', label: 'Bandeja (bdj)', short: 'bdj', family: 'count', factorToBase: 1, step: 1 },
  { id: 'garrafa', label: 'Garrafa (grf)', short: 'grf', family: 'count', factorToBase: 1, step: 1 },
];

export const UNIT_MAP = Object.fromEntries(UNITS.map((u) => [u.id, u]));

export function getUnitMeta(unitId) {
  return UNIT_MAP[unitId] || UNIT_MAP.un;
}

export function canConvertUnits(fromUnit, toUnit) {
  const from = getUnitMeta(fromUnit);
  const to = getUnitMeta(toUnit);
  if (from.id === to.id) return true;
  return from.family !== 'count' && from.family === to.family;
}

export function convertQuantity(qty, fromUnit, toUnit) {
  const num = Number(qty) || 0;
  if (fromUnit === toUnit) return num;
  const from = getUnitMeta(fromUnit);
  const to = getUnitMeta(toUnit);
  if (from.family !== 'count' && from.family === to.family) {
    return (num * from.factorToBase) / to.factorToBase;
  }
  return num;
}

export function getCompatibleUnits(unitId) {
  const meta = getUnitMeta(unitId);
  if (meta.family === 'count') return [meta];
  return UNITS.filter((u) => u.family === meta.family);
}

/**
 * Calcula a quantidade total adicionada na unidade do produto
 * e o preço normalizado por 1 unidade do produto.
 */
export function computePurchaseEntry({
  packCount,
  packSize,
  packUnit,
  pricePerPack,
  productUnit,
}) {
  const count = Math.max(0, parseDecimal(packCount));
  const size = Math.max(0, parseDecimal(packSize) || 1);
  const unitPriceInput = Math.max(0, parseDecimal(pricePerPack));

  const rawTotalInPackUnit = count * size;
  const addedInProductUnit = canConvertUnits(packUnit, productUnit)
    ? convertQuantity(rawTotalInPackUnit, packUnit, productUnit)
    : rawTotalInPackUnit;

  const totalPaid = count * unitPriceInput;
  const normalizedUnitPrice =
    addedInProductUnit > 0 ? totalPaid / addedInProductUnit : 0;

  return {
    addedInProductUnit: roundQty(addedInProductUnit),
    totalPaid: roundMoney(totalPaid),
    normalizedUnitPrice: roundMoney(normalizedUnitPrice),
  };
}

export function roundQty(n) {
  return Math.round((Number(n) || 0) * 1000) / 1000;
}

export function roundMoney(n) {
  return Math.round((Number(n) || 0) * 100) / 100;
}
