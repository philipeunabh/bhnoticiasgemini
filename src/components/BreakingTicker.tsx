import React, { useState, useEffect } from 'react';
import { Flame, ChevronRight, Bell } from 'lucide-react';
import { Article } from '../types';

interface BreakingTickerProps {
  articles?: Article[];
  onSelectArticle?: (article: Article) => void;
  onArticleClick?: (article: Article) => void;
}

export const BreakingTicker: React.FC<BreakingTickerProps> = ({
  articles = [],
  onSelectArticle,
  onArticleClick
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const safeArticles = Array.isArray(articles) ? articles : [];
  const displayArticles = safeArticles.filter(a => a.status === 'published' || !a.status).slice(0, 8);

  const handleClick = (art: Article) => {
    if (onArticleClick) onArticleClick(art);
    else if (onSelectArticle) onSelectArticle(art);
  };

  useEffect(() => {
    if (displayArticles.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % displayArticles.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [displayArticles.length]);

  if (displayArticles.length === 0) return null;

  const current = displayArticles[currentIndex] || displayArticles[0];

  return (
    <div className="w-full bg-linear-to-r from-red-600 to-red-700 text-white shadow-xs border-y border-red-800">
      <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-between gap-3 text-xs md:text-sm">
        <div className="flex items-center space-x-2 flex-shrink-0">
          <span className="flex h-2.5 w-2.5 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white"></span>
          </span>
          <div className="flex items-center space-x-1 font-bold uppercase tracking-wider text-white text-[11px] md:text-xs">
            <Flame className="w-3.5 h-3.5" />
            <span>Últimas Notícias:</span>
          </div>
        </div>

        <div
          onClick={() => handleClick(current)}
          className="flex-1 truncate cursor-pointer hover:underline font-medium text-white/95 transition-all flex items-center"
        >
          {current.category && (
            <span className="bg-black/30 text-white/90 text-[10px] px-1.5 py-0.5 rounded-sm mr-2 font-bold uppercase hidden sm:inline-block">
              {current.category.name}
            </span>
          )}
          <span className="truncate">{current.title}</span>
        </div>

        <div className="flex items-center space-x-1 flex-shrink-0 text-white/80 text-[11px]">
          <span className="hidden md:inline font-mono">
            {currentIndex + 1}/{displayArticles.length}
          </span>
          <button
            onClick={() => setCurrentIndex(prev => (prev + 1) % displayArticles.length)}
            className="p-1 hover:bg-red-800 rounded-sm cursor-pointer"
            title="Próxima"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
