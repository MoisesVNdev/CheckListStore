import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

function listPublicFiles(dir, base = dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? listPublicFiles(full, base) : [relative(base, full).replace(/\\/g, '/')];
  });
}

/**
 * Gera dist/sw.js com a lista de todos os arquivos do build para pré-cache.
 * A versão muda sempre que algum arquivo muda, o que dispara o aviso de atualização.
 */
function serviceWorkerPlugin() {
  return {
    name: 'list-store-service-worker',
    apply: 'build',
    generateBundle(_options, bundle) {
      const files = [
        './',
        './index.html',
        ...Object.keys(bundle).map((f) => `./${f}`),
        ...listPublicFiles('public').map((f) => `./${f}`),
      ];
      // .woff2 já cobre todos os navegadores atuais; os .woff antigos ficam fora do pré-cache.
      const unique = [...new Set(files)].filter((f) => f !== './sw.js' && !f.endsWith('.woff'));
      // Nomes do bundle já têm hash; arquivos de public/ entram pelo conteúdo.
      const hash = createHash('sha256').update(unique.join('|'));
      listPublicFiles('public').forEach((f) => hash.update(readFileSync(join('public', f))));
      const indexHtml = bundle['index.html'];
      if (indexHtml) hash.update(String(indexHtml.source));
      const version = hash.digest('hex').slice(0, 10);
      const source = readFileSync('src/sw-template.js', 'utf8')
        .replace('__VERSION__', version)
        .replace('__PRECACHE__', JSON.stringify(unique, null, 2));
      this.emitFile({ type: 'asset', fileName: 'sw.js', source });
    },
  };
}

export default defineConfig({
  plugins: [react(), serviceWorkerPlugin()],
  base: './',
  build: {
    outDir: 'dist',
    assetsInlineLimit: 4096,
    chunkSizeWarningLimit: 1200,
  },
});
