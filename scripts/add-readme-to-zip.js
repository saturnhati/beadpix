/**
 * Add the first-launch README to the macOS ZIP artifacts.
 * electron-builder archives only the app bundle, so the file is injected after the build.
 */
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const distDir = path.join(root, 'dist');
const buildDir = path.join(root, 'build');

if (!fs.existsSync(distDir)) {
  process.exit(0);
}

const zips = fs.readdirSync(distDir).filter(function filterZips(name) {
  return name.endsWith('.zip') && name.includes('-mac-');
});

for (const name of zips) {
  execFileSync('zip', ['-g', path.join(distDir, name), 'README.txt'], {
    cwd: buildDir,
    stdio: 'inherit'
  });
}

console.log('README aggiunto a', zips.length, 'ZIP macOS');
