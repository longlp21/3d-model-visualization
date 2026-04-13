import { useMemo, useState } from 'react';
import { ApartmentUnit } from '../data/apartments';
import { getRoomObjects } from '../utils/roomObjects';
import { ads } from './atlaskit/ads-tokens';
import { Package, Tag, CreditCard, Building2, Search } from 'lucide-react';

import { ObjectInfo } from '../utils/roomObjects';

interface ObjectInventoryProps {
  units: ApartmentUnit[];
  onObjectClick?: (unitId: number, objectName: string) => void;
}

export function ObjectInventory({ units, onObjectClick }: ObjectInventoryProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const allObjects = useMemo(() => {
    return units.flatMap(unit => 
      getRoomObjects(unit).map(obj => ({
        ...obj,
        unitNumber: unit.number,
      }))
    );
  }, [units]);

  const filteredObjects = useMemo(() => {
    const query = searchQuery.toLowerCase();
    return allObjects.filter(obj => 
      obj.name.toLowerCase().includes(query) ||
      obj.category.toLowerCase().includes(query) ||
      (obj.brand && obj.brand.toLowerCase().includes(query)) ||
      obj.unitNumber.toLowerCase().includes(query)
    );
  }, [allObjects, searchQuery]);

  return (
    <div style={{
      width: '100%',
      height: '100%',
      background: '#fff',
      display: 'flex',
      flexDirection: 'column',
      border: `1px solid ${ads.border}`,
      borderRadius: '12px',
      overflow: 'hidden',
      boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
    }}>
      {/* Sidebar Header */}
      <div style={{
        padding: '20px 24px',
        borderBottom: `1px solid ${ads.border}`,
        background: '#f9f9fb',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <ClipboardListIcon color={ads.blue} size={18} />
          <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: ads.textPrimary }}>
            Building Inventory
          </h2>
        </div>
        
        {/* Search Bar */}
        <div style={{ marginTop: 16, position: 'relative' }}>
          <div style={{
            position: 'absolute',
            left: 12,
            top: '50%',
            transform: 'translateY(-50%)',
            color: ads.textSubtle,
            pointerEvents: 'none',
          }}>
            <Search size={14} />
          </div>
          <input
            type="text"
            placeholder="Search by name, brand, or room..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '8px 12px 8px 36px',
              fontSize: '13px',
              borderRadius: ads.radius,
              border: `1px solid ${ads.border}`,
              background: '#fff',
              color: ads.textPrimary,
              outline: 'none',
              transition: 'border-color 0.15s',
            }}
            onFocus={(e) => e.target.style.borderColor = ads.blue}
            onBlur={(e) => e.target.style.borderColor = ads.border}
          />
        </div>

        <p style={{ margin: '8px 0 0', fontSize: '11px', color: ads.textSubtle }}>
          Total {filteredObjects.length} items found.
        </p>
      </div>

      {/* Table Content */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        <table style={{
          width: '100%',
          borderCollapse: 'separate',
          borderSpacing: 0,
          textAlign: 'left',
        }}>
          <thead style={{ position: 'sticky', top: 0, background: '#fff', zIndex: 10 }}>
            <tr>
              <th style={headerCellStyle}><div style={headerContentStyle}><Building2 size={12} /> Unit</div></th>
              <th style={headerCellStyle}><div style={headerContentStyle}><Package size={12} /> Object</div></th>
              <th style={headerCellStyle}><div style={headerContentStyle}><Tag size={12} /> Brand</div></th>
              <th style={headerCellStyle}><div style={headerContentStyle}><CreditCard size={12} /> Price</div></th>
            </tr>
          </thead>
          <tbody>
            {filteredObjects.length > 0 ? (
              filteredObjects.map((obj, i) => (
                <tr 
                  key={i} 
                  style={{ transition: 'background 0.1s', cursor: onObjectClick ? 'pointer' : 'default' }} 
                  className="inventory-row"
                  onClick={() => {
                    const unit = units.find(u => u.number === obj.unitNumber);
                    if (unit && onObjectClick) {
                      onObjectClick(unit.id, obj.name);
                    }
                  }}
                >
                  <td style={bodyCellStyle}>
                    <span style={{
                      display: 'inline-block',
                      padding: '2px 6px',
                      background: ads.blueSubtle,
                      color: ads.blueText,
                      borderRadius: '4px',
                      fontSize: '11px',
                      fontWeight: 600,
                    }}>
                      {obj.unitNumber}
                    </span>
                  </td>
                  <td style={bodyCellStyle}>
                    <div style={{ fontWeight: 500, color: ads.textPrimary, fontSize: '13px' }}>{obj.name}</div>
                    <div style={{ fontSize: '11px', color: ads.textSubtle }}>{obj.category}</div>
                  </td>
                  <td style={bodyCellStyle}>
                    <span style={{ color: obj.brand ? ads.textPrimary : ads.textSubtle, fontSize: '13px' }}>
                      {obj.brand || '—'}
                    </span>
                  </td>
                  <td style={bodyCellStyle}>
                    <span style={{ 
                      fontWeight: 600, 
                      fontSize: '13px',
                      color: obj.estimatedValue.startsWith('€') ? '#1F845A' : ads.textPrimary 
                    }}>
                      {obj.estimatedValue}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} style={{ padding: '40px 16px', textAlign: 'center', color: ads.textSubtle }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                    <Search size={32} opacity={0.2} />
                    <p style={{ margin: 0 }}>No items found matching "{searchQuery}"</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <style>{`
        .inventory-row:hover { background: #f4f5f7; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #f1f1f1; }
        ::-webkit-scrollbar-thumb { background: #ddd; border-radius: 10px; }
        ::-webkit-scrollbar-thumb:hover { background: #ccc; }
      `}</style>
    </div>
  );
}

function ClipboardListIcon({ color, size }: { color: string, size: number }) {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke={color} 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      <path d="M12 11h4" />
      <path d="M12 16h4" />
      <path d="M8 11h.01" />
      <path d="M8 16h.01" />
    </svg>
  );
}

const headerCellStyle: React.CSSProperties = {
  padding: '12px 16px',
  fontSize: '11px',
  fontWeight: 600,
  color: ads.textSubtle,
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  borderBottom: `1px solid ${ads.border}`,
};

const headerContentStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '6px',
};

const bodyCellStyle: React.CSSProperties = {
  padding: '10px 16px',
  borderBottom: `1px solid ${ads.border}`,
  verticalAlign: 'middle',
};
