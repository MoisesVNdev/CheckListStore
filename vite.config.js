import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { networkInterfaces } from 'node:os';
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

/** Endereços IPv4 da rede local (Wi-Fi/cabo), priorizando os de casa (192.168.x.x). */
function lanAddresses() {
  const list = Object.values(networkInterfaces())
    .flat()
    .filter((i) => i && i.family === 'IPv4' && !i.internal)
    .map((i) => i.address);
  const score = (ip) => (ip.startsWith('192.168.') ? 0 : ip.startsWith('10.') ? 1 : 2);
  return [...new Set(list)].sort((a, b) => score(a) - score(b));
}

/**
 * Ao rodar `npm run dev` ou `npm run preview`, mostra no terminal o endereço
 * para abrir o app no celular conectado ao mesmo Wi-Fi do computador.
 */
function phoneAccessPlugin() {
  const announce = (httpServer, label) => {
    httpServer?.once('listening', () => {
      setTimeout(() => {
        const port = httpServer.address()?.port;
        const ips = lanAddresses();
        const green = (t) => `\x1b[32m${t}\x1b[0m`;
        const bold = (t) => `\x1b[1m${t}\x1b[0m`;
        console.log('');
        if (!ips.length) {
          console.log(`  📱 ${bold('Celular:')} nenhuma rede local encontrada. Conecte o PC ao Wi-Fi/cabo.`);
          return;
        }
        console.log(`  📱 ${bold(`Abra no celular (mesmo Wi-Fi) — ${label}:`)}`);
        ips.forEach((ip, i) => console.log(`     ${i === 0 ? green(`http://${ip}:${port}/`) : `http://${ip}:${port}/ (outra rede)`}`));
        console.log('     Se não abrir, permita o Node.js no Firewall do Windows (rede privada).');
        console.log('');
      }, 50);
    });
  };
  return {
    name: 'list-store-phone-access',
    configureServer(server) {
      announce(server.httpServer, 'modo desenvolvimento');
      // Nunca deixa o navegador guardar nada em desenvolvimento.
      server.middlewares.use((req, res, next) => {
        res.setHeader('Cache-Control', 'no-store');
        // Se um service worker antigo ficou registrado neste endereço, este sw.js manda ele se apagar.
        if (req.url?.split('?')[0].endsWith('/sw.js')) {
          res.setHeader('Content-Type', 'text/javascript');
          res.end(`self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',async()=>{const keys=await caches.keys();await Promise.all(keys.map((k)=>caches.delete(k)));await self.registration.unregister();const cs=await self.clients.matchAll();cs.forEach((c)=>c.navigate(c.url));});`);
          return;
        }
        next();
      });
    },
    configurePreviewServer(server) {
      announce(server.httpServer, 'versão final (build)');
      // A página e o service worker sempre vêm novos; os arquivos com hash no nome podem ficar guardados.
      server.middlewares.use((req, res, next) => {
        const path = req.url?.split('?')[0] || '/';
        if (path.endsWith('/') || path.endsWith('.html') || path.endsWith('/sw.js')) res.setHeader('Cache-Control', 'no-store');
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), serviceWorkerPlugin(), phoneAccessPlugin()],
  // host: true deixa o servidor visível na rede local (para testar no celular).
  server: { host: true, port: 5173 },
  preview: { host: true, port: 4173 },
  base: './',
  build: {
    outDir: 'dist',
    assetsInlineLimit: 4096,
    chunkSizeWarningLimit: 1200,
  },
});
