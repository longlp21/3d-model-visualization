import { ApartmentUnit } from '../data/apartments';

export interface ObjectInfo {
  name: string;
  category: string;
  description: string;
  material: string;
  dimensions?: string;
  condition: string;
  estimatedValue: string;
  brand?: string;
  color?: string;
  notes?: string;
}

export function getRoomObjects(unit: ApartmentUnit): ObjectInfo[] {
  const objects: ObjectInfo[] = [];

  // Core Structure
  objects.push({
    name: 'Interior Walls',
    category: 'Structure',
    description: 'Smooth premium plaster walls with eco-friendly cream paint.',
    material: 'Lime Plaster & Eco Paint',
    dimensions: `${(unit.size[0] * 100).toFixed(0)} × ${(unit.size[2] * 100).toFixed(0)} cm room`,
    condition: 'New',
    estimatedValue: 'Included',
    color: 'Warm Cream #F5F0E8',
    notes: 'SoundStop™ insulation between all party walls'
  });

  objects.push({
    name: 'Hardwood Floor',
    category: 'Flooring',
    description: 'Engineered oak hardwood with UV-lacquer protective finish.',
    material: 'Engineered Oak Wood',
    dimensions: `${unit.area} m²`,
    condition: 'New',
    estimatedValue: `€${(unit.area * 48).toLocaleString()}`,
    brand: 'Kahrs Nordic Collection',
    color: 'Natural Oak',
    notes: 'Compatible with underfloor heating systems'
  });

  objects.push({
    name: 'Painted Ceiling',
    category: 'Structure',
    description: 'Smooth concrete ceiling with premium white matte paint.',
    material: 'Concrete & Matte Paint',
    condition: 'New',
    estimatedValue: 'Included',
    color: 'Brilliant White',
    notes: `${(unit.size[1] * 100).toFixed(0)} cm ceiling height`
  });

  // Lighting
  objects.push({
    name: 'LED Ceiling Fixture',
    category: 'Lighting',
    description: 'Smart LED ceiling light, 2700K warm white. Bluetooth controlled.',
    material: 'Brushed Aluminum & Tempered Glass',
    dimensions: 'Ø 24 cm × 4 cm',
    condition: 'New',
    estimatedValue: '€145',
    brand: 'Philips Hue Enrave',
    notes: '2700K warm white, 2400 lm, dimmable via app'
  });

  // Windows
  objects.push({
    name: 'Triple-Glazed Window',
    category: 'Windows & Doors',
    description: 'Energy-efficient triple-glazed window with argon fill and low-E coating.',
    material: 'Tempered Low-E Glass, Aluminum Frame',
    dimensions: `${(unit.size[0] * 0.45 * 100).toFixed(0)} × ${(unit.size[1] * 0.55 * 100).toFixed(0)} cm`,
    condition: 'New',
    estimatedValue: '€920',
    brand: 'Schüco AWS 90',
    notes: 'Uw = 0.8 W/m²K · A+++ energy rating'
  });

  // Furniture
  objects.push({
    name: 'King Bed Frame',
    category: 'Bedroom Furniture',
    description: 'Solid walnut king-size bed frame with upholstered platform base.',
    material: 'Solid Walnut & Upholstered Fabric',
    dimensions: '180 × 200 cm',
    condition: 'Excellent',
    estimatedValue: '€1,280',
    brand: 'HAY Cobe Bed',
    color: 'Midnight Violet',
    notes: 'Slats included'
  });

  objects.push({
    name: 'Bedside Table',
    category: 'Bedroom Furniture',
    description: 'Compact bedside table with a single drawer.',
    material: 'MDF with Walnut Veneer, Steel Legs',
    dimensions: '45 × 55 × 45 cm',
    condition: 'Excellent',
    estimatedValue: '€195',
    brand: 'Muuto Relate Side Table',
    color: 'Warm Taupe'
  });

  objects.push({
    name: 'Writing Desk',
    category: 'Home Office',
    description: 'Solid oak writing desk with built-in cable management tray.',
    material: 'Solid Oak Wood, Brass Hardware',
    dimensions: '120 × 75 × 60 cm',
    condition: 'Excellent',
    estimatedValue: '€375',
    brand: 'Frama Risom Desk',
    color: 'Oiled Oak'
  });

  objects.push({
    name: 'Ergonomic Office Chair',
    category: 'Home Office',
    description: 'Fully adjustable ergonomic chair with lumbar support.',
    material: 'Breathable Mesh, Polished Aluminum Base',
    dimensions: '67 × 92–102 × 67 cm',
    condition: 'Excellent',
    estimatedValue: '€680',
    brand: 'Herman Miller Aeron',
    color: 'Graphite / Carbon'
  });

  if (unit.rooms >= 2) {
    objects.push({
      name: '3-Seater Sofa',
      category: 'Living Room Furniture',
      description: 'Deep-seat sofa with solid beech frame and high-resilience foam cushions.',
      material: 'Stone-Washed Linen, Solid Beech Frame',
      dimensions: '220 × 85 × 90 cm',
      condition: 'Excellent',
      estimatedValue: '€1,650',
      brand: 'Muuto Outline Sofa',
      color: 'Navy Blue'
    });

    objects.push({
      name: 'Coffee Table',
      category: 'Living Room Furniture',
      description: 'Solid oak coffee table with lower shelf.',
      material: 'Solid Oiled Oak',
      dimensions: '100 × 45 × 60 cm',
      condition: 'Excellent',
      estimatedValue: '€340',
      brand: 'Fritz Hansen Essay Table',
      color: 'Natural Oak'
    });
  }

  objects.push({
    name: 'Freestanding Bookshelf',
    category: 'Storage',
    description: 'Solid pine bookshelf with 5 adjustable shelves.',
    material: 'Solid Pine Wood, Steel Brackets',
    dimensions: '30 × 195 × 50 cm',
    condition: 'Good',
    estimatedValue: '€195',
    brand: 'IKEA Billy',
    color: 'Pine Natural'
  });

  // Recent additions
  objects.push({
    name: 'Compact Kitchenette',
    category: 'Kitchen',
    description: 'Modern minimalist kitchenette with integrated induction hob.',
    material: 'High-Gloss Laminate, Quartz Top',
    dimensions: '160 × 60 cm',
    condition: 'New',
    estimatedValue: '€3,450',
    brand: 'Poggenpohl Studio',
    notes: 'Integrated Bosch refrigerator included'
  });

  objects.push({
    name: 'OLED Smart TV',
    category: 'Electronics',
    description: '55" 4K OLED Smart TV with ultra-thin bezel.',
    material: 'OLED Panel, Aluminum Body',
    dimensions: '122 × 70 cm',
    condition: 'New',
    estimatedValue: '€1,200',
    brand: 'LG C2 Series',
    notes: 'Integrated webOS and Dolby Atmos sound'
  });

  objects.push({
    name: 'Built-in Wardrobe',
    category: 'Storage',
    description: 'Floor-to-ceiling built-in wardrobe with sliding mirror doors.',
    material: 'Plywood with White Lacquer',
    dimensions: '120 × 240 × 60 cm',
    condition: 'New',
    estimatedValue: '€1,850',
    brand: 'Custom Carpentry',
    notes: 'Soft-close mechanism and LED interior lighting'
  });

  objects.push({
    name: 'Fiddle Leaf Fig',
    category: 'Decor',
    description: 'Live indoor plant known for its large, waxy leaves.',
    material: 'Organic Matter',
    condition: 'Healthy',
    estimatedValue: '€85',
    brand: 'Local Nursery',
    notes: 'Low maintenance'
  });

  objects.push({
    name: 'Abstract Canvas',
    category: 'Decor',
    description: 'Original abstract oil painting on stretched canvas.',
    material: 'Oil on Canvas, Wood Frame',
    dimensions: '60 × 60 cm',
    condition: 'New',
    estimatedValue: '€750',
    brand: 'Local Artist Series'
  });

  return objects;
}
