// Run after the Expo web export. The deployed bundle contains public web files and one Node function.
const { cpSync, mkdirSync, rmSync, writeFileSync } = require('node:fs');
const { resolve, join } = require('node:path');
const root = resolve(__dirname, '..');
const out = resolve(process.argv[2] || join(root, '.vercel/output'));
mkdirSync(out, { recursive: true });
const staticDir = join(out, 'static');
rmSync(staticDir, { recursive: true, force: true });
cpSync(join(root, 'dist'), staticDir, { recursive: true });
const fn = join(out, 'functions/api/guide.func');
mkdirSync(fn, { recursive: true });
cpSync(join(root, 'api/guide.cjs'), join(fn, 'index.cjs'));
writeFileSync(
  join(fn, '.vc-config.json'),
  JSON.stringify(
    {
      runtime: 'nodejs22.x',
      handler: 'index.cjs',
      launcherType: 'Nodejs',
      shouldAddHelpers: true,
      maxDuration: 50,
    },
    null,
    2,
  ),
);
writeFileSync(
  join(out, 'config.json'),
  JSON.stringify(
    {
      version: 3,
      routes: [
        { src: '^/$', dest: '/index.html' },
        {
          src: '^/(route|walk|demo|venues|guide|late-demo)/?$',
          dest: '/$1.html',
        },
        { handle: 'filesystem' },
        { src: '^/.*$', status: 404, dest: '/+not-found.html' },
      ],
    },
    null,
    2,
  ),
);
