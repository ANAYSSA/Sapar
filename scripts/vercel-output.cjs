// Run after the Expo web export. The deployed bundle contains public web files and one Node function.
const { cpSync, mkdirSync, rmSync, writeFileSync, readdirSync, readFileSync } = require('node:fs');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { resolve, join } = require('node:path');
const root = resolve(__dirname, '..');
const out = resolve(process.argv[2] || join(root, '.vercel/output'));
mkdirSync(out, { recursive: true });
const staticDir = join(out, 'static');
rmSync(staticDir, { recursive: true, force: true });
cpSync(join(root, 'dist'), staticDir, { recursive: true });
const bundleDir = join(staticDir, '_expo/static/js/web');
const entry = readdirSync(bundleDir).find(name => /^entry-.*\.js$/.test(name));
if (!entry) throw new Error('Missing production entry bundle');
const source = process.env.VERCEL_GIT_COMMIT_SHA || execFileSync('git', ['rev-parse','HEAD'], {cwd:root,encoding:'utf8'}).trim();
writeFileSync(join(staticDir,'build.json'), JSON.stringify({
  app:'SAPAR', source, entrySHA256:createHash('sha256').update(readFileSync(join(bundleDir,entry))).digest('hex')
},null,2));
const screens = readdirSync(staticDir)
  .filter(name => /^[a-z][a-z0-9-]*\.html$/.test(name) && name !== 'index.html')
  .map(name => name.slice(0, -5));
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
          src: '^/(' + screens.join('|') + ')/?$',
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
