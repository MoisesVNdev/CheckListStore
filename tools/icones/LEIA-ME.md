# Ícones de produto (3D)

Os 352 ícones vêm de duas fontes:

- **Microsoft Fluent Emoji 3D** (licença MIT, ver `public/icons3d/LICENSE-FluentEmoji.txt`): 171 emojis reaproveitados por vários produtos.
- **Desenhos próprios** no mesmo estilo (gradiente e brilho): 48 itens que o Fluent não tem (beterraba, mandioca, mamão, maracujá, goiaba, pão de queijo, coxinha etc.).

Tudo fica em `public/icons3d/*.webp` (128 px) e é listado em `src/data/iconsData.json` (`id`, `label`, `category`, `file`, `keywords`).

## Como adicionar ou trocar um ícone
1. **Emoji do Fluent:** clone `microsoft/fluentui-emoji` (só `assets/*/3D`), converta o PNG para webp de 128 px e salve em `public/icons3d/`. Veja `mapa.py` para a ligação id → emoji.
2. **Desenho próprio:** crie uma função em `desenhar.py` (`python3 desenhar.py` gera os SVG; `node renderizar.cjs` gera os PNG; depois reduza para webp 128 px).
3. Inclua a entrada em `src/data/iconsData.json` e em `ICON_CATALOG.md`. O teste `npm test` confere se cada ícone tem imagem.
