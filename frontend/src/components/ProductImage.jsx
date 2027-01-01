import { useState } from 'react';
import { FaRegImage } from 'react-icons/fa';
import { mediaUrl } from '../store/api.js';

/** Falls back to an icon, because old orders can point to an image that has been deleted. */
export const ProductImage = ({ url, alt = '', className = '' }) => {
  const [failedUrl, setFailedUrl] = useState(null);

  return (
    <div className={`product-image ${className}`}>
      {url && url !== failedUrl ? (
        <img src={mediaUrl(url)} alt={alt} onError={() => setFailedUrl(url)} />
      ) : (
        <FaRegImage aria-hidden />
      )}
    </div>
  );
};
