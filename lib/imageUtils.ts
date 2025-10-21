// lib/imageUtils.ts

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