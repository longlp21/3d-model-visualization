import React, { useState } from 'react';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import { ads } from './atlaskit/ads-tokens';

interface ControlsProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
}

interface IconBtnProps {
  icon: React.ElementType;
  label: string;
  onClick: () => void;
  isActive?: boolean;
}

function IconBtn({ icon: Icon, label, onClick, isActive }: IconBtnProps) {
  const [hovered, setHovered] = useState(false);
  const [tooltip, setTooltip] = useState(false);

  const bg = isActive
    ? ads.blue
    : hovered
    ? ads.subtleHover
    : 'transparent';

  return (
    <div style={{ position: 'relative' }}>
      <button
        title={label}
        onClick={onClick}
        onMouseEnter={() => { setHovered(true); setTooltip(true); }}
        onMouseLeave={() => { setHovered(false); setTooltip(false); }}
        style={{
          display:     'flex',
          alignItems:  'center',
          justifyContent: 'center',
          width:       32,
          height:      32,
          border:      'none',
          borderRadius: ads.radius,
          background:  bg,
          color:       isActive ? '#fff' : ads.textPrimary,
          cursor:      'pointer',
          transition:  'background 0.1s ease, color 0.1s ease',
          fontFamily:  ads.fontFamily,
        }}
      >
        <Icon size={16} />
      </button>
      {tooltip && (
        <div style={{
          position:  'absolute',
          bottom:    'calc(100% + 6px)',
          left:      '50%',
          transform: 'translateX(-50%)',
          background: '#172B4D',
          color:      '#fff',
          fontSize:   12,
          fontFamily: ads.fontFamily,
          fontWeight: 500,
          padding:    '4px 8px',
          borderRadius: 3,
          whiteSpace: 'nowrap',
          pointerEvents: 'none',
          zIndex:     999,
          boxShadow:  ads.shadowRaised,
        }}>
          {label}
          <div style={{
            position:   'absolute',
            bottom:     -4,
            left:       '50%',
            transform:  'translateX(-50%)',
            width:      8,
            height:     8,
            background: '#172B4D',
            clipPath:   'polygon(0 0, 100% 0, 50% 100%)',
          }} />
        </div>
      )}
    </div>
  );
}

function Divider() {
  return (
    <div style={{ width: 1, height: 20, background: ads.border, flexShrink: 0 }} />
  );
}

export function Controls({ onZoomIn, onZoomOut, onReset }: ControlsProps) {
  return (
    <div style={{
      display:      'flex',
      alignItems:   'center',
      gap:          4,
      background:   ads.surfaceOverlay,
      border:       `1px solid ${ads.border}`,
      borderRadius: ads.radiusMd,
      boxShadow:    ads.shadowOverlay,
      padding:      '4px 6px',
    }}>
      <IconBtn icon={ZoomIn}    label="Zoom In"    onClick={onZoomIn}  />
      <Divider />
      <IconBtn icon={ZoomOut}   label="Zoom Out"   onClick={onZoomOut} />
      <Divider />
      <IconBtn icon={RotateCcw} label="Reset View" onClick={onReset}   />
    </div>
  );
}