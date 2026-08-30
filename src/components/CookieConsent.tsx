import React, { useState, useEffect } from 'react';
import { ShieldCheck, Check } from 'lucide-react';

interface CookieConsentProps {
  onOpenPrivacy: () => void;
}

export const CookieConsent: React.FC<CookieConsentProps> = ({ onOpenPrivacy }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const accepted = localStorage.getItem('bh_noticias_cookies_accepted');
    if (!accepted) {
      setVisible(true);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('bh_noticias_cookies_accepted', 'true');
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-0 inset-x-0 z-50 p-4 bg-gray-950/95 border-t-2 border-blue-900 text-white shadow-2xl backdrop-blur-sm">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs md:text-sm">
        <div className="flex items-center space-x-3">
          <ShieldCheck className="w-6 h-6 text-blue-400 flex-shrink-0" />
          <p className="text-gray-300">
            Utilizamos cookies essenciais e tecnologias semelhantes para aprimorar sua experiência de navegação e personalizar conteúdos, de acordo com a nossa{' '}
            <button
              onClick={onOpenPrivacy}
              className="text-blue-400 hover:underline font-semibold"
            >
              Política de Privacidade (LGPD)
            </button>.
          </p>
        </div>

        <div className="flex items-center space-x-3 flex-shrink-0">
          <button
            onClick={handleAccept}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-5 py-2 rounded-md text-xs uppercase tracking-wider transition-colors cursor-pointer flex items-center space-x-1.5"
          >
            <Check className="w-4 h-4" />
            <span>Aceitar e Prosseguir</span>
          </button>
        </div>
      </div>
    </div>
  );
};
