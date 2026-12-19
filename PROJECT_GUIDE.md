# PROJECT GUIDE — List Store (CheckListStore)

> **Nome do Projeto:** `List Store` (nome de protótipo escolhido em 19/12/2026; antes se chamava `List Store`).  
> **Objetivo deste documento:** Servir como referência única de arquitetura, decisões de produto, regras de negócio, estrutura de arquivos e fluxo de desenvolvimento para continuidade humana ou por qualquer outra Inteligência Artificial.

---

## 1. Visão Geral e Propósito

O **List Store** é um **PWA (Progressive Web App)** estático, **100% offline-first**, projetado para ser hospedado no **GitHub Pages** e instalado em smartphones (Android e iOS/iPhone).

Ele resolve o controle de estoque e compras de pequenos negócios (ex.: lanchonetes, cozinhas, comércios) e residências:
1. O usuário cadastra seus insumos com **quantidade atual** e **quantidade mínima ideal**.
2. O aplicativo calcula automaticamente o que precisa ser comprado (`mínimo - atual`) e monta o **checklist de compras**.
3. No supermercado (mesmo sem internet), o usuário marca os itens colocados no carrinho, informa quantidade/embalagem, preço e supermercado, compara com o preço anterior/menor preço e acompanha o total do carrinho em tempo real.
4. Ao **Finalizar Compra**, o sistema soma automaticamente o que foi comprado ao estoque atual e salva um **recibo no Histórico**, alimentando a evolução de preços por produto e por supermercado.

---

## 2. Stack Tecnológica e Premissas Obrigatórias

- **Frontend:** React 19 + Vite 6 (SPA estática com `base: './'` em `vite.config.js`).
- **Offline / PWA:**
  - `public/manifest.webmanifest` (modo `standalone`, orientação `portrait`, ícones relativos `./icon.svg`).
  - Service worker gerado no build (`src/sw-template.js` + plugin em `vite.config.js`) que **pré-cacheia todo o app** na primeira visita e mostra o aviso **"Nova versão disponível"**.
  - `index.html` com meta tags de PWA para Android e iOS (`apple-mobile-web-app-capable`, `viewport-fit=cover`).
- **Tipografia Offline:** Fonte **Plus Jakarta Sans** embutida localmente no bundle via `@fontsource/plus-jakarta-sans` (pesos 400, 500, 600, 700, 800) + `font-variant-numeric: tabular-nums` (`.tabular`) para alinhar preços e quantidades.
- **Ícones:**
  - UI/Navegação: `lucide-react`.
  - Produtos: **352 ícones 3D** em `public/icons3d/*.webp` (128 px), listados em `src/data/iconsData.json` (Microsoft Fluent Emoji 3D, licença MIT, + 48 desenhos próprios para itens que o pacote não tem), além de upload de foto da galeria do celular (redimensionada em `<canvas>` para `128x128` JPEG).
- **Persistência:** `localStorage` sob a chave `liststore_app_state_v1` (dados antigos em `rastro_app_state_v1` são migrados automaticamente) + Exportação/Importação de backup completo em `.json`. Não há backend; tudo roda no aparelho.
- **Testes:** `node --test` nativo do Node.js em `tests/liststore.test.js` (zero dependências externas).

---

## 3. Decisões de Produto e Regras de Negócio Acordadas

### 3.1. Perfis Dinâmicos (Abas no Topo)
- O aplicativo nasce por padrão com **apenas 1 perfil: `"Casa"`** (que pode ser renomeado a qualquer momento).
- O usuário pode criar quantos perfis quiser (ex.: `"Lanchonete"`, `"Trabalho"`, `"Casa da mãe"`, `"Eventos"`), renomear e excluir (desde que reste pelo menos 1 perfil).
- Cada perfil possui **estoque, lista de compras e histórico independentes**.
- **Lista de compras unificada (opcional nas Configurações):** Quando ativada, a aba **Compras** reúne os itens faltantes de todos os perfis (exibindo uma etiqueta com o nome do perfil em cada item). Ao finalizar a compra, cada item retorna **para o estoque do seu respectivo perfil**, mantendo os estoques separados.

### 3.2. Supermercados e Siglas
- Cadastro de supermercados com **Nome** e **Sigla de 2 a 3 letras maiúsculas** (ex.: `AT` para Atacadão, `AS` para Assaí).
- Barra rolável logo abaixo dos perfis com filtro **`Todos`** + uma aba para cada mercado cadastrado.
- No cadastro do produto, o mercado preferido é **opcional**. Na hora da compra no mercado, o usuário tem total liberdade para registrar em qual mercado realmente comprou.

### 3.3. Estoque, Inventário Rápido e Listas Modelo
- Controle de `currentQty` vs. `minQty`.
- **Modo Inventário Rápido:** Alternável na aba Estoque (`Inventário`), exibe botões `-` / `+` e campo numérico direto para dar baixa rápida no dia a dia.
- **Adição Manual à Compra (`manualBuy`):** Mesmo que o item esteja acima do mínimo (`currentQty >= minQty`), o usuário pode adicioná-lo manualmente à lista de compras (ex.: promoção ou prevenção).
- **Listas Iniciais Sugeridas (1 clique):** Em `src/data/presets.js`, modelos *Cesta Básica / Casa* e *Lanchonete / Cozinha* importáveis em qualquer perfil sem duplicar nomes existentes.
- **Onboarding:** Se o usuário abrir o app sem produtos cadastrados, inicia automaticamente na aba **Estoque** para facilitar a importação ou o primeiro cadastro.

### 3.4. Unidades de Medida, Conversão e Calculadora
- **14 unidades suportadas** em `src/data/units.js`: `kg`, `g`, `L`, `ml`, `un`, `pct`, `cx`, `fardo`, `dz`, `lata`, `frasco`, `rolo`, `bandeja`, `garrafa`.
- Troca livre da unidade no cadastro/edição do produto.
- **Conversão inteligente (`g ↔ kg`, `ml ↔ L`):** Na compra, o usuário pode expandir *"Embalagem diferente"* e informar, por exemplo, `3` embalagens de `300 g` a `R$ 5,00` cada em um produto controlado em `kg` -> o sistema soma `0,9 kg` ao estoque, totaliza `R$ 15,00` e salva o preço normalizado de `R$ 16,67/kg`.
- **Calculadora de Custo-Benefício (`PriceCompareModal.jsx`):** Acessível pelo ícone de calculadora no cabeçalho para comparar duas embalagens de tamanhos e preços diferentes na hora.

### 3.5. Modo Compra (Checklist no Mercado)
- **Mini-Resumo no topo:** Quantidade de itens faltantes, itens no carrinho e estimativa total da lista pelos preços de referência.
- **Abas de Categoria (Corredores):** Barra rolável (`Todas` + categorias com itens). Quando o usuário filtra uma categoria específica e marca o último item pendente dela no carrinho, o sistema **avança automaticamente** para a próxima categoria com pendências.
- **Cards limpos por padrão:** Mostram Checkbox, Ícone colorido, Nome, `Falta X`, preço de referência + sigla do mercado + seta verde ↓ (baixou) / vermelha ↑ (subiu), e um botão **Preço / Qtd** que abre a gaveta de edição inline sob demanda.
- **Referência de Preço configurável:** Nas Configurações, alterna entre **Último preço pago** (`last`) ou **Menor preço já registrado** (`lowest`).
- **Seção recolhida "No carrinho":** Itens marcados descem automaticamente para uma seção recolhida no final da lista.
- **Barra Flutuante do Carrinho:** Mostra o total atual do carrinho comparado lado a lado com quanto esses mesmos itens custariam na última compra (diferença em `R$` e `%`), mais o botão **Finalizar**.
- **Exportar para WhatsApp:** Botão **WhatsApp** copia o checklist formatado em texto para a área de transferência.

### 3.6. Histórico e Placar Comparativo
- **Sub-aba Recibos:** Lista compras finalizadas com data/hora, mercado predominante, total pago e itens expandíveis (com etiqueta do perfil em compras unificadas).
- **Sub-aba Preços:** Exibe um **Placar por Supermercado** (ranking visual do menor ao maior preço atual entre mercados) seguido pela linha do tempo cronológica com destaque **Menor preço**.

### 3.7. Categorias e Sistema de 352 Ícones Inteligentes
- **11 Categorias** (`src/data/categories.js`):
  1. `frutas` — Frutas (45 ícones)
  2. `verduras` — Verduras e Legumes (40 ícones) *(mantém fallback para dados legados com `hortifruti`)*
  3. `carnes` — Carnes e Aves (40 ícones)
  4. `frios` — Frios e Laticínios (31 ícones)
  5. `padaria` — Padaria e Confeitaria (32 ícones)
  6. `mercearia` — Mercearia (34 ícones)
  7. `bebidas` — Bebidas (30 ícones)
  8. `embalagens` — Embalagens e Descartáveis (30 ícones)
  9. `higiene` — Higiene Pessoal (30 ícones)
  10. `limpeza` — Limpeza (30 ícones)
  11. `outros` — Outros (10 ícones)
- **Correlação automática pelo nome:** Cada ícone possui `keywords` em Português (com/sem acento) e Inglês. Ao digitar o nome do produto em `ProductModal.jsx`, o sistema ranqueia os ícones compatíveis no topo e pré-seleciona o melhor automaticamente.
- Lista completa documentada em `ICON_CATALOG.md`.

### 3.8. Design System (60-30-10) e Responsividade Mobile
- **Identidade "bloco de notas"** (v1.0): papel claro, tinta escura e **amarelo de marca-texto** como destaque.
- **Proporção 60-30-10** em `src/styles/index.css` e `src/data/themes.js`:
  - 60%: `--bg-app` (papel)
  - 30%: `--bg-surface` / `--bg-subtle`
  - 10%: `--accent` (padrão *Bloco de Notas*; outras 6 paletas opcionais) + **Modo Claro e Escuro**. Texto sobre o amarelo é sempre escuro (`--on-accent`) para manter contraste.
- **Tokens de espaçamento** `--sp-1` a `--sp-8` (escala de 4 px), tipografia `--fs-*` e alvo de toque `--touch: 44px`.
- **Todos os modais são gavetas de baixo** (`components/ui/BottomSheet.jsx`) com a ação principal fixa no rodapé.
- **Compatibilidade Android & iOS (320px+):**
  - `min-height: 100dvh`, `env(safe-area-inset-top)` e `env(safe-area-inset-bottom)`.
  - `font-size: 16px` em `input`, `select`, `textarea` para impedir zoom automático no iOS Safari.
  - `overflow-x: hidden`, `overflow-wrap: anywhere` e `min-width: 0` para evitar quebra de layout com nomes longos.

---

## 4. Estrutura de Arquivos do Projeto

```text
CheckListStore/
├── .claude/skills/                # Skills do projeto (mobile-first, UX, front-end, verificação)
├── .github/workflows/deploy.yml   # Deploy automático no GitHub Pages (branch main)
├── docs/PLANO.md                  # Roadmap de versões e decisões
├── public/
│   ├── icon.svg                   # Ícone vetorial (bloco de notas amarelo)
│   ├── icons/                     # PNG 192/512, maskable e apple-touch-icon (iPhone)
│   └── manifest.webmanifest       # Manifesto PWA
├── src/
│   ├── components/
│   │   ├── ui/                    # BottomSheet, Stepper, Segmented, ChipSelect
│   │   ├── Header.jsx             # Logo + seletor de perfil + seletor de mercado + calculadora
│   │   ├── ProfileSheet.jsx       # Gaveta de perfis (trocar, criar, renomear, excluir)
│   │   ├── StoreSheet.jsx         # Gaveta de mercados (filtrar, criar com sigla, excluir)
│   │   ├── ShoppingTab.jsx        # Lista de compras, progresso, carrinho e finalizar
│   │   ├── PurchaseSheet.jsx      # Quantidade, preço, embalagem e mercado de um item
│   │   ├── ExtraSheet.jsx         # Pôr na lista itens que ainda não estão faltando
│   │   ├── StockTab.jsx           # Estoque com barra de nível e modo conferência
│   │   ├── ProductSheet.jsx       # Cadastro/edição de produto + seletor de ícones
│   │   ├── HistoryTab.jsx         # Compras por mês (gráfico) e evolução de preços
│   │   ├── PriceCompareSheet.jsx  # Calculadora "qual compensa mais"
│   │   ├── PresetModal.jsx        # Listas prontas (Casa / Lanchonete)
│   │   ├── InstallSheet.jsx       # Passo a passo para instalar (iPhone e Android)
│   │   └── SettingsTab.jsx        # Ajustes em lista agrupada
│   ├── data/                      # categorias, unidades, temas, presets, demo e ícones
│   ├── styles/
│   │   ├── index.css              # Tokens (cores, espaçamento, tipografia) e base
│   │   ├── ui.css                 # Componentes base, cabeçalho, gavetas, navegação
│   │   ├── lists.css              # Compras e Estoque
│   │   └── screens.css            # Ajustes, Histórico, Calculadora e avisos
│   ├── utils/
│   │   ├── format.js              # BRL, datas, parseDecimal (vírgula) e texto do WhatsApp
│   │   ├── pwa.js                 # Service worker, aviso de nova versão e instalação
│   │   └── storage.js             # Estado, migrações e backup JSON
│   ├── sw-template.js             # Modelo do service worker (o build gera dist/sw.js)
│   ├── App.jsx                    # Estado global, handlers, navegação e gavetas
│   └── main.jsx                   # Entrypoint, fontes e registro do service worker
├── tests/liststore.test.js        # Testes (node --test)
├── CHANGELOG.md                   # O que mudou em cada versão
└── vite.config.js                 # Inclui o plugin que gera o service worker com pré-cache
```

## 5. Modelo de Dados (`localStorage: liststore_app_state_v1`)

```json
{
  "version": 1,
  "profiles": [{ "id": "casa", "name": "Casa" }],
  "activeProfileId": "casa",
  "stores": [{ "id": "st_at", "name": "Atacadão", "code": "AT" }],
  "products": [
    {
      "id": "prod_...",
      "profileId": "casa",
      "name": "Extrato de Tomate",
      "category": "mercearia",
      "icon": "sauce",
      "customImage": null,
      "unit": "kg",
      "currentQty": 0.3,
      "minQty": 1.2,
      "manualBuy": false,
      "preferredStoreId": "st_at",
      "priceHistory": [
        {
          "id": "ph_...",
          "date": "2026-12-19T10:00:00.000Z",
          "storeId": "st_at",
          "unitPrice": 15.5,
          "totalPaid": 15.5,
          "qtyAdded": 1,
          "packDesc": "3× 300 g"
        }
      ]
    }
  ],
  "cartDraft": {
    "prod_...": {
      "checked": true,
      "packCount": 3,
      "packSize": 300,
      "packUnit": "g",
      "pricePerPack": "5.00",
      "storeId": "st_at"
    }
  },
  "receipts": [
    {
      "id": "rec_...",
      "date": "2026-12-19T10:30:00.000Z",
      "profileIds": ["casa"],
      "storeId": "st_at",
      "totalPaid": 15.0,
      "items": []
    }
  ],
  "settings": {
    "themeMode": "light",
    "paletteId": "esmeralda",
    "priceRefMode": "last",
    "unifiedShoppingList": false
  }
}
```

---

## 6. Comandos Principais (`package.json`)

- **`npm run dev`**: Inicia servidor de desenvolvimento limpo (estado inicial com apenas `"Casa"`).
- **`npm run dev:demo`**: Inicia em modo `--mode demo` (carrega `buildDemoState()` se não houver produtos salvos: 4 perfis, 5 mercados, 52 produtos e ~3 meses de histórico/recibos; inclui botão *Resetar Dados Demo* em Ajustes).
- **`npm test`**: Executa os testes unitários em `tests/liststore.test.js` (`node --test`).
- **`npm run build`**: Gera o bundle de produção em `dist/` (com fontes e ícones embutidos).
- **`npm run preview`**: Visualiza o build de produção localmente.

---

## 7. Orientações para Continuidade Futura (Para Devs e IAs)

1. **Nunca introduzir dependências que exijam internet em tempo de execução** (CDNs de fonte ou ícones): tudo deve ser embutido no build do Vite para preservar o funcionamento 100% offline no supermercado.
2. **Manter a compatibilidade mobile-first:** qualquer novo modal, input ou card deve respeitar `font-size >= 16px` nos inputs (iOS), `min-width: 0` em flex/grid e `overflow-wrap: anywhere` em textos dinâmicos.
3. **Para adicionar novos ícones:** salvar a imagem em `public/icons3d/<arquivo>.webp` (128 px), incluir a entrada em `src/data/iconsData.json` com o schema `{ id, label, category, file, keywords }` e atualizar `ICON_CATALOG.md`. Veja `tools/icones/LEIA-ME.md`.
4. **Antes de publicar alterações:** sempre rodar `npm test` e `npm run build` para garantir integridade dos cálculos e do bundle estático.
