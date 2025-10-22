

export interface Project {
  id: string;
  user_id: string;
  name: string;
  client: string;
  budget: number;
  status: 'In Progress' | 'Completed' | 'On Hold';
  color: string;
  earnings?: number;
  costs?: number;
  description?: string;
  project_type?: string;
  goals?: string;
  duration?: string;
  start_date?: string;
  end_date?: string;
  created_at: string;
  updated_at?: string;
}

export interface Stage {
    id: string;
    project_id: string;
    name: string;
    color: string;
    order: number;
}

export interface Task {
    id: string;
    project_id: string;
    stage_id: string | null;
    title: string;
    due_date: string | null;
    completed: boolean;
    created_at: string;
}

export interface Designer {
  id: string;
  name: string;
  avatar: string;
  specialty: 'Interior Designer' | 'Architect' | 'Landscape Architect';
  location: string;
  tags: string[];
  about: string;
  portfolioImages: string[];
  services: string[];
  reviews: {
    client: string;
    rating: number;
    quote: string;
  }[];
}

export interface Portfolio {
    id: string;
    name: string;
    specialty: string;
    location: string;
    about: string;
    tags: string[];
    services: string[];
    portfolio_images: string[];
    collect_leads: boolean;
    updated_at: string;
}

export interface Lead {
  id: number;
  created_at: string;
  designer_id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  status: 'New' | 'Contacted' | 'Qualified' | 'Lost';
}

export interface Moodboard {
  id: string;
  project_id: string;
  name: string;
  created_at: string;
}

export interface MoodboardItem {
    id: string;
    moodboard_id: string;
    // FIX: Add 'drawing' to the type to allow for drawing items on the moodboard.
    type: 'image' | 'palette' | 'text' | 'product' | 'drawing';
    content: any; // Stored as JSONB
    layout: any; // Stored as JSONB
}

export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  price: number;
}

export interface Invoice {
  id: string;
  project_id: string;
  invoice_number: string;
  issue_date: string;
  due_date: string;
  // FIX: The InvoiceBuilder uses this for display, though it's not in the DB table. Make it optional.
  clientName?: string;
  status: 'Draft' | 'Sent' | 'Paid' | 'Overdue';
  lineItems: LineItem[];
  tax_rate: number;
}

export interface OrderItem extends Product {
  quantity: number;
}

export interface Order {
  id: string;
  project_id: string;
  order_ref: string;
  customer_name: string;
  order_date: string;
  total: number;
  status: 'In Review' | 'Pending' | 'Shipped' | 'Delivered' | 'Cancelled';
  tracking_number?: string;
  courier?: string;
  order_items?: OrderItem[] | null;
  container_size?: string;
  destination_port?: string;
  urgency?: string;
}

export interface BulkOrderRequest {
  id: string;
  user_id: string;
  items: OrderItem[];
  total_price: number;
  status: string;
  created_at: string;
}

export interface Product {
  id: string | number;
  name: string;
  price: string;
  imageUrl: string;
  category: string;
  sku: string;
  is_customized?: boolean;
  customized_image_url?: string;
  customization_details?: {
    material_name?: string;
    prompt?: string;
  };
}

export interface ProjectProduct {
  id: number;
  project_id: string;
  product_data: Product;
}

export interface Material {
  id: string;
  name: string;
  type: string;
  thumbnailUrl: string;
  thumbnail_url?: string;
  image_url?: string;
  image?: string;
  default_image?: string;
  transparent_image?: string;
}

export interface ProjectLook {
  id: number;
  project_id: string;
  image_url: string;
  created_at: string;
}

export interface RugProduct {
  product_id: string | number;
  name: string;
  category?: string;
  price?: string;
  default_image?: string;
  transparent_image?: string;
  image?: string;
}

export interface ArtProduct {
  product_id: string | number;
  name: string;
  category?: string;
  price?: string;
  default_image?: string;
  transparent_image?: string;
  image?: string;
}

export interface FurnitureProduct {
  product_id: string | number;
  name: string;
  category?: string;
  price?: string;
  default_image?: string;
  transparent_image?: string;
  image?: string;
}

export interface CustomFurnitureDesign {
    id?: string;
    user_id: string;
    name: string;
    description: string;
    furniture_type: string;
    style: string;
    material: string;
    dimensions: { width: number; height: number; depth: number };
    reference_images?: string[];
    ai_prompt: string;
    generated_images?: string[];
    pricing_info: {
        production_cost: number;
        markup_percent: number;
        retail_price: number;
        designer_earning: number;
    };
}

export interface CustomRugDesign {
    id?: string;
    user_id: string;
    name: string;
    description: string;
    style: string;
    material: string;
    pile_height: string;
    shape: string;
    dimensions: { width: number; length: number };
    reference_images?: string[];
    ai_prompt: string;
    generated_pattern_url?: string;
    pricing_info: {
        area_sqm: number;
        cost_per_sqm: number;
        production_cost: number;
        markup_percent: number;
        retail_price: number;
        designer_earning: number;
    };
}

export interface PresentationConfig {
  sections: {
    info: boolean;
    moodboard: boolean;
    products: boolean;
    looks: boolean;
    invoices: boolean;
  };
  theme: 'linen' | 'midnight' | 'studio';
}


export type ActiveView = 'dashboard' | 'projects' | 'catalogue' | 'orders' | 'bulk-ordering' | 'custom-furniture' | 'custom-rug' | 'leads' | 'profile' | 'room-planner' | 'bent-customs' | 'customize-existing' | 'find-designers' | 'ai-room-generator' | 'remix' | 'my-creations' | 'looks';

export type ProjectView = 'overview' | 'timeline' | 'moodboard' | 'products' | 'invoices' | 'orders' | 'summary-sales' | 'looks' | 'information' | '2d-layout' | 'customize-product' | 'presentation';

// 2D Layout Types
export type Wall = {
    id: string;
    x1: number;
    y1: number;
    x2: number;
    y2: number;
};

export type Furniture = {
    id: string;
    type: 'sofa' | 'table' | 'chair' | 'bed';
    x: number;
    y: number;
    width: number;
    height: number;
    rotation: number;
};

export type CanvasObject = Wall | Furniture;