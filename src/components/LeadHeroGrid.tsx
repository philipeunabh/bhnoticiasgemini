import React from 'react';
import { Clock, Eye, Sparkles, TrendingUp } from 'lucide-react';
import { Article } from '../types';

interface LeadHeroGridProps {
  articles?: Article[];
  leadArticle?: Article | null;
  secondaryArticles?: Article[];
  onSelectArticle?: (article: Article) => void;
  onArticleClick?: (article: Article) => void;
  onCategoryClick?: (slug: string) => void;
}

function timeAgo(dateString: string): string {
  try {
    const diffMs = Date.now() - new Date(dateString).getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'Agora mesmo';
    if (diffMins < 60) return `Há ${diffMins} min`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `Há ${diffHours}h`;
    const diffDays = Math.floor(diffHours / 24);
    return `Há ${diffDays}d`;
  } catch {
    return '';
  }
}

export const LeadHeroGrid: React.FC<LeadHeroGridProps> = ({
  articles = [],
  leadArticle,
  secondaryArticles,
  onSelectArticle,
  onArticleClick,
  onCategoryClick
}) => {
  const handleArticleClick = (art: Article) => {
    if (onArticleClick) onArticleClick(art);
    else if (onSelectArticle) onSelectArticle(art);
  };

  const handleCatClick = (e: React.MouseEvent, slug: string) => {
    e.stopPropagation();
    if (onCategoryClick) onCategoryClick(slug);
  };

  const allArticles = articles && articles.length > 0
    ? articles
    : (leadArticle ? [leadArticle, ...(secondaryArticles || [])] : []);

  const currentLead = leadArticle || (allArticles.length > 0 ? (allArticles.find(a => a.is_lead) || allArticles[0]) : null);
  
  if (!currentLead) return null;

  const currentSecondaries = secondaryArticles && secondaryArticles.length > 0
    ? secondaryArticles
    : allArticles.filter(a => a.id !== currentLead.id).slice(0, 4);

  return (
    <section className="w-full my-4 md:my-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Lead Story (7 cols) */}
        <div className="lg:col-span-7 flex flex-col">
          <div
            onClick={() => handleArticleClick(currentLead)}
            className="group cursor-pointer bg-white rounded-lg border border-gray-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col h-full"
          >
            <div className="relative aspect-16/10 overflow-hidden bg-gray-100">
              <img
                src={currentLead.featured_image}
                alt={currentLead.title}
                className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/20 to-transparent" />
              
              <div className="absolute top-3 left-3 flex items-center space-x-2">
                {currentLead.category && (
                  <span
                    onClick={(e) => handleCatClick(e, currentLead.category!.slug)}
                    className="text-white text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-sm shadow-sm cursor-pointer hover:opacity-90"
                    style={{ backgroundColor: currentLead.category.color || '#1e3a8a' }}
                  >
                    {currentLead.category.name}
                  </span>
                )}
                {currentLead.is_breaking && (
                  <span className="bg-red-600 text-white text-xs font-bold uppercase tracking-wider px-2 py-1 rounded-sm animate-pulse">
                    Urgente
                  </span>
                )}
              </div>

              <div className="absolute bottom-3 left-3 right-3 text-white hidden sm:block">
                <div className="flex items-center space-x-3 text-xs text-gray-200 font-medium">
                  <span className="flex items-center space-x-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{timeAgo(currentLead.published_at)}</span>
                  </span>
                  <span>•</span>
                  <span>{currentLead.read_time_minutes || 3} min de leitura</span>
                </div>
              </div>
            </div>

            <div className="p-4 md:p-6 flex-1 flex flex-col justify-between">
              <div>
                <h1 className="font-serif-headline font-bold text-2xl sm:text-3xl md:text-3xl text-gray-900 group-hover:text-blue-900 transition-colors leading-tight mb-2.5">
                  {currentLead.title}
                </h1>
                {currentLead.subtitle && (
                  <p className="text-gray-600 text-sm md:text-base leading-relaxed line-clamp-3 mb-4">
                    {currentLead.subtitle}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                <span className="font-medium text-gray-700">
                  Por {currentLead.author?.name || 'Redação BH Notícias'}
                </span>
                <div className="flex items-center space-x-1 text-gray-400">
                  <Eye className="w-3.5 h-3.5" />
                  <span>{(currentLead.views_count || 0).toLocaleString()} visualizações</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Secondary Stories Grid (5 cols) */}
        <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
          {currentSecondaries.map((art) => (
            <div
              key={art.id}
              onClick={() => handleArticleClick(art)}
              className="group cursor-pointer bg-white rounded-lg border border-gray-200 p-3 hover:border-gray-300 hover:shadow-xs transition-all flex gap-3.5 items-start"
            >
              <div className="w-28 sm:w-32 h-22 sm:h-24 rounded-md overflow-hidden bg-gray-100 flex-shrink-0 relative">
                <img
                  src={art.featured_image}
                  alt={art.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  referrerPolicy="no-referrer"
                />
                {art.category && (
                  <span
                    onClick={(e) => handleCatClick(e, art.category!.slug)}
                    className="absolute top-1 left-1 text-[9px] font-bold uppercase text-white px-1.5 py-0.5 rounded-xs hover:opacity-90"
                    style={{ backgroundColor: art.category.color || '#1e3a8a' }}
                  >
                    {art.category.name}
                  </span>
                )}
              </div>

              <div className="flex-1 flex flex-col justify-between h-full min-w-0">
                <h2 className="font-sans-title font-bold text-sm sm:text-base text-gray-900 group-hover:text-blue-900 transition-colors line-clamp-2 leading-snug">
                  {art.title}
                </h2>
                <div className="flex items-center space-x-2 text-[11px] text-gray-500 mt-2">
                  <span>{timeAgo(art.published_at)}</span>
                  <span>•</span>
                  <span>{art.read_time_minutes || 2} min</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
