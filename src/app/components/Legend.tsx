import React from 'react';
import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import { ads } from './atlaskit/ads-tokens';
import { AdsLozenge } from './atlaskit/AdsLozenge';

interface LegendProps {
  show: boolean;
}

const items = [
  { color: '#1F845A', icon: CheckCircle2, iconColor: ads.greenText,  label: 'Available', app: 'success'  as const },
  { color: '#946F00', icon: Clock,        iconColor: ads.yellowText, label: 'Reserved',  app: 'moved'    as const },
  { color: '#AE2A19', icon: XCircle,      iconColor: ads.redText,    label: 'Sold',      app: 'removed'  as const },
];

export function Legend({ show }: LegendProps) {
  if (!show) return null;

  return (
    <div style={{
      width:        196,
      background:   ads.surfaceOverlay,
      border:       `1px solid ${ads.border}`,
      borderRadius: ads.radiusMd,
      boxShadow:    ads.shadowOverlay,
      fontFamily:   ads.fontFamily,
      overflow:     'hidden',
    }}>
      {/* Header */}
      <div style={{
        padding:       '10px 14px',
        borderBottom:  `1px solid ${ads.border}`,
        display:       'flex',
        alignItems:    'center',
        gap:           6,
      }}>
        <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: ads.textSubtle }}>
          Legend
        </span>
      </div>

      {/* Items */}
      <div style={{ padding: '10px 14px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {items.map(({ color, icon: Icon, iconColor, label, app }) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {/* 3D colour swatch */}
            <div style={{
              width: 16, height: 16, borderRadius: 2,
              background: color,
              flexShrink: 0,
              boxShadow: `inset 0 -2px 0 rgba(0,0,0,0.3)`,
            }} />
            <Icon size={13} color={iconColor} />
            <AdsLozenge appearance={app}>{label}</AdsLozenge>
          </div>
        ))}
      </div>

      {/* Footer hint */}
      <div style={{
        padding:    '8px 14px 10px',
        borderTop:  `1px solid ${ads.border}`,
      }}>
        <p style={{ margin: 0, fontSize: 11, color: ads.textSubtle, lineHeight: 1.5 }}>
          Click an apartment to view details. Drag to rotate, scroll to zoom.
        </p>
      </div>
    </div>
  );
}
