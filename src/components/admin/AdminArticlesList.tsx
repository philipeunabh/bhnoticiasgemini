import React, { useState, useEffect } from 'react';
import {
  FileText,
  Search,
  PlusCircle,
  Edit,
  Trash2,
  ExternalLink,
  Eye,
  CheckCircle2,
  Clock,
  Filter,
  RefreshCw
} from 'lucide-react';
import { Article, Category } from '../../types';
import { api } from '../../lib/api';

interface AdminArticlesListProps {
  categories: Category[];
  onNewArticle: () => void;
  onEditArticle: (articleId: string) => void;
  onViewArticle: (slugOrId: string) => void;
}

export const AdminArticlesList: React.FC<AdminArticlesListProps> = ({
  categories = [],
  onNewArticle = () => {},
  onEditArticle = (_articleId: string) => {},
  onViewArticle = (_slugOrId: string) => {}
}) => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const loadArticles = () => {
    setLoading(true);
    api.getArticles({
      search: search || undefined,
      category: selectedCategory || undefined,
      status: selectedStatus === 'all' ? undefined : selectedStatus,
      all_status: selectedStatus === 'all' ? true : undefined,
      page,
      limit: 15
    })
      .then(res => {
        setArticles(res.articles);
        setTotal(res.total);
        setTotalPages(res.totalPages);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadArticles();
  }, [page, selectedCategory, selectedStatus]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    loadArticles();
  };

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Tem certeza que deseja excluir a matéria: "${title}"?`)) return;
    try {
      await api.deleteArticle(id);
      loadArticles();
    } catch (err: any) {
      alert(err.message || 'Erro ao excluir matéria.');
    }
  };

  const statusBadge = (status: Article['status']) => {
    switch (status) {
      case 'published':
        return <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-sm uppercase">Publicada</span>;
      case 'draft':
        return <span className="bg-gray-200 text-gray-800 text-[10px] font-bold px-2 py-0.5 rounded-sm uppercase">Rascunho</span>;
      case 'in_review':
        return <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-sm uppercase">Em Revisão</span>;
      case 'scheduled':
        return <span className="bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-0.5 rounded-sm uppercase">Agendada</span>;
      default:
        return <span className="bg-gray-100 text-gray-600 text-[10px] font-bold px-2 py-0.5 rounded-sm uppercase">{status}</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
        <div>
          <h1 className="font-brand font-black text-2xl text-gray-900">
            Gerenciador de Notícias & Matérias
          </h1>
          <p className="text-gray-500 text-xs mt-0.5">
            Total de {total} reportagens cadastradas no acervo.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={loadArticles}
            className="p-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md transition-colors"
            title="Atualizar lista"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={onNewArticle}
            className="flex items-center space-x-1.5 bg-blue-900 hover:bg-blue-800 text-white px-4 py-2 rounded-md font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer shadow-xs"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Escrever Nova Matéria</span>
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="w-full md:w-80 relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Buscar por título ou tag..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-gray-50 border border-gray-300 rounded-md pl-9 pr-3 py-2 text-xs focus:outline-hidden focus:ring-2 focus:ring-blue-900"
          />
        </form>

        {/* Dropdowns */}
        <div className="w-full md:w-auto flex flex-wrap items-center gap-3">
          {/* Status Tabs */}
          <div className="flex items-center bg-gray-100 p-1 rounded-lg text-xs font-semibold">
            {['all', 'published', 'draft', 'in_review'].map(st => (
              <button
                key={st}
                onClick={() => {
                  setSelectedStatus(st);
                  setPage(1);
                }}
                className={`px-3 py-1 rounded-md transition-colors cursor-pointer ${
                  selectedStatus === st ? 'bg-white text-blue-900 shadow-2xs font-bold' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {st === 'all' ? 'Todas' : st === 'published' ? 'Publicadas' : st === 'draft' ? 'Rascunhos' : 'Em Revisão'}
              </button>
            ))}
          </div>

          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={e => {
              setSelectedCategory(e.target.value);
              setPage(1);
            }}
            className="bg-gray-50 border border-gray-300 rounded-md px-3 py-1.5 text-xs text-gray-700 font-medium focus:outline-hidden"
          >
            <option value="">Todas as Editorias</option>
            {categories.map(c => (
              <option key={c.id} value={c.slug}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Articles Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-xs">
        {loading ? (
          <div className="py-16 text-center text-gray-500">
            <div className="inline-block w-8 h-8 border-3 border-blue-900 border-t-transparent rounded-full animate-spin mb-2" />
            <p className="text-xs font-medium">Carregando notícias...</p>
          </div>
        ) : articles.length === 0 ? (
          <div className="py-16 text-center text-gray-500">
            <FileText className="w-10 h-10 text-gray-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-gray-700">Nenhuma matéria encontrada com os filtros selecionados.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 font-bold uppercase tracking-wider">
                <tr>
                  <th className="p-3.5">Matéria</th>
                  <th className="p-3.5">Editoria</th>
                  <th className="p-3.5">Autor</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">Visualizações</th>
                  <th className="p-3.5">Data</th>
                  <th className="p-3.5 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-gray-700">
                {articles.map(art => (
                  <tr key={art.id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="p-3.5 min-w-[320px]">
                      <div className="flex items-center space-x-3">
                        <div className="w-14 h-10 rounded bg-gray-100 overflow-hidden flex-shrink-0">
                          <img
                            src={art.featured_image}
                            alt={art.title}
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <div className="min-w-0">
                          <span
                            onClick={() => onEditArticle(art.id)}
                            className="font-bold text-gray-900 hover:text-blue-900 cursor-pointer block line-clamp-1 text-xs sm:text-sm"
                          >
                            {art.title}
                          </span>
                          <span className="text-[11px] text-gray-400 truncate block">
                            /{art.slug}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="p-3.5 whitespace-nowrap">
                      {art.category ? (
                        <span
                          className="font-semibold text-[11px] px-2 py-0.5 rounded-xs text-white"
                          style={{ backgroundColor: art.category.color || '#1e3a8a' }}
                        >
                          {art.category.name}
                        </span>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>

                    <td className="p-3.5 whitespace-nowrap font-medium text-gray-600">
                      {art.author?.name || 'Redação'}
                    </td>

                    <td className="p-3.5 whitespace-nowrap">
                      {statusBadge(art.status)}
                    </td>

                    <td className="p-3.5 whitespace-nowrap font-mono text-gray-600">
                      {art.views_count.toLocaleString()}
                    </td>

                    <td className="p-3.5 whitespace-nowrap text-gray-500">
                      {new Date(art.published_at).toLocaleDateString('pt-BR')}
                    </td>

                    <td className="p-3.5 whitespace-nowrap text-right space-x-2">
                      <button
                        onClick={() => onViewArticle(art.slug || art.id)}
                        className="p-1.5 text-gray-500 hover:text-blue-900 rounded-md hover:bg-gray-100 cursor-pointer"
                        title="Ver no Portal"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onEditArticle(art.id)}
                        className="p-1.5 text-blue-700 hover:text-blue-900 rounded-md hover:bg-blue-50 cursor-pointer"
                        title="Editar Matéria"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(art.id, art.title)}
                        className="p-1.5 text-red-600 hover:text-red-800 rounded-md hover:bg-red-50 cursor-pointer"
                        title="Excluir"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Bar */}
        {totalPages > 1 && (
          <div className="p-4 bg-gray-50 border-t border-gray-200 flex items-center justify-between text-xs text-gray-600">
            <span>Página {page} de {totalPages}</span>
            <div className="flex items-center space-x-1">
              <button
                disabled={page <= 1}
                onClick={() => setPage(p => p - 1)}
                className="px-3 py-1 border border-gray-300 rounded-md bg-white hover:bg-gray-100 disabled:opacity-50"
              >
                Anterior
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage(p => p + 1)}
                className="px-3 py-1 border border-gray-300 rounded-md bg-white hover:bg-gray-100 disabled:opacity-50"
              >
                Próxima
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
