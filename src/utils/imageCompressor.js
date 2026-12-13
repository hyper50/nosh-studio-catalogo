import imageCompression from 'browser-image-compression';

/**
 * Tres versiones se generan de cada foto, todas en el navegador
 * antes de subir nada:
 *
 *   miniatura  800px  ~200KB  → cuadrícula de la galería
 *   pantalla  2560px  ~1.5MB  → visor y editor
 *   original  intacto         → descarga (no pasa por aquí)
 *
 * La miniatura era de 400px y 50KB y se veía pixelada en móviles y
 * pantallas Retina, donde cada cuadro necesita el doble o el triple de
 * píxeles. THUMBNAIL_VERSION marca las fotos que ya tienen la nueva.
 */

export const THUMBNAIL_VERSION = 2;

// Versión de pantalla: la que se ve al abrir una foto.
export async function compressImage(file) {
  const options = {
    maxSizeMB: 1.5,
    maxWidthOrHeight: 2560,
    useWebWorker: true,
    fileType: 'image/jpeg',
    initialQuality: 0.9,
  };

  try {
    return await imageCompression(file, options);
  } catch (error) {
    console.error('Error comprimiendo la imagen:', error);
    return file;
  }
}

// Miniatura: lo bastante grande para verse nítida a dos columnas en un
// móvil y en pantallas Retina, y aun así ligera para que la cuadrícula vuele.
export function generateThumbnail(file) {
  return imageCompression(file, {
    maxSizeMB: 0.25,
    maxWidthOrHeight: 800,
    useWebWorker: true,
    fileType: 'image/jpeg',
    initialQuality: 0.85,
  });
}

// Limpia el nombre para que sea seguro en una cabecera HTTP.
export function safeFilename(name) {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\w.\- ]/g, '_')
    .slice(0, 120);
}

// Tamaño legible: 8.4 MB, 512 KB...
export function formatBytes(bytes) {
  if (!bytes || bytes < 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
