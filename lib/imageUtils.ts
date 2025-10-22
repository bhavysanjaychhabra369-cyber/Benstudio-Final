// lib/imageUtils.ts

// FIX: Add and export fileToBase64 function to be used in other components.
/**
 * Converts a File object to a base64 string.
 * @param file The file to convert.
 * @returns A promise that resolves to an object containing the base64 string and MIME type.
 */
export const fileToBase64 = (file: File): Promise<{ base64: string; mimeType: string }> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            const result = reader.result as string;
            resolve({ base64: result.split(',')[1], mimeType: file.type });
        };
        reader.onerror = (error) => reject(error);
    });
};

/**
 * Helper function to fetch from a URL, convert the response blob to base64, and handle MIME types.
 */
const fetchAndConvertToBase64 = async (fetchUrl: string, originalUrl: string): Promise<{ base64: string; mimeType: string }> => {
    const response = await fetch(fetchUrl, {
        headers: {
            // Some proxies require an Origin header to function properly.
            'Origin': window.location.origin
        }
    });

    if (!response.ok) {
        throw new Error(`Fetch failed for ${fetchUrl} with status: ${response.status}`);
    }

    const blob = await response.blob();

    // The response from the proxy might not have the correct MIME type.
    // We'll try to infer it from the original URL's extension.
    let mimeType = blob.type;
    if (!mimeType || mimeType === 'application/octet-stream' || mimeType === 'binary/octet-stream' || mimeType === 'text/plain') {
        const extension = originalUrl.split('.').pop()?.toLowerCase().split('?')[0];
        const mimeTypes: { [key: string]: string } = {
            'jpg': 'image/jpeg',
            'jpeg': 'image/jpeg',
            'png': 'image/png',
            'webp': 'image/webp',
            'gif': 'image/gif',
        };
        mimeType = mimeTypes[extension || ''] || 'image/jpeg'; // Default to jpeg
    }

    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            if (typeof reader.result === 'string') {
                const base64data = reader.result.split(',')[1];
                resolve({ base64: base64data, mimeType });
            } else {
                reject(new Error('Failed to read file as a data URL.'));
            }
        };
        reader.onerror = (error) => reject(error);
        reader.readAsDataURL(blob);
    });
};


/**
 * Fetches an image from a URL, bypassing CORS issues using a series of proxies,
 * and converts it to a base64 string.
 * @param url The URL of the image to fetch.
 * @returns A promise that resolves to an object containing the base64 string and the MIME type.
 */
export const imageUrlToBase64 = async (url: string): Promise<{ base64: string, mimeType: string }> => {
    // A list of CORS proxies to try in order. An image-specific proxy is prioritized for reliability.
    const proxies = [
        // images.weserv.nl is an image caching & resizing service that can act as a reliable proxy.
        // It requires the URL parameter without the protocol scheme.
        `https://images.weserv.nl/?url=${encodeURIComponent(url.replace(/^(https?:)?\/\//, ''))}`,
        `https://corsproxy.io/?${encodeURIComponent(url)}`,
        `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`,
        `https://thingproxy.freeboard.io/fetch/${url}`,
        `https://cors-proxy.fsof.workers.dev/${url}`,
    ];

    for (const proxyUrl of proxies) {
        try {
            // Attempt to fetch using the current proxy
            return await fetchAndConvertToBase64(proxyUrl, url);
        } catch (error) {
            console.warn(`Proxy fetch failed for ${proxyUrl}. Trying next proxy...`, error);
        }
    }
    
    // If all proxies fail, throw a more user-friendly error.
    console.error(`All CORS proxies failed for image: ${url}`);
    throw new Error('Failed to fetch product image. The resource might be temporarily unavailable or blocking our services. Please try again later.');
};

/**
 * Converts a base64 data URL into a File object.
 * @param dataUrl The data URL string (e.g., 'data:image/png;base64,...').
 * @param fileName The desired name for the output file.
 * @returns A promise that resolves to a File object.
 */
export const dataUrlToFile = async (dataUrl: string, fileName: string): Promise<File> => {
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    return new File([blob], fileName, { type: blob.type });
};
