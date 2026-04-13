import React from 'react';
import { X, Home, Maximize, MapPin, CheckCircle2, Clock, XCircle, Eye, Phone } from 'lucide-react';
import type { ApartmentUnit } from '../data/apartments';
import { ads } from './atlaskit/ads-tokens';
import { AdsButton } from './atlaskit/AdsButton';
import { AdsLozenge } from './atlaskit/AdsLozenge';

interface PropertyInfoProps {
  unit: ApartmentUnit | null;
  onClose: () => void;
  onViewInterior: () => void;
}

const STATUS_MAP = {
  available: { label: 'Available', lozengeApp: 'success' as const, icon: CheckCircle2 },
  reserved: { label: 'Reserved', lozengeApp: 'moved' as const, icon: Clock },
  sold: { label: 'Sold', lozengeApp: 'removed' as const, icon: XCircle },
};

function Divider() {
  return <div style={{ height: 1, background: ads.border, margin: '0 -20px' }} />;
}

function StatCard({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div style={{
      background: ads.surfaceRaised,
      border: `1px solid ${ads.border}`,
      borderRadius: ads.radiusMd,
      padding: '10px 12px',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: ads.textSubtle, marginBottom: 4 }}>
        <Icon size={13} />
        <span style={{ fontFamily: ads.fontFamily, fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{label}</span>
      </div>
      <p style={{ fontFamily: ads.fontFamily, fontSize: 20, fontWeight: 500, color: ads.textPrimary, margin: 0 }}>{value}</p>
    </div>
  );
}

export function PropertyInfo({ unit, onClose, onViewInterior }: PropertyInfoProps) {
  if (!unit) return null;

  const s = STATUS_MAP[unit.status] ?? STATUS_MAP.available;
  const StatusIcon = s.icon;

  const panelStyle: React.CSSProperties = {
    width: 300,
    background: ads.surfaceOverlay,
    border: `1px solid ${ads.border}`,
    borderRadius: ads.radiusMd,
    boxShadow: ads.shadowOverlay,
    fontFamily: ads.fontFamily,
    overflow: 'hidden',
  };

  return (
    <div style={panelStyle}>

      {/* ── Header bar ── */}
      <div style={{
        background: 'transparent',
        padding: '14px 16px 12px',
        display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
        borderBottom: `1px solid ${ads.border}`,
      }}>
        <div>
          <p style={{ margin: 0, color: ads.textSubtle, fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 2 }}>
            Floor {unit.floor}
          </p>
          <h2 style={{ margin: 0, color: ads.textPrimary, fontSize: 20, fontWeight: 600 }}>
            Apartment {unit.number}
          </h2>
        </div>
        <button
          onClick={onClose}
          style={{
            background: ads.subtleHover, border: 'none', borderRadius: ads.radius,
            color: ads.textSubtle, cursor: 'pointer', padding: 6, display: 'flex', alignItems: 'center',
          }}
        >
          <X size={14} />
        </button>
      </div>

      {/* ── Body ── */}
      <div style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 14 }}>

        {/* Status lozenge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <StatusIcon size={14} color={
            s.lozengeApp === 'success' ? ads.greenText :
              s.lozengeApp === 'moved' ? ads.yellowText : ads.redText
          } />
          <AdsLozenge appearance={s.lozengeApp}>{s.label}</AdsLozenge>
        </div>

        {/* Stat grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <StatCard icon={Maximize} label="Area" value={`${unit.area} m²`} />
          <StatCard icon={Home} label="Rooms" value={String(unit.rooms)} />
        </div>

        {/* Price */}
        <div style={{
          background: ads.blueSubtle,
          border: `1px solid ${ads.border}`,
          borderRadius: ads.radiusMd,
          padding: '10px 14px',
        }}>
          <p style={{ margin: 0, color: ads.blueText, fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 4 }}>
            Price
          </p>
          <p style={{ margin: 0, color: ads.textPrimary, fontSize: 22, fontWeight: 600 }}>
            €{unit.price.toLocaleString()}
          </p>
          <p style={{ margin: '2px 0 0', color: ads.blueText, fontSize: 12 }}>
            €{Math.round(unit.price / unit.area).toLocaleString()} / m²
          </p>
        </div>

        {/* Location */}
        {/* <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, color: ads.textSubtle }}>
          <MapPin size={14} style={{ marginTop: 2, flexShrink: 0, color: ads.blueText }} />
          <div>
            <p style={{ margin: 0, color: ads.textPrimary, fontSize: 13 }}>Krulli 10, Tallinn</p>
            <p style={{ margin: '2px 0 0', color: ads.textSubtle, fontSize: 12 }}>
              Modern residential building in the city centre
            </p>
          </div>
        </div> */}

        <Divider />

        {/* Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <AdsButton
            appearance="primary"
            iconBefore={<Eye size={14} />}
            onClick={onViewInterior}
            style={{ width: '100%', justifyContent: 'center' }}
          >
            View Interior
          </AdsButton>
          {unit.status === 'available' && (
            <AdsButton
              appearance="default"
              iconBefore={<Phone size={14} />}
              style={{ width: '100%', justifyContent: 'center' }}
            >
              Request Information
            </AdsButton>
          )}
        </div>
      </div>
    </div>
  );
}
