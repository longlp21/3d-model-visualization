import { useState, useRef, useCallback } from 'react';
import { ThreeScene, ThreeSceneHandle } from './components/ThreeScene';
import { ObjectInfo } from './utils/roomObjects';
import { apartmentData, ApartmentUnit } from './data/apartments';
import { PropertyInfo } from './components/PropertyInfo';
import { Controls } from './components/Controls';
import { InteriorObjectInfo } from './components/InteriorObjectInfo';
import { AdsButton } from './components/atlaskit/AdsButton';
import { ads } from './components/atlaskit/ads-tokens';
import {
  ArrowLeft, Layers, MousePointerClick, Building2, MapPin,
  ChevronRight
} from 'lucide-react';
import { ObjectInventory } from './components/ObjectInventory';
import { getRoomObjects } from './utils/roomObjects';

/* ── App ───────────────────────────────────────────────────────────────────── */
export default function App() {
  const [selectedUnit, setSelectedUnit] = useState<ApartmentUnit | null>(null);
  const [interiorMode, setInteriorMode] = useState(false);
  const [selectedObject, setSelectedObject] = useState<ObjectInfo | null>(null);
  const sceneRef = useRef<ThreeSceneHandle>(null);
  const viewerRef = useRef<HTMLDivElement>(null);

  const handleUnitClick = useCallback((unit: ApartmentUnit) => {
    setSelectedUnit(unit);
  }, []);

  const handleClose = useCallback(() => setSelectedUnit(null), []);

  const handleViewInterior = useCallback(() => {
    if (!selectedUnit) return;
    sceneRef.current?.enterInterior(selectedUnit.id);
  }, [selectedUnit]);

  const handleExitInterior = useCallback(() => {
    sceneRef.current?.exitInterior();
    setInteriorMode(false);
    setSelectedObject(null);
  }, []);

  const handleInteriorChange = useCallback((active: boolean) => {
    setInteriorMode(active);
    if (!active) { setSelectedUnit(null); setSelectedObject(null); }
  }, []);

  const handleObjectClick = useCallback((info: ObjectInfo | null) => {
    setSelectedObject(info);
  }, []);

  const handleInventoryObjectClick = useCallback((unitId: number, objectName: string) => {
    const unit = apartmentData.find(u => u.id === unitId);
    if (unit) {
      setSelectedUnit(unit);
      sceneRef.current?.focusObject(unitId, objectName);
    }
  }, []);

  /* ── Render ──────────────────────────────────────────────────────────────── */
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: '#fff', fontFamily: ads.fontFamily, color: '#1A1A2E' }}>

      {/* ══ Sticky navigation ══ */}
      <nav style={{
        position: 'sticky', top: 0, zIndex: 200,
        background: '#fff',
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
        // borderBottom: '1px solid rgba(0,0,0,0.09)',
        height: 56, padding: '0 28px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        {/* Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <img
            src="/logo.png"
            alt="Logo"
            style={{ height: 32, objectFit: 'contain' }}
          />
        </div>

        {/* Nav links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="hidden md:flex" style={{ alignItems: 'center', gap: 2 }}>
            {['Giải pháp chiếu sáng', 'Sản phẩm', 'Nhà thông minh RalliSmart', 'Tri thức nền', 'Công cụ - Tài liệu'].map(link => (
              <button
                key={link}
                style={{
                  background: 'none', border: '#f0f0f0', cursor: 'pointer',
                  color: '#292929', fontSize: 13, fontWeight: 600,
                  padding: '6px 12px', borderRadius: ads.radiusMd,
                  transition: 'color 0.12s',
                }}
              >
                {link}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* ══ Main content ══ */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', width: '100%', maxWidth: 1600, margin: '0 auto', padding: '0 12px' }}>

        {/* Section heading */}
        {/* <div style={{ padding: '26px 0 14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 5 }}>
            <MapPin size={12} color={ads.blue} />
            <span style={{
              color: ads.blue, fontSize: 11, fontWeight: 600,
              letterSpacing: '0.05em', textTransform: 'uppercase',
            }}>
              Krulli 10, Tallinn — Interactive 3D Viewer
            </span>
          </div>
          <h1 style={{ margin: 0, color: '#1A1A2E', fontSize: 21, fontWeight: 600, letterSpacing: '-0.02em' }}>
            Explore the Building in 3D
          </h1>
          <p style={{ margin: '4px 0 0', color: '#6E6E8C', fontSize: 13 }}>
            Drag to rotate · Scroll to zoom · Click any highlighted unit for details
          </p>
        </div> */}

        {/* ══ Layout Container ══ */}
        <div style={{
          display: 'flex',
          flexDirection: 'row',
          gap: 24,
          alignItems: 'stretch',
          height: 'clamp(500px, 75vh, 850px)',
          marginBottom: 40,
        }}>
          {/* Left: 3D Viewer */}
          <div
            ref={viewerRef}
            style={{
              position: 'relative',
              flex: 1.8,
              height: '100%',
              overflow: 'hidden',
              background: 'transparent',
              borderRadius: 12,
            }}
          >
            <ThreeScene
              ref={sceneRef}
              apartments={apartmentData}
              selectedUnitId={selectedUnit?.id ?? null}
            onUnitClick={handleUnitClick}
            onInteriorChange={handleInteriorChange}
            onObjectClick={handleObjectClick}
          />

          {/* ── Interior mode overlays ── */}
          {interiorMode && (
            <>
              {/* Vignette */}
              <div style={{
                position: 'absolute', inset: 0, zIndex: 10, pointerEvents: 'none',
                boxShadow: 'inset 0 0 90px 35px rgba(255,255,255,0.65)',
              }} />

              {/* Top bar */}
              <div style={{
                position: 'absolute', top: 0, left: 0, right: 0, zIndex: 20,
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '14px 20px',
                background: 'linear-gradient(to bottom, rgba(255,255,255,0.9), transparent)',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{
                    width: 8, height: 8, borderRadius: '50%',
                    background: ads.blue, flexShrink: 0,
                    boxShadow: `0 0 0 3px ${ads.blueSubtle}`,
                  }} />
                  <span style={{ color: ads.textPrimary, fontWeight: 500, fontSize: 14 }}>
                    Interior View — Apartment {selectedUnit?.number}
                  </span>
                  <span style={{ color: ads.textSubtle, fontSize: 12 }} className="hidden sm:block">
                    Drag to look around · Scroll to zoom
                  </span>
                </div>
                <AdsButton
                  appearance="default"
                  iconBefore={<ArrowLeft size={14} />}
                  onClick={handleExitInterior}
                  style={{
                    background: ads.surfaceOverlay,
                    border: `1px solid ${ads.border}`,
                    color: ads.textPrimary,
                  }}
                >
                  Back to Building
                </AdsButton>
              </div>

              {/* Unit stats (bottom-left) */}
              {selectedUnit && (
                <div style={{ position: 'absolute', bottom: 24, left: 20, zIndex: 20, pointerEvents: 'none' }}>
                  <div style={{
                    borderRadius: ads.radiusMd, padding: '8px 14px',
                    border: `1px solid ${ads.border}`,
                    background: ads.surfaceOverlay, boxShadow: ads.shadowCard,
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: ads.textSubtle, fontSize: 11, marginBottom: 4 }}>
                      <Layers size={12} />
                      <span>Floor {selectedUnit.floor} · {selectedUnit.area} m² · {selectedUnit.rooms} rooms</span>
                    </div>
                    <p style={{ margin: 0, color: ads.textPrimary, fontSize: 16, fontWeight: 600 }}>
                      €{selectedUnit.price.toLocaleString()}
                    </p>
                  </div>
                </div>
              )}

              {/* Click hint (bottom-right) */}
              {!selectedObject && (
                <div style={{ position: 'absolute', bottom: 24, right: 20, zIndex: 20, pointerEvents: 'none' }}>
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    borderRadius: ads.radiusMd, padding: '8px 14px',
                    border: `1px solid ${ads.border}`,
                    background: ads.surfaceOverlay, boxShadow: ads.shadowCard,
                  }}>
                    <MousePointerClick size={14} color={ads.blueText} />
                    <span style={{ color: ads.textSubtle, fontSize: 13 }}>Click any object to inspect it</span>
                  </div>
                </div>
              )}

              {/* Object info panel (bottom-right) */}
              {selectedObject && (
                <div style={{ position: 'absolute', bottom: 24, right: 20, zIndex: 20 }}>
                  <InteriorObjectInfo info={selectedObject} onClose={() => setSelectedObject(null)} />
                </div>
              )}
            </>
          )}

          {/* ── Building mode overlays ── */}
          {!interiorMode && (
            <>
              <div style={{ position: 'absolute', top: 14, right: 14, zIndex: 10 }}>
                <PropertyInfo
                  unit={selectedUnit}
                  onClose={handleClose}
                  onViewInterior={handleViewInterior}
                />
              </div>
              <div style={{
                position: 'absolute', bottom: 18,
                left: '50%', transform: 'translateX(-50%)',
                zIndex: 10,
              }}>
                <Controls
                  onZoomIn={() => sceneRef.current?.zoomIn()}
                  onZoomOut={() => sceneRef.current?.zoomOut()}
                  onReset={() => sceneRef.current?.reset()}
                />
              </div>

              {/* Drag hint badge */}
              {/* <div style={{
                position: 'absolute', top: 14, left: 14, zIndex: 10,
                display: 'flex', alignItems: 'center', gap: 7,
                background: 'rgba(255,255,255,0.75)',
                backdropFilter: 'blur(8px)',
                border: '1px solid rgba(0,0,0,0.10)',
                borderRadius: ads.radiusMd,
                padding: '6px 12px',
                pointerEvents: 'none',
              }}>
                <span style={{
                  width: 7, height: 7, borderRadius: '50%',
                  background: '#1F845A',
                  boxShadow: '0 0 0 2px rgba(31,132,90,0.20)',
                  flexShrink: 0,
                }} />
                <span style={{ color: '#1A1A2E', fontSize: 12, fontWeight: 500 }}>
                  3D Interactive
                </span>
              </div> */}
            </>
          )}
        </div>

          {/* Right: Inventory Sidebar */}
          <div style={{
            flex: 1,
            maxWidth: 480,
            display: 'flex',
            flexDirection: 'column',
          }}>
            <ObjectInventory 
              units={apartmentData} 
              onObjectClick={handleInventoryObjectClick}
            />
          </div>
        </div>

      </main>
    </div>
  );
}
