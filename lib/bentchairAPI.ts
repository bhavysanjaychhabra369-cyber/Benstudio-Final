import { RugProduct, ArtProduct, FurnitureProduct } from '../types';

const API_BASE_URL = 'https://app.bentchair.com/api/v2';
const API_TOKEN = 'uhUQGZPJhuwQ3zxEQkkIkBQZ9ekgQ';

export interface CatalogueResponse {
  product?: (RugProduct | ArtProduct | FurnitureProduct)[];
}

async function fetchCategory(href: string): Promise<(RugProduct | ArtProduct | FurnitureProduct)[]> {
    try {
        const response = await fetch(`${API_BASE_URL}/get-products-catalogwise?href=${href}`, {
            method: 'GET',
            headers: {
                'apitoken': API_TOKEN,
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            throw new Error(`API Error: ${response.status} ${response.statusText}`);
        }

        const data: CatalogueResponse = await response.json();
        return Array.isArray(data.product) ? data.product : [];
    } catch (error) {
        console.error(`Failed to fetch ${href}:`, error);
        throw error;
    }
}

export const fetchRugs = () => fetchCategory('rugs') as Promise<RugProduct[]>;
export const fetchArt = () => fetchCategory('art') as Promise<ArtProduct[]>;
export const fetchFurniture = () => fetchCategory('furniture') as Promise<FurnitureProduct[]>;


// Helper function to get direct image URL with fallback
export function getBentchairImageUrl(product: RugProduct | ArtProduct | FurnitureProduct | any): string | null {
  // Return direct image URL with fallback chain
  return product.image || 
         product.transparent_image || 
         product.default_image || 
         product.image_url ||
         null;
}
