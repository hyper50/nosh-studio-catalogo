import { useState } from 'react';
import { colors, radius, fonts, commonStyles } from '../../styles/theme';
import { ChevronDown, ChevronUp, Star } from 'lucide-react';

/**
 * Botones de filtro: Destacadas y uno por categoría, que despliega sus etiquetas.
 *
 * En escritorio cada categoría abre un menú flotante bajo su botón. En móvil
 * (`compact`) los botones van en una sola fila que se desliza con el dedo, y
 * las etiquetas de la categoría abierta aparecen debajo, a todo lo ancho: un
 * menú flotante quedaría recortado dentro de una fila que se desliza.
 */
export default function TagFilter({
  categories,
  selectedTags,
  onToggleTag,
  showFeatured,
  onToggleFeatured,
  compact = false,
}) {
  const [expandedGroups, setExpandedGroups] = useState({});

  function toggleGroup(groupName) {
    setExpandedGroups((prev) =>
      compact
        ? { [groupName]: !prev[groupName] }
        : { ...prev, [groupName]: !prev[groupName] }
    );
  }

  const clearButton = selectedTags.length > 0 && (
    <button
      onClick={() => selectedTags.forEach((t) => onToggleTag(t))}
      style={styles.clearAll}
    >
      Limpiar filtros
    </button>
  );

  function renderTags(category) {
    return category.tags.map((tag) => {
      const isActive = selectedTags.includes(tag);
      return (
        <button
          key={tag}
          onClick={() => onToggleTag(tag)}
          style={{
            ...commonStyles.chip,
            ...(compact ? styles.compactTag : {}),
            ...(isActive ? commonStyles.chipActive : {}),
          }}
        >
          {tag}
        </button>
      );
    });
  }

  const openCategory = compact
    ? categories.find((c) => expandedGroups[c.name])
    : null;

  return (
    <div style={compact ? styles.compactWrapper : undefined}>
      <div style={compact ? styles.compactRow : styles.container}>
        <button
          onClick={onToggleFeatured}
          style={{
            ...commonStyles.chip,
            ...(showFeatured ? styles.featuredActive : {}),
          }}
        >
          <Star size={12} fill={showFeatured ? colors.bg : 'none'} />
          Destacadas
        </button>

        {categories.map((category) => {
          const isExpanded = expandedGroups[category.name];
          const activeCount = category.tags.filter((t) => selectedTags.includes(t)).length;

          return (
            <div key={category.name} style={compact ? styles.compactGroup : styles.group}>
              <button
                onClick={() => toggleGroup(category.name)}
                style={{
                  ...styles.groupHeader,
                  ...(compact && isExpanded ? styles.groupHeaderOpen : {}),
                }}
              >
                <span>
                  {category.name}
                  {activeCount > 0 && (
                    <span style={styles.badge}>{activeCount}</span>
                  )}
                </span>
                {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>

              {!compact && isExpanded && (
                <div style={styles.tags}>{renderTags(category)}</div>
              )}
            </div>
          );
        })}

        {!compact && clearButton}
      </div>

      {openCategory && (
        <div style={styles.compactPanel}>{renderTags(openCategory)}</div>
      )}
      {compact && clearButton}
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    alignItems: 'flex-start',
    fontFamily: fonts.primary,
  },
  compactWrapper: {
    fontFamily: fonts.primary,
    minWidth: 0,
  },
  // Una sola fila que se desliza; sin barra visible.
  compactRow: {
    display: 'flex',
    flexWrap: 'nowrap',
    gap: '6px',
    overflowX: 'auto',
    scrollbarWidth: 'none',
    WebkitOverflowScrolling: 'touch',
    margin: '0 -16px',
    padding: '0 16px',
  },
  compactGroup: {
    flexShrink: 0,
  },
  compactPanel: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px',
    padding: '10px 0 2px',
  },
  compactTag: {
    whiteSpace: 'normal',
    textAlign: 'left',
    padding: '6px 10px',
  },
  featuredActive: {
    backgroundColor: colors.star,
    color: '#F3F2EF',
    border: `1px solid ${colors.star}`,
  },
  group: {
    position: 'relative',
  },
  groupHeader: {
    ...commonStyles.chip,
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    fontFamily: fonts.primary,
  },
  groupHeaderOpen: {
    border: `1px solid ${colors.black}`,
    color: colors.text,
  },
  badge: {
    backgroundColor: colors.paper,
    color: colors.black,
    borderRadius: '10px',
    padding: '1px 6px',
    fontSize: '10px',
    fontWeight: '600',
    marginLeft: '4px',
  },
  tags: {
    position: 'absolute',
    top: '100%',
    left: 0,
    marginTop: '4px',
    backgroundColor: colors.bgSecondary,
    border: `1px solid ${colors.border}`,
    borderRadius: radius.sm,
    padding: '8px',
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px',
    zIndex: 50,
    minWidth: '200px',
    maxWidth: '320px',
    boxShadow: '0 8px 24px rgba(28,28,26,0.12)',
  },
  clearAll: {
    background: 'none',
    border: 'none',
    color: colors.danger,
    cursor: 'pointer',
    fontSize: '12px',
    padding: '6px 10px',
    fontFamily: fonts.primary,
  },
};
