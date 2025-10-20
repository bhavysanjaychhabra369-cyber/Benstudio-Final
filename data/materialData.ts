export interface Material {
  id: string;
  name: string;
  type: 'Fabric' | 'Wood' | 'Metal';
  thumbnailUrl: string;
}

export const materialLibrary: Material[] = [
  // Fabrics
  {
    id: 'fab-001',
    name: 'Green Velvet',
    type: 'Fabric',
    thumbnailUrl: 'https://images.unsplash.com/photo-1616432583273-4d335a4d4b8f?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'fab-002',
    name: 'Beige Bouclé',
    type: 'Fabric',
    thumbnailUrl: 'https://images.unsplash.com/photo-1629019323349-ac514dde7212?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'fab-003',
    name: 'Brown Leather',
    type: 'Fabric',
    thumbnailUrl: 'https://images.unsplash.com/photo-1608929099879-12FE5f8f533a?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'fab-004',
    name: 'Grey Linen',
    type: 'Fabric',
    thumbnailUrl: 'https://images.unsplash.com/photo-1604147706283-d7119b5b822c?q=80&w=600&auto=format&fit=crop',
  },
  
  // Woods
  {
    id: 'wood-001',
    name: 'Light Oak',
    type: 'Wood',
    thumbnailUrl: 'https://images.unsplash.com/photo-1616099432314-e7c87c4d5d1c?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'wood-002',
    name: 'Dark Walnut',
    type: 'Wood',
    thumbnailUrl: 'https://images.unsplash.com/photo-1594971846201-3e666f235515?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'wood-003',
    name: 'Reclaimed Pine',
    type: 'Wood',
    thumbnailUrl: 'https://images.unsplash.com/photo-1530048389338-345d0645c364?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'wood-004',
    name: 'Black Ash',
    type: 'Wood',
    thumbnailUrl: 'https://images.unsplash.com/photo-1596924048218-a681a2939b4b?q=80&w=600&auto=format&fit=crop',
  },
  
  // Metals
  {
    id: 'metal-001',
    name: 'Brushed Gold',
    type: 'Metal',
    thumbnailUrl: 'https://images.unsplash.com/photo-1616363088248-9364f85e4340?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'metal-002',
    name: 'Polished Chrome',
    type: 'Metal',
    thumbnailUrl: 'https://images.unsplash.com/photo-1589139535384-596a56c36f56?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'metal-003',
    name: 'Matte Black',
    type: 'Metal',
    thumbnailUrl: 'https://images.unsplash.com/photo-1590254228498-8c0a37955513?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'metal-004',
    name: 'Brushed Nickel',
    type: 'Metal',
    thumbnailUrl: 'https://images.unsplash.com/photo-1627923233999-73536c4b2b2b?q=80&w=600&auto=format&fit=crop',
  },
];
