# CLAUDE.md — List Store

Guia para o Claude (e qualquer IA ou dev) trabalhar neste projeto. Leia também o `PROJECT_GUIDE.md`, que descreve produto, regras de negócio e modelo de dados em detalhe.

## O que é

**List Store** é um PWA offline-first para controle de estoque e lista de compras de casas e pequenos negócios. O usuário cadastra produtos com quantidade atual e mínima, o app monta o checklist do que falta, e no mercado ele registra preço/embalagem, acompanha o total do carrinho e, ao finalizar, o estoque e o histórico de preços são atualizados.

- Público: pessoas usando **o celular, com uma mão, dentro do supermercado, muitas vezes sem internet**.
- Idioma da interface e do código voltado ao usuário: **português do Brasil**.
- Sem backend. Tudo fica no aparelho (`localStorage`, chave `liststore_app_state_v1`) com backup JSON.

## Stack

- React 19 + Vite 6 (SPA estática, `base: './'`)
- `lucide-react` para ícones de interface; 352 ícones de produto 3D (Fluent Emoji + desenhos próprios) em `public/icons3d/`, listados em `src/data/iconsData.json`
- Fonte Plus Jakarta Sans embutida via `@fontsource` (nunca usar CDN)
- Service Worker em `public/sw.js`, manifesto em `public/manifest.webmanifest`
- Testes com `node --test` em `tests/`

## Comandos

- `npm run dev` — desenvolvimento, estado limpo
- `npm run dev:demo` — desenvolvimento com dados de demonstração (4 perfis, 5 mercados, 52 produtos)
- `npm test` — testes unitários
- `npm run build` — build de produção em `dist/`
- `npm run preview` — servir o build
- Dev e preview rodam com `host: true` e mostram o IP da rede local para testar no celular (mesmo Wi-Fi)

## Regras obrigatórias

1. **Mobile-first sempre.** Toda tela, botão, modal e interação é pensada primeiro para smartphone (320 px a 430 px de largura). Desktop é secundário. Siga a skill `mobile-first-ui`.
2. **Offline de verdade.** Nada pode depender de internet em tempo de execução: sem CDN, sem fontes ou ícones remotos, sem APIs externas.
3. **Design consistente.** Use os tokens de cor e espaçamento de `src/styles/index.css` e `src/data/themes.js` (60-30-10, modo claro e escuro). Siga a skill `ux-design-system`.
4. **Não quebrar dados do usuário.** Qualquer mudança no formato do estado salvo precisa de migração em `loadState()` / `parseImportedBackup()` (`src/utils/storage.js`) e de teste.
5. **Verificar antes de dizer que terminou.** Rodar `npm test`, `npm run build` e conferir a tela em viewport de celular. Siga a skill `verificar-mudancas`.
6. **Git organizado** (detalhes em `docs/PLANO.md`, seção 4):
   - `main` só recebe versões fechadas, com tag anotada (`v1.0.0`, `v2.0.0`…); `develop` integra a versão em andamento.
   - Cada mudança em uma branch própria a partir de `develop` (`feat/…`, `fix/…`, `docs/…`), com merge `--no-ff` de volta.
   - Commits pequenos, em português, no padrão `tipo: descrição`.
   - Repositório **só local**: não criar remoto nem fazer push para o GitHub até o Moises pedir.
7. **Roadmap e decisões** ficam em `docs/PLANO.md`; consulte antes de começar uma versão.

## Onde fica cada coisa

- `src/App.jsx` — estado global (um único `useState`), handlers e navegação inferior
- `src/components/` — abas (`ShoppingTab`, `StockTab`, `HistoryTab`, `SettingsTab`), `Header` e modais
- `src/data/` — categorias, unidades e conversões, temas, presets, dados demo e ícones
- `src/utils/` — formatação (BRL, datas, WhatsApp) e persistência
- `src/styles/index.css` — todo o CSS (mobile-first)

## Skills do projeto (`.claude/skills/`)

- `mobile-first-ui` — regras de toque, layout e interação para smartphone
- `ux-design-system` — cores, tipografia, componentes, estados e textos
- `react-pwa-frontend` — padrões de código React, estado, persistência e PWA offline
- `verificar-mudancas` — como testar, compilar e conferir visualmente antes de entregar
