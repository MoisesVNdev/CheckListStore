export const PRESET_LISTS = [
  {
    id: 'casa',
    title: 'Cesta Básica / Casa',
    description: 'Arroz, feijão, macarrão, legumes, carnes, frios, higiene e limpeza.',
    items: [
      { name: 'Tomate', category: 'verduras', icon: 'tomato', unit: 'kg', currentQty: 0.5, minQty: 2 },
      { name: 'Batata', category: 'verduras', icon: 'potato', unit: 'kg', currentQty: 1, minQty: 3 },
      { name: 'Cebola', category: 'verduras', icon: 'onion', unit: 'kg', currentQty: 0.5, minQty: 1.5 },
      { name: 'Banana', category: 'frutas', icon: 'banana', unit: 'dz', currentQty: 0.5, minQty: 1 },
      { name: 'Carne Bovina', category: 'carnes', icon: 'meat', unit: 'kg', currentQty: 1, minQty: 3 },
      { name: 'Peito de Frango', category: 'carnes', icon: 'chicken', unit: 'kg', currentQty: 1, minQty: 2 },
      { name: 'Ovos', category: 'frios', icon: 'egg', unit: 'dz', currentQty: 1, minQty: 2 },
      { name: 'Leite Integral', category: 'frios', icon: 'milk', unit: 'L', currentQty: 2, minQty: 6 },
      { name: 'Queijo Muçarela', category: 'frios', icon: 'cheese', unit: 'kg', currentQty: 0.3, minQty: 0.5 },
      { name: 'Pão Francês / Forma', category: 'padaria', icon: 'bread', unit: 'pct', currentQty: 1, minQty: 2 },
      { name: 'Arroz', category: 'mercearia', icon: 'rice', unit: 'kg', currentQty: 2, minQty: 5 },
      { name: 'Feijão', category: 'mercearia', icon: 'beans', unit: 'kg', currentQty: 1, minQty: 3 },
      { name: 'Macarrão', category: 'mercearia', icon: 'pasta', unit: 'pct', currentQty: 1, minQty: 4 },
      { name: 'Óleo de Soja', category: 'mercearia', icon: 'oil', unit: 'garrafa', currentQty: 1, minQty: 3 },
      { name: 'Extrato de Tomate', category: 'mercearia', icon: 'sauce', unit: 'g', currentQty: 300, minQty: 900 },
      { name: 'Açúcar', category: 'mercearia', icon: 'sugar', unit: 'kg', currentQty: 1, minQty: 2 },
      { name: 'Sal', category: 'mercearia', icon: 'salt', unit: 'kg', currentQty: 1, minQty: 1 },
      { name: 'Café', category: 'mercearia', icon: 'coffee', unit: 'pct', currentQty: 1, minQty: 2 },
      { name: 'Leite Condensado', category: 'mercearia', icon: 'condensed', unit: 'un', currentQty: 1, minQty: 3 },
      { name: 'Creme de Leite', category: 'mercearia', icon: 'condensed', unit: 'un', currentQty: 1, minQty: 3 },
      { name: 'Papel Higiênico', category: 'higiene', icon: 'toiletpaper', unit: 'pct', currentQty: 1, minQty: 2 },
      { name: 'Shampoo', category: 'higiene', icon: 'shampoo', unit: 'frasco', currentQty: 1, minQty: 2 },
      { name: 'Detergente', category: 'limpeza', icon: 'detergent', unit: 'frasco', currentQty: 1, minQty: 4 },
    ],
  },
  {
    id: 'lanchonete',
    title: 'Lanchonete / Cozinha',
    description: 'Insumos de preparo rápido, frios, molhos, bebidas e embalagens.',
    items: [
      { name: 'Batata Palito / In Natura', category: 'verduras', icon: 'potato', unit: 'kg', currentQty: 2, minQty: 10 },
      { name: 'Tomate', category: 'verduras', icon: 'tomato', unit: 'kg', currentQty: 1, minQty: 4 },
      { name: 'Alface', category: 'verduras', icon: 'lettuce', unit: 'un', currentQty: 2, minQty: 6 },
      { name: 'Carne / Hambúrguer', category: 'carnes', icon: 'meat', unit: 'kg', currentQty: 2, minQty: 8 },
      { name: 'Filé de Frango', category: 'carnes', icon: 'chicken', unit: 'kg', currentQty: 2, minQty: 6 },
      { name: 'Queijo Muçarela', category: 'frios', icon: 'cheese', unit: 'kg', currentQty: 1, minQty: 4 },
      { name: 'Presunto', category: 'frios', icon: 'cheese', unit: 'kg', currentQty: 1, minQty: 3 },
      { name: 'Pão de Hambúrguer', category: 'padaria', icon: 'bread', unit: 'pct', currentQty: 2, minQty: 8 },
      { name: 'Óleo para Fritura', category: 'mercearia', icon: 'oil', unit: 'L', currentQty: 3, minQty: 10 },
      { name: 'Extrato de Tomate', category: 'mercearia', icon: 'sauce', unit: 'kg', currentQty: 0.6, minQty: 2 },
      { name: 'Leite Condensado', category: 'mercearia', icon: 'condensed', unit: 'un', currentQty: 2, minQty: 6 },
      { name: 'Creme de Leite', category: 'mercearia', icon: 'condensed', unit: 'un', currentQty: 2, minQty: 6 },
      { name: 'Refrigerante Lata', category: 'bebidas', icon: 'soda', unit: 'fardo', currentQty: 1, minQty: 4 },
      { name: 'Água Mineral', category: 'bebidas', icon: 'water', unit: 'fardo', currentQty: 1, minQty: 3 },
      { name: 'Embalagem / Caixa Lanche', category: 'embalagens', icon: 'box', unit: 'pct', currentQty: 1, minQty: 4 },
      { name: 'Detergente Neutro', category: 'limpeza', icon: 'detergent', unit: 'L', currentQty: 1, minQty: 5 },
    ],
  },
];

/**
 * Listas prontas para eventos. A quantidade é por pessoa (perPerson) ou fixa (fixed)
 * e vira "falta comprar": minQty = quantidade total, currentQty = 0.
 */
export const EVENT_PRESETS = [
  {
    id: 'churrasco',
    title: 'Churrasco',
    description: 'Carnes, acompanhamentos, bebidas, gelo, carvão e descartáveis.',
    items: [
      { name: 'Picanha / Alcatra', category: 'carnes', icon: 'meat', unit: 'kg', perPerson: 0.25 },
      { name: 'Linguiça', category: 'carnes', icon: 'sausage', unit: 'kg', perPerson: 0.1 },
      { name: 'Frango (coxa e sobrecoxa)', category: 'carnes', icon: 'chicken_drumstick', unit: 'kg', perPerson: 0.15 },
      { name: 'Pão de alho', category: 'padaria', icon: 'bread', unit: 'un', perPerson: 1 },
      { name: 'Queijo coalho', category: 'frios', icon: 'cheese', unit: 'un', perPerson: 1 },
      { name: 'Farofa', category: 'mercearia', icon: 'farofa', unit: 'kg', perPerson: 0.05 },
      { name: 'Vinagrete (tomate e cebola)', category: 'verduras', icon: 'tomato', unit: 'kg', perPerson: 0.08 },
      { name: 'Sal grosso', category: 'mercearia', icon: 'salt', unit: 'kg', fixed: 1 },
      { name: 'Carvão', category: 'outros', icon: 'fire', unit: 'un', perPerson: 0.2, min: 1 },
      { name: 'Refrigerante', category: 'bebidas', icon: 'soda', unit: 'L', perPerson: 1 },
      { name: 'Cerveja', category: 'bebidas', icon: 'beer', unit: 'lata', perPerson: 4 },
      { name: 'Água', category: 'bebidas', icon: 'water', unit: 'L', perPerson: 0.5 },
      { name: 'Gelo', category: 'bebidas', icon: 'ice', unit: 'un', perPerson: 0.4, min: 1 },
      { name: 'Copos descartáveis', category: 'embalagens', icon: 'cup', unit: 'pct', perPerson: 0.1, min: 1 },
      { name: 'Pratos e talheres', category: 'embalagens', icon: 'plate', unit: 'pct', perPerson: 0.1, min: 1 },
      { name: 'Guardanapos', category: 'embalagens', icon: 'napkin', unit: 'pct', fixed: 2 },
    ],
  },
  {
    id: 'festa',
    title: 'Festa / Aniversário',
    description: 'Salgados, doces, bebidas, gelo e descartáveis.',
    items: [
      { name: 'Salgadinhos', category: 'padaria', icon: 'pizza', unit: 'un', perPerson: 8 },
      { name: 'Docinhos', category: 'padaria', icon: 'candy', unit: 'un', perPerson: 4 },
      { name: 'Bolo', category: 'padaria', icon: 'cake', unit: 'kg', perPerson: 0.1 },
      { name: 'Refrigerante', category: 'bebidas', icon: 'soda', unit: 'L', perPerson: 1 },
      { name: 'Suco', category: 'bebidas', icon: 'juice', unit: 'L', perPerson: 0.3 },
      { name: 'Água', category: 'bebidas', icon: 'water', unit: 'L', perPerson: 0.4 },
      { name: 'Gelo', category: 'bebidas', icon: 'ice', unit: 'un', perPerson: 0.3, min: 1 },
      { name: 'Copos descartáveis', category: 'embalagens', icon: 'cup', unit: 'pct', perPerson: 0.1, min: 1 },
      { name: 'Pratos e talheres', category: 'embalagens', icon: 'plate', unit: 'pct', perPerson: 0.1, min: 1 },
      { name: 'Guardanapos', category: 'embalagens', icon: 'napkin', unit: 'pct', fixed: 2 },
    ],
  },
];

/** Escala o preset para o número de pessoas (arredonda para cima no passo da unidade). */
export function buildEventItems(preset, people, stepOf = () => 1) {
  const n = Math.max(1, Math.round(Number(people) || 1));
  return preset.items.map((it) => {
    const raw = it.fixed != null ? it.fixed : it.perPerson * n;
    const step = stepOf(it.unit) || 1;
    const q = Math.max(it.min || step, Math.ceil(raw / step - 1e-9) * step);
    const minQty = Math.round(q * 1000) / 1000;
    return {
      name: it.name,
      category: it.category,
      icon: it.icon,
      unit: it.unit,
      minQty,
      currentQty: 0,
    };
  });
}
