'use client';

import React from 'react';

interface ImagePreviewProps {
  src: string;
  onClose: () => void;
}

const ImagePreview: React.FC<ImagePreviewProps> = ({ src, onClose }) => {
  return (
    <div 
      className="fixed inset-0 flex items-center justify-center z-50 bg-black/40"
      onClick={onClose}
    >
      <div className="relative max-w-4xl max-h-[80vh] m-4 overflow-hidden rounded-lg shadow-xl">
        <img 
          src={src} 
          alt="Náhled v plné velikosti" 
          className="max-w-full max-h-[80vh] object-contain bg-white p-2 rounded-lg"
        />
      </div>
    </div>
  );
};

export default ImagePreview; 