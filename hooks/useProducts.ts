import { useState, useEffect } from 'react';
import { Product } from '../types';
import { fetchAllProducts } from '../components/catalogue/productData';

export const useProducts = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let isMounted = true;
        const getProducts = async () => {
            try {
                if (isMounted) {
                    setLoading(true);
                    setError(null);
                }
                const allProducts = await fetchAllProducts();
                if (isMounted) {
                    setProducts(allProducts);
                }
            } catch (e) {
                if (isMounted) {
                    setError('Failed to load product catalogue.');
                }
                console.error(e);
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };
        getProducts();

        return () => {
            isMounted = false;
        };
    }, []);

    return { products, loading, error };
};
