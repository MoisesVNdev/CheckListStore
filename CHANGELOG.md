# Changelog — List Store

Formato: cada versão lista o que mudou para quem usa o app. As tags do git seguem `vMAJOR.MINOR.PATCH`.

## v3.2.0 — Controles padronizados nas outras telas (20/12/2026)

- **Compra de um item:** o mercado virou campo + gaveta (com "Qualquer mercado") e a unidade da embalagem usa os mesmos blocos das unidades do cadastro, com o nome por extenso.
- **Novo evento:** "Lista pronta" agora é uma lista de opções grandes, em vez de chips.
- **Todos os chips do app** têm o mesmo formato (retângulo arredondado, largura mínima igual): acabou o chip redondo ao lado do retangular.
- **Correção:** em telas baixas, as gavetas cortavam o conteúdo de alguns blocos (por exemplo, "Embalagem diferente"). Agora a gaveta rola.

## v3.1.2 — Enter do teclado recolhe o teclado (20/12/2026)

- No cadastro de produto, o **Enter/"Pronto" do teclado** agora recolhe o teclado e mostra o resto do formulário (categoria, unidade, quantidades, mercado). O mesmo vale para as quantidades (− / +), o preço da compra e o nome do evento.
- Na primeira vez que o app é instalado, a página não recarrega mais sozinha.

## v3.1.1 — Mercado preferido e fim do cache antigo (20/12/2026)

### Mais fácil de usar
- **Mercado preferido** no cadastro de produto agora é um campo + gaveta, igual à categoria: lista com a sigla e o nome de cada mercado e "Qualquer mercado" no topo.

### Para quem desenvolve
- `npm run dev` nunca guarda nada em cache: o servidor manda `no-store` e, se sobrou um service worker de uma versão antiga naquele endereço, ele se apaga sozinho e a página recarrega uma vez.
- `npm run preview` agora compila antes de abrir (sempre a versão atual), e a página e o `sw.js` vêm sempre novos.
- `npm run fresh` faz o mesmo do preview, para quando quiser garantir.

## v3.1.0 — Nova tela "Novo produto" e ícones sem repetição (20/12/2026)

### Mais fácil de usar
- **Categoria em campo + gaveta**: o campo já vem preenchido pela sugestão do nome; ao tocar em "Trocar", abre uma grade com as 11 categorias, todas visíveis, sem rolar para o lado.
- **Unidades em blocos iguais**: kg, g, L, ml, un e pct com o nome por extenso embaixo. "Outras unidades" abre uma gaveta agrupada em Peso, Volume e Contagem.
- **Unidade sugerida pelo nome** (Leite → L, Ovos → dz, Arroz → kg) enquanto você não escolher outra.
- **Ícone em gaveta própria**: a grade enorme saiu do formulário; toque no ícone para trocar, buscar ou usar uma foto.
- **"Cadastrar e adicionar outro"**: salva e limpa o formulário para o próximo produto, mantendo a categoria.
- Esc e toque fora fecham só a gaveta de cima quando há uma gaveta sobre outra.

### Ícones
- **112 ícones novos** desenhados no estilo 3D, no lugar de imagens que serviam para vários produtos: molhos e potes, frascos de higiene e limpeza, latas e garrafas de bebida, caixinhas de leite e suco, rolos de papel, esponjas, cortes de carne, peixes, queijos, embutidos, laticínios e folhas. Agora são **316 imagens para 352 produtos** (antes 219).
- O desenho de cada um está em `tools/icones/desenhar2.py`.

## v3.0.0 — Eventos, arquivo de lista e divisão de gastos (20/12/2026)

### Novo
- **Perfil de evento**: "Novo evento" na gaveta de perfis. Informe nome, data e número de pessoas e escolha uma **lista pronta** (Churrasco ou Festa) com as quantidades já calculadas por pessoa. O evento aparece com ícone próprio, um cartão no topo da lista de compras e **"Excluir evento"** com confirmação (apaga produtos e recibos dele). Depois da data, o cartão avisa que o evento já passou.
- **Dividir gastos**: cadastre as pessoas, anote os gastos (as compras finalizadas no evento entram sozinhas) e marque quem pagou e entre quem dividir. O app mostra o total, o valor por pessoa e **quem paga quanto a quem** com o mínimo de pagamentos. O botão **"Enviar acerto no WhatsApp"** monta a mensagem, com a **chave Pix** se você informar.
- **Enviar a lista por arquivo**: em "Enviar lista", escolha "Mensagem de texto" ou "Arquivo da lista" (só o que falta ou todos os produtos). O arquivo não leva preços nem histórico.
- **Receber lista de arquivo**: em Ajustes, "Receber lista de arquivo" cria um perfil novo com os itens (e como evento, se o arquivo for de um evento). O app confere e limpa o arquivo antes de importar.

### Melhorou
- A mensagem de texto da lista agora mostra o nome do mercado em vez da sigla.

## v2.0.0 — Ícones 3D (19/12/2026)

### Novo
- **Todos os 352 ícones de produto agora são 3D**, no estilo do Microsoft Fluent Emoji (licença MIT), no lugar dos desenhos simples. Seus produtos continuam com o mesmo ícone escolhido, só mudou o visual.
- **48 ícones desenhados do zero** no mesmo estilo para o que o pacote não tem: beterraba, mandioca, mandioquinha, chuchu, couve-flor, quiabo, jiló, rabanete, nabo, alho-poró, aipo, aspargo, palmito, abóbora, repolho (verde e roxo), abobrinha, mamão, maracujá, goiaba, caju, ameixa, caqui, figo, carambola, pitaya, graviola, ata, jabuticaba, açaí, acerola, amora, framboesa, romã, damasco, lichia, jaca, tamarindo, cupuaçu, cacau, umbu, uva passa, salada de frutas, pão de queijo, coxinha, empada, touca e avental.
- Produtos parecidos (cortes de carne, tipos de queijo) compartilham a mesma imagem; o nome é o que diferencia.

### Melhorou
- O app ficou bem mais leve: o JavaScript caiu de **1,0 MB para 394 KB**. As imagens ficam guardadas para uso sem internet.

## v1.2.0 — Acabamento: clareza e conforto de toque (19/12/2026)

### Mais fácil de entender
- **Nome do mercado** no lugar das siglas (MC, AT…) em cards, chips, histórico e cabeçalho.
- Gaveta de preço com botões claros: **"Só anotar"** e **"Pôr no carrinho"** (e **"Atualizar"** quando o item já está no carrinho).
- Botões com texto abaixo da busca: **Item extra**, **Enviar lista**, **Conferir**, **Listas prontas**, **Selecionar**.
- No estoque, o status vira o selo **"Na lista"** e os botões − e + explicam ao tocar e segurar ("Usei" / "Comprei mais").
- Gráfico do histórico com legenda do mês mais recente.
- Cadastro de produto com as 6 unidades mais usadas e **"Mais unidades"**; bandeja e garrafa escritas por extenso.

### Mais confortável no celular
- Todos os botões e chips com **44px** de altura mínima.
- Menor texto subiu de 9–11px para **12px**; cinza mais escuro para ler melhor.
- Uma só cor de "selecionado" (amarelo com borda escura) na lista de compras e no estoque.
- Botão **+ Produto** encolhe ao rolar para não cobrir os botões − e +.
- Troca de aba com transição suave.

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
