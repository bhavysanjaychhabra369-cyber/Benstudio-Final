export interface Project {
  name: string;
  client: string;
  budget: string;
  status: 'In Progress' | 'Completed' | 'On Hold';
  color: string;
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

export type ActiveView = 'dashboard' | 'projects' | 'catalogue' | 'orders' | 'bulk-ordering' | 'custom-furniture' | 'custom-rug' | 'leads' | 'profile' | 'room-planner' | 'bent-customs' | 'bent-page' | 'customize-existing' | 'find-designers' | 'ai-room-generator';