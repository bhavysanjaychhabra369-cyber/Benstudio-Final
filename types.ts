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

export interface Moodboard {
  id: string;
  project_id: string;
  name: string;
  created_at: string;
}

export interface MoodboardItem {
    id: string;
    moodboard_id: string;
    type: 'image' | 'palette' | 'text' | 'product';
    content: any; // Stored as JSONB
    layout: any; // Stored as JSONB
}

export interface LineItem {
  id?: string;
  invoice_id?: string;
  description: string;
  quantity: number;
  price: number;
}

export interface Invoice {
  id?: string;
  project_id: string;
  invoice_number: string;
  issue_date: string;
  due_date: string;
  status: 'Draft' | 'Sent' | 'Paid' | 'Overdue';
  lineItems: LineItem[];
  tax_rate: number;
}

export interface Order {
  id: string;
  project_id: string;
  order_ref: string;
  customer_name: string;
  order_date: string;
  total: number;
  status: 'Pending' | 'Shipped' | 'Delivered' | 'Cancelled';
  tracking_number?: string;
  courier?: string;
}

export interface Product {
  id: string | number;
  name: string;
  price: string;
  imageUrl: string;
  category: string;
  sku: string;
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


export type ActiveView = 'dashboard' | 'projects' | 'catalogue' | 'orders' | 'bulk-ordering' | 'custom-furniture' | 'custom-rug' | 'leads' | 'profile' | 'room-planner' | 'bent-customs' | 'bent-page' | 'customize-existing' | 'find-designers' | 'ai-room-generator' | 'remix';

export type ProjectView = 'overview' | 'timeline' | 'moodboard' | 'products' | 'invoices' | 'orders' | 'summary-sales' | 'looks' | 'information' | '2d-layout';