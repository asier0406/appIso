import { context } from 'esbuild';
import { spawn } from 'node:child_process';
import { mkdir, rm } from 'node:fs/promises';

const opcionsCompartides = {
  bundle: true,
  jsx: 'automatic',
  loader: { '.js': 'jsx' },
  logLevel: 'warning',
  sourcemap: true,
  legalComments: 'none',
};

await rm('dist', { recursive: true, force: true });
await mkdir('public/assets', { recursive: true });

const client = await context({
  ...opcionsCompartides,
  entryPoints: ['src/client/index.js'],
  outfile: 'public/assets/app.js',
  platform: 'browser',
  format: 'esm',
  target: ['es2020'],
  define: {
    'process.env.NODE_ENV': '"development"',
  },
});

const servidor = await context({
  ...opcionsCompartides,
  entryPoints: ['src/server/index.js'],
  outfile: 'dist/server.js',
  platform: 'node',
  format: 'esm',
  target: ['node20'],
  packages: 'external',
  minify: false,
});

await Promise.all([client.rebuild(), servidor.rebuild()]);
await Promise.all([client.watch(), servidor.watch()]);

console.log('[dev] Client i servidor en mode vigilància. Reiniciant el servidor amb els canvis…');

const fill = spawn(process.execPath, ['--watch', 'dist/server.js'], {
  stdio: 'inherit',
  env: { ...process.env, NODE_ENV: 'development' },
});

const aturar = () => {
  fill.kill();
  process.exit(0);
};

process.on('SIGINT', aturar);
process.on('SIGTERM', aturar);
fill.on('exit', (codi) => {
  if (codi && codi !== 0) process.exit(codi);
});
