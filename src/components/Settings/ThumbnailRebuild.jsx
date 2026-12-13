import { useState, useEffect } from 'react';
import { colors, fonts, commonStyles } from '../../styles/theme';
import { RefreshCw, Check, AlertTriangle } from 'lucide-react';
import { loadThumbnailStatus, regenerateThumbnails } from '../../utils/thumbnails';

/**
 * Rehace en un paso las miniaturas antiguas (400 px) con el tamaño nuevo.
 * Se puede cortar cerrando la página y repetir: solo trabaja con las que faltan.
 */
export default function ThumbnailRebuild() {
  const [status, setStatus] = useState(null);
  const [progress, setProgress] = useState(null);
  const [result, setResult] = useState(null);
  const [loadError, setLoadError] = useState(false);

  function refresh() {
    return loadThumbnailStatus().then(setStatus, (err) => {
      console.error('No se pudo leer el estado de las miniaturas:', err);
      setLoadError(true);
    });
  }

  useEffect(() => {
    let alive = true;
    loadThumbnailStatus().then(
      (s) => alive && setStatus(s),
      (err) => {
        console.error('No se pudo leer el estado de las miniaturas:', err);
        if (alive) setLoadError(true);
      }
    );
    return () => {
      alive = false;
    };
  }, []);

  async function handleStart() {
    if (!status || progress) return;
    setResult(null);
    setProgress({ done: 0, total: status.pending.length });
    const res = await regenerateThumbnails(status.pending, (done, total) =>
      setProgress({ done, total })
    );
    setProgress(null);
    setResult(res);
    await refresh();
  }

  if (loadError) {
    return (
      <div style={styles.section}>
        <label style={styles.label}>MINIATURAS</label>
        <p style={styles.error}>No se ha podido leer el estado de las fotos. Recarga la página.</p>
      </div>
    );
  }

  const pendingCount = status?.pending.length ?? 0;
  const running = Boolean(progress);

  return (
    <div style={styles.section}>
      <label style={styles.label}>MINIATURAS</label>
      <p style={styles.text}>
        Las fotos subidas antes del 13 de diciembre de 2026 tienen miniaturas pequeñas que se ven
        pixeladas en el móvil. Este botón las rehace a partir de la foto grande. Tarda unos
        minutos; puedes seguir usando la app en otra pestaña.
      </p>

      {status === null ? (
        <p style={styles.muted}>Comprobando las fotos…</p>
      ) : pendingCount === 0 && !running ? (
        <p style={styles.ok}>
          <Check size={14} /> Todas las fotos ({status.total}) tienen ya la miniatura nueva.
        </p>
      ) : (
        <div style={styles.row}>
          <button
            onClick={handleStart}
            disabled={running}
            style={{
              ...commonStyles.button,
              ...commonStyles.buttonPrimary,
              opacity: running ? 0.6 : 1,
            }}
          >
            <RefreshCw size={15} />
            {running
              ? `Rehaciendo ${progress.done} de ${progress.total}…`
              : `Rehacer ${pendingCount} miniatura${pendingCount === 1 ? '' : 's'}`}
          </button>
          {running && (
            <div style={styles.bar}>
              <div
                style={{
                  ...styles.barFill,
                  width: `${progress.total ? (progress.done / progress.total) * 100 : 0}%`,
                }}
              />
            </div>
          )}
        </div>
      )}

      {result?.corsBlocked && (
        <div style={styles.warning} role="alert">
          <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: '1px' }} />
          <span>
            El almacén de fotos todavía no deja que la app lea las imágenes, así que no se ha
            cambiado nada. Falta el ajuste de acceso (CORS) en Google Cloud. Cuando esté hecho,
            vuelve a pulsar el botón.
          </span>
        </div>
      )}
      {result && !result.corsBlocked && (
        <p style={result.failed.length ? styles.error : styles.ok}>
          {result.failed.length === 0 ? <Check size={14} /> : <AlertTriangle size={14} />}
          {` ${result.done} miniatura${result.done === 1 ? '' : 's'} rehecha${result.done === 1 ? '' : 's'}.`}
          {result.failed.length > 0 &&
            ` ${result.failed.length} no se ${result.failed.length === 1 ? 'ha' : 'han'} podido rehacer; vuelve a pulsar el botón para reintentarlo.`}
        </p>
      )}
    </div>
  );
}

const styles = {
  section: {
    marginTop: '32px',
    paddingTop: '24px',
    borderTop: `1px solid ${colors.borderLight}`,
    fontFamily: fonts.primary,
  },
  label: {
    display: 'block',
    fontSize: '11px',
    fontWeight: '600',
    letterSpacing: '0.1em',
    color: colors.textSecondary,
    marginBottom: '8px',
  },
  text: {
    fontSize: '13px',
    lineHeight: 1.5,
    color: colors.textSecondary,
    margin: '0 0 14px',
    maxWidth: '560px',
  },
  muted: {
    fontSize: '13px',
    color: colors.textMuted,
    margin: 0,
  },
  row: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    flexWrap: 'wrap',
  },
  bar: {
    flex: '1 1 160px',
    maxWidth: '320px',
    height: '4px',
    backgroundColor: colors.borderLight,
  },
  barFill: {
    height: '100%',
    backgroundColor: colors.black,
    transition: 'width 0.3s',
  },
  ok: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '13px',
    color: colors.success,
    margin: '12px 0 0',
  },
  error: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '13px',
    color: colors.danger,
    margin: '12px 0 0',
  },
  warning: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '10px',
    marginTop: '14px',
    padding: '12px 14px',
    border: `1px solid ${colors.danger}`,
    color: colors.danger,
    fontSize: '13px',
    lineHeight: 1.45,
    maxWidth: '560px',
  },
};
