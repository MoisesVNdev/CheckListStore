---
name: verificar-mudancas
description: Use antes de dizer que uma mudança no List Store está pronta, para testar, compilar e conferir a tela em tamanho de celular.
---

# Verificar mudanças no List Store

1. **Testes:** `npm test` (todos devem passar). Mudou cálculo, conversão, formatação ou formato do estado? Adicionar ou ajustar teste em `tests/`.
2. **Build:** `npm run build` sem erros.
3. **Conferência visual em celular:** subir o app em modo demo (`npm run dev:demo` ou build com `--mode demo` + servidor estático) e abrir com Playwright em viewport de celular:
   - larguras 320, 360 e 390 px (altura ~800), modo claro e escuro;
   - percorrer a tela alterada e o fluxo principal (Compras → marcar item → Finalizar → conferir Estoque e Histórico);
   - verificar que não há erros no console.
4. **Dados antigos:** se o formato do estado mudou, carregar um backup/estado antigo e confirmar que nada se perde.
5. **Commit:** um commit pequeno, em português, descrevendo o que mudou. Não fazer push (repositório só local por enquanto).

## Observação sobre o ambiente
A máquina virtual que acessa a pasta do Moises pode não ter internet para `npm ci`. Nesse caso, copiar os fontes para o ambiente na nuvem, rodar testes/build/Playwright lá e aplicar as alterações de volta na pasta.
