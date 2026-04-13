import React from 'react';
import { ads } from './ads-tokens';

type Appearance = 'default' | 'inprogress' | 'moved' | 'new' | 'removed' | 'success';

interface AdsLozengeProps {
  appearance?: Appearance;
  isBold?: boolean;
  children: React.ReactNode;
}

const STYLES: Record<Appearance, { bg: string; boldBg: string; color: string }> = {
  default:    { bg: ads.neutralBg,    boldBg: '#44546F',    color: ads.neutralText },
  inprogress: { bg: ads.blueSubtle,   boldBg: ads.blue,     color: ads.blueText  },
  moved:      { bg: ads.yellowBg,     boldBg: ads.yellowBold, color: ads.yellowText },
  new:        { bg: '#EAE6FF',        boldBg: '#6554C0',    color: '#403294'     },
  removed:    { bg: ads.redBg,        boldBg: ads.redBold,  color: ads.redText   },
  success:    { bg: ads.greenBg,      boldBg: ads.greenBold, color: ads.greenText },
};

export function AdsLozenge({ appearance = 'default', isBold = false, children }: AdsLozengeProps) {
  const s = STYLES[appearance];
  return (
    <span
      style={{
        display:       'inline-flex',
        alignItems:    'center',
        padding:       '2px 4px',
        borderRadius:  2,
        fontFamily:    ads.fontFamily,
        fontSize:      11,
        fontWeight:    700,
        lineHeight:    '16px',
        letterSpacing: '0.04em',
        textTransform: 'uppercase',
        background:    isBold ? s.boldBg : s.bg,
        color:         isBold ? '#fff' : s.color,
        whiteSpace:    'nowrap',
        maxWidth:      200,
        overflow:      'hidden',
        textOverflow:  'ellipsis',
      }}
    >
      {children}
    </span>
  );
}
