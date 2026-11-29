// Built-in pictures, drawn in flat colour in a 100 x 100 box and shown on a white card, and the family's own photos,
// which are cropped here in the browser and kept in this device's IndexedDB. They are never uploaded.
export const PICTURES = {
  snack: ['Snack', `<path d="M50 32c-10-8-36-6-36 22 0 22 14 40 25 40 5 0 7-2 11-2s6 2 11 2c11 0 25-18 25-40 0-28-26-30-36-22z" fill="#D9483B"/><path d="M50 32q0-12 3-20" fill="none" stroke="#8A5A3C" stroke-width="5" stroke-linecap="round"/><path d="M54 22c2-11 10-16 22-16-2 12-10 18-22 16z" fill="#4E9B4A"/><path d="M27 46q-3 8 0 17" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="5" stroke-linecap="round"/>`],
  meal: ['Meal', `<circle cx="50" cy="54" r="32" fill="#DCE4EA"/><circle cx="50" cy="54" r="22" fill="#fff"/><circle cx="43" cy="50" r="9" fill="#D9483B"/><circle cx="59" cy="53" r="7" fill="#4E9B4A"/><circle cx="49" cy="65" r="6" fill="#F2B632"/><path d="M4 18v20q0 6 5 7v45h5V45q5-1 5-7V18M11.500 18v20" fill="none" stroke="#7D8794" stroke-width="4" stroke-linecap="round"/><path d="M86 18q10 8 8 28l-4 6v38h-5z" fill="#7D8794"/>`],
  play: ['Play', `<rect x="6" y="54" width="40" height="40" rx="6" fill="#3F7FB5"/><rect x="54" y="54" width="40" height="40" rx="6" fill="#F2B632"/><rect x="30" y="8" width="40" height="40" rx="6" fill="#D9483B"/><g fill="#fff"><circle cx="26" cy="74" r="10"/><path d="M74 62l12 22H62zM40 18h20v20H40z"/></g>`],
  outside: ['Outside', `<circle cx="80" cy="20" r="13" fill="#F2B632"/><path d="M0 84q50-14 100 0v10q-50 8-100 0z" fill="#8CC76B"/><path d="M38 56h14v32H38z" fill="#8A5A3C"/><circle cx="45" cy="40" r="27" fill="#4E9B4A"/>`],
  book: ['Book', `<path d="M4 20q24-10 46 6 22-16 46-6v64q-24-10-46 6-22-16-46-6z" fill="#3F7FB5"/><path d="M11 25q20-6 39 8v48q-19-12-39-7zM89 25q-20-6-39 8v48q19-12 39-7z" fill="#fff"/><path d="M19 38q12-2 23 4M19 51q12-2 23 4M81 38q-12-2-23 4M81 51q-12-2-23 4" fill="none" stroke="#7D8794" stroke-width="3.5" stroke-linecap="round"/>`],
  music: ['Music', `<path d="M36 22l46-12v56h-8V28l-30 8v42h-8z" fill="#7650C8"/><ellipse cx="32" cy="79" rx="14" ry="11" fill="#7650C8"/><ellipse cx="70" cy="68" rx="14" ry="11" fill="#7650C8"/>`],
  screen: ['Tablet', `<rect x="6" y="16" width="88" height="66" rx="9" fill="#2B3540"/><rect x="13" y="23" width="74" height="52" rx="3" fill="#A9D5EE"/><path d="M42 36l22 13-22 13z" fill="#fff"/>`],
  tidy: ['Tidy up', `<rect x="54" y="18" width="26" height="30" rx="4" fill="#F2B632" transform="rotate(8 67 33)"/><circle cx="34" cy="32" r="16" fill="#D9483B"/><path d="M34 16q8 8 8 16t-8 16" fill="none" stroke="#fff" stroke-width="4"/><path d="M6 44h88l-9 48H15z" fill="#3F7FB5"/><path d="M18 60h64" stroke="#fff" stroke-opacity=".6" stroke-width="5"/>`],
  bath: ['Bath', `<circle cx="38" cy="38" r="9" fill="#A9D5EE"/><circle cx="54" cy="30" r="12" fill="#A9D5EE"/><circle cx="71" cy="39" r="9" fill="#A9D5EE"/><path d="M14 50V22q0-13 12-13 11 0 11 11" fill="none" stroke="#7D8794" stroke-width="6" stroke-linecap="round"/><path d="M4 48h92v6q0 30-28 30H32Q4 84 4 54z" fill="#fff" stroke="#7D8794" stroke-width="4"/><path d="M26 85l-4 8M74 85l4 8" stroke="#7D8794" stroke-width="6" stroke-linecap="round"/>`],
  teeth: ['Teeth', `<rect x="2" y="58" width="96" height="13" rx="6.5" fill="#3F7FB5"/><path d="M60 34h34v24H60z" fill="#fff" stroke="#7D8794" stroke-width="3"/><path d="M69 36v21M77 36v21M85 36v21" stroke="#7D8794" stroke-width="2.5"/><path d="M58 34q4-14 14-8 8-10 14 0 9-2 10 8z" fill="#7CCFC4"/>`],
  toilet: ['Toilet', `<rect x="18" y="6" width="36" height="38" rx="5" fill="#fff" stroke="#7D8794" stroke-width="4"/><path d="M14 46h72q0 22-24 30l3 18H30l4-20Q14 66 14 46z" fill="#fff" stroke="#7D8794" stroke-width="4" stroke-linejoin="round"/><path d="M14 46h72" stroke="#3F7FB5" stroke-width="7" stroke-linecap="round"/><path d="M26 16h9" stroke="#7D8794" stroke-width="5" stroke-linecap="round"/>`],
  shoes: ['Shoes on', `<path d="M8 30h28c4 12 12 18 26 21 18 4 30 8 30 23H8z" fill="#D9483B"/><path d="M6 74h88v8q0 6-6 6H12q-6 0-6-6z" fill="#fff" stroke="#7D8794" stroke-width="3"/><path d="M38 42l-10 8M47 50l-9 9M57 55l-8 9" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`],
  bus: ['Bus', `<rect x="4" y="18" width="92" height="58" rx="9" fill="#F2B632"/><path d="M12 27h19v20H12zM37 27h19v20H37zM62 27h26v20H62z" fill="#A9D5EE"/><path d="M4 56h92" stroke="#2B3540" stroke-width="4"/><circle cx="27" cy="77" r="12" fill="#2B3540"/><circle cx="73" cy="77" r="12" fill="#2B3540"/><circle cx="27" cy="77" r="5" fill="#DCE4EA"/><circle cx="73" cy="77" r="5" fill="#DCE4EA"/>`],
  home: ['Home', `<path d="M18 46h64v46H18z" fill="#F3D9A4"/><path d="M50 8L4 50h92z" fill="#D9483B"/><rect x="42" y="62" width="18" height="30" rx="2" fill="#8A5A3C"/><rect x="24" y="56" width="13" height="13" fill="#A9D5EE"/><rect x="66" y="56" width="13" height="13" fill="#A9D5EE"/>`],
  bed: ['Bed', `<path d="M5 24v68M95 58v34M5 80h90" stroke="#8A5A3C" stroke-width="8" stroke-linecap="round"/><rect x="9" y="54" width="86" height="24" rx="5" fill="#3F7FB5"/><rect x="12" y="42" width="28" height="16" rx="7" fill="#fff" stroke="#7D8794" stroke-width="3"/><path d="M78 8a15 15 0 1 0 12 22A13 13 0 0 1 78 8z" fill="#F2B632"/>`],
  sun: ['Sun', `<circle cx="50" cy="50" r="23" fill="#F2B632"/><path d="M50 6v10M50 84v10M6 50h10M84 50h10M19 19l7 7M74 74l7 7M81 19l-7 7M26 74l-7 7" stroke="#E98A2B" stroke-width="8" stroke-linecap="round"/>`],
  moon: ['Moon', `<path d="M62 8a44 44 0 1 0 30 58A38 38 0 0 1 62 8z" fill="#6B73C4"/>`],
};

// The six animals from the breathing pacer. Eyes: open (.look) or happily closed (.joy).
const INK = '#1D2530', PINK = '#FF8FA3', BEAK = '#F2A21E';
const LINE = `fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"`;
function eyes(x1, x2, y, r) {
  const arc = x => `<path d="M${x - r * 0.6} ${y + r * 0.25}q${r * 0.6} ${-r} ${r * 1.2} 0"/>`;
  return `<g fill="#fff"><circle cx="${x1}" cy="${y}" r="${r}"/><circle cx="${x2}" cy="${y}" r="${r}"/></g>`
    + `<g class="look" fill="${INK}"><circle cx="${x1}" cy="${y + 1}" r="${r * 0.5}"/><circle cx="${x2}" cy="${y + 1}" r="${r * 0.5}"/></g>`
    + `<g class="joy" ${LINE}>${arc(x1)}${arc(x2)}</g>`;
}
const cheeks = (x1, x2, y, r) => `<g fill="${PINK}" opacity=".7"><circle cx="${x1}" cy="${y}" r="${r}"/><circle cx="${x2}" cy="${y}" r="${r}"/></g>`;
const SPIKES = Array.from({ length: 11 }, (_, i) => {
  const a = (30 + i * 30) * Math.PI / 180, pt = (r, d) => `${(48 + r * Math.cos(a + d)).toFixed(1)} ${(52 + r * Math.sin(a + d)).toFixed(1)}`;
  return `M${pt(33, -0.17)}L${pt(47, 0)}L${pt(33, 0.17)}z`;
}).join('');

const ART = {
  frog:    { name: 'Frog', face: true, svg: '<ellipse cx="50" cy="62" rx="47" ry="35"/><circle cx="27" cy="27" r="18"/><circle cx="73" cy="27" r="18"/>'
    + eyes(27, 73, 27, 12) + cheeks(15, 85, 62, 6) + `<path d="M26 64q24 20 48 0" ${LINE}/>` },
  cat:     { name: 'Cat', face: true, svg: '<path d="M10 44L13 6l30 16zM90 44L87 6 57 22z"/><ellipse cx="50" cy="58" rx="44" ry="39"/>'
    + eyes(33, 67, 50, 10) + `<path d="M45 64h10l-5 6z" fill="${PINK}"/><path d="M40 73q5 6 10 0q5 6 10 0" ${LINE}/>`
    + `<path d="M3 60l17 4M3 73l17-2M97 60l-17 4M97 73l-17-2" ${LINE} stroke-width="2.5" opacity=".45"/>` },
  puffer:  { name: 'Puffer fish', face: true, svg: `<path d="${SPIKES}"/><path d="M80 52l18-15v30z"/><circle cx="48" cy="52" r="36"/>`
    + '<ellipse cx="48" cy="70" rx="23" ry="14" fill="#fff" opacity=".28"/>' + eyes(35, 61, 43, 10) + cheeks(24, 72, 60, 5)
    + `<ellipse cx="48" cy="66" rx="5" ry="6" fill="${INK}"/>` },
  penguin: { name: 'Penguin', face: true, svg: '<path d="M16 42C3 55 3 72 9 82l11-16zM84 42c13 13 13 30 7 40L80 66z"/><ellipse cx="50" cy="50" rx="36" ry="46"/>'
    + '<ellipse cx="50" cy="66" rx="24" ry="28" fill="#fff"/>' + eyes(38, 62, 27, 8)
    + `<path d="M43 38h14l-7 10z" fill="${BEAK}"/><g fill="${BEAK}"><ellipse cx="36" cy="95" rx="11" ry="4.5"/><ellipse cx="64" cy="95" rx="11" ry="4.5"/></g>` },
  bunny:   { name: 'Bunny', face: true, svg: '<ellipse cx="34" cy="25" rx="10" ry="24"/><ellipse cx="66" cy="25" rx="10" ry="24"/><ellipse cx="50" cy="66" rx="38" ry="33"/>'
    + `<g fill="${PINK}" opacity=".7"><ellipse cx="34" cy="26" rx="4.5" ry="15"/><ellipse cx="66" cy="26" rx="4.5" ry="15"/></g>`
    + eyes(36, 64, 58, 8) + cheeks(22, 78, 72, 5) + `<ellipse cx="50" cy="70" rx="4" ry="3" fill="${PINK}"/>`
    + `<path d="M43 77q3.5 5 7 0q3.5 5 7 0" ${LINE}/><rect x="46" y="81" width="8" height="8" rx="1.5" fill="#fff"/>` },
  monster: { name: 'Monster', face: true, svg: '<path d="M22 24L13 2l19 11zM78 24l9-22-19 11z"/><path d="M10 97V50C10 23 28 12 50 12s40 11 40 38v47l-13-9-13 9-14-9-14 9-13-9z"/>'
    + `<circle cx="50" cy="42" r="17" fill="#fff"/><circle class="look" cx="50" cy="44" r="8" fill="${INK}"/><path class="joy" d="M40 46q10 -16 20 0" ${LINE}/>`
    + `<path d="M29 68q21 17 42 0z" fill="${INK}"/><path d="M37 68l4 6 4-6zM55 68l4 6 4-6z" fill="#fff"/>` },
};
const FUR = {'frog': '#5BAF4E', 'cat': '#EE9B45', 'puffer': '#EFC03F', 'penguin': '#4A5F7E', 'bunny': '#C9AE94', 'monster': '#8E6BD8'};
export const ANIMALS = Object.keys(ART);
for (const k of ANIMALS) PICTURES[k] = [ART[k].name, `<g fill="${FUR[k]}">${ART[k].svg}</g>`];
export const animalArt = k => PICTURES[k][1];

export const isOwn = k => typeof k === 'string' && /^own-[a-z0-9]{4,20}$/.test(k);

const photos = new Map();   // key -> data URL, read once at start
let db = null;
const open = () => new Promise((ok, no) => {
  const q = indexedDB.open('quiet-timer', 1);
  q.onupgradeneeded = () => q.result.createObjectStore('photos');
  q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); q.onblocked = () => no(new Error('blocked'));
});
const act = (mode, fn) => new Promise((ok, no) => {
  const t = db.transaction('photos', mode), r = fn(t.objectStore('photos'));
  t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => no(t.error);
});
export async function loadPhotos() {
  try {
    // A browser that never answers must not keep the timer from starting.
    db = db || await Promise.race([open(), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 2500))]);
    const [keys, vals] = await Promise.all([act('readonly', o => o.getAllKeys()), act('readonly', o => o.getAll())]);
    photos.clear();
    keys.forEach((k, i) => { if (isOwn(k) && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(vals[i])) photos.set(k, vals[i]); });
  } catch { db = null; }   // private windows and blocked storage: photos just aren't offered
}
export const ownKeys = () => [...photos.keys()];
export const MAX_PHOTOS = 12;
export async function addPhoto(file) {
  if (!db) throw new Error('storage');
  const img = await createImageBitmap(file), side = Math.min(img.width, img.height), c = document.createElement('canvas');
  c.width = c.height = 480;
  const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, 480, 480);   // see-through pictures get a white background
  x.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 480, 480);
  const key = 'own-' + Date.now().toString(36), data = c.toDataURL('image/jpeg', 0.85);
  await act('readwrite', o => o.put(data, key));
  photos.set(key, data);
  return key;
}
export async function removePhoto(key) { await act('readwrite', o => o.delete(key)); photos.delete(key); }
export const hasPicture = k => Object.prototype.hasOwnProperty.call(PICTURES, k) || photos.has(k);
export const pictureName = k => PICTURES[k]?.[0] ?? (photos.has(k) ? 'Own picture' : '');
export function pictureSvg(k) {
  const inner = photos.has(k)
    ? `<image href="${photos.get(k)}" width="100" height="100" preserveAspectRatio="xMidYMid slice" style="clip-path:inset(0 round 14px)"/>`
    : PICTURES[k]?.[1] ?? '';
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${inner}</svg>`;
}
