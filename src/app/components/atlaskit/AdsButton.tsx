import React from 'react';
import { ads } from './ads-tokens';

type Appearance = 'primary' | 'default' | 'subtle' | 'danger' | 'warning';

interface AdsButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  appearance?: Appearance;
  iconBefore?: React.ReactNode;
  iconAfter?: React.ReactNode;
  isSelected?: boolean;
  spacing?: 'default' | 'compact' | 'none';
}

const STYLES: Record<Appearance, React.CSSProperties> = {
  primary: {
    background: ads.blue,
    color: ads.textInverse,
    border: 'none',
  },
  default: {
    background: ads.surfaceRaised,
    color: ads.textPrimary,
    border: `1px solid ${ads.border}`,
  },
  subtle: {
    background: ads.subtleBg,
    color: ads.textPrimary,
    border: 'none',
  },
  danger: {
    background: ads.redBold,
    color: ads.textInverse,
    border: 'none',
  },
  warning: {
    background: ads.yellowBold,
    color: '#172B4D',
    border: 'none',
  },
};

const HOVER_BG: Record<Appearance, string> = {
  primary: ads.blueHover,
  default: '#f0f0f0',
  subtle: ads.subtleHover,
  danger: '#C62828',
  warning: '#7A5900',
};

export function AdsButton({
  appearance = 'default',
  iconBefore,
  iconAfter,
  isSelected,
  spacing = 'default',
  children,
  style,
  onMouseEnter,
  onMouseLeave,
  ...props
}: AdsButtonProps) {
  const [hovered, setHovered] = React.useState(false);

  const pad = spacing === 'compact' ? '0 8px' : spacing === 'none' ? '0' : '0 12px';
  const height = spacing === 'compact' ? 28 : 32;

  const base: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height,
    padding: pad,
    borderRadius: ads.radius,
    cursor: props.disabled ? 'not-allowed' : 'pointer',
    fontFamily: ads.fontFamily,
    fontSize: 14,
    fontWeight: 500,
    lineHeight: 1,
    whiteSpace: 'nowrap',
    transition: 'background 0.1s ease, opacity 0.1s ease',
    opacity: props.disabled ? 0.4 : 1,
    outline: 'none',
    ...STYLES[appearance],
    ...(hovered && !props.disabled ? { background: HOVER_BG[appearance] } : {}),
    ...(isSelected ? { background: ads.blueSubtle, color: ads.blueText } : {}),
    ...style,
  };

  return (
    <button
      style={base}
      onMouseEnter={e => { setHovered(true); onMouseEnter?.(e); }}
      onMouseLeave={e => { setHovered(false); onMouseLeave?.(e); }}
      {...props}
    >
      {iconBefore && <span style={{ display: 'flex', alignItems: 'center' }}>{iconBefore}</span>}
      {children}
      {iconAfter && <span style={{ display: 'flex', alignItems: 'center' }}>{iconAfter}</span>}
    </button>
  );
}
