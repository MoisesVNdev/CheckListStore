# Changelog — List Store

Formato: cada versão lista o que mudou para quem usa o app. As tags do git seguem `vMAJOR.MINOR.PATCH`.

## v1.1.0 — Ajustes de uso no celular (19/12/2026)

### Novo
- **Marcar e confirmar**: o quadradinho da lista agora só marca o item (fica verde) e uma barra **Confirmar** põe todos os marcados no carrinho de uma vez. Evita mandar item para o carrinho sem querer. Em Ajustes → Compras dá para voltar ao modo **Direto no carrinho**.
- **Seleção múltipla no Estoque**: segure o dedo num produto (ou toque em **Selecionar**), marque vários e exclua de uma vez, com confirmação que mostra o que será apagado.
- **Testar no celular**: `npm run dev`, `npm run dev:demo` e `npm run preview` mostram o endereço da rede (ex.: `http://192.168.0.10:5173/`) para abrir no celular conectado ao mesmo Wi-Fi.

### Corrigido
- Unidade da calculadora "Qual compensa mais?" agora são botões (g, kg, un, ml, L) e não vaza mais para fora da gaveta.
- A faixa de categorias mostra **bordas esmaecidas e setas** quando há mais categorias para o lado, e o item escolhido rola para dentro da tela.

## v1.0.0 — Nova base e novo visual (19/12/2026)

### Novo
- Novo nome: **List Store** (antes "Rastro"). Dados salvos com o nome antigo são migrados automaticamente.
- Identidade **bloco de notas**: amarelo de marca-texto, papel claro e tinta escura, com modo claro e escuro.
- Cabeçalho em uma linha: seletor de **perfil** e de **mercado** que abrem gavetas com o botão **"Novo perfil" / "Novo mercado" sempre visível**.
- Lista de compras redesenhada: cards de 2 linhas, checkbox grande, item riscado ao ir para o carrinho, barra de progresso e barra escura do carrinho com o botão **Finalizar** ao alcance do polegar.
- Tocar no item abre a gaveta de **preço e quantidade** (teclado numérico, vírgula aceita, embalagem diferente, mercado em chips e comparação com o preço anterior).
- Compartilhar a lista pelo menu nativo do celular (WhatsApp), com cópia como alternativa.
- Estoque com **barra de nível**, botões − / + maiores, modo **conferência** e botão flutuante **+ Produto**.
- Cadastro de produto: nome e ícone no topo, categoria e unidade em chips, quantidades com − / +.
- Histórico com **gráfico de gastos por mês**, compras agrupadas por mês e evolução de preços em lista com ranking por mercado.
- Calculadora "Qual compensa mais?" com as duas opções lado a lado e resultado sempre visível.
- Ajustes reorganizados em grupos (Organização, Compras, Aparência, Seus dados, Sobre).

### Celular e instalação (PWA)
- Ícones PNG (192, 512, maskable) e **ícone próprio para iPhone**.
- O app **abre sem internet já depois do primeiro acesso** (pré-cache de todos os arquivos).
- Aviso **"Nova versão disponível"** com botão Atualizar.
- Passo a passo de instalação para iPhone e Android, e dica de instalação na tela de Compras.
- Aviso quando a memória do navegador enche, em vez de perder dados em silêncio.

## v0.1.0 — Protótipo inicial
- Primeira versão gerada com o Gemini (nome provisório "Rastro").
