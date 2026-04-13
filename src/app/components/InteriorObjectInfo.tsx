import React from 'react';
import { X, Tag, Info, Layers, Ruler, Star, DollarSign, Wrench, BookOpen, Lightbulb, Sofa, BedDouble, Wind } from 'lucide-react';
import { ObjectInfo } from '../utils/roomObjects';
import { ads } from './atlaskit/ads-tokens';
import { AdsLozenge } from './atlaskit/AdsLozenge';

interface Props {
  info: ObjectInfo | null;
  onClose: () => void;
}

type LozengeApp = 'default' | 'inprogress' | 'moved' | 'new' | 'removed' | 'success';

const CATEGORY_CONFIG: Record<string, { app: LozengeApp; icon: React.ElementType }> = {
  'Structure':             { app: 'default',    icon: Layers    },
  'Flooring':              { app: 'moved',      icon: Layers    },
  'Lighting':              { app: 'new',        icon: Lightbulb },
  'Windows & Doors':       { app: 'inprogress', icon: Wind      },
  'Trim & Molding':        { app: 'default',    icon: Wrench    },
  'Bedroom Furniture':     { app: 'new',        icon: BedDouble },
  'Bedding':               { app: 'success',    icon: BedDouble },
  'Home Office':           { app: 'inprogress', icon: Info      },
  'Living Room Furniture': { app: 'inprogress', icon: Sofa      },
  'Storage':               { app: 'default',    icon: Layers    },
  'Books & Decor':         { app: 'removed',    icon: BookOpen  },
  'Rugs & Textiles':       { app: 'moved',      icon: Star      },
};
const DEFAULT_CAT = { app: 'default' as LozengeApp, icon: Info };

interface StatRowProps { label: string; value: string; icon: React.ElementType }
function StatRow({ label, value, icon: Icon }: StatRowProps) {
  return (
    <div style={{
      display:    'flex',
      alignItems: 'flex-start',
      gap:        10,
      padding:    '9px 0',
      borderBottom: `1px solid ${ads.border}`,
    }}>
      <Icon size={14} color={ads.textSubtle} style={{ marginTop: 2, flexShrink: 0 }} />
      <div style={{ minWidth: 0 }}>
        <p style={{ margin: 0, fontFamily: ads.fontFamily, fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: ads.textSubtle, marginBottom: 2 }}>
          {label}
        </p>
        <p style={{ margin: 0, fontFamily: ads.fontFamily, fontSize: 13, color: ads.textPrimary, wordBreak: 'break-word' }}>
          {value}
        </p>
      </div>
    </div>
  );
}

export function InteriorObjectInfo({ info, onClose }: Props) {
  if (!info) return null;

  const cat     = CATEGORY_CONFIG[info.category] ?? DEFAULT_CAT;
  const CatIcon = cat.icon;

  const rows: { label: string; value: string; icon: React.ElementType }[] = [
    ...(info.material   ? [{ label: 'Material',      value: info.material,      icon: Layers     }] : []),
    ...(info.dimensions ? [{ label: 'Dimensions',    value: info.dimensions,    icon: Ruler      }] : []),
    ...(info.brand      ? [{ label: 'Brand / Model', value: info.brand,         icon: Tag        }] : []),
    ...(info.color      ? [{ label: 'Color / Finish',value: info.color,         icon: Wrench     }] : []),
                          { label: 'Condition',       value: info.condition,     icon: Star       },
                          { label: 'Est. Value',      value: info.estimatedValue, icon: DollarSign },
    ...(info.notes      ? [{ label: 'Notes',         value: info.notes,         icon: Info       }] : []),
  ];

  return (
    <div
      style={{
        width:        296,
        background:   ads.surfaceOverlay,
        border:       `1px solid ${ads.border}`,
        borderRadius: ads.radiusMd,
        boxShadow:    ads.shadowOverlay,
        fontFamily:   ads.fontFamily,
        overflow:     'hidden',
        animation:    'adsSlideUp 0.2s cubic-bezier(0.16,1,0.3,1)',
      }}
    >
      {/* ── Header ── */}
      <div style={{
        padding:      '12px 14px 10px',
        borderBottom: `1px solid ${ads.border}`,
        display:      'flex',
        alignItems:   'flex-start',
        justifyContent: 'space-between',
        gap:          10,
      }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Category lozenge */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
            <CatIcon size={12} color={ads.textSubtle} />
            <AdsLozenge appearance={cat.app}>{info.category}</AdsLozenge>
          </div>
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: ads.textPrimary, lineHeight: 1.3 }}>
            {info.name}
          </h3>
          <p style={{ margin: '4px 0 0', fontSize: 12, color: ads.textSubtle, lineHeight: 1.5 }}>
            {info.description}
          </p>
        </div>
        <button
          onClick={onClose}
          style={{
            flexShrink:  0,
            display:     'flex',
            alignItems:  'center',
            justifyContent: 'center',
            width:       26,
            height:      26,
            background:  ads.subtleHover,
            border:      'none',
            borderRadius: ads.radius,
            color:       ads.textSubtle,
            cursor:      'pointer',
            marginTop:   -2,
          }}
        >
          <X size={13} />
        </button>
      </div>

      {/* ── Stat rows ── */}
      <div style={{
        padding:   '0 14px',
        maxHeight: 240,
        overflowY: 'auto',
        scrollbarWidth: 'thin',
        scrollbarColor: `${ads.border} transparent`,
      }}>
        {rows.map((r, i) => (
          <div key={r.label} style={{ borderBottom: i < rows.length - 1 ? undefined : 'none' }}>
            <StatRow label={r.label} value={r.value} icon={r.icon} />
          </div>
        ))}
      </div>

      {/* ── Footer hint ── */}
      <div style={{
        padding:    '8px 14px',
        borderTop:  `1px solid ${ads.border}`,
        textAlign:  'center',
      }}>
        <p style={{ margin: 0, fontSize: 11, color: ads.textDisabled }}>
          Click any object to inspect it
        </p>
      </div>

      <style>{`
        @keyframes adsSlideUp {
          from { opacity: 0; transform: translateY(10px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>
    </div>
  );
}
