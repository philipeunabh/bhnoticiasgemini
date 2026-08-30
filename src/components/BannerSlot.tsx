import React from 'react';
import { Banner } from '../types';
import { api } from '../lib/api';

interface BannerSlotProps {
  position: Banner['position'];
  banners?: Banner[];
  className?: string;
}

export const BannerSlot: React.FC<BannerSlotProps> = ({ position, banners = [], className = '' }) => {
  const safeBanners = Array.isArray(banners) ? banners : [];
  const activeBanner = safeBanners.find(b => b.position === position && b.is_active);

  if (!activeBanner) {
    // Default placeholder advertising box (reserved space preventing CLS)
    return (
      <div className={`w-full my-4 flex items-center justify-center bg-gray-100 border border-dashed border-gray-300 rounded-md py-4 text-center text-gray-400 text-xs ${className}`}>
        <div>
          <span className="font-semibold uppercase tracking-wider text-[10px] block mb-1">Publicidade • BH Notícias</span>
          <span className="text-gray-400">Espaço Reservado para Anunciantes</span>
        </div>
      </div>
    );
  }

  const handleClick = () => {
    if (activeBanner.id) {
      api.clickBanner(activeBanner.id).catch(() => {});
    }
  };

  if (activeBanner.is_adsense && activeBanner.script_code) {
    return (
      <div className={`w-full my-4 flex flex-col items-center justify-center ${className}`}>
        <span className="text-[10px] uppercase text-gray-400 font-semibold tracking-wider mb-1">Publicidade</span>
        <div dangerouslySetInnerHTML={{ __html: activeBanner.script_code }} />
      </div>
    );
  }

  if (activeBanner.image_url) {
    return (
      <div className={`w-full my-4 flex flex-col items-center justify-center ${className}`}>
        <span className="text-[9px] uppercase text-gray-400 font-semibold tracking-wider mb-1">Publicidade</span>
        <a
          href={activeBanner.target_url || '#'}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleClick}
          className="block w-full max-w-5xl rounded-lg overflow-hidden border border-gray-200 shadow-2xs hover:opacity-95 transition-opacity"
        >
          <img
            src={activeBanner.image_url}
            alt={activeBanner.name}
            className="w-full h-auto max-h-32 md:max-h-40 object-cover"
            referrerPolicy="no-referrer"
          />
        </a>
      </div>
    );
  }

  return null;
};
