import React, { useState } from 'react';
import fallbackMyLogo from '../assets/images/metany_my_logo_1796438416962.jpg';

interface MetaNyLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<MetaNyLogoProps['size']>, string> = {
  xs: 'w-7 h-7',
  sm: 'w-9 h-9',
  md: 'w-10 h-10',
  lg: 'w-12 h-12',
  xl: 'w-16 h-16',
};

export const MetaNyLogo: React.FC<MetaNyLogoProps> = ({
  size = 'md',
  className = '',
}) => {
  const [imgSrc, setImgSrc] = useState<string>('/logo-my.png');

  return (
    <img
      src={imgSrc}
      alt="Meta.Ny M.y Logo"
      referrerPolicy="no-referrer"
      onError={() => {
        if (imgSrc !== fallbackMyLogo) {
          setImgSrc(fallbackMyLogo);
        }
      }}
      className={`${SIZE_CLASSES[size]} rounded-full object-cover object-center shrink-0 select-none shadow-md shadow-purple-900/30 ${className}`}
    />
  );
};
