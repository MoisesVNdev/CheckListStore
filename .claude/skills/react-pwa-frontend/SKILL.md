---
name: react-pwa-frontend
description: Use ao escrever ou alterar código React, estado, persistência, service worker ou build do List Store.
---

# Front-end React + PWA offline do List Store

## Estado e dados
- O estado do app é um único objeto em `src/App.jsx` (`useState`), salvo inteiro no `localStorage` a cada mudança. Atualizações sempre imutáveis com `setState((prev) => ...)`.
- Lógica de negócio pura (cálculos, conversões, formatação) fica em `src/data/` e `src/utils/` e **deve ter teste** em `tests/`. Componentes só chamam essas funções.
- Mudou o formato do estado? Atualizar `getDefaultState()`, tratar dados antigos em `loadState()` e `parseImportedBackup()`, e testar a leitura de um estado antigo. Dados do usuário nunca podem ser perdidos numa atualização.
- Se `saveState` falhar (armazenamento cheio), o usuário precisa ser avisado.

## Componentes
- Componentes de função, props explícitas, sem bibliotecas novas sem necessidade clara.
- Antes de adicionar uma dependência, confirmar que ela funciona 100% offline e avaliar o peso no bundle.
- Listas com `key` estável (id), nunca índice.
- Evitar recalcular listas grandes a cada render: `useMemo` quando filtrar/ordenar produtos.

## Offline / PWA
- Nada de recursos remotos em tempo de execução (CDN, fontes, imagens, APIs).
- `public/sw.js`: ao mudar a estratégia de cache, trocar o `CACHE_NAME` para forçar atualização. O app precisa abrir offline já depois do primeiro acesso.
- `public/manifest.webmanifest` e `index.html` controlam instalação; manter caminhos relativos (`./`) por causa do GitHub Pages.

## Desempenho
- O bundle JS está grande (~1 MB) por causa dos ícones embutidos. Não aumentar sem motivo; preferir carregar dados pesados sob demanda (`import()`).
- Fotos de produto são redimensionadas para 128×128 JPEG antes de salvar; manter isso.

## Estilo de código
- JavaScript (JSX), ES modules, aspas simples, ponto e vírgula, 2 espaços.
- Nomes de variáveis e funções em inglês; textos visíveis ao usuário em português.
