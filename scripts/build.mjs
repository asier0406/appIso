import { build } from 'esbuild';
import { mkdir, rm } from 'node:fs/promises';

const produccio = process.env.NODE_ENV !== 'development';

const opcionsCompartides = {
  bundle: true,
  jsx: 'automatic',
  loader: { '.js': 'jsx' },
  logLevel: 'info',
  sourcemap: !produccio,
  legalComments: 'none',
};

await rm('dist', { recursive: true, force: true });
await mkdir('public/assets', { recursive: true });

// Client: React i el codi compartit s'empaqueten per al navegador.
await build({
  ...opcionsCompartides,
  entryPoints: ['src/client/index.js'],
  outfile: 'public/assets/app.js',
  platform: 'browser',
  format: 'esm',
  target: ['es2020'],
  minify: produccio,
  define: {
    'process.env.NODE_ENV': JSON.stringify(produccio ? 'production' : 'development'),
  },
});

// Servidor: Express i React per a SSR (els paquets queden externs).
await build({
  ...opcionsCompartides,
  entryPoints: ['src/server/index.js'],
  outfile: 'dist/server.js',
  platform: 'node',
  format: 'esm',
  target: ['node20'],
  packages: 'external',
  minify: false,
});

console.log(`\n[build] Compilació ${produccio ? 'de producció' : 'de desenvolupament'} completada.`);
