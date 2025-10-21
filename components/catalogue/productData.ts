import { fetchRugs, fetchArt, fetchFurniture, getBentchairImageUrl } from '../../lib/bentchairAPI';
import { Product, RugProduct, ArtProduct, FurnitureProduct } from '../../types';

type ApiProduct = (RugProduct | ArtProduct | FurnitureProduct) & { type: string };

function isApiProduct(obj: any): obj is ApiProduct {
    return obj && obj.product_id && obj.name;
}

const transformProduct = (apiProduct: ApiProduct): Product | null => {
    const imageUrl = getBentchairImageUrl(apiProduct);
    if (!imageUrl) return null; // Skip products without images

    return {
        id: apiProduct.product_id,
        name: apiProduct.name,
        price: apiProduct.price || '$0',
        imageUrl,
        category: apiProduct.category || apiProduct.type,
        sku: String(apiProduct.product_id),
    };
};

// Memoize products to avoid refetching on every component mount that uses the hook.
let cachedProducts: Product[] | null = null;

export async function fetchAllProducts(): Promise<Product[]> {
    if (cachedProducts) {
        return cachedProducts;
    }

    try {
        const [rugs, art, furniture] = await Promise.all([
            fetchRugs(),
            fetchArt(),
            fetchFurniture(),
        ]);

        const allApiProducts: ApiProduct[] = [
            ...rugs.map(p => ({ ...p, type: 'Rugs' })),
            ...art.map(p => ({ ...p, type: 'Art' })),
            ...furniture.map(p => ({ ...p, type: 'Furniture' })),
        ];
        
        const transformedProducts = allApiProducts
            .filter(isApiProduct)
            .map(p => transformProduct(p))
            .filter((p): p is Product => p !== null);

        // Remove duplicates by id
        const uniqueProducts = Array.from(new Map(transformedProducts.map(p => [p.id, p])).values());

        cachedProducts = uniqueProducts;
        return uniqueProducts;

    } catch (error) {
        console.error("Failed to fetch or transform products:", error);
        return []; // Return empty array on failure
    }
}
