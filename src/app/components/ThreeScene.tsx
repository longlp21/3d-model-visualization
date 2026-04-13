/**
 * ThreeScene — vanilla Three.js on a plain <canvas>.
 * Realistic building with concrete facade, glazed windows, balconies,
 * sky dome, trees, pavement and road.
 */
import {
  useEffect, useRef, useCallback, forwardRef, useImperativeHandle,
} from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { ApartmentUnit } from '../data/apartments';

import { ObjectInfo } from '../utils/roomObjects';

export interface ThreeSceneHandle {
  zoomIn: () => void; zoomOut: () => void; reset: () => void;
  enterInterior: (unitId: number) => void; exitInterior: () => void;
  focusObject: (unitId: number, objectName: string) => void;
}

interface Props {
  apartments: ApartmentUnit[];
  selectedUnitId: number | null;
  onUnitClick: (unit: ApartmentUnit) => void;
  onInteriorChange?: (active: boolean) => void;
  onObjectClick?: (info: ObjectInfo | null) => void;
}

const STATUS_COLORS: Record<ApartmentUnit['status'], number> = {
  available: 0x22c55e,
  reserved:  0xf59e0b,
  sold:      0xef4444,
};
const SELECTED_COLOR  = 0x3b82f6;
const HOVERED_COLOR   = 0x60a5fa;
const OBJ_HOVER_COLOR = 0xfde68a;

function tag(mesh: THREE.Mesh, info: ObjectInfo): THREE.Mesh {
  mesh.userData.objectInfo = info;
  return mesh;
}


// ── Interior room builder (unchanged) ────────────────────────────────────────
function buildInteriorGroup(unit: ApartmentUnit): THREE.Group {
  const group = new THREE.Group();
  const [sx, sy, sz] = unit.size;
  const [px, py, pz] = unit.position;
  const floorY = py - sy / 2;

  // BackSide: camera inside box sees inner faces only — no outer faces rendered,
  // so shell bottom/top/front never compete with floor/ceiling/window planes.
  const shellMat = new THREE.MeshStandardMaterial({ color: 0xf5f0e8, side: THREE.BackSide, roughness: 0.9 });
  const shell = tag(
    new THREE.Mesh(new THREE.BoxGeometry(sx - 0.04, sy - 0.04, sz - 0.04), shellMat),
    { name: 'Interior Walls', category: 'Structure', description: 'Smooth premium plaster walls with eco-friendly cream paint.', material: 'Lime Plaster & Eco Paint', dimensions: `${(sx * 100).toFixed(0)} × ${(sz * 100).toFixed(0)} cm room`, condition: 'New', estimatedValue: 'Included in price', color: 'Warm Cream #F5F0E8', notes: 'SoundStop™ insulation between all party walls' }
  );
  shell.position.set(px, py, pz);
  group.add(shell);

  const floor = tag(
    new THREE.Mesh(new THREE.PlaneGeometry(sx - 0.06, sz - 0.06), new THREE.MeshStandardMaterial({ color: 0x8b5e3c, roughness: 0.8 })),
    { name: 'Hardwood Floor', category: 'Flooring', description: 'Engineered oak hardwood with UV-lacquer protective finish.', material: 'Engineered Oak Wood', dimensions: `${unit.area} m²`, condition: 'New', estimatedValue: `€${(unit.area * 48).toLocaleString()} (€48/m²)`, brand: 'Kahrs Nordic Collection', color: 'Natural Oak', notes: 'Compatible with underfloor heating systems' }
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(px, floorY + 0.025, pz);  // 0.005 above shell inner bottom → no fight
  group.add(floor);

  const ceil = tag(
    new THREE.Mesh(new THREE.PlaneGeometry(sx - 0.06, sz - 0.06), new THREE.MeshStandardMaterial({ color: 0xfafafa, roughness: 1 })),
    { name: 'Painted Ceiling', category: 'Structure', description: 'Smooth concrete ceiling with premium white matte paint.', material: 'Concrete & Matte Paint', condition: 'New', estimatedValue: 'Included in price', color: 'Brilliant White', notes: `${(sy * 100).toFixed(0)} cm ceiling height` }
  );
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set(px, py + sy / 2 - 0.005, pz);  // 0.015 above shell inner top face → no fight
  group.add(ceil);

  const fixture = tag(
    new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.04, 16), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfffde7, emissiveIntensity: 3 })),
    { name: 'LED Ceiling Fixture', category: 'Lighting', description: 'Smart LED ceiling light, 2700K warm white. Bluetooth controlled.', material: 'Brushed Aluminum & Tempered Glass', dimensions: 'Ø 24 cm × 4 cm', condition: 'New', estimatedValue: '€145', brand: 'Philips Hue Enrave', notes: '2700K warm white, 2400 lm, dimmable via app' }
  );
  fixture.position.set(px, py + sy / 2 - 0.04, pz);
  group.add(fixture);
  const ptLight = new THREE.PointLight(0xfff8e1, 1.8, sz * 2.5);
  ptLight.position.set(px, py + sy / 2 - 0.1, pz);
  group.add(ptLight);

  const winW = sx * 0.45, winH = sy * 0.55;
  const win = tag(
    new THREE.Mesh(new THREE.PlaneGeometry(winW, winH), new THREE.MeshStandardMaterial({ color: 0xbfdbfe, transparent: true, opacity: 0.45, side: THREE.DoubleSide, emissive: 0x93c5fd, emissiveIntensity: 0.4 })),
    { name: 'Triple-Glazed Window', category: 'Windows & Doors', description: 'Energy-efficient triple-glazed window with argon fill and low-E coating.', material: 'Tempered Low-E Glass, Aluminum Frame', dimensions: `${(winW * 100).toFixed(0)} × ${(winH * 100).toFixed(0)} cm`, condition: 'New', estimatedValue: '€920', brand: 'Schüco AWS 90', notes: 'Uw = 0.8 W/m²K · A+++ energy rating · UV protection' }
  );
  win.position.set(px, py + 0.05, pz + sz / 2 - 0.03);  // 0.01 in front of shell inner face (at sz/2-0.02) → visible, no fight
  group.add(win);

  const baseMat = new THREE.MeshStandardMaterial({ color: 0xd6cfc7 });
  const baseInfo: ObjectInfo = { name: 'Baseboard Trim', category: 'Trim & Molding', description: 'Classic MDF baseboard with semi-gloss finish.', material: 'MDF & Semi-Gloss Paint', dimensions: '6 cm height × 1.2 cm depth', condition: 'New', estimatedValue: 'Included in price', color: 'Pure White', notes: 'Built-in cable management channel' };
  [[sx-0.06,0.05,0.02,px,floorY+0.026,pz-sz/2+0.03],[0.02,0.05,sz-0.06,px-sx/2+0.03,floorY+0.026,pz],[0.02,0.05,sz-0.06,px+sx/2-0.03,floorY+0.026,pz]].forEach(([w,h,d,bx,by,bz]) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w as number,h as number,d as number), baseMat.clone());
    b.position.set(bx as number,by as number,bz as number);
    b.userData.objectInfo = baseInfo;
    group.add(b);
  });

  // Bed
  const bedMat = new THREE.MeshStandardMaterial({ color: 0x6d28d9 });
  const bedInfo: ObjectInfo = { name: 'King Bed Frame', category: 'Bedroom Furniture', description: 'Solid walnut king-size bed frame with upholstered platform base.', material: 'Solid Walnut & Upholstered Fabric', dimensions: '180 × 200 cm', condition: 'Excellent', estimatedValue: '€1,280', brand: 'HAY Cobe Bed', color: 'Midnight Violet', notes: 'Slats included — no box spring needed' };
  const bed = tag(new THREE.Mesh(new THREE.BoxGeometry(0.7,0.08,1.0), bedMat), bedInfo);
  bed.position.set(px-sx/2+0.42, floorY+0.06, pz-sz/2+0.6);
  group.add(bed);
  const headboard = tag(new THREE.Mesh(new THREE.BoxGeometry(0.7,0.2,0.05), new THREE.MeshStandardMaterial({ color: 0x5b21b6 })), { name: 'Upholstered Headboard', category: 'Bedroom Furniture', description: 'Button-tufted upholstered headboard in premium velvet.', material: 'Solid Walnut Core, Velvet Fabric', dimensions: '180 × 55 cm', condition: 'Excellent', estimatedValue: 'Included with bed', brand: 'HAY Cobe Bed', color: 'Deep Violet Velvet' });
  headboard.position.set(px-sx/2+0.42, floorY+0.16, pz-sz/2+0.12);
  group.add(headboard);

  const pillowInfo: ObjectInfo = { name: 'Memory Foam Pillow', category: 'Bedding', description: 'Ergonomic memory foam pillow with cooling gel layer.', material: 'Visco-Elastic Memory Foam, Cotton Cover', dimensions: '60 × 40 × 12 cm', condition: 'New', estimatedValue: '€85 each', brand: 'Tempur Original', notes: '10-year guarantee · Certified by CertiPUR' };
  [[px-sx/2+0.28,pz-sz/2+0.22,0xede9fe],[px-sx/2+0.58,pz-sz/2+0.22,0xddd6fe]].forEach(([ox,oz,col]) => {
    const p = tag(new THREE.Mesh(new THREE.BoxGeometry(0.28,0.04,0.18), new THREE.MeshStandardMaterial({ color: col as number })), pillowInfo);
    p.position.set(ox as number, floorY+0.12, oz as number);
    group.add(p);
  });

  const nightstand = tag(new THREE.Mesh(new THREE.BoxGeometry(0.22,0.14,0.22), new THREE.MeshStandardMaterial({ color: 0x78716c })), { name: 'Bedside Table', category: 'Bedroom Furniture', description: 'Compact bedside table with a single drawer.', material: 'MDF with Walnut Veneer, Steel Legs', dimensions: '45 × 55 × 45 cm', condition: 'Excellent', estimatedValue: '€195', brand: 'Muuto Relate Side Table', color: 'Warm Taupe' });
  nightstand.position.set(px-sx/2+0.9, floorY+0.09, pz-sz/2+0.2);
  group.add(nightstand);

  const deskInfo: ObjectInfo = { name: 'Writing Desk', category: 'Home Office', description: 'Solid oak writing desk with built-in cable management tray.', material: 'Solid Oak Wood, Brass Hardware', dimensions: '120 × 75 × 60 cm', condition: 'Excellent', estimatedValue: '€375', brand: 'Frama Risom Desk', color: 'Oiled Oak', notes: 'Hidden cable tray beneath desktop' };
  const desk = tag(new THREE.Mesh(new THREE.BoxGeometry(0.6,0.04,0.4), new THREE.MeshStandardMaterial({ color: 0x92400e })), deskInfo);
  desk.position.set(px+sx/2-0.38, floorY+0.22, pz-sz/2+0.28);
  group.add(desk);
  const legMat2 = new THREE.MeshStandardMaterial({ color: 0x78350f });
  [-0.26,0.26].forEach(lx => [-0.17,0.17].forEach(lz => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.03,0.22,0.03), legMat2.clone());
    leg.position.set(px+sx/2-0.38+lx, floorY+0.11, pz-sz/2+0.28+lz);
    leg.userData.objectInfo = deskInfo;
    group.add(leg);
  }));

  const chairInfo: ObjectInfo = { name: 'Ergonomic Office Chair', category: 'Home Office', description: 'Fully adjustable ergonomic chair with lumbar support.', material: 'Breathable Mesh, Polished Aluminum Base', dimensions: '67 × 92–102 × 67 cm', condition: 'Excellent', estimatedValue: '€680', brand: 'Herman Miller Aeron', color: 'Graphite / Carbon', notes: 'PostureFit SL lumbar support' };
  const chairMat2 = new THREE.MeshStandardMaterial({ color: 0x374151 });
  const seat = tag(new THREE.Mesh(new THREE.BoxGeometry(0.3,0.03,0.3), chairMat2), chairInfo);
  seat.position.set(px+sx/2-0.38, floorY+0.16, pz-sz/2+0.7);
  group.add(seat);
  const back = tag(new THREE.Mesh(new THREE.BoxGeometry(0.3,0.22,0.03), chairMat2.clone()), chairInfo);
  back.position.set(px+sx/2-0.38, floorY+0.27, pz-sz/2+0.56);
  group.add(back);

  if (unit.rooms >= 2) {
    const sofaInfo: ObjectInfo = { name: '3-Seater Sofa', category: 'Living Room Furniture', description: 'Deep-seat sofa with solid beech frame and high-resilience foam cushions.', material: 'Stone-Washed Linen, Solid Beech Frame', dimensions: '220 × 85 × 90 cm', condition: 'Excellent', estimatedValue: '€1,650', brand: 'Muuto Outline Sofa', color: 'Navy Blue', notes: 'Removable/washable covers' };
    const sofaMat2 = new THREE.MeshStandardMaterial({ color: 0x1e3a5f });
    const sofa = tag(new THREE.Mesh(new THREE.BoxGeometry(1.0,0.14,0.36), sofaMat2), sofaInfo);
    sofa.position.set(px, floorY+0.09, pz+sz/2-0.28);
    group.add(sofa);
    const sofaB = tag(new THREE.Mesh(new THREE.BoxGeometry(1.0,0.22,0.08), sofaMat2.clone()), sofaInfo);
    sofaB.position.set(px, floorY+0.2, pz+sz/2-0.08);
    group.add(sofaB);
    const ct = tag(new THREE.Mesh(new THREE.BoxGeometry(0.5,0.04,0.3), new THREE.MeshStandardMaterial({ color: 0xb45309 })), { name: 'Coffee Table', category: 'Living Room Furniture', description: 'Solid oak coffee table with lower shelf.', material: 'Solid Oiled Oak', dimensions: '100 × 45 × 60 cm', condition: 'Excellent', estimatedValue: '€340', brand: 'Fritz Hansen Essay Table', color: 'Natural Oak' });
    ct.position.set(px, floorY+0.11, pz+sz/2-0.7);
    group.add(ct);
  }

  const shelfInfo: ObjectInfo = { name: 'Freestanding Bookshelf', category: 'Storage', description: 'Solid pine bookshelf with 5 adjustable shelves.', material: 'Solid Pine Wood, Steel Brackets', dimensions: '30 × 195 × 50 cm', condition: 'Good', estimatedValue: '€195', brand: 'IKEA Billy', color: 'Pine Natural', notes: 'Anti-tip wall anchor included' };
  const shelf = tag(new THREE.Mesh(new THREE.BoxGeometry(0.08,sy*0.5,0.5), new THREE.MeshStandardMaterial({ color: 0xd97706 })), shelfInfo);
  shelf.position.set(px-sx/2+0.06, py-sy*0.1, pz+sz/2-0.38);
  group.add(shelf);

  const bookDetails = [{ color: 0xef4444, name: 'Architecture Today', value: '€35', notes: 'Phaidon Press, 2021' }, { color: 0x3b82f6, name: 'Nordic Interior Design', value: '€42', notes: 'Gestalten, 2022' }, { color: 0x22c55e, name: 'The Plant Parent', value: '€28', notes: 'Bloomsbury, 2020' }, { color: 0xf59e0b, name: 'Monocle Travel Guide', value: '€24', notes: 'Tallinn edition' }, { color: 0xa855f7, name: 'Kinfolk Magazine', value: '€18', notes: 'Vol. 47 Special' }];
  bookDetails.forEach((bk, i) => {
    const book = tag(new THREE.Mesh(new THREE.BoxGeometry(0.05,0.12,0.06), new THREE.MeshStandardMaterial({ color: bk.color })), { name: bk.name, category: 'Books & Decor', description: 'A curated title from the apartment\'s book collection.', material: 'Paper, Hardcover Binding', dimensions: '24 × 30 cm', condition: 'Good', estimatedValue: bk.value, notes: bk.notes });
    book.position.set(px-sx/2+0.1, py-sy/2+0.1+i*0.09, pz+sz/2-(0.16+i*0.07));
    group.add(book);
  });

  // ── 1. Kitchenette ──
  const kitchenMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 });
  const kitchenInfo: ObjectInfo = { name: 'Compact Kitchenette', category: 'Kitchen', description: 'Modern minimalist kitchenette with integrated induction hob.', material: 'High-Gloss Laminate, Quartz Top', dimensions: '160 × 60 cm', condition: 'New', estimatedValue: '€3,450', brand: 'Poggenpohl Studio', notes: 'Integrated Bosch refrigerator included' };
  const counter = tag(new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.45, 0.3), kitchenMat), kitchenInfo);
  counter.position.set(px + sx / 2 - 0.45, floorY + 0.225, pz + sz / 2 - 0.16);
  group.add(counter);

  const upperCab = tag(new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.25, 0.2), kitchenMat.clone()), kitchenInfo);
  upperCab.position.set(px + sx / 2 - 0.45, floorY + 0.65, pz + sz / 2 - 0.12);
  group.add(upperCab);

  // ── 2. Entertainment / TV ──
  const tvMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.2, metalness: 0.8 });
  const tvInfo: ObjectInfo = { name: 'OLED Smart TV', category: 'Electronics', description: '55" 4K OLED Smart TV with ultra-thin bezel.', material: 'OLED Panel, Aluminum Body', dimensions: '122 × 70 cm', condition: 'New', estimatedValue: '€1,200', brand: 'LG C2 Series', notes: 'Integrated webOS and Dolby Atmos sound' };
  const tv = tag(new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.35, 0.6), tvMat), tvInfo);
  tv.position.set(px - sx / 2 + 0.05, floorY + 0.4, pz);
  group.add(tv);

  const stand = tag(new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.12, 0.8), new THREE.MeshStandardMaterial({ color: 0x27272a })), tvInfo);
  stand.position.set(px - sx / 2 + 0.12, floorY + 0.06, pz);
  group.add(stand);

  // ── 3. Wardrobe / Closet ──
  const wardrobeMat = new THREE.MeshStandardMaterial({ color: 0xfafafa, roughness: 0.9 });
  const wardrobeInfo: ObjectInfo = { name: 'Built-in Wardrobe', category: 'Storage', description: 'Floor-to-ceiling built-in wardrobe with sliding mirror doors.', material: 'Plywood with White Lacquer', dimensions: '120 × 240 × 60 cm', condition: 'New', estimatedValue: '€1,850', brand: 'Custom Carpentry', notes: 'Soft-close mechanism and LED interior lighting' };
  const wardrobe = tag(new THREE.Mesh(new THREE.BoxGeometry(0.4, sy - 0.1, 0.6), wardrobeMat), wardrobeInfo);
  wardrobe.position.set(px + sx / 2 - 0.25, floorY + sy / 2, pz - sz / 2 + 0.35);
  group.add(wardrobe);

  // ── 4. Decorative Plant ──
  const plantGroup = new THREE.Group();
  const pot = tag(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.12, 12), new THREE.MeshStandardMaterial({ color: 0x78716c })), { name: 'Terracotta Planter', category: 'Decor', description: 'Handmade terracotta pot with natural drainage.', material: 'Natural Clay', dimensions: 'Ø 20 cm', condition: 'Excellent', estimatedValue: '€45' });
  plantGroup.add(pot);
  const foliage = tag(new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), new THREE.MeshStandardMaterial({ color: 0x166534 })), { name: 'Fiddle Leaf Fig', category: 'Decor', description: 'Live indoor plant known for its large, waxy leaves.', material: 'Organic Matter', condition: 'Healthy', estimatedValue: '€85', notes: 'Low maintenance, indirect sunlight preferred' });
  foliage.position.y = 0.2;
  plantGroup.add(foliage);
  plantGroup.position.set(px - sx / 2 + 0.2, floorY + 0.06, pz + sz / 2 - 0.2);
  group.add(plantGroup);

  // ── 5. Wall Art ──
  const artMat = new THREE.MeshStandardMaterial({ color: 0xec4899 }); // vibrant pink abstract
  const artInfo: ObjectInfo = { name: 'Abstract Canvas', category: 'Decor', description: 'Original abstract oil painting on stretched canvas.', material: 'Oil on Canvas, Wood Frame', dimensions: '60 × 60 cm', condition: 'New', estimatedValue: '€750', brand: 'Local Artist Series' };
  const art = tag(new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4), artMat), artInfo);
  art.position.set(px, floorY + 0.5, pz - sz / 2 + 0.03);
  group.add(art);

  // Rug
  const rug = tag(new THREE.Mesh(new THREE.PlaneGeometry(sx*0.55,sz*0.28), new THREE.MeshStandardMaterial({ color: 0x7c3aed, transparent: true, opacity: 0.85, roughness: 1 })), { name: 'Handwoven Area Rug', category: 'Rugs & Textiles', description: 'Hand-tufted wool area rug with geometric pattern.', material: '100% New Zealand Wool, Cotton Backing', dimensions: `${(sx*55).toFixed(0)} × ${(sz*28).toFixed(0)} cm`, condition: 'Excellent', estimatedValue: '€445', brand: 'Hay Check Rug', color: 'Deep Violet / Cream', notes: 'Anti-slip underlay included · Dry clean only' });
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(px, floorY + 0.035, pz + sz * 0.1);  // 0.010 above floor → no fight
  group.add(rug);

  return group;
}

// ── ThreeScene component ──────────────────────────────────────────────────────
export const ThreeScene = forwardRef<ThreeSceneHandle, Props>(
  function ThreeScene({ apartments, selectedUnitId, onUnitClick, onInteriorChange, onObjectClick }, ref) {
    const wrapperRef = useRef<HTMLDivElement>(null);

    const selectedIdRef  = useRef(selectedUnitId);
    const apartmentsRef  = useRef(apartments);
    const onClickRef     = useRef(onUnitClick);
    const onInteriorRef  = useRef(onInteriorChange);
    const onObjClickRef  = useRef(onObjectClick);
    useEffect(() => { selectedIdRef.current = selectedUnitId; },   [selectedUnitId]);
    useEffect(() => { apartmentsRef.current = apartments; },       [apartments]);
    useEffect(() => { onClickRef.current    = onUnitClick; },      [onUnitClick]);
    useEffect(() => { onInteriorRef.current = onInteriorChange; }, [onInteriorChange]);
    useEffect(() => { onObjClickRef.current = onObjectClick; },    [onObjectClick]);

    const rendererRef  = useRef<THREE.WebGLRenderer | null>(null);
    const controlsRef  = useRef<OrbitControls | null>(null);
    const meshMapRef   = useRef<Map<number, THREE.Mesh>>(new Map());
    const cameraRef    = useRef<THREE.PerspectiveCamera | null>(null);
    const sceneRef     = useRef<THREE.Scene | null>(null);

    const interiorActiveRef = useRef(false);
    const interiorGroupRef  = useRef<THREE.Group | null>(null);
    const interiorUnitIdRef = useRef<number | null>(null);

    const targetCamPos     = useRef(new THREE.Vector3(22, 16, 22));
    const targetCtrlTarget = useRef(new THREE.Vector3(0, 2.5, 0));
    const lerpingRef       = useRef(false);

    const hoveredInteriorMeshRef  = useRef<THREE.Mesh | null>(null);
    const hoveredOrigColorRef     = useRef<THREE.Color>(new THREE.Color());
    const hoveredOrigEmissRef     = useRef<THREE.Color>(new THREE.Color());
    const hoveredOrigEmissIntRef  = useRef(0);

    // ── Colour helper ────────────────────────────────────────────────────────
    // meshMap holds invisible OVERLAY meshes (not the original model meshes).
    // Original model materials are never touched — textures/colors stay intact.
    const applyColors = useCallback((hoveredBuildingId: number | null) => {
      const selId  = selectedIdRef.current;
      const inMode = interiorActiveRef.current;

      meshMapRef.current.forEach((overlay, id) => {
        const mat  = overlay.material as THREE.MeshBasicMaterial;
        const unit = apartmentsRef.current.find(u => u.id === id);
        if (!unit) return;

        if (inMode) {
          mat.opacity = 0.0;
        } else {
          const c = STATUS_COLORS[unit.status];
          if (id === selId) {
            mat.color.setHex(SELECTED_COLOR);
            mat.opacity = 0.55;
          } else if (id === hoveredBuildingId) {
            mat.color.setHex(HOVERED_COLOR);
            mat.opacity = 0.35;
          } else {
            // invisible at rest — original model shows through perfectly
            mat.color.setHex(c);
            mat.opacity = 0.0;
          }
        }
      });
    }, []); 

    useEffect(() => { applyColors(null); }, [selectedUnitId, applyColors]);

    // ── Imperative handle ────────────────────────────────────────────────────
    useImperativeHandle(ref, () => ({
      zoomIn() {
        const cam = cameraRef.current; const ctrl = controlsRef.current;
        if (!cam || !ctrl) return;
        cam.position.add(new THREE.Vector3().subVectors(ctrl.target, cam.position).multiplyScalar(0.20));
        ctrl.update();
      },
      zoomOut() {
        const cam = cameraRef.current; const ctrl = controlsRef.current;
        if (!cam || !ctrl) return;
        cam.position.sub(new THREE.Vector3().subVectors(ctrl.target, cam.position).multiplyScalar(0.20));
        ctrl.update();
      },
      reset() {
        if (interiorActiveRef.current) return;
        controlsRef.current?.reset();
      },
      enterInterior(unitId: number) {
        const scene = sceneRef.current; const controls = controlsRef.current;
        if (!scene || !controls) return;
        const unit = apartmentsRef.current.find(u => u.id === unitId);
        if (!unit) return;

        if (interiorGroupRef.current) scene.remove(interiorGroupRef.current);
        interiorActiveRef.current = true;
        interiorUnitIdRef.current = unitId;
        applyColors(null);

        const group = buildInteriorGroup(unit);
        scene.add(group);
        interiorGroupRef.current = group;

        const [px, py, pz] = unit.position;
        const [,, sz] = unit.size;
        targetCamPos.current.set(px, py + 0.1, pz + sz / 2 + 0.5);
        targetCtrlTarget.current.set(px, py, pz - sz * 0.2);
        lerpingRef.current = true;
        controls.minDistance   = 0.3;
        controls.maxDistance   = sz * 1.2;
        controls.maxPolarAngle = Math.PI;
        onInteriorRef.current?.(true);
        onObjClickRef.current?.(null);
      },
      exitInterior() {
        const scene = sceneRef.current; const controls = controlsRef.current;
        if (!scene || !controls) return;
        if (hoveredInteriorMeshRef.current) {
          const m = hoveredInteriorMeshRef.current.material as THREE.MeshStandardMaterial;
          m.color.copy(hoveredOrigColorRef.current);
          m.emissive.copy(hoveredOrigEmissRef.current);
          m.emissiveIntensity = hoveredOrigEmissIntRef.current;
          hoveredInteriorMeshRef.current = null;
        }
        if (interiorGroupRef.current) { scene.remove(interiorGroupRef.current); interiorGroupRef.current = null; }
        interiorActiveRef.current = false;
        interiorUnitIdRef.current = null;
        applyColors(null);
        targetCamPos.current.set(22, 16, 22);
        targetCtrlTarget.current.set(0, 2.5, 0);
        lerpingRef.current = true;
        controls.minDistance   = 6;
        controls.maxDistance   = 55;
        controls.maxPolarAngle = Math.PI / 2.4;
        onInteriorRef.current?.(false);
        onObjClickRef.current?.(null);
      },

      focusObject(unitId: number, objectName: string) {
        const scene = sceneRef.current;
        if (!scene) return;

        // 1. Enter interior if not in the right place
        if (!interiorActiveRef.current || interiorUnitIdRef.current !== unitId) {
          this.enterInterior(unitId);
        }

        const group = interiorGroupRef.current;
        if (!group) return;

        // 2. Find mesh by object name
        let target: THREE.Mesh | null = null;
        group.traverse((child) => {
          if (child instanceof THREE.Mesh && child.userData.objectInfo?.name === objectName) {
            target = child;
          }
        });

        if (target) {
          const worldPos = new THREE.Vector3();
          (target as THREE.Mesh).getWorldPosition(worldPos);

          // 3. Update targets for lerping
          targetCtrlTarget.current.copy(worldPos);
          targetCamPos.current.set(worldPos.x + 0.6, worldPos.y + 0.35, worldPos.z + 0.85);
          lerpingRef.current = true;

          // 4. Highlight it by triggering selection panel
          if (onObjClickRef.current) {
            onObjClickRef.current((target as THREE.Mesh).userData.objectInfo);
          }
        }
      },
    }));

    // ── One-time Three.js setup ──────────────────────────────────────────────
    useEffect(() => {
      const wrapper = wrapperRef.current;
      if (!wrapper) return;

      const getSize = () => ({ w: wrapper.clientWidth || window.innerWidth, h: wrapper.clientHeight || window.innerHeight });
      const { w, h } = getSize();

      /* Renderer */
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, failIfMajorPerformanceCaveat: false });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(w, h);
      renderer.setClearColor(0x000000, 0); // fully transparent background
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type    = THREE.PCFSoftShadowMap;
      renderer.toneMapping       = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.domElement.style.cssText = 'position:absolute;inset:0;display:block;';
      wrapper.appendChild(renderer.domElement);
      rendererRef.current = renderer;

      /* Scene */
      const scene = new THREE.Scene();
      // No fog — transparent background
      sceneRef.current = scene;

      /* Camera */
      const camera = new THREE.PerspectiveCamera(30, w / h, 0.05, 400);
      camera.position.set(22, 16, 22);
      camera.lookAt(0, 2.5, 0);
      cameraRef.current = camera;

      /* ── Lights ────────────────────────────────────────────────────────── */
      // Sky / ground hemisphere
      scene.add(new THREE.HemisphereLight(0xB8DEFF, 0x8B7355, 0.75));
      // Warm sun
      const sun = new THREE.DirectionalLight(0xFFF0D0, 2.8);
      sun.position.set(20, 32, 18);
      sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048);
      sun.shadow.camera.left = sun.shadow.camera.bottom = -22;
      sun.shadow.camera.right = sun.shadow.camera.top  =  22;
      sun.shadow.camera.far   = 100;
      sun.shadow.bias = -0.0004;
      scene.add(sun);
      // Cool fill from left
      const fill = new THREE.DirectionalLight(0xC4D8FF, 0.55);
      fill.position.set(-16, 10, -12);
      scene.add(fill);

      /* ── Custom imported GLTF building ─────────────────────────────────── */
      const meshMap = new Map<number, THREE.Mesh>();
      
      const loader = new GLTFLoader();
      loader.load('/tower_house_design.glb', (gltf) => {
        const model = gltf.scene;

        // Reset any weird transforms first
        model.position.set(0, 0, 0);
        model.scale.set(1, 1, 1);
        model.updateMatrixWorld(true);

        // Find the bounding box at native scale
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());

        // Target bounding size (e.g., 20 units across to match the old environment)
        const maxDim = Math.max(size.x, size.y, size.z);
        const tScale = 15.0 / maxDim;

        const wrapper = new THREE.Group();
        scene.add(wrapper);
        wrapper.add(model);

        // Center the model's geometry AT 0,0,0 inside the wrapper
        model.position.x = -center.x;
        model.position.y = -box.min.y; // Align bottom flat
        model.position.z = -center.z;

        // Scale the entire wrapper appropriately
        wrapper.scale.set(tScale, tScale, tScale);
        wrapper.position.set(0, -0.6, 0); // Drop it slightly to match the original ground plane
        
        wrapper.updateMatrixWorld(true);

        // Find all meshes and sort them by size (largest first) to ensure 
        // apartments are mapped to significant building sections, not tiny detail meshes.
        const meshes: THREE.Mesh[] = [];
        model.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
             const m = child as THREE.Mesh;
             m.geometry.computeBoundingBox();
             meshes.push(m);
          }
        });
        
        meshes.sort((a, b) => {
          const sizeA = new THREE.Vector3();
          const sizeB = new THREE.Vector3();
          a.geometry.boundingBox?.getSize(sizeA);
          b.geometry.boundingBox?.getSize(sizeB);
          return (sizeB.x * sizeB.y * sizeB.z) - (sizeA.x * sizeA.y * sizeA.z);
        });

        // Keep original mesh materials completely untouched.
        // Create a separate invisible overlay mesh on top of each apartment section.
        // Also build a separate orgMeshes array for raycasting (rays hit real geo).
        const orgMeshes: THREE.Mesh[] = [];  // for raycasting
        const unitIdByOrgMesh = new Map<THREE.Mesh, number>(); // reverse lookup

        apartments.forEach((unit, idx) => {
          const orgMesh = meshes[idx];
          if (!orgMesh) return;

          // Tag original for raycasting
          orgMesh.userData.unitId = unit.id;
          orgMeshes.push(orgMesh);
          unitIdByOrgMesh.set(orgMesh, unit.id);

          const col = STATUS_COLORS[unit.status];
          const overlayMat = new THREE.MeshBasicMaterial({
            color:       new THREE.Color(col),
            transparent: true,
            opacity:     0.0,          // invisible at rest — model shows through
            depthWrite:  false,
            side:        THREE.DoubleSide,
          });
          const overlay = new THREE.Mesh(orgMesh.geometry, overlayMat);
          overlay.renderOrder     = 5;
          overlay.userData.unitId = unit.id;
          orgMesh.add(overlay);        // child inherits world transform

          meshMap.set(unit.id, overlay);
        });

        // Store orgMeshes on scene userData so raycaster can access them
        scene.userData.orgMeshes        = orgMeshes;
        scene.userData.unitIdByOrgMesh  = unitIdByOrgMesh;
        
        meshMapRef.current = meshMap;
        applyColors(null);
      }, undefined, (error) => {
         console.error('Failed to load tower_house_design.glb:', error);
      });

      /* ── Orbit controls ────────────────────────────────────────────────── */
      const controls = new OrbitControls(camera, renderer.domElement);
      controls.target.set(0, 2.5, 0);
      controls.enableDamping  = true;
      controls.dampingFactor  = 0.07;
      controls.minDistance    = 6;
      controls.maxDistance    = 55;
      controls.minPolarAngle  = Math.PI / 12;
      controls.maxPolarAngle  = Math.PI / 2.4;
      controls.update();
      controls.saveState();
      controlsRef.current = controls;

      /* ── Raycaster ─────────────────────────────────────────────────────── */
      const raycaster = new THREE.Raycaster();
      const pointer   = new THREE.Vector2();
      let   hoveredBuildingId: number | null = null;

      function getNDC(e: MouseEvent) {
        const r = renderer.domElement.getBoundingClientRect();
        pointer.x =  ((e.clientX - r.left) / r.width)  * 2 - 1;
        pointer.y = -((e.clientY - r.top)  / r.height) * 2 + 1;
      }

      function onMove(e: MouseEvent) {
        getNDC(e);
        raycaster.setFromCamera(pointer, camera);
        if (interiorActiveRef.current && interiorGroupRef.current) {
          const meshes = interiorGroupRef.current.children.filter(
            c => c instanceof THREE.Mesh && c.userData.objectInfo
          ) as THREE.Mesh[];
          const hit = raycaster.intersectObjects(meshes, false)[0]?.object as THREE.Mesh | undefined ?? null;
          if (hit !== hoveredInteriorMeshRef.current) {
            if (hoveredInteriorMeshRef.current) {
              const m = hoveredInteriorMeshRef.current.material as THREE.MeshStandardMaterial;
              m.color.copy(hoveredOrigColorRef.current);
              m.emissive.copy(hoveredOrigEmissRef.current);
              m.emissiveIntensity = hoveredOrigEmissIntRef.current;
            }
            if (hit) {
              const m = hit.material as THREE.MeshStandardMaterial;
              hoveredOrigColorRef.current.copy(m.color);
              hoveredOrigEmissRef.current.copy(m.emissive);
              hoveredOrigEmissIntRef.current = m.emissiveIntensity;
              m.emissive.setHex(OBJ_HOVER_COLOR);
              m.emissiveIntensity = 0.55;
            }
            hoveredInteriorMeshRef.current = hit;
            renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
          }
        } else {
          // Raycast against original building meshes (they have real geometry)
          raycaster.params.Mesh = { threshold: 0 };
          const orgMeshes = scene.userData.orgMeshes as THREE.Mesh[] | undefined;
          if (orgMeshes) {
            const hits = raycaster.intersectObjects(orgMeshes, false);
            const id   = hits.length ? (hits[0].object as THREE.Mesh).userData.unitId as number : null;
            if (id !== hoveredBuildingId) {
              hoveredBuildingId = id;
              renderer.domElement.style.cursor = id !== null ? 'pointer' : 'grab';
              applyColors(hoveredBuildingId);
            }
          }
        }
      }

      function onClick(e: MouseEvent) {
        getNDC(e);
        raycaster.setFromCamera(pointer, camera);
        if (interiorActiveRef.current && interiorGroupRef.current) {
          const meshes = interiorGroupRef.current.children.filter(
            c => c instanceof THREE.Mesh && c.userData.objectInfo
          ) as THREE.Mesh[];
          const hits = raycaster.intersectObjects(meshes, false);
          if (hits.length) onObjClickRef.current?.((hits[0].object as THREE.Mesh).userData.objectInfo as ObjectInfo);
        } else {
          const orgMeshes = scene.userData.orgMeshes as THREE.Mesh[] | undefined;
          if (orgMeshes) {
            const hits = raycaster.intersectObjects(orgMeshes, false);
            if (hits.length) {
              const id   = (hits[0].object as THREE.Mesh).userData.unitId as number;
              const unit = apartmentsRef.current.find(u => u.id === id);
              if (unit) onClickRef.current(unit);
            }
          }
        }
      }

      renderer.domElement.addEventListener('mousemove', onMove);
      renderer.domElement.addEventListener('click',     onClick);

      /* ── Render loop ───────────────────────────────────────────────────── */
      const clock = new THREE.Clock();
      let   raf   = 0;

      function animate() {
        raf = requestAnimationFrame(animate);
        const t   = clock.getElapsedTime();
        const sel = selectedIdRef.current;

        if (!interiorActiveRef.current) {
          meshMap.forEach((overlay, id) => {
            if (id === sel) {
              // Pulse the selected overlay — overlays are children so no position override needed
              (overlay.material as THREE.MeshBasicMaterial).opacity = 0.45 + Math.sin(t * 2.5) * 0.15;
            }
          });
        }

        if (lerpingRef.current) {
          camera.position.lerp(targetCamPos.current, 0.07);
          controls.target.lerp(targetCtrlTarget.current, 0.07);
          if (camera.position.distanceTo(targetCamPos.current) < 0.01) {
            camera.position.copy(targetCamPos.current);
            controls.target.copy(targetCtrlTarget.current);
            lerpingRef.current = false;
          }
        }

        controls.update();
        renderer.render(scene, camera);
      }
      animate();

      /* Resize */
      const ro = new ResizeObserver(() => {
        const { w, h } = getSize();
        if (w === 0 || h === 0) return;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      });
      ro.observe(wrapper);

      return () => {
        cancelAnimationFrame(raf);
        renderer.domElement.removeEventListener('mousemove', onMove);
        renderer.domElement.removeEventListener('click',     onClick);
        ro.disconnect();
        controls.dispose();
        renderer.dispose();
        if (wrapper.contains(renderer.domElement)) wrapper.removeChild(renderer.domElement);
        rendererRef.current = null; controlsRef.current = null;
        cameraRef.current   = null; sceneRef.current    = null;
        meshMapRef.current.clear();
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return <div ref={wrapperRef} style={{ position: 'absolute', inset: 0 }} />;
  }
);