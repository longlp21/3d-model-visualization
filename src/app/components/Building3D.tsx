import { useRef, useState, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF, Center } from '@react-three/drei';
import * as THREE from 'three';

interface ApartmentUnit {
  id: number;
  position: [number, number, number];
  size: [number, number, number];
  floor: number;
  number: string;
  area: number;
  rooms: number;
  price: number;
  status: 'available' | 'reserved' | 'sold';
}

interface Building3DProps {
  onUnitClick: (unit: ApartmentUnit) => void;
  selectedUnitId: number | null;
}

export const apartmentData: ApartmentUnit[] = [
  // Ground floor
  { id: 1, position: [-3, 0.5, 0], size: [2.5, 0.8, 3], floor: 1, number: '101', area: 45, rooms: 2, price: 120000, status: 'available' },
  { id: 2, position: [0, 0.5, 0], size: [2.5, 0.8, 3], floor: 1, number: '102', area: 52, rooms: 2, price: 135000, status: 'reserved' },
  { id: 3, position: [3, 0.5, 0], size: [2.5, 0.8, 3], floor: 1, number: '103', area: 48, rooms: 2, price: 125000, status: 'available' },

  // Second floor
  { id: 4, position: [-3, 1.8, 0], size: [2.5, 0.8, 3], floor: 2, number: '201', area: 45, rooms: 2, price: 122000, status: 'available' },
  { id: 5, position: [0, 1.8, 0], size: [2.5, 0.8, 3], floor: 2, number: '202', area: 60, rooms: 3, price: 155000, status: 'sold' },
  { id: 6, position: [3, 1.8, 0], size: [2.5, 0.8, 3], floor: 2, number: '203', area: 48, rooms: 2, price: 127000, status: 'available' },

  // Third floor
  { id: 7, position: [-3, 3.1, 0], size: [2.5, 0.8, 3], floor: 3, number: '301', area: 45, rooms: 2, price: 124000, status: 'available' },
  { id: 8, position: [0, 3.1, 0], size: [2.5, 0.8, 3], floor: 3, number: '302', area: 52, rooms: 2, price: 138000, status: 'available' },
  { id: 9, position: [3, 3.1, 0], size: [2.5, 0.8, 3], floor: 3, number: '303', area: 48, rooms: 2, price: 129000, status: 'reserved' },

  // Fourth floor
  { id: 10, position: [-3, 4.4, 0], size: [2.5, 0.8, 3], floor: 4, number: '401', area: 55, rooms: 3, price: 148000, status: 'available' },
  { id: 11, position: [0, 4.4, 0], size: [2.5, 0.8, 3], floor: 4, number: '402', area: 65, rooms: 3, price: 165000, status: 'available' },
  { id: 12, position: [3, 4.4, 0], size: [2.5, 0.8, 3], floor: 4, number: '403', area: 58, rooms: 3, price: 152000, status: 'available' },
];

function InteractiveMesh({
  unit,
  isSelected,
  onClick,
  geometry,
  material,
}: {
  unit: ApartmentUnit;
  isSelected: boolean;
  onClick: () => void;
  geometry: THREE.BufferGeometry;
  material: THREE.Material | THREE.Material[];
}) {
  const [hovered, setHovered] = useState(false);

  const getColor = () => {
    if (isSelected) return '#3b82f6';
    if (hovered) return '#60a5fa';
    switch (unit.status) {
      case 'available': return '#10b981';
      case 'reserved': return '#f59e0b';
      case 'sold':     return '#ef4444';
      default:         return '#6b7280';
    }
  };

  const highlightColor = getColor();

  return (
    <group>
      {/* Base model mesh with its original texture/material */}
      <mesh
        geometry={geometry}
        material={material}
        onClick={(e) => { e.stopPropagation(); onClick(); }}
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { setHovered(false); document.body.style.cursor = 'default'; }}
      />
      {/* Semi-transparent colored overlay to represent the apartment status */}
      <mesh geometry={geometry} scale={1.001}>
        <meshBasicMaterial 
          color={highlightColor} 
          transparent 
          opacity={isSelected ? 0.7 : hovered ? 0.5 : 0.3} 
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

export function Building3D({ onUnitClick, selectedUnitId }: Building3DProps) {
  // Load the newly uploaded model
  const { nodes, materials } = useGLTF('/tower_house_design.glb') as any;

  // Extract all the mesh nodes from the file
  const allMeshKeys = useMemo(() => {
    return Object.keys(nodes).filter((k) => nodes[k] instanceof THREE.Mesh);
  }, [nodes]);

  // Use the first 12 meshes found as the "Apartments", and the rest as static building scenery
  const apartmentMeshKeys = allMeshKeys.slice(0, 12);
  const sceneryMeshKeys = allMeshKeys.slice(12);

  return (
    <>
      <ambientLight intensity={1.2} />
      <directionalLight position={[10, 20, 10]} intensity={1.5} castShadow />
      <directionalLight position={[-10, 10, -5]} intensity={0.5} />
      <pointLight position={[0, 8, 0]} intensity={0.5} />

      {/* Auto-scales and centers any random 3D model beautifully into the viewport */}
      <Center position={[0, -1, 0]}>
        {/* Render building scenery */}
        {sceneryMeshKeys.map(key => (
          <mesh 
            key={key} 
            geometry={nodes[key].geometry} 
            material={nodes[key].material || materials['default']} 
          />
        ))}

        {/* Render the interactive mapped apartments */}
        {apartmentData.map((unit, index) => {
          const meshKey = apartmentMeshKeys[index];
          if (!meshKey) return null; // In case model has less than 12 meshes
          return (
            <InteractiveMesh
              key={unit.id}
              unit={unit}
              isSelected={selectedUnitId === unit.id}
              onClick={() => onUnitClick(unit)}
              geometry={nodes[meshKey].geometry}
              material={nodes[meshKey].material || materials['default']}
            />
          );
        })}
      </Center>

      <gridHelper args={[50, 50, '#e2e8f0', '#f1f5f9']} position={[0, -2.5, 0]} />
    </>
  );
}

useGLTF.preload('/tower_house_design.glb');
