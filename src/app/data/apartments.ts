export interface ApartmentUnit {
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

export const apartmentData: ApartmentUnit[] = [
  // Ground floor
  { id: 1,  position: [-3, 0.5, 0], size: [2.5, 0.8, 3], floor: 1, number: '101', area: 45, rooms: 2, price: 120000, status: 'available' },
  { id: 2,  position: [ 0, 0.5, 0], size: [2.5, 0.8, 3], floor: 1, number: '102', area: 52, rooms: 2, price: 135000, status: 'reserved' },
  { id: 3,  position: [ 3, 0.5, 0], size: [2.5, 0.8, 3], floor: 1, number: '103', area: 48, rooms: 2, price: 125000, status: 'available' },
  // Second floor
  { id: 4,  position: [-3, 1.8, 0], size: [2.5, 0.8, 3], floor: 2, number: '201', area: 45, rooms: 2, price: 122000, status: 'available' },
  { id: 5,  position: [ 0, 1.8, 0], size: [2.5, 0.8, 3], floor: 2, number: '202', area: 60, rooms: 3, price: 155000, status: 'sold'      },
  { id: 6,  position: [ 3, 1.8, 0], size: [2.5, 0.8, 3], floor: 2, number: '203', area: 48, rooms: 2, price: 127000, status: 'available' },
  // Third floor
  { id: 7,  position: [-3, 3.1, 0], size: [2.5, 0.8, 3], floor: 3, number: '301', area: 45, rooms: 2, price: 124000, status: 'available' },
  { id: 8,  position: [ 0, 3.1, 0], size: [2.5, 0.8, 3], floor: 3, number: '302', area: 52, rooms: 2, price: 138000, status: 'available' },
  { id: 9,  position: [ 3, 3.1, 0], size: [2.5, 0.8, 3], floor: 3, number: '303', area: 48, rooms: 2, price: 129000, status: 'reserved' },
  // Fourth floor
  { id: 10, position: [-3, 4.4, 0], size: [2.5, 0.8, 3], floor: 4, number: '401', area: 55, rooms: 3, price: 148000, status: 'available' },
  { id: 11, position: [ 0, 4.4, 0], size: [2.5, 0.8, 3], floor: 4, number: '402', area: 65, rooms: 3, price: 165000, status: 'available' },
  { id: 12, position: [ 3, 4.4, 0], size: [2.5, 0.8, 3], floor: 4, number: '403', area: 58, rooms: 3, price: 152000, status: 'available' },
];
