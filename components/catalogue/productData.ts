export interface Product {
  id: number;
  name: string;
  price: string;
  imageUrl: string;
  category: 'Furniture' | 'Lighting' | 'Textiles' | 'Decor';
  sku: string;
}

export const sampleProducts: Product[] = [
  {
    id: 1,
    name: 'Eames Lounge Chair',
    price: '$1,499',
    imageUrl: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&q=85&fm=jpg&crop=entropy&cs=srgb&w=600',
    category: 'Furniture',
    sku: 'FUR-ELC-001',
  },
  {
    id: 2,
    name: 'Wishbone Chair',
    price: '$799',
    imageUrl: 'https://images.unsplash.com/photo-1592078615290-033ee584e267?ixlib=rb-4.0.3&q=85&fm=jpg&crop=entropy&cs=srgb&w=600',
    category: 'Furniture',
    sku: 'FUR-WBC-002',
  },
  {
    id: 3,
    name: 'Velvet Green Sofa',
    price: '$2,199',
    imageUrl: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?ixlib=rb-4.0.3&q=85&fm=jpg&crop=entropy&cs=srgb&w=600',
    category: 'Furniture',
    sku: 'FUR-VGS-003',
  },
  {
    id: 4,
    name: 'Arc Floor Lamp',
    price: '$349',
    imageUrl: 'https://images.unsplash.com/photo-1540932239986-30128078f3c5?ixlib=rb-4.0.3&q=85&fm=jpg&crop=entropy&cs=srgb&w=600',
    category: 'Lighting',
    sku: 'LIT-AFL-004',
  },
   {
    id: 5,
    name: 'Minimalist Oak Desk',
    price: '$999',
    imageUrl: 'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?ixlib=rb-4.0.3&q=85&fm=jpg&crop=entropy&cs=srgb&w=600',
    category: 'Furniture',
    sku: 'FUR-MOD-005',
  },
  {
    id: 6,
    name: 'Modern Coffee Table',
    price: '$549',
    imageUrl: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?ixlib=rb-4.0.3&q=85&fm=jpg&crop=entropy&cs=srgb&w=600',
    category: 'Furniture',
    sku: 'FUR-MCT-006',
  },
  {
    id: 7,
    name: 'Ceramic Planter Set',
    price: '$129',
    imageUrl: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?ixlib=rb-4.0.3&q=85&fm=jpg&crop=entropy&cs=srgb&w=600',
    category: 'Decor',
    sku: 'DEC-CPS-007',
  },
  {
    id: 8,
    name: 'Linen Duvet Cover',
    price: '$299',
    imageUrl: 'https://images.unsplash.com/photo-1505693416388-ac5ce0687954?ixlib=rb-4.0.3&q=85&fm=jpg&crop=entropy&cs=srgb&w=600',
    category: 'Textiles',
    sku: 'TEX-LDC-008',
  },
  {
    id: 9,
    name: 'Industrial Pendant Light',
    price: '$189',
    imageUrl: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?ixlib=rb-4.0.3&q=85&fm=jpg&crop=entropy&cs=srgb&w=600',
    category: 'Lighting',
    sku: 'LIT-IPL-009',
  },
  {
    id: 10,
    name: 'Abstract Wall Art',
    price: '$450',
    imageUrl: 'https://images.unsplash.com/photo-1579541620959-3973b06822a7?ixlib=rb-4.0.3&q=85&fm=jpg&crop=entropy&cs=srgb&w=600',
    category: 'Decor',
    sku: 'DEC-AWA-010',
  },
  {
    id: 11,
    name: 'Cashmere Throw Blanket',
    price: '$350',
    imageUrl: 'https://images.unsplash.com/photo-1619448564131-4e78a635832a?ixlib=rb-4.0.3&q=85&fm=jpg&crop=entropy&cs=srgb&w=600',
    category: 'Textiles',
    sku: 'TEX-CTB-011',
  },
  {
    id: 12,
    name: 'Marble Side Table',
    price: '$650',
    imageUrl: 'https://images.unsplash.com/photo-1601366533287-5ccb5dfd4a54?ixlib=rb-4.0.3&q=85&fm=jpg&crop=entropy&cs=srgb&w=600',
    category: 'Furniture',
    sku: 'FUR-MST-012',
  }
];