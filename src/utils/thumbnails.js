import { db, storage } from '../firebase';
import { collection, getDocs, doc, updateDoc } from 'firebase/firestore';
import { ref, getBlob, uploadBytes, getDownloadURL } from 'firebase/storage';
import { generateThumbnail, THUMBNAIL_VERSION } from './imageCompressor';

/**
 * Rehace las miniaturas de las fotos subidas antes de las miniaturas de 800 px.
 *
 * Parte de la versión de pantalla (2560 px) que ya está en el almacén, genera
 * la miniatura nueva en el navegador y la sube encima de la antigua. Después
 * guarda en la foto el enlace nuevo y `thumbVersion`, así que se puede cortar
 * y repetir: solo trabaja con las que faltan. Incluye las de la papelera.
 *
 * Leer una imagen del almacén desde la app exige que el almacén lo permita
 * (CORS). Si no lo permite, falla la primera lectura y se avisa sin tocar nada.
 */

const PARALLEL = 3;

export async function loadThumbnailStatus() {
  const snap = await getDocs(collection(db, 'photos'));
  const photos = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  const pending = photos.filter(
    (p) => (p.thumbVersion || 1) < THUMBNAIL_VERSION && p.storagePath && p.thumbnailPath
  );
  return { total: photos.length, pending };
}

function isCorsBlocked(err) {
  // El SDK de Firebase no distingue un bloqueo CORS de un corte de red:
  // ambos llegan como error desconocido o como fallo de fetch.
  return (
    err?.code === 'storage/unknown' ||
    err?.code === 'storage/retry-limit-exceeded' ||
    err instanceof TypeError
  );
}

async function regenerateOne(photo) {
  const source = await getBlob(ref(storage, photo.storagePath));
  const thumb = await generateThumbnail(source);
  const thumbRef = ref(storage, photo.thumbnailPath);
  await uploadBytes(thumbRef, thumb, { contentType: 'image/jpeg' });
  const thumbnailUrl = await getDownloadURL(thumbRef);
  await updateDoc(doc(db, 'photos', photo.id), {
    thumbnailUrl,
    thumbVersion: THUMBNAIL_VERSION,
  });
}

export async function regenerateThumbnails(pending, onProgress) {
  let done = 0;
  const failed = [];

  if (pending.length === 0) return { done, failed, corsBlocked: false };

  // La primera, sola: si el almacén no deja leer, se sabe aquí y se para.
  try {
    await regenerateOne(pending[0]);
    done += 1;
    onProgress(done, pending.length);
  } catch (err) {
    console.error('No se pudo rehacer la primera miniatura:', err);
    if (isCorsBlocked(err)) return { done, failed, corsBlocked: true };
    failed.push(pending[0]);
  }

  let next = 1;
  async function worker() {
    while (next < pending.length) {
      const photo = pending[next++];
      try {
        await regenerateOne(photo);
        done += 1;
      } catch (err) {
        console.error(`No se pudo rehacer la miniatura de ${photo.id}:`, err);
        failed.push(photo);
      }
      onProgress(done, pending.length);
    }
  }
  await Promise.all(Array.from({ length: PARALLEL }, worker));
  return { done, failed, corsBlocked: false };
}
