import React, { useState, useEffect } from 'react';
import {
  FileText,
  Eye,
  Radio,
  Sparkles,
  Users,
  Mail,
  TrendingUp,
  ArrowUpRight,
  RefreshCw,
  PlusCircle,
  CheckCircle2,
  AlertCircle,
  Vote
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { api } from '../../lib/api';

interface AdminDashboardHomeProps {
  onNavigate?: (tab: string) => void;
  onEditArticle?: (articleId: string) => void;
  onNewArticle?: () => void;
  onViewArticles?: () => void;
  onViewAutomation?: () => void;
  onViewAI?: () => void;
}

export const AdminDashboardHome: React.FC<AdminDashboardHomeProps> = ({
  onNavigate = (_tab?: string) => {},
  onEditArticle = (_articleId?: string) => {},
  onNewArticle,
  onViewArticles,
  onViewAutomation,
  onViewAI
}) => {
  const [data, setData] = useState<{
    metrics: any;
    viewsByDay: any[];
    categoryStats: any[];
    topArticles: any[];
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  const loadData = () => {
    setLoading(true);
    api.getAnalytics()
      .then(res => setData(res))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSyncAll = async () => {
    setSyncing(true);
    setSyncMessage(null);
    try {
      const res = await api.processPendingJobs(10);
      setSyncMessage(`Processamento concluído: ${res.processed} itens processados, ${res.published} novas matérias publicadas.`);
      loadData();
    } catch (err: any) {
      setSyncMessage(err.message || 'Erro durante a sincronização.');
    } finally {
      setSyncing(false);
    }
  };

  if (loading || !data) {
    return (
      <div className="py-24 text-center text-gray-500">
        <div className="inline-block w-8 h-8 border-3 border-blue-900 border-t-transparent rounded-full animate-spin mb-3" />
        <p className="font-semibold text-sm">Carregando métricas e relatórios do portal...</p>
      </div>
    );
  }

  const { metrics, viewsByDay, categoryStats, topArticles } = data;

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
        <div>
          <h1 className="font-brand font-black text-2xl text-gray-900">
            Painel de Controle Editorial
          </h1>
          <p className="text-gray-500 text-xs mt-0.5">
            Monitoramento em tempo real do portal BH Notícias e automação jornalística.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleSyncAll}
            disabled={syncing}
            className="flex items-center space-x-1.5 bg-gray-100 hover:bg-gray-200 text-gray-800 px-3.5 py-2 rounded-md font-semibold text-xs transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
            <span>{syncing ? 'Sincronizando...' : 'Executar Robô de Notícias'}</span>
          </button>

          <button
            onClick={() => onNewArticle ? onNewArticle() : onNavigate('new_article')}
            className="flex items-center space-x-1.5 bg-blue-900 hover:bg-blue-800 text-white px-4 py-2 rounded-md font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer shadow-xs"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Nova Matéria (+IA)</span>
          </button>
        </div>
      </div>

      {syncMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-900 text-xs flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{syncMessage}</span>
          </div>
          <button onClick={() => setSyncMessage(null)} className="text-emerald-700 font-bold">×</button>
        </div>
      )}

      {/* KPI Cards (6 items) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
          <div className="flex items-center justify-between text-gray-500 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Publicadas</span>
            <FileText className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-gray-900">{metrics.publishedArticles}</div>
          <span className="text-[10px] text-gray-400">Total no acervo</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
          <div className="flex items-center justify-between text-gray-500 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Leituras</span>
            <Eye className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-gray-900">{metrics.totalViews.toLocaleString()}</div>
          <span className="text-[10px] text-emerald-600 font-semibold">+18% esta semana</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
          <div className="flex items-center justify-between text-gray-500 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Fontes RSS</span>
            <Radio className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-black text-gray-900">{metrics.activeSources}</div>
          <span className="text-[10px] text-amber-600 font-semibold">Monitoramento ativo</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
          <div className="flex items-center justify-between text-gray-500 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Fila IA</span>
            <Sparkles className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-black text-gray-900">{metrics.pendingJobs}</div>
          <span className="text-[10px] text-purple-600 font-semibold">Aguardando IA</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
          <div className="flex items-center justify-between text-gray-500 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Newsletter</span>
            <Mail className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-black text-gray-900">{metrics.totalSubscribers}</div>
          <span className="text-[10px] text-gray-400">Assinantes diários</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
          <div className="flex items-center justify-between text-gray-500 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Redação</span>
            <Users className="w-4 h-4 text-gray-600" />
          </div>
          <div className="text-2xl font-black text-gray-900">{metrics.totalUsers}</div>
          <span className="text-[10px] text-gray-400">Jornalistas & editores</span>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Views over time (7 cols) */}
        <div className="lg:col-span-7 bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-brand font-bold text-base text-gray-900">
              Audiência & Visualizações (Últimos 7 Dias)
            </h3>
            <span className="text-xs text-gray-400 font-medium">Atualizado em tempo real</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={viewsByDay}>
                <defs>
                  <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1e3a8a" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#1e3a8a" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip />
                <Area type="monotone" dataKey="visualizacoes" stroke="#1e3a8a" fillOpacity={1} fill="url(#colorViews)" name="Visualizações" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Categories breakdown (5 cols) */}
        <div className="lg:col-span-5 bg-white p-5 rounded-xl border border-gray-200 shadow-xs flex flex-col justify-between">
          <h3 className="font-brand font-bold text-base text-gray-900 mb-4">
            Matérias por Editoria
          </h3>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} />
                <YAxis stroke="#94a3b8" fontSize={10} />
                <Tooltip />
                <Bar dataKey="count" fill="#1e3a8a" radius={[4, 4, 0, 0]} name="Matérias" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="pt-3 border-t border-gray-100 flex flex-wrap gap-2 text-[11px] text-gray-500">
            {categoryStats.slice(0, 5).map(cat => (
              <span key={cat.name} className="flex items-center space-x-1 bg-gray-50 px-2 py-0.5 rounded-sm">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: cat.color || '#1e3a8a' }} />
                <span>{cat.name}: {cat.count}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Top Read Stories + Quick Shortcuts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Top 5 Stories (7 cols) */}
        <div className="lg:col-span-7 bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-brand font-bold text-base text-gray-900 flex items-center space-x-2">
              <TrendingUp className="w-4 h-4 text-amber-600" />
              <span>Matérias Mais Lidas do Portal</span>
            </h3>
            <button
              onClick={() => onViewArticles ? onViewArticles() : onNavigate('articles')}
              className="text-xs font-semibold text-blue-900 hover:underline"
            >
              Ver todas
            </button>
          </div>

          <div className="space-y-3">
            {topArticles.map((art, idx) => (
              <div
                key={art.id}
                onClick={() => onEditArticle ? onEditArticle(art.id) : onNavigate('new_article')}
                className="group cursor-pointer p-2.5 hover:bg-gray-50 rounded-lg flex items-center justify-between gap-3 border-b border-gray-100 last:border-0"
              >
                <div className="flex items-center space-x-3 min-w-0">
                  <span className="font-brand font-black text-sm text-gray-400 group-hover:text-blue-900 w-5">
                    #{idx + 1}
                  </span>
                  <div className="min-w-0">
                    <h4 className="font-sans font-semibold text-xs text-gray-900 truncate group-hover:text-blue-900">
                      {art.title}
                    </h4>
                    <span className="text-[10px] text-gray-400">{art.category}</span>
                  </div>
                </div>
                <div className="flex items-center space-x-1 text-xs font-mono text-gray-600 font-semibold flex-shrink-0">
                  <Eye className="w-3.5 h-3.5 text-gray-400" />
                  <span>{art.views.toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Editorial Shortcuts (5 cols) */}
        <div className="lg:col-span-5 bg-white p-5 rounded-xl border border-gray-200 shadow-xs flex flex-col justify-between">
          <h3 className="font-brand font-bold text-base text-gray-900 mb-3">
            Atalhos Editoriais
          </h3>

          <div className="space-y-2.5">
            <button
              onClick={() => onNavigate('elections')}
              className="w-full flex items-center justify-between p-3 bg-gradient-to-r from-purple-50 to-indigo-50 hover:from-purple-100 hover:to-indigo-100 border border-purple-200 rounded-lg text-left transition-colors cursor-pointer group"
            >
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-md bg-purple-600 text-white flex items-center justify-center font-bold shadow-xs">
                  <Vote className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-xs text-purple-950 group-hover:text-purple-900 flex items-center space-x-1.5">
                    <span>Eleições 2026 • Radar & IA</span>
                    <span className="bg-purple-600 text-white text-[10px] px-1.5 py-0.2 rounded-full font-bold">2026</span>
                  </span>
                  <span className="text-[11px] text-purple-700">
                    Gerar matérias de Bolsonaro, Flávio, Lula e importar vídeos
                  </span>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-purple-600 group-hover:translate-x-0.5 transition-transform" />
            </button>

            <button
              onClick={() => onViewAutomation ? onViewAutomation() : onNavigate('automation')}
              className="w-full flex items-center justify-between p-3 bg-gray-50 hover:bg-blue-50 border border-gray-200 rounded-lg text-left transition-colors cursor-pointer group"
            >
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-md bg-blue-100 text-blue-900 flex items-center justify-center font-bold">
                  <Radio className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-xs text-gray-900 group-hover:text-blue-900 block">
                    Central de Automação & RSS
                  </span>
                  <span className="text-[11px] text-gray-500">
                    Gerenciar feeds, disparos e filtros de palavras
                  </span>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-gray-400 group-hover:text-blue-900" />
            </button>

            <button
              onClick={() => onViewAI ? onViewAI() : onNavigate('ai_central')}
              className="w-full flex items-center justify-between p-3 bg-gray-50 hover:bg-purple-50 border border-gray-200 rounded-lg text-left transition-colors cursor-pointer group"
            >
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-md bg-purple-100 text-purple-900 flex items-center justify-center font-bold">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-xs text-gray-900 group-hover:text-purple-900 block">
                    Central de Inteligência Artificial
                  </span>
                  <span className="text-[11px] text-gray-500">
                    Configurar Gemini, prompts e chaves
                  </span>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-gray-400 group-hover:text-purple-900" />
            </button>

            <button
              onClick={() => onNavigate('comments')}
              className="w-full flex items-center justify-between p-3 bg-gray-50 hover:bg-emerald-50 border border-gray-200 rounded-lg text-left transition-colors cursor-pointer group"
            >
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-md bg-emerald-100 text-emerald-900 flex items-center justify-center font-bold">
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-xs text-gray-900 group-hover:text-emerald-900 block">
                    Moderação de Comentários
                  </span>
                  <span className="text-[11px] text-gray-500">
                    Aprovar ou filtrar opiniões de leitores
                  </span>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-gray-400 group-hover:text-emerald-900" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
