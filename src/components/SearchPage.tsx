import React, { useState, useEffect } from 'react';
import { Search, X, Calendar, ArrowLeft, Clock } from 'lucide-react';
import { Article } from '../types';
import { api } from '../lib/api';

interface SearchPageProps {
  initialQuery?: string;
  onBack: () => void;
  onSelectArticle: (article: Article) => void;
}

export const SearchPage: React.FC<SearchPageProps> = ({
  initialQuery = '',
  onBack,
  onSelectArticle
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);

  const performSearch = (searchTerm: string) => {
    if (!searchTerm.trim()) {
      setArticles([]);
      setTotal(0);
      return;
    }

    setLoading(true);
    api.getArticles({ search: searchTerm, limit: 30 })
      .then(res => {
        setArticles(Array.isArray(res.articles) ? res.articles : []);
        setTotal(res.total || 0);
      })
      .catch((err) => {
        console.error(err);
        setArticles([]);
        setTotal(0);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (initialQuery) {
      performSearch(initialQuery);
    }
  }, [initialQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performSearch(query);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 min-h-[60vh]">
      <button
        onClick={onBack}
        className="flex items-center space-x-1.5 text-sm text-gray-600 hover:text-blue-900 font-semibold mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Voltar</span>
      </button>

      {/* Search Input Box */}
      <form onSubmit={handleSubmit} className="mb-8">
        <div className="relative flex items-center">
          <input
            type="text"
            placeholder="Digite o que deseja buscar (ex: Linha 2 do Metrô, PBH, Galo, Vacinação)..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            autoFocus
            className="w-full bg-white border-2 border-blue-900 rounded-lg px-5 py-3.5 pr-28 text-base md:text-lg focus:outline-hidden shadow-xs"
          />
          <button
            type="submit"
            className="absolute right-2 bg-blue-900 hover:bg-blue-800 text-white font-bold px-5 py-2.5 rounded-md text-xs uppercase tracking-wider transition-colors cursor-pointer"
          >
            Buscar
          </button>
        </div>
      </form>

      {/* Results Header */}
      <div className="flex items-center justify-between border-b border-gray-200 pb-3 mb-6">
        <h2 className="font-brand font-bold text-xl text-gray-900">
          Resultados para <span className="text-blue-900">"{query}"</span>
        </h2>
        <span className="text-xs text-gray-500 font-medium">
          {loading ? 'Pesquisando...' : `${total} matérias encontradas`}
        </span>
      </div>

      {/* Results List */}
      {loading ? (
        <div className="py-12 text-center text-gray-500">
          <div className="inline-block w-6 h-6 border-2 border-blue-900 border-t-transparent rounded-full animate-spin mb-2" />
          <p className="text-sm">Buscando notícias no acervo...</p>
        </div>
      ) : articles.length === 0 && query ? (
        <div className="py-12 text-center text-gray-500 bg-gray-50 rounded-lg border border-gray-200 p-8">
          <Search className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <h3 className="font-bold text-gray-800 text-base mb-1">Nenhuma matéria encontrada</h3>
          <p className="text-sm text-gray-500">Tente buscar por termos mais genéricos ou outras palavras-chave.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {articles.map(art => (
            <div
              key={art.id}
              onClick={() => onSelectArticle(art)}
              className="group cursor-pointer bg-white border border-gray-200 rounded-lg p-4 hover:border-blue-900 hover:shadow-xs transition-all flex flex-col sm:flex-row gap-4"
            >
              <div className="w-full sm:w-44 h-32 rounded-md overflow-hidden bg-gray-100 flex-shrink-0">
                <img
                  src={art.featured_image}
                  alt={art.title}
                  className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-300"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="flex-1 flex flex-col justify-between">
                <div>
                  {art.category && (
                    <span
                      className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-xs text-white inline-block mb-1.5"
                      style={{ backgroundColor: art.category.color || '#1e3a8a' }}
                    >
                      {art.category.name}
                    </span>
                  )}
                  <h3 className="font-sans-title font-bold text-base sm:text-lg text-gray-900 group-hover:text-blue-900 transition-colors leading-snug mb-1">
                    {art.title}
                  </h3>
                  {art.subtitle && (
                    <p className="text-gray-600 text-xs sm:text-sm line-clamp-2">
                      {art.subtitle}
                    </p>
                  )}
                </div>
                <div className="flex items-center space-x-3 text-xs text-gray-400 mt-3 pt-2 border-t border-gray-100">
                  <span>{new Date(art.published_at).toLocaleDateString('pt-BR')}</span>
                  <span>•</span>
                  <span>Por {art.author?.name || 'Redação'}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
