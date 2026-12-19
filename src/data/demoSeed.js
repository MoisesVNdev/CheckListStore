function daysAgoIso(days, hour = 10) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, 30, 0, 0);
  return d.toISOString();
}

export function buildDemoState() {
  const profiles = [
    { id: 'casa', name: 'Casa' },
    { id: 'lanchonete', name: 'Lanchonete Central' },
    { id: 'mae', name: 'Casa da Mãe' },
    { id: 'eventos', name: 'Eventos & Churrasco' },
  ];

  const stores = [
    { id: 'st_at', name: 'Atacadão', code: 'AT' },
    { id: 'st_as', name: 'Assaí Atacadista', code: 'AS' },
    { id: 'st_cb', name: 'Carrefour Bairro', code: 'CB' },
    { id: 'st_pa', name: 'Pão de Açúcar', code: 'PA' },
    { id: 'st_mc', name: 'Mercadinho Central', code: 'MC' },
  ];

  const rawItems = [
    // CASA — Frutas & Verduras
    { id: 'p_tomate', profileId: 'casa', name: 'Tomate Italiano Maduro Selecionado', category: 'verduras', icon: 'tomato', unit: 'kg', currentQty: 0.5, minQty: 3, preferredStoreId: 'st_mc', basePrice: 7.9 },
    { id: 'p_batata', profileId: 'casa', name: 'Batata Inglesa Lavada Especial', category: 'verduras', icon: 'potato', unit: 'kg', currentQty: 1, minQty: 4, preferredStoreId: 'st_at', basePrice: 5.4 },
    { id: 'p_cebola', profileId: 'casa', name: 'Cebola Roxa e Branca', category: 'verduras', icon: 'onion', unit: 'kg', currentQty: 0.5, minQty: 2, preferredStoreId: 'st_mc', basePrice: 6.2 },
    { id: 'p_cenoura', profileId: 'casa', name: 'Cenoura Fresca', category: 'verduras', icon: 'carrot', unit: 'kg', currentQty: 0.4, minQty: 1.5, preferredStoreId: 'st_cb', basePrice: 4.8 },
    { id: 'p_banana', profileId: 'casa', name: 'Banana Prata', category: 'frutas', icon: 'banana', unit: 'dz', currentQty: 0.5, minQty: 2, preferredStoreId: 'st_mc', basePrice: 8.5 },
    { id: 'p_alface', profileId: 'casa', name: 'Alface Crespa Hidropônica', category: 'verduras', icon: 'lettuce', unit: 'un', currentQty: 1, minQty: 3, preferredStoreId: 'st_pa', basePrice: 3.9 },

    // CASA — Carnes e Aves
    { id: 'p_patinho', profileId: 'casa', name: 'Carne Bovina Patinho Moído de Primeira', category: 'carnes', icon: 'meat', unit: 'kg', currentQty: 0.5, minQty: 3, preferredStoreId: 'st_as', basePrice: 38.9 },
    { id: 'p_frango', profileId: 'casa', name: 'Filé de Peito de Frango Congelado', category: 'carnes', icon: 'chicken', unit: 'kg', currentQty: 1, minQty: 3, preferredStoreId: 'st_at', basePrice: 19.5 },
    { id: 'p_acem', profileId: 'casa', name: 'Acém Bovino em Cubos', category: 'carnes', icon: 'meat', unit: 'kg', currentQty: 2, minQty: 2, preferredStoreId: 'st_as', basePrice: 32.0 },
    { id: 'p_coxa', profileId: 'casa', name: 'Coxa e Sobrecoxa de Frango', category: 'carnes', icon: 'chicken', unit: 'kg', currentQty: 0, minQty: 2, preferredStoreId: 'st_at', basePrice: 13.8 },

    // CASA — Frios e Laticínios
    { id: 'p_leite', profileId: 'casa', name: 'Leite Integral UHT Longa Vida', category: 'frios', icon: 'milk', unit: 'L', currentQty: 3, minQty: 12, preferredStoreId: 'st_at', basePrice: 4.89 },
    { id: 'p_mussarela', profileId: 'casa', name: 'Queijo Muçarela Fatiado', category: 'frios', icon: 'cheese', unit: 'kg', currentQty: 0.2, minQty: 0.8, preferredStoreId: 'st_cb', basePrice: 42.9 },
    { id: 'p_ovos', profileId: 'casa', name: 'Ovos Brancos Grandes Cartela', category: 'frios', icon: 'egg', unit: 'dz', currentQty: 1, minQty: 3, preferredStoreId: 'st_mc', basePrice: 11.5 },
    { id: 'p_manteiga', profileId: 'casa', name: 'Manteiga com Sal Pote 500g', category: 'frios', icon: 'cheese', unit: 'un', currentQty: 0, minQty: 2, preferredStoreId: 'st_pa', basePrice: 24.9 },

    // CASA — Padaria
    { id: 'p_pao_forma', profileId: 'casa', name: 'Pão de Forma Tradicional Integral', category: 'padaria', icon: 'bread', unit: 'pct', currentQty: 0, minQty: 2, preferredStoreId: 'st_cb', basePrice: 8.9 },
    { id: 'p_pao_frances', profileId: 'casa', name: 'Pão Francês Fresquinho', category: 'padaria', icon: 'bread', unit: 'kg', currentQty: 0.2, minQty: 1, preferredStoreId: 'st_mc', basePrice: 15.9 },

    // CASA — Mercearia
    { id: 'p_arroz', profileId: 'casa', name: 'Arroz Branco Tipo 1 Pacote Econômico', category: 'mercearia', icon: 'rice', unit: 'kg', currentQty: 2, minQty: 10, preferredStoreId: 'st_at', basePrice: 5.79 },
    { id: 'p_feijao', profileId: 'casa', name: 'Feijão Carioca Tipo 1 Safra Nova', category: 'mercearia', icon: 'beans', unit: 'kg', currentQty: 1, minQty: 4, preferredStoreId: 'st_as', basePrice: 7.49 },
    { id: 'p_macarrao', profileId: 'casa', name: 'Macarrão Espaguete Sêmola nº 8', category: 'mercearia', icon: 'pasta', unit: 'pct', currentQty: 1, minQty: 6, preferredStoreId: 'st_at', basePrice: 4.29 },
    { id: 'p_oleo', profileId: 'casa', name: 'Óleo de Soja Refinado 900ml', category: 'mercearia', icon: 'oil', unit: 'garrafa', currentQty: 1, minQty: 4, preferredStoreId: 'st_as', basePrice: 6.99 },
    { id: 'p_extrato', profileId: 'casa', name: 'Extrato de Tomate Concentrado Tradicional Lata Grande', category: 'mercearia', icon: 'sauce', unit: 'kg', currentQty: 0.3, minQty: 1.2, preferredStoreId: 'st_at', basePrice: 15.5 },
    { id: 'p_acucar', profileId: 'casa', name: 'Açúcar Cristal Especial', category: 'mercearia', icon: 'sugar', unit: 'kg', currentQty: 1, minQty: 5, preferredStoreId: 'st_as', basePrice: 4.39 },
    { id: 'p_sal', profileId: 'casa', name: 'Sal Refinado Iodado', category: 'mercearia', icon: 'sugar', unit: 'kg', currentQty: 1, minQty: 2, preferredStoreId: 'st_cb', basePrice: 2.5 },
    { id: 'p_cafe', profileId: 'casa', name: 'Café Torrado e Moído Tradicional 500g', category: 'mercearia', icon: 'coffee', unit: 'pct', currentQty: 1, minQty: 4, preferredStoreId: 'st_pa', basePrice: 18.9 },
    { id: 'p_leite_cond', profileId: 'casa', name: 'Leite Condensado Integral Caixinha', category: 'mercearia', icon: 'condensed', unit: 'un', currentQty: 2, minQty: 5, preferredStoreId: 'st_at', basePrice: 5.99 },
    { id: 'p_creme_leite', profileId: 'casa', name: 'Creme de Leite UHT 200g', category: 'mercearia', icon: 'condensed', unit: 'un', currentQty: 1, minQty: 5, preferredStoreId: 'st_at', basePrice: 3.49 },

    // CASA — Bebidas
    { id: 'p_refri', profileId: 'casa', name: 'Refrigerante Cola 2L', category: 'bebidas', icon: 'soda', unit: 'garrafa', currentQty: 1, minQty: 4, preferredStoreId: 'st_as', basePrice: 8.99 },
    { id: 'p_agua', profileId: 'casa', name: 'Água Mineral Sem Gás Fardo 12x500ml', category: 'bebidas', icon: 'water', unit: 'fardo', currentQty: 1, minQty: 2, preferredStoreId: 'st_at', basePrice: 14.9 },

    // CASA — Higiene & Limpeza & Embalagens
    { id: 'p_papel_hig', profileId: 'casa', name: 'Papel Higiênico Folha Dupla Pacote 16 Rolos', category: 'higiene', icon: 'toiletpaper', unit: 'pct', currentQty: 1, minQty: 2, preferredStoreId: 'st_as', basePrice: 22.9 },
    { id: 'p_shampoo', profileId: 'casa', name: 'Shampoo Uso Diário 400ml', category: 'higiene', icon: 'shampoo', unit: 'frasco', currentQty: 1, minQty: 2, preferredStoreId: 'st_pa', basePrice: 16.5 },
    { id: 'p_detergente', profileId: 'casa', name: 'Detergente Líquido Neutro 500ml', category: 'limpeza', icon: 'detergent', unit: 'frasco', currentQty: 2, minQty: 6, preferredStoreId: 'st_at', basePrice: 2.39 },
    { id: 'p_agua_san', profileId: 'casa', name: 'Água Sanitária 2 Litros', category: 'limpeza', icon: 'detergent', unit: 'frasco', currentQty: 0, minQty: 2, preferredStoreId: 'st_cb', basePrice: 6.5 },
    { id: 'p_saco_lixo', profileId: 'casa', name: 'Saco de Lixo Reforçado 50L', category: 'embalagens', icon: 'box', unit: 'rolo', currentQty: 1, minQty: 3, preferredStoreId: 'st_at', basePrice: 9.9 },

    // LANCHONETE CENTRAL
    { id: 'l_batata', profileId: 'lanchonete', name: 'Batata Palito Congelada Pré-Frita Pacote 2kg', category: 'verduras', icon: 'potato', unit: 'kg', currentQty: 4, minQty: 20, preferredStoreId: 'st_at', basePrice: 14.5 },
    { id: 'l_tomate', profileId: 'lanchonete', name: 'Tomate Salada Firme', category: 'verduras', icon: 'tomato', unit: 'kg', currentQty: 2, minQty: 8, preferredStoreId: 'st_mc', basePrice: 7.4 },
    { id: 'l_alface', profileId: 'lanchonete', name: 'Alface Americana Higienizada', category: 'verduras', icon: 'lettuce', unit: 'un', currentQty: 3, minQty: 10, preferredStoreId: 'st_mc', basePrice: 4.5 },
    { id: 'l_hamb', profileId: 'lanchonete', name: 'Carne Bovina para Hambúrguer Artesanal', category: 'carnes', icon: 'meat', unit: 'kg', currentQty: 3, minQty: 15, preferredStoreId: 'st_as', basePrice: 34.9 },
    { id: 'l_frango', profileId: 'lanchonete', name: 'Filé de Frango Empanado / Grelhado', category: 'carnes', icon: 'chicken', unit: 'kg', currentQty: 2, minQty: 10, preferredStoreId: 'st_at', basePrice: 21.0 },
    { id: 'l_mussarela', profileId: 'lanchonete', name: 'Queijo Muçarela Peça Inteira Fatiável', category: 'frios', icon: 'cheese', unit: 'kg', currentQty: 2, minQty: 8, preferredStoreId: 'st_as', basePrice: 36.9 },
    { id: 'l_presunto', profileId: 'lanchonete', name: 'Presunto Cozido Sem Capa de Gordura', category: 'frios', icon: 'cheese', unit: 'kg', currentQty: 1.5, minQty: 5, preferredStoreId: 'st_at', basePrice: 23.9 },
    { id: 'l_pao', profileId: 'lanchonete', name: 'Pão de Hambúrguer Brioche com Gergelim', category: 'padaria', icon: 'bread', unit: 'pct', currentQty: 4, minQty: 15, preferredStoreId: 'st_cb', basePrice: 12.0 },
    { id: 'l_oleo', profileId: 'lanchonete', name: 'Óleo de Algodão para Fritadeira Balde', category: 'mercearia', icon: 'oil', unit: 'L', currentQty: 5, minQty: 20, preferredStoreId: 'st_at', basePrice: 9.2 },
    { id: 'l_leite_cond', profileId: 'lanchonete', name: 'Leite Condensado Bag Food Service 2,5kg', category: 'mercearia', icon: 'condensed', unit: 'un', currentQty: 1, minQty: 4, preferredStoreId: 'st_as', basePrice: 29.9 },
    { id: 'l_refri_lata', profileId: 'lanchonete', name: 'Refrigerante Lata 350ml Sabores Variados', category: 'bebidas', icon: 'soda', unit: 'fardo', currentQty: 2, minQty: 8, preferredStoreId: 'st_as', basePrice: 33.9 },
    { id: 'l_agua', profileId: 'lanchonete', name: 'Água Mineral 500ml Sem Gás', category: 'bebidas', icon: 'water', unit: 'fardo', currentQty: 2, minQty: 6, preferredStoreId: 'st_at', basePrice: 13.5 },
    { id: 'l_caixa', profileId: 'lanchonete', name: 'Caixa Térmica Hamburguer Papelão Kraft', category: 'embalagens', icon: 'box', unit: 'pct', currentQty: 1, minQty: 5, preferredStoreId: 'st_at', basePrice: 38.0 },
    { id: 'l_detergente', profileId: 'lanchonete', name: 'Detergente Desengordurante Cozinha 5L', category: 'limpeza', icon: 'detergent', unit: 'frasco', currentQty: 1, minQty: 3, preferredStoreId: 'st_as', basePrice: 24.5 },

    // CASA DA MÃE
    { id: 'm_arroz', profileId: 'mae', name: 'Arroz Parboilizado', category: 'mercearia', icon: 'rice', unit: 'kg', currentQty: 1, minQty: 5, preferredStoreId: 'st_cb', basePrice: 5.99 },
    { id: 'm_cafe', profileId: 'mae', name: 'Café Descafeinado', category: 'mercearia', icon: 'coffee', unit: 'pct', currentQty: 0, minQty: 2, preferredStoreId: 'st_pa', basePrice: 22.0 },
    { id: 'm_leite', profileId: 'mae', name: 'Leite Sem Lactose', category: 'frios', icon: 'milk', unit: 'L', currentQty: 2, minQty: 6, preferredStoreId: 'st_pa', basePrice: 6.49 },

    // EVENTOS & CHURRASCO
    { id: 'e_carne', profileId: 'eventos', name: 'Picanha e Contrafilé Peça', category: 'carnes', icon: 'meat', unit: 'kg', currentQty: 0, minQty: 6, preferredStoreId: 'st_as', basePrice: 58.9 },
    { id: 'e_refri', profileId: 'eventos', name: 'Refrigerante Guaraná 2L', category: 'bebidas', icon: 'soda', unit: 'fardo', currentQty: 1, minQty: 3, preferredStoreId: 'st_at', basePrice: 44.0 },
  ];

  // Gera histórico de preços de ~95 dias (mais de 3 meses) variando entre os 5 mercados
  const checkPointsDays = [94, 76, 58, 41, 22, 6];
  const multipliers = [0.92, 0.96, 1.03, 0.98, 1.05, 0.99];
  const storeCycle = ['st_at', 'st_as', 'st_cb', 'st_pa', 'st_mc'];

  const products = rawItems.map((item, idx) => {
    const priceHistory = checkPointsDays.map((days, stepIdx) => {
      const stId =
        stepIdx === checkPointsDays.length - 1
          ? item.preferredStoreId
          : storeCycle[(idx + stepIdx) % storeCycle.length];
      const unitPrice = Math.round(item.basePrice * multipliers[(idx + stepIdx) % multipliers.length] * 100) / 100;
      const qtyAdded = Math.max(1, Math.round(item.minQty));
      return {
        id: `ph_${item.id}_${stepIdx}`,
        date: daysAgoIso(days, 9 + (stepIdx % 8)),
        storeId: stId,
        unitPrice,
        totalPaid: Math.round(unitPrice * qtyAdded * 100) / 100,
        qtyAdded,
        packDesc: null,
      };
    });

    const { basePrice, ...rest } = item;
    return {
      ...rest,
      manualBuy: false,
      customImage: null,
      priceHistory,
    };
  });

  // Gera 18 recibos ao longo dos últimos 3+ meses (6 datas × 3 perfis/mercados)
  const receipts = [];
  checkPointsDays.forEach((days, stepIdx) => {
    const casaProducts = products.filter((p) => p.profileId === 'casa').slice(stepIdx * 4, stepIdx * 4 + 6);
    if (casaProducts.length > 0) {
      const items = casaProducts.map((p) => {
        const ph = p.priceHistory[stepIdx];
        return {
          productId: p.id,
          profileId: 'casa',
          profileName: 'Casa',
          name: p.name,
          unit: p.unit,
          qtyAdded: ph.qtyAdded,
          totalPaid: ph.totalPaid,
          unitPrice: ph.unitPrice,
          storeId: ph.storeId,
        };
      });
      receipts.push({
        id: `rec_casa_${stepIdx}`,
        date: daysAgoIso(days, 10 + stepIdx),
        profileIds: ['casa'],
        storeId: items[0].storeId,
        totalPaid: Math.round(items.reduce((acc, i) => acc + i.totalPaid, 0) * 100) / 100,
        items,
      });
    }

    const lanchProducts = products.filter((p) => p.profileId === 'lanchonete').slice((stepIdx % 2) * 5, (stepIdx % 2) * 5 + 5);
    if (lanchProducts.length > 0) {
      const items = lanchProducts.map((p) => {
        const ph = p.priceHistory[stepIdx];
        return {
          productId: p.id,
          profileId: 'lanchonete',
          profileName: 'Lanchonete Central',
          name: p.name,
          unit: p.unit,
          qtyAdded: ph.qtyAdded,
          totalPaid: ph.totalPaid,
          unitPrice: ph.unitPrice,
          storeId: ph.storeId,
        };
      });
      receipts.push({
        id: `rec_lanch_${stepIdx}`,
        date: daysAgoIso(days - 1, 16),
        profileIds: ['lanchonete'],
        storeId: items[0].storeId,
        totalPaid: Math.round(items.reduce((acc, i) => acc + i.totalPaid, 0) * 100) / 100,
        items,
      });
    }
  });

  return {
    version: 1,
    profiles,
    activeProfileId: 'casa',
    stores,
    products,
    cartDraft: {},
    receipts,
    settings: {
      themeMode: 'light',
      paletteId: 'esmeralda',
      priceRefMode: 'last',
      unifiedShoppingList: false,
    },
  };
}
