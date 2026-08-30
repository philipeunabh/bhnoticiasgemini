import React, { useState, useEffect } from 'react';
import { ArrowLeft, Clock, Eye } from 'lucide-react';
import { Article, Category } from '../types';
import { api } from '../lib/api';

interface CategoryPageProps {
  categorySlug: string;
  categories?: Category[];
  onBack: () => void;
  onSelectArticle: (article: Article) => void;
  onSelectSubcategory?: (subSlug: string) => void;
}

export const CategoryPage: React.FC<CategoryPageProps> = ({
  categorySlug,
  categories = [],
  onBack,
  onSelectArticle
}) => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const safeCategories = Array.isArray(categories) ? categories : [];
  const currentCategory = safeCategories.find(c => c.slug === categorySlug);

  useEffect(() => {
    setLoading(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    api.getArticles({ category: categorySlug, limit: 24 })
      .then(res => {
        setArticles(Array.isArray(res.articles) ? res.articles : []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [categorySlug]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Category Banner Header */}
      <div
        className="rounded-xl p-6 md:p-8 text-white mb-8 shadow-sm flex flex-col justify-between relative overflow-hidden"
        style={{ backgroundColor: currentCategory?.color || '#1e3a8a' }}
      >
        <div className="relative z-10">
          <button
            onClick={onBack}
            className="inline-flex items-center space-x-1 text-white/80 hover:text-white text-xs font-semibold uppercase tracking-wider mb-4 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Voltar para o Início</span>
          </button>
          <h1 className="font-brand font-black text-3xl sm:text-4xl md:text-5xl tracking-tight mb-2">
            {currentCategory?.name || categorySlug.toUpperCase()}
          </h1>
          <p className="text-white/90 text-sm sm:text-base max-w-2xl leading-relaxed">
            {currentCategory?.description || `Acompanhe todas as principais notícias, análises e coberturas de ${currentCategory?.name || categorySlug} em Belo Horizonte e Minas Gerais.`}
          </p>
        </div>
        <div className="absolute right-0 bottom-0 opacity-10 font-brand font-black text-9xl select-none pointer-events-none transform translate-x-10 translate-y-10">
          BH
        </div>
      </div>

      {/* Articles Feed */}
      {loading ? (
        <div className="py-16 text-center text-gray-500">
          <div className="inline-block w-8 h-8 border-3 border-blue-900 border-t-transparent rounded-full animate-spin mb-3" />
          <p className="font-medium">Carregando notícias da editoria...</p>
        </div>
      ) : articles.length === 0 ? (
        <div className="text-center py-16 bg-gray-50 border border-gray-200 rounded-xl p-8">
          <p className="text-gray-600 font-medium mb-2">Nenhuma matéria publicada nesta editoria ainda.</p>
          <p className="text-xs text-gray-400">Novas matérias e atualizações são sincronizadas automaticamente pelo nosso robô editorial.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {articles.map(art => (
            <div
              key={art.id}
              onClick={() => onSelectArticle(art)}
              className="group cursor-pointer bg-white border border-gray-200 rounded-lg overflow-hidden shadow-2xs hover:shadow-md hover:border-blue-900 transition-all flex flex-col justify-between"
            >
              <div className="aspect-16/10 bg-gray-100 overflow-hidden relative">
                <img
                  src={art.featured_image}
                  alt={art.title}
                  className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-300"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-serif-headline font-bold text-base md:text-lg text-gray-900 group-hover:text-blue-900 transition-colors leading-snug mb-2">
                    {art.title}
                  </h3>
                  {art.subtitle && (
                    <p className="text-gray-600 text-xs sm:text-sm line-clamp-2 leading-relaxed mb-3">
                      {art.subtitle}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400">
                  <span>{new Date(art.published_at).toLocaleDateString('pt-BR')}</span>
                  <div className="flex items-center space-x-1">
                    <Eye className="w-3 h-3" />
                    <span>{art.views_count.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
