// Copies the web app from the folder above into www/, which Capacitor packs into the Android app.
// The file list comes from sw.js, so the app ships what the website caches for offline use.
// A few sentences are only true of the website; they are swapped here, and the build stops if one isn't found.
import { readFileSync, writeFileSync, rmSync, mkdirSync, copyFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), web = join(here, '..', '..'), out = join(here, '..', 'www');
const sw = readFileSync(join(web, 'sw.js'), 'utf8');
const SKIP = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'privacy.html'];
const files = JSON.parse(sw.match(/const FILES = (\[[^\]]*\])/)[1].replace(/'/g, '"')).map(f => f.split('?')[0]).filter(f => !SKIP.includes(f));

rmSync(out, { recursive: true, force: true });
mkdirSync(out);
for (const f of files) copyFileSync(join(web, f), join(out, f));
copyFileSync(join(here, '..', 'privacy-app.html'), join(out, 'privacy.html'));

function swap(file, pairs) {
  let t = readFileSync(join(out, file), 'utf8');
  for (const [from, to] of pairs) {
    if (t.split(from).length !== 2) throw new Error(`${file}: expected exactly one "${from.slice(0, 60)}"`);
    t = t.replace(from, () => to);
  }
  writeFileSync(join(out, file), t);
}
const KEEP = 'Keep the timer on screen. It may not ring while the phone is locked or another app is open. The time itself stays right.';
swap('index.html', [
  ['<link rel="manifest" href="manifest.webmanifest">\n', ''],
  ['<link rel="apple-touch-icon" href="icon-180.png">\n', ''],
  ["On an iPad or iPhone a web page can't ring while the screen is locked or another app is open. Keep the timer on screen.", KEEP],
]);
swap('guide.html', [
  ['<button type="button" onclick="print()">Print</button>', ''],   // printing does nothing inside the app
  ["Keep the timer on screen. On an iPad or iPhone a web page can't ring while the screen is locked or another app is open. The time itself stays right.", KEEP],
  ["After the first visit it works with no internet. Safari may clear it, and your own pictures, if the site isn't opened for a week or so.",
    "It needs no internet. The back button can't leave a running timer, but the home button can. To hold a child in this app, look for app pinning in the phone's security settings."],
]);

// The app has no internet permission, so nothing may load from outside and no payment page may be named.
for (const f of readdirSync(out)) {
  const t = readFileSync(join(out, f), 'utf8');
  if (/stripe\.com/i.test(t)) throw new Error(`${f} names a payment page`);
  if (/(src|href)="https?:(?!\/\/northidaholabs\.com\/")/.test(t)) throw new Error(`${f} points outside the app`);
}
console.log(`www: ${readdirSync(out).length} files`);
