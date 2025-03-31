'use client';

import React from 'react';
import Image from 'next/image';
import { ImagePreviewProps } from './types';
const ImagePreview: React.FC<ImagePreviewProps> = ({ src, onClose }) => {
  const CANVAS_WIDTH = Number(process.env.NEXT_PUBLIC_CANVAS_WIDTH) || 800;
  const CANVAS_HEIGHT = Number(process.env.NEXT_PUBLIC_CANVAS_HEIGHT) || 600;

  return (
    <div 
      className="fixed inset-0 flex items-center justify-center z-50 bg-black/40"
      onClick={onClose}
    >
      <div className="relative max-w-4xl max-h-[80vh] m-4 overflow-hidden rounded-lg shadow-xl">
        <Image
          src={src} 
          alt="Náhled v plné velikosti" 
          className="max-w-full max-h-[80vh] object-contain bg-white p-2 rounded-lg"
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
        />
      </div>
    </div>
  );
};

export default ImagePreview; 