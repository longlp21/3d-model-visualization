import React from 'react';
import { apartmentData } from '../data/apartments';
import { Home, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { ads } from './atlaskit/ads-tokens';

interface StatItemProps {
  icon: React.ElementType;
  label: string;
  value: number;
  iconColor: string;
  valueColor: string;
}

function StatItem({ icon: Icon, label, value, iconColor, valueColor }: StatItemProps) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0 14px' }}>
      <Icon size={15} color={iconColor} />
      <div>
        <p style={{ margin: 0, fontFamily: ads.fontFamily, fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: ads.textSubtle }}>
          {label}
        </p>
        <p style={{ margin: 0, fontFamily: ads.fontFamily, fontSize: 18, fontWeight: 500, color: valueColor, lineHeight: 1.2 }}>
          {value}
        </p>
      </div>
    </div>
  );
}

function VDivider() {
  return <div style={{ width: 1, height: 32, background: ads.border, flexShrink: 0 }} />;
}

export function BuildingStats() {
  const total     = apartmentData.length;
  const available = apartmentData.filter(u => u.status === 'available').length;
  const reserved  = apartmentData.filter(u => u.status === 'reserved').length;
  const sold      = apartmentData.filter(u => u.status === 'sold').length;

  return (
    <div style={{
      display:      'flex',
      alignItems:   'center',
      background:   ads.surfaceOverlay,
      border:       `1px solid ${ads.border}`,
      borderRadius: ads.radiusMd,
      boxShadow:    ads.shadowCard,
      padding:      '8px 0',
    }}>
      <StatItem icon={Home}         label="Total"     value={total}     iconColor={ads.textSubtle}  valueColor={ads.textPrimary}  />
      <VDivider />
      <StatItem icon={CheckCircle2} label="Available" value={available} iconColor={ads.greenText}   valueColor={ads.greenText}    />
      <VDivider />
      <StatItem icon={Clock}        label="Reserved"  value={reserved}  iconColor={ads.yellowText}  valueColor={ads.yellowText}   />
      <VDivider />
      <StatItem icon={XCircle}      label="Sold"      value={sold}      iconColor={ads.redText}     valueColor={ads.redText}      />
    </div>
  );
}
