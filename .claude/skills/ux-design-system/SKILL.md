---
name: ux-design-system
description: Use ao definir ou mudar cores, tipografia, componentes visuais, estados de tela ou textos da interface do List Store.
---

# Design system e UX do List Store

## Cores (60-30-10)
- 60% `--bg-app` (fundo), 30% `--bg-surface` / `--bg-subtle` (cartões e áreas), 10% `--accent` (ação e destaque).
- Paletas e modo claro/escuro ficam em `src/data/themes.js`; variáveis em `src/styles/index.css`. **Nunca escrever cor fixa (hex) em componente**: criar ou reutilizar uma variável.
- Cores semânticas: sucesso/baixou (verde), alerta/falta (vermelho), atenção (âmbar). Sempre acompanhadas de ícone ou texto.
- Toda cor nova precisa funcionar nas 6 paletas e nos dois modos.

## Tipografia
- Plus Jakarta Sans (400 a 800), embutida. Hierarquia curta: título de tela, título de seção, texto, legenda.
- Valores em R$ e quantidades com `.tabular` para alinhar.

## Componentes
- Reutilizar as classes existentes (`btn`, `btn-primary`, `btn-secondary`, `btn-icon`, `input`, `field`, `modal-sheet`, chips de filtro, cards) antes de criar novas.
- Um único botão primário por tela ou por sheet.
- Ícones de interface vêm de `lucide-react`; ícones de produto de `ProductIcon`.

## Estados que toda tela precisa ter
- **Vazio**: explicar o que fazer e oferecer a ação (ex.: "Importar lista modelo").
- **Com dados** normal e com **muitos dados** (lista longa, nomes longos).
- **Erro** (ex.: backup inválido, armazenamento cheio) com mensagem clara.
- **Sucesso**: toast curto confirmando o que aconteceu.

## Textos (pt-BR)
- Linguagem simples e direta, do dia a dia do mercado: "Falta 2 kg", "No carrinho", "Finalizar compra".
- Botões com verbo no infinitivo ("Salvar", "Adicionar"). Evitar termos técnicos.
- Números no formato brasileiro: `R$ 1.234,56`, `1,5 kg`, datas `dd/mm/aa`.

## Princípios de UX
- O fluxo principal (ver o que falta → marcar no carrinho → finalizar) deve ser o mais curto possível. Cada toque extra nesse fluxo precisa de justificativa.
- Ações destrutivas pedem confirmação ou permitem desfazer.
- Mostrar a informação que ajuda a decidir na hora (preço anterior, menor preço, se subiu ou baixou) sem poluir o card; detalhes ficam a um toque.
