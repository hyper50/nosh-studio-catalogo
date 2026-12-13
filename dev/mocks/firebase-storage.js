import { picture } from './data';
// Almacén de mentira. Un archivo cuyo nombre contenga "falla" es rechazado,
// para poder probar el aviso de error de subida.
const urls = new Map();
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export function getStorage() {
  return {};
}
export function ref(_storage, path) {
  return { path };
}
export async function uploadBytes(r, file) {
  await wait(120);
  if (/falla/i.test(r.path)) {
    const err = new Error('rechazado');
    err.code = 'storage/unauthorized';
    throw err;
  }
  urls.set(r.path, URL.createObjectURL(file));
  return {};
}
export async function getDownloadURL(r) {
  return urls.get(r.path) || '';
}
export async function deleteObject(r) {
  console.info('[mock] archivo borrado:', r.path);
  urls.delete(r.path);
}

// getBlob lee un archivo desde la app. En el almacén real exige CORS; con
// ?nocors en la dirección la imitación lo rechaza igual que entonces.
// Las fotos de ejemplo son SVG: se pasan a JPEG para que la compresión
// trabaje con una imagen normal, como haría con una foto real.
function sourceFor(path) {
  if (urls.has(path)) return urls.get(path);
  const m = path.match(/^photos\/(p(\d+)|t([12]))\.jpg$/);
  if (!m) return null;
  const i = m[2] !== undefined ? Number(m[2]) : 59 + Number(m[3]);
  return picture(i, 1600, 1200);
}
async function toJpeg(url) {
  const img = new Image();
  img.src = url;
  await img.decode();
  const c = document.createElement('canvas');
  c.width = img.naturalWidth || 1600;
  c.height = img.naturalHeight || 1200;
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return new Promise((r) => c.toBlob(r, 'image/jpeg', 0.92));
}
export async function getBlob(r) {
  await wait(60);
  if (typeof location !== 'undefined' && location.search.includes('nocors')) {
    const err = new Error('Failed to fetch');
    err.code = 'storage/unknown';
    throw err;
  }
  const url = sourceFor(r.path);
  if (!url) {
    const err = new Error('no existe');
    err.code = 'storage/object-not-found';
    throw err;
  }
  return url.startsWith('data:image/svg') ? toJpeg(url) : (await fetch(url)).blob();
}
