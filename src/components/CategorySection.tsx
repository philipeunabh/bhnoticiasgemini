import React from 'react';
import { ArrowRight, Clock } from 'lucide-react';
import { Article, Category } from '../types';

interface CategorySectionProps {
  category?: Category | null;
  articles?: Article[];
  onSelectArticle?: (article: Article) => void;
  onArticleClick?: (article: Article) => void;
  onViewCategory?: (slug: string) => void;
  onCategoryClick?: (slug: string) => void;
  layout?: 'grid' | 'bento' | 'compact';
}

function timeAgo(dateString?: string): string {
  if (!dateString) return '';
  try {
    const diffMs = Date.now() - new Date(dateString).getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'Agora';
    if (diffMins < 60) return `Há ${diffMins} min`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `Há ${diffHours}h`;
    const diffDays = Math.floor(diffHours / 24);
    return `Há ${diffDays}d`;
  } catch {
    return '';
  }
}

export const CategorySection: React.FC<CategorySectionProps> = ({
  category,
  articles = [],
  onSelectArticle,
  onArticleClick,
  onViewCategory,
  onCategoryClick,
  layout = 'grid'
}) => {
  if (!category) return null;
  const safeArticles = Array.isArray(articles) ? articles : [];
  if (safeArticles.length === 0) return null;

  const handleArticleClick = (art: Article) => {
    if (onArticleClick) onArticleClick(art);
    else if (onSelectArticle) onSelectArticle(art);
  };

  const handleCategoryClick = (slug: string) => {
    if (onCategoryClick) onCategoryClick(slug);
    else if (onViewCategory) onViewCategory(slug);
  };

  const mainStory = safeArticles[0];
  const otherStories = safeArticles.slice(1, 4);

  return (
    <section className="my-8">
      {/* Category Section Header */}
      <div className="flex items-center justify-between border-b-2 border-gray-200 pb-2 mb-5">
        <div className="flex items-center space-x-2.5">
          <span
            className="w-3 h-6 rounded-xs"
            style={{ backgroundColor: category.color || '#1e3a8a' }}
          />
          <h2 className="font-brand font-extrabold text-xl md:text-2xl text-gray-900 tracking-tight">
            {category.name}
          </h2>
        </div>

        <button
          onClick={() => handleCategoryClick(category.slug)}
          className="flex items-center space-x-1 text-xs font-bold text-blue-900 hover:text-blue-700 transition-colors uppercase tracking-wider cursor-pointer"
        >
          <span>Ver todas</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Grid Display */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        {/* Main Category Feature (5 or 6 cols) */}
        {mainStory && (
          <div className="md:col-span-6 lg:col-span-5">
            <div
              onClick={() => handleArticleClick(mainStory)}
              className="group cursor-pointer bg-white rounded-lg border border-gray-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col h-full"
            >
              <div className="relative aspect-16/10 overflow-hidden bg-gray-100">
                <img
                  src={mainStory.featured_image}
                  alt={mainStory.title}
                  className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-300"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-serif-headline font-bold text-lg md:text-xl text-gray-900 group-hover:text-blue-900 transition-colors leading-snug mb-2">
                    {mainStory.title}
                  </h3>
                  {mainStory.subtitle && (
                    <p className="text-gray-600 text-xs md:text-sm line-clamp-2 leading-relaxed mb-3">
                      {mainStory.subtitle}
                    </p>
                  )}
                </div>
                <div className="flex items-center justify-between text-[11px] text-gray-400 pt-2 border-t border-gray-100">
                  <span className="font-medium text-gray-600">
                    {mainStory.author?.name || 'Redação'}
                  </span>
                  <span>{timeAgo(mainStory.published_at)}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 3 Side/Bottom items in category */}
        <div className="md:col-span-6 lg:col-span-7 flex flex-col space-y-3.5">
          {otherStories.map(art => (
            <div
              key={art.id}
              onClick={() => handleArticleClick(art)}
              className="group cursor-pointer bg-white rounded-lg border border-gray-200 p-3 hover:border-gray-300 hover:shadow-xs transition-all flex gap-3.5 items-center"
            >
              <div className="w-24 sm:w-28 h-20 rounded-md overflow-hidden bg-gray-100 flex-shrink-0">
                <img
                  src={art.featured_image}
                  alt={art.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-sans-title font-bold text-xs sm:text-sm text-gray-900 group-hover:text-blue-900 transition-colors line-clamp-2 leading-snug">
                  {art.title}
                </h4>
                <div className="flex items-center space-x-2 text-[11px] text-gray-400 mt-1.5">
                  <Clock className="w-3 h-3" />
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
