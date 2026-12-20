# Plano de evolução do List Store

> Documento vivo. Atualizado em 19/12/2026 após a análise com o Moises.
> Objetivo do protótipo: **demo gratuita no GitHub Pages**, instalável como PWA em Android e iPhone, para colher feedback de usabilidade. Foco em smartphone e depois tablet.

---

## 1. Diagnóstico (cliente, front-end e UX)

### 1.1 Cabeçalho: perfis e mercados
- **Problema:** perfis e mercados ficam em barras que rolam para o lado, e o botão de adicionar fica no fim. Para criar um perfil ou mercado novo, a pessoa precisa rolar tudo até o final. Com 4 perfis o nome já aparece cortado ("Evento…").
- **Problema:** antes do primeiro produto aparecer, a tela empilha 6 faixas: logo, perfis, mercados, busca + Extra, WhatsApp, resumo e categorias. Isso ocupa cerca de 1/3 da tela do iPhone.
- **Proposta:**
  - **Perfil vira um seletor no topo** ("Casa ▾"). Ao tocar, abre uma gaveta de baixo (bottom sheet) com todos os perfis, o botão **"+ Novo perfil" sempre visível** e um menu "⋯" em cada perfil (renomear, excluir).
  - **Mercados:** chips com o botão **"+" fixo no início** da barra, que nunca some ao rolar. Outra opção é um seletor "Mercado: Todos ▾" igual ao de perfil.
  - **Cabeçalho que encolhe ao rolar** a lista, deixando só o seletor e a busca.
  - Busca, Extra e WhatsApp juntos numa **única barra de ferramentas**.

### 1.2 Lista de compras (cards)
- **Problema:** o botão "Preço / Qtd" disputa espaço com o nome e faz o nome quebrar em 2 linhas. A linha de baixo junta 4 informações pequenas: falta, último preço, sigla e seta. O checkbox fica longe da área natural do polegar.
- **Problema:** espaçamentos internos são diferentes entre os cards, a busca e o resumo, e não existe uma escala única de espaçamento.
- **Proposta:**
  - Card em 2 linhas fixas: **[checkbox grande] [ícone] Nome** / **Falta 2,5 kg · R$ 7,82/kg ↓ MC**.
  - **Tocar no card abre a gaveta de preço e quantidade.** Tocar no checkbox marca o item. O botão "Preço / Qtd" sai.
  - Escala de espaçamento 4/8/12/16/24 px e alvos de toque com no mínimo 44 px.
  - Barra do carrinho fixa embaixo com total e "Finalizar" ao alcance do polegar.
  - Microanimação ao marcar o item, que desce para "No carrinho". Também vibração no Android, onde o aparelho suporta.

### 1.3 Novo produto
- **Problema:** é um formulário longo com 6 campos de select/texto, e o ícone, que é o elemento mais visual, fica no final.
- **Proposta:** nome e **ícone sugerido no topo**. Unidade em **chips** (kg, g, L, un, pct…) em vez de select. Estoque atual e mínimo com **botões − / +**. Mercado preferido e foto ficam em "Mais opções". Botão "Salvar" fixo embaixo.

### 1.4 Ícones
- O catálogo tem 352 ícones, mas **204 são desenhos simples feitos à mão** (círculos chapados) e só **148 são os ícones 3D coloridos** (Noto). É por isso que os primeiros parecem bonitos e o resto parece genérico. Exemplos: beterraba, mamão, maracujá, goiaba, todas as folhas (espinafre, agrião, rúcula) e quase todas as carnes por corte.
- **Proposta:** padronizar **todos** os ícones num único estilo bonito (ver decisão D2) e ampliar o catálogo. Faltam, por exemplo:
  - **Frutas:** pitanga, seriguela, cajá, mangaba, bacuri, buriti, cambuci, physalis, tâmara, ameixa seca, banana-da-terra, limão-siciliano, laranja-lima, uva verde, maçã Fuji/Gala, tomate-cereja (como fruta de salada), mangostão.
  - **Verduras e legumes:** couve-manteiga, cebola roxa, cebolinha (separada do alho-poró), manjericão, hortelã, alecrim, salsinha e coentro (separados), pimentão amarelo/vermelho, abóbora cabotiá, cará, inhame (separado do nabo), vagem (separada do quiabo), broto de feijão, ervilha torta.
  - **Outros:** carvão, gelo em saco, pão de alho, farofa pronta (itens de churrasco), ração de gato separada da de cachorro, areia de gato.

### 1.5 Histórico, Ajustes e Calculadora
- **Histórico:** recibos todos iguais e sem agrupamento. Proposta: agrupar por mês com total gasto no mês e um mini gráfico de gastos, além de busca por produto.
- **Ajustes:** cada linha tem botões grandes "Renomear" e lixeira. Proposta: linhas limpas com menu "⋯", separando em seções (Perfis, Mercados, Aparência, Dados e backup, Sobre).
- **Calculadora:** o resultado fica escondido no fim da tela. Proposta: opções A e B lado a lado, compactas, e resultado fixo embaixo, que atualiza enquanto a pessoa digita.

### 1.6 Base técnica (PWA)
- Ícone só em SVG: o iPhone não usa SVG como ícone de tela inicial, e o Android pede PNG 192/512. É preciso gerar PNGs e um ícone "maskable".
- O app não abre offline se a pessoa só visitou uma vez: o service worker não guarda o JS e o CSS no primeiro acesso.
- Falta o aviso de **"nova versão disponível"**. Sem isso, o celular pode ficar preso numa versão antiga.
- Falta um **guia de instalação** no próprio app ("Adicionar à tela inicial"), principalmente para o iPhone, que não mostra o botão automaticamente.
- O salvamento falha sem avisar quando o armazenamento enche.
- O bundle tem ~1 MB porque os ícones são carregados de uma vez. Dá para carregar sob demanda.

---

## 2. Funcionalidades novas pedidas

### 2.1 Perfis temporários (eventos)
- Na criação do perfil, a opção **"É um evento?"** (ex.: Churrasco do sábado), com data opcional.
- Perfis de evento aparecem com uma marca própria e têm a ação rápida **"Encerrar e excluir evento"**, com confirmação e opção de exportar o resumo antes.

### 2.2 Divisão de compras do evento (extra)
- Lista do evento com quantidade e valor por item. Cada item pode ser marcado como **"comprado por fulano"**.
- Botão **"Enviar para o grupo"**, que gera um texto pronto para o WhatsApp: o que já foi comprado (e por quem, com valor), o que ainda falta e quanto cada um deve ou recebe (Pix).

### 2.3 Compartilhar lista sem servidor
- **Exportar perfil/lista como arquivo** (`.json` com extensão própria, ex.: `churrasco.rastro.json`) usando o compartilhamento nativo do celular. No Android e no iPhone, isso abre direto o WhatsApp.
- A outra pessoa toca no arquivo, abre o app e escolhe **"Importar como novo perfil"** ou **"Mesclar com perfil existente"**.
- Continua existindo o texto simples para o WhatsApp, para quem não usa o app.

---

## 3. Versões (roadmap)

| Versão | Tema | Conteúdo principal |
|---|---|---|
| **v0.1.0** | Protótipo Gemini | Estado inicial, como recebido (tag de referência) |
| **v3.1.0** ✅ | Novo produto e ícones | Tela Novo produto refeita (categoria e unidade em gavetas/blocos, ícone em gaveta, adicionar outro) e 112 ícones novos sem repetição. |
| **v3.0.0** ✅ | Compartilhar e eventos | Perfil de evento com lista pronta (Churrasco/Festa), divisão de gastos com acerto por WhatsApp e Pix, enviar/receber lista por arquivo. |
| **v2.0.0** ✅ | Ícones 3D | 352 ícones em Fluent Emoji 3D (171 emojis) + 48 desenhos próprios; JS de 1,0 MB para 394 KB. |
| **v1.2.0** ✅ | Acabamento | Nomes de mercado no lugar de siglas, botões da gaveta de preço claros, rótulos nos botões soltos, alvos de 44px, texto mínimo 12px, cor única de seleção, FAB que encolhe, fade nas abas, unidades mais usadas primeiro. |
| **v1.1.0** ✅ | Ajustes de uso | Marcar e confirmar no carrinho (com opção de modo direto), seleção múltipla e exclusão em lote no Estoque, endereço da rede para testar no celular, unidade da calculadora em botões, setas na faixa de categorias. |
| **v1.0.0** ✅ | Nova base e novo visual | Novo nome; cabeçalho com seletor de perfil e "+" sempre visível; novos cards da lista; novo formulário de produto; escala de espaçamento e tokens; Ajustes, Histórico e Calculadora redesenhados; correções PWA (ícones PNG, offline no 1º acesso, aviso de nova versão, guia de instalação, aviso de memória cheia). **Primeira publicação no GitHub Pages.** |
| **v2.0.0** | Ícones | Catálogo inteiro num estilo único e bonito + itens que faltam (lista da seção 1.4); carregamento sob demanda |
| **v3.x / v4** | Tablet e refinamentos | Layout de 2 colunas para tablet; melhorias a partir do feedback dos usuários |

Correções pequenas entre versões viram **v1.0.1, v1.0.2…** e funcionalidades menores viram **v1.1.0, v1.2.0…**

---

## 4. Organização do Git

- **`main`**: só código estável. Cada versão fechada recebe uma **tag anotada** (`v1.0.0`, `v2.0.0`…) com o resumo do que mudou.
- **`develop`**: integração das funcionalidades da versão em andamento.
- **Branches por mudança**, saindo de `develop`:
  - `feat/nome-do-app`, `feat/seletor-de-perfil`, `feat/cards-lista-compras`…
  - `fix/…` para correções e `docs/…` para documentação
- **Commits pequenos, em português**, no padrão `tipo: descrição` (ex.: `feat: seletor de perfil em bottom sheet`, `fix: ícone PNG para iOS`).
- Cada branch volta para `develop` com merge `--no-ff`, para o histórico mostrar cada funcionalidade como um bloco.
- Fechou a versão: `develop` entra em `main`, recebe a tag e o `CHANGELOG.md` é atualizado.
- **Nada vai para o GitHub até o Moises liberar.** Quando liberar, sobem todas as branches e tags de uma vez, e o histórico inteiro aparece lá.

---

## 5. Decisões em aberto

- **D1 — Nome do app:** ✅ **List Store** (decidido em 19/12/2026).
- **D2 — Estilo dos ícones:** ✅ **Fluent Emoji 3D** em todo o catálogo, desenhando só o que faltar. Opções avaliadas: (a) eu redesenho os ~200 ícones genéricos e os novos no mesmo estilo 3D colorido dos ícones Noto, em SVG; ou (b) adotar outro pacote aberto completo (ex.: Fluent Emoji 3D da Microsoft, licença MIT) e desenhar só o que faltar no mesmo estilo.
- **D3 — Seletor de mercados:** ✅ seletor "Mercado: Todos ▾", igual ao de perfil (fácil de trocar por chips se preferir).
- **D4 — Cor e identidade:** manter o verde-petróleo atual como cor principal ou definir junto com o novo nome.
