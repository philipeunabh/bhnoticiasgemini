import React from 'react';
import { TrendingUp, Flame, Eye } from 'lucide-react';
import { Article } from '../types';

interface RankingSidebarProps {
  articles?: Article[];
  onSelectArticle?: (article: Article) => void;
  onArticleClick?: (article: Article) => void;
}

export const RankingSidebar: React.FC<RankingSidebarProps> = ({
  articles = [],
  onSelectArticle,
  onArticleClick
}) => {
  const safeArticles = Array.isArray(articles) ? articles : [];
  // Sort by views
  const mostRead = [...safeArticles]
    .filter(a => a && a.title)
    .sort((a, b) => (b.views_count || 0) - (a.views_count || 0))
    .slice(0, 5);

  const handleClick = (art: Article) => {
    if (onArticleClick) onArticleClick(art);
    else if (onSelectArticle) onSelectArticle(art);
  };

  if (mostRead.length === 0) return null;

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 md:p-5 shadow-xs">
      <div className="flex items-center space-x-2 border-b border-gray-200 pb-3 mb-4">
        <TrendingUp className="w-5 h-5 text-amber-600" />
        <h3 className="font-brand font-extrabold text-lg text-gray-900 tracking-tight">
          Mais Lidas da Semana
        </h3>
      </div>

      <div className="space-y-4">
        {mostRead.map((art, idx) => (
          <div
            key={art.id}
            onClick={() => handleClick(art)}
            className="group cursor-pointer flex items-start space-x-3 pb-3 border-b border-gray-100 last:border-0 last:pb-0"
          >
            <span
              className={`w-7 h-7 rounded-full flex items-center justify-center font-brand font-black text-sm flex-shrink-0 ${
                idx === 0
                  ? 'bg-amber-500 text-white'
                  : idx === 1
                  ? 'bg-gray-400 text-white'
                  : idx === 2
                  ? 'bg-amber-700 text-white'
                  : 'bg-gray-100 text-gray-700'
              }`}
            >
              {idx + 1}
            </span>

            <div className="flex-1 min-w-0">
              {art.category && (
                <span
                  className="text-[10px] font-bold uppercase tracking-wider block mb-1"
                  style={{ color: art.category.color || '#1e3a8a' }}
                >
                  {art.category.name}
                </span>
              )}
              <h4 className="font-sans-title font-bold text-xs sm:text-sm text-gray-900 group-hover:text-blue-900 transition-colors line-clamp-2 leading-snug">
                {art.title}
              </h4>
              <div className="flex items-center space-x-2 text-[11px] text-gray-400 mt-1">
                <Eye className="w-3 h-3" />
                <span>{(art.views_count || 0).toLocaleString()} visualizações</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
