// Bundle all routes together so the guest can navigate after connectivity is lost.
const { spawnSync } = require('node:child_process');
const expoCli = require.resolve('expo/bin/cli');
const result = spawnSync(process.execPath, [expoCli, 'export', '--platform', 'web', ...process.argv.slice(2)], {
  env: { ...process.env, EXPO_NO_BUNDLE_SPLITTING: '1' },
  stdio: 'inherit'
});
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
