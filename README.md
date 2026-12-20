# List Store

Lista de compras que se monta sozinha a partir do seu estoque, com preços por mercado. Funciona **offline** e pode ser instalada no celular como app (PWA), sem loja de aplicativos.

> Protótipo gratuito para colher feedback de uso.

## Como usar
1. Abra o link do app no celular.
2. Instale: no **iPhone**, Safari → Compartilhar → *Adicionar à Tela de Início*. No **Android**, Chrome → menu → *Instalar app*.
3. Cadastre seus produtos com a quantidade atual e a mínima (ou use uma lista pronta).
4. No mercado, marque o que pegou, informe o preço e toque em **Finalizar**: o estoque e o histórico de preços se atualizam sozinhos.

Os dados ficam só no seu aparelho. Use **Ajustes → Exportar backup** para guardar ou passar para outro celular.

## Desenvolvimento
```bash
npm install
npm run dev        # app limpo
npm run dev:demo   # com dados de demonstração
npm test           # testes
npm run build      # gera dist/ (com service worker)
npm run preview    # serve o build
```

### Testar no celular
`npm run dev`, `npm run dev:demo` e `npm run preview` mostram no terminal um endereço
como `http://192.168.0.10:5173/`. Com o celular no **mesmo Wi-Fi** do computador, abra esse
endereço no navegador do celular. Se não abrir, permita o Node.js no Firewall do Windows
(rede privada). Pela rede local (http) o app não instala nem funciona offline; isso só vale
depois de publicado (https).

Ícones: [Microsoft Fluent Emoji](https://github.com/microsoft/fluentui-emoji) (licença MIT) e desenhos próprios. Detalhes em `tools/icones/LEIA-ME.md`.

Documentação: [PROJECT_GUIDE.md](PROJECT_GUIDE.md) · Roadmap: [docs/PLANO.md](docs/PLANO.md) · Mudanças: [CHANGELOG.md](CHANGELOG.md)

## Cache do navegador
`npm run dev` não usa cache e remove service workers antigos sozinho. `npm run preview` (ou `npm run fresh`) compila de novo e serve a versão atual. Se o celular ainda mostrar algo antigo, abra o app, toque em "Atualizar" quando o aviso aparecer ou limpe os dados do site.
