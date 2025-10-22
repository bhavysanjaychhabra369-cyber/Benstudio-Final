import React from 'react';

interface ProxiedImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string | undefined | null;
}

const ProxiedImage: React.FC<ProxiedImageProps> = ({ src, ...props }) => {
  const proxyUrl = 'https://images.weserv.nl/?url=';

  const getProxiedUrl = (url: string): string => {
    // Don't proxy data URIs or relative paths.
    if (url.startsWith('data:') || url.startsWith('/')) {
      return url;
    }
    try {
      // images.weserv.nl requires the URL without the protocol.
      const cleanedUrl = url.replace(/^(https?:)?\/\//, '');
      return `${proxyUrl}${encodeURIComponent(cleanedUrl)}`;
    } catch (e) {
      console.error("Failed to construct proxy URL for:", url, e);
      return url; // Fallback to original URL on error.
    }
  };

  const finalSrc = src ? getProxiedUrl(src) : undefined;

  // Render the img tag, but it will be empty if src is null/undefined
  return <img src={finalSrc} {...props} />;
};

export default ProxiedImage;
