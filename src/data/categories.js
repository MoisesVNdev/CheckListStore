export const CATEGORIES = [
  { id: 'frutas', name: 'Frutas', color: '#ea580c', defaultIcon: 'banana' },
  { id: 'verduras', name: 'Verduras e Legumes', color: '#16a34a', defaultIcon: 'tomato' },
  { id: 'carnes', name: 'Carnes e Aves', color: '#dc2626', defaultIcon: 'meat' },
  { id: 'frios', name: 'Frios e Laticínios', color: '#0284c7', defaultIcon: 'cheese' },
  { id: 'padaria', name: 'Padaria e Confeitaria', color: '#d97706', defaultIcon: 'bread' },
  { id: 'mercearia', name: 'Mercearia', color: '#ca8a04', defaultIcon: 'rice' },
  { id: 'bebidas', name: 'Bebidas', color: '#0ea5e9', defaultIcon: 'soda' },
  { id: 'embalagens', name: 'Embalagens e Descartáveis', color: '#64748b', defaultIcon: 'box' },
  { id: 'higiene', name: 'Higiene Pessoal', color: '#ec4899', defaultIcon: 'shampoo' },
  { id: 'limpeza', name: 'Limpeza', color: '#06b6d4', defaultIcon: 'detergent' },
  { id: 'outros', name: 'Outros', color: '#6b7280', defaultIcon: 'basket' },
];

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

export function getCategoryMeta(id) {
  if (id === 'hortifruti') return CATEGORY_MAP.verduras;
  return CATEGORY_MAP[id] || CATEGORY_MAP.outros;
}
