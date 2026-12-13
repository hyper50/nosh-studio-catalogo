import { useState, useEffect } from 'react';
import { colors, fonts, radius, commonStyles } from '../../styles/theme';
import { X, Save, Trash2, Star, Download } from 'lucide-react';
import { formatBytes } from '../../utils/imageCompressor';

export default function PhotoEditor({ photo, categories, onSave, onDelete, onClose }) {
  const [projectName, setProjectName] = useState(photo.projectName || '');
  const [clientName, setClientName] = useState(photo.clientName || '');
  const [selectedTags, setSelectedTags] = useState(photo.tags || []);
  const [featured, setFeatured] = useState(photo.featured || false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    function handleResize() {
      setIsMobile(window.innerWidth < 768);
    }
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  function toggleTag(tag) {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }

  async function handleSave() {
    setSaving(true);
    await onSave(photo.id, {
      projectName,
      clientName,
      tags: selectedTags,
      featured,
    });
    setSaving(false);
    onClose();
  }

  async function handleDelete() {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    await onDelete(photo.id);
    onClose();
  }

  const modalContentStyle = isMobile
    ? { ...commonStyles.modalContent, maxWidth: '95vw', padding: '16px' }
    : {
        ...commonStyles.modalContent,
        // Ocupa casi toda la pantalla: foto grande a la izquierda y un panel de
        // etiquetas que llega hasta "Descargar original".
        maxWidth: '1680px',
        width: '96vw',
        height: '92vh',
        maxHeight: '92vh',
        display: 'flex',
        gap: '32px',
        padding: '0',
        overflow: 'hidden',
      };

  return (
    <div style={commonStyles.modal} onClick={onClose}>
      <div style={modalContentStyle} onClick={(e) => e.stopPropagation()}>
        <div style={isMobile ? styles.imageSectionMobile : styles.imageSection}>
          <img
            src={photo.url || photo.thumbnailUrl}
            alt=""
            style={isMobile ? styles.imageMobile : styles.image}
          />
        </div>

        <div style={isMobile ? styles.formSectionMobile : styles.formSection}>
          <div style={styles.header}>
            <h3 style={styles.title}>Editar foto</h3>
            <button onClick={onClose} style={styles.closeBtn}>
              <X size={18} />
            </button>
          </div>

          <div style={styles.field}>
            <label style={styles.label}>PROYECTO</label>
            <input
              type="text"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              style={commonStyles.input}
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>CLIENTE</label>
            <input
              type="text"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              style={commonStyles.input}
            />
          </div>

          <button
            onClick={() => setFeatured(!featured)}
            style={{
              ...commonStyles.chip,
              ...(featured ? { backgroundColor: colors.star, color: '#F3F2EF', borderColor: colors.star } : {}),
            }}
          >
            <Star size={12} fill={featured ? '#F3F2EF' : 'none'} />
            Destacada
          </button>

          <div style={styles.tagSection}>
            <label style={styles.label}>ETIQUETAS</label>
            <div style={styles.tagGroups}>
              {categories.map((cat) => (
                <div key={cat.name} style={styles.tagGroup}>
                  <p style={styles.tagGroupName}>{cat.name}</p>
                  <div style={styles.tagList}>
                    {cat.tags.map((tag) => (
                      <button
                        key={tag}
                        onClick={() => toggleTag(tag)}
                        style={{
                          ...commonStyles.chip,
                          ...(selectedTags.includes(tag) ? commonStyles.chipActive : {}),
                          ...wrapChip,
                          ...commonStyles.buttonSmall,
                        }}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {photo.originalUrl && (
            <a
              href={photo.originalUrl}
              download={photo.originalName || ''}
              style={styles.downloadLink}
            >
              <Download size={13} />
              Descargar original
              {photo.originalSize ? ` · ${formatBytes(photo.originalSize)}` : ''}
            </a>
          )}

          <div style={styles.actions}>
            <button
              onClick={handleDelete}
              style={{
                ...commonStyles.button,
                ...(confirmDelete ? commonStyles.buttonDanger : commonStyles.buttonSecondary),
                ...commonStyles.buttonSmall,
              }}
            >
              <Trash2 size={14} />
              {confirmDelete ? 'Confirmar borrar' : 'Borrar'}
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              style={{
                ...commonStyles.button,
                ...commonStyles.buttonPrimary,
                ...commonStyles.buttonSmall,
                opacity: saving ? 0.6 : 1,
              }}
            >
              <Save size={14} />
              {saving ? 'Guardando...' : 'Guardar'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Las etiquetas largas pasan a la línea siguiente en vez de salirse.
const wrapChip = { whiteSpace: 'normal', textAlign: 'left', maxWidth: '100%' };

const styles = {
  imageSection: {
    flex: '0 0 60%',
    height: '100%',
    backgroundColor: colors.bg,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'contain',
  },
  imageSectionMobile: {
    width: '100%',
    maxHeight: '200px',
    overflow: 'hidden',
    marginBottom: '12px',
  },
  imageMobile: {
    width: '100%',
    height: '200px',
    objectFit: 'cover',
  },
  formSection: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    minWidth: 0,
    minHeight: 0,
    height: '100%',
    padding: '28px 28px 24px 0',
  },
  formSectionMobile: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    color: colors.text,
    fontSize: '16px',
    fontWeight: '500',
    margin: 0,
    fontFamily: fonts.primary,
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    color: colors.textSecondary,
    cursor: 'pointer',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  label: {
    fontSize: '11px',
    color: colors.textSecondary,
    fontWeight: '600',
    fontFamily: fonts.primary,
    letterSpacing: '0.1em',
  },
  // La zona de etiquetas se estira hasta el botón de descarga y, si no caben,
  // se desplaza solo ella; proyecto, cliente y botones quedan siempre a la vista.
  tagSection: {
    flex: 1,
    minHeight: '160px',
    display: 'flex',
    flexDirection: 'column',
    marginTop: '4px',
  },
  tagGroups: {
    flex: 1,
    minHeight: 0,
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    marginTop: '10px',
    paddingRight: '8px',
  },
  tagGroup: {},
  tagGroupName: {
    fontSize: '11px',
    color: colors.textMuted,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
    margin: '0 0 8px 0',
  },
  tagList: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px',
  },
  downloadLink: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '12px',
    color: colors.textSecondary,
    textDecoration: 'none',
    fontFamily: fonts.primary,
    border: `1px solid ${colors.border}`,
    padding: '7px 12px',
    alignSelf: 'flex-start',
    letterSpacing: '0.02em',
  },
  actions: {
    display: 'flex',
    justifyContent: 'space-between',
    paddingTop: '12px',
    borderTop: `1px solid ${colors.border}`,
  },
};
