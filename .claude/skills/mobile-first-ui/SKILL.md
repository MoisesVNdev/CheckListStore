---
name: mobile-first-ui
description: Use ao criar ou alterar qualquer tela, botão, lista, modal ou interação do List Store, para garantir que funcione bem no smartphone com uma mão.
---

# UI mobile-first para o List Store

O usuário está **em pé no supermercado, com o celular numa mão e o carrinho na outra**, às vezes com sinal ruim e luz forte. Projete para esse cenário antes de qualquer outro.

## Tamanhos e alvos de toque
- Largura de referência: **360 px a 430 px**. O layout precisa funcionar sem quebrar a partir de **320 px**.
- Alvo de toque mínimo: **44 × 44 px** (preferir 48 px). Espaço de pelo menos 8 px entre alvos vizinhos.
- Ícones pequenos podem ter área de toque maior que o desenho (padding).
- `input`, `select` e `textarea` com `font-size: 16px` ou mais (evita zoom automático no iOS).
- Texto de leitura com pelo menos 14 px; números importantes (preço, quantidade, total) maiores e com `.tabular`.

## Zona do polegar
- Ações principais (Finalizar, Salvar, Adicionar) ficam **na parte de baixo da tela**, ao alcance do polegar: barra inferior fixa, botão flutuante ou rodapé do bottom sheet.
- Topo da tela é para informação e navegação secundária, não para a ação mais frequente.
- Ações destrutivas (excluir) longe das ações frequentes e sempre com confirmação ou opção de desfazer.

## Layout
- Uma coluna. Nada de tabelas largas ou rolagem horizontal da página (só em barras de abas/chips).
- Respeitar `env(safe-area-inset-top/bottom)` e usar `100dvh`.
- Em flex/grid: `min-width: 0`; em textos dinâmicos: `overflow-wrap: anywhere`. Nomes de produto longos nunca podem empurrar botões para fora da tela.
- Conteúdo fixo no rodapé não pode cobrir o último item da lista (dar `padding-bottom` suficiente).

## Modais e formulários
- Preferir **bottom sheet** (sobe de baixo) a modal centralizado.
- Formulários curtos; campos com `inputMode` correto (`decimal` para preço/quantidade, `numeric` para inteiros) e `enterKeyHint`.
- O teclado virtual não pode esconder o botão de confirmar.
- Fechar por botão visível; não depender só de toque fora.

## Interação e feedback
- Toda ação dá retorno imediato (estado visual, toast curto). Nada de esperar sem indicação.
- Estados `:active` visíveis (o celular não tem hover). Não esconder informação essencial atrás de hover.
- Gestos (arrastar, deslizar) só como atalho; sempre existir um botão equivalente.
- Evitar animações longas; respeitar `prefers-reduced-motion`.

## Contraste e luz
- Contraste mínimo WCAG AA (4,5:1 para texto, 3:1 para ícones e bordas de controles), nos modos claro e escuro.
- Nunca usar só cor para passar informação (ex.: subiu/baixou de preço tem seta + cor).

## Checklist antes de entregar
- [ ] Testado em 320, 360 e 390 px de largura
- [ ] Alvos de toque ≥ 44 px
- [ ] Ação principal no alcance do polegar
- [ ] Nomes longos não quebram o layout
- [ ] Funciona em modo claro e escuro
