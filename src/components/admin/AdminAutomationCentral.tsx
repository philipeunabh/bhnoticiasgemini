import React, { useState, useEffect } from 'react';
import {
  Radio,
  PlusCircle,
  Play,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Clock,
  Trash2,
  Edit,
  ExternalLink,
  Sparkles,
  Search,
  Filter,
  Check
} from 'lucide-react';
import { Source, ImportJob, Category, Author } from '../../types';
import { api } from '../../lib/api';

interface AdminAutomationCentralProps {
  categories: Category[];
  authors: Author[];
}

export const AdminAutomationCentral: React.FC<AdminAutomationCentralProps> = ({
  categories = [],
  authors = []
}) => {
  const [sources, setSources] = useState<Source[]>([]);
  const [jobs, setJobs] = useState<ImportJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'sources' | 'jobs' | 'new_source'>('sources');
  const [statusFilter, setStatusFilter] = useState('all');

  // New source form state
  const [name, setName] = useState('');
  const [type, setType] = useState<Source['type']>('rss');
  const [url, setUrl] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '');
  const [defaultAuthorId, setDefaultAuthorId] = useState(authors[0]?.id || '');
  const [autoMode, setAutoMode] = useState<Source['auto_mode']>('process_only');
  const [intervalMinutes, setIntervalMinutes] = useState(5);
  const [reqKeywords, setReqKeywords] = useState('Belo Horizonte, BH, Minas Gerais, MG');
  const [excKeywords, setExcKeywords] = useState('patrocinado, publicidade');
  const [editingSourceId, setEditingSourceId] = useState<string | null>(null);

  // Testing source state
  const [testResult, setTestResult] = useState<any | null>(null);
  const [testing, setTesting] = useState(false);
  const [syncingSourceId, setSyncingSourceId] = useState<string | null>(null);
  const [processingJobs, setProcessingJobs] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const loadAll = () => {
    setLoading(true);
    Promise.all([
      api.getSources(),
      api.getImportJobs(statusFilter === 'all' ? undefined : statusFilter, 50)
    ])
      .then(([sourcesRes, jobsRes]) => {
        setSources(sourcesRes.sources);
        setJobs(jobsRes.jobs);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAll();
  }, [statusFilter]);

  const handleSaveSource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !url) return;

    const payload: Partial<Source> = {
      name,
      type,
      url,
      category_id: categoryId,
      default_author_id: defaultAuthorId,
      auto_mode: autoMode,
      interval_minutes: Number(intervalMinutes),
      required_keywords: reqKeywords.split(',').map(k => k.trim()).filter(Boolean),
      excluded_keywords: excKeywords.split(',').map(k => k.trim()).filter(Boolean),
      is_active: true
    };

    try {
      if (editingSourceId) {
        await api.updateSource(editingSourceId, payload);
        setNotification({ type: 'success', message: 'Fonte atualizada com sucesso!' });
      } else {
        await api.createSource(payload);
        setNotification({ type: 'success', message: 'Nova fonte de notícias cadastrada!' });
      }
      resetForm();
      setActiveTab('sources');
      loadAll();
    } catch (err: any) {
      setNotification({ type: 'error', message: err.message || 'Erro ao salvar fonte.' });
    }
  };

  const resetForm = () => {
    setName('');
    setUrl('');
    setType('rss');
    setEditingSourceId(null);
    setReqKeywords('Belo Horizonte, BH, Minas Gerais, MG');
    setExcKeywords('patrocinado, publicidade');
  };

  const handleEditSource = (s: Source) => {
    setEditingSourceId(s.id);
    setName(s.name);
    setType(s.type);
    setUrl(s.url);
    setCategoryId(s.category_id);
    setDefaultAuthorId(s.default_author_id);
    setAutoMode(s.auto_mode);
    setIntervalMinutes(s.interval_minutes);
    setReqKeywords(s.required_keywords.join(', '));
    setExcKeywords(s.excluded_keywords.join(', '));
    setActiveTab('new_source');
  };

  const handleDeleteSource = async (id: string, sourceName: string) => {
    if (!window.confirm(`Deseja remover a fonte "${sourceName}"?`)) return;
    try {
      await api.deleteSource(id);
      loadAll();
    } catch (err: any) {
      alert(err.message || 'Erro ao remover fonte.');
    }
  };

  const handleTestSource = async (id: string) => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await api.testSource(id);
      setTestResult(res);
    } catch (err: any) {
      setTestResult({ success: false, error: err.message });
    } finally {
      setTesting(false);
    }
  };

  const handleSyncNow = async (id: string, count: number = 20) => {
    setSyncingSourceId(id);
    setNotification(null);
    try {
      const res = await api.syncSource(id, count);
      setNotification({
        type: 'success',
        message: `Sincronização concluída: ${res.sync.fetched} itens coletados, ${res.sync.queued} enviados para a fila de IA.`
      });
      loadAll();
    } catch (err: any) {
      setNotification({ type: 'error', message: err.message || 'Erro ao sincronizar fonte.' });
    } finally {
      setSyncingSourceId(null);
    }
  };

  const handleProcessQueue = async () => {
    setProcessingJobs(true);
    setNotification(null);
    try {
      const res = await api.processPendingJobs(10);
      setNotification({
        type: 'success',
        message: `Fila de IA processada: ${res.processed} reportagens transformadas e ${res.published} publicadas.`
      });
      loadAll();
    } catch (err: any) {
      setNotification({ type: 'error', message: err.message || 'Erro ao processar fila.' });
    } finally {
      setProcessingJobs(false);
    }
  };

  const jobBadge = (status: ImportJob['status']) => {
    switch (status) {
      case 'published':
        return <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-sm">PUBLICADA</span>;
      case 'completed':
        return <span className="bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-0.5 rounded-sm">PROCESSADA IA</span>;
      case 'pending':
        return <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-sm">PENDENTE</span>;
      case 'duplicate':
        return <span className="bg-gray-100 text-gray-600 text-[10px] font-bold px-2 py-0.5 rounded-sm">DUPLICADA</span>;
      case 'ignored':
        return <span className="bg-gray-100 text-gray-500 text-[10px] font-bold px-2 py-0.5 rounded-sm">FILTRADA</span>;
      case 'error':
        return <span className="bg-red-100 text-red-800 text-[10px] font-bold px-2 py-0.5 rounded-sm">ERRO</span>;
      default:
        return <span className="bg-gray-100 text-gray-700 text-[10px] font-bold px-2 py-0.5 rounded-sm">{status.toUpperCase()}</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
        <div>
          <div className="flex items-center space-x-2">
            <Radio className="w-5 h-5 text-blue-900" />
            <h1 className="font-brand font-black text-2xl text-gray-900">
              Central de Automação & Importador de Notícias
            </h1>
          </div>
          <p className="text-gray-500 text-xs mt-0.5">
            Sincronização em tempo real de feeds RSS, YouTube e portais parceiros com processamento automático via IA.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleProcessQueue}
            disabled={processingJobs}
            className="flex items-center space-x-1.5 bg-purple-900 hover:bg-purple-800 text-white px-4 py-2 rounded-md font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50 shadow-xs"
          >
            <Sparkles className="w-4 h-4" />
            <span>{processingJobs ? 'Processando IA...' : 'Processar Fila de IA'}</span>
          </button>

          <button
            onClick={() => {
              resetForm();
              setActiveTab('new_source');
            }}
            className="flex items-center space-x-1.5 bg-blue-900 hover:bg-blue-800 text-white px-4 py-2 rounded-md font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer shadow-xs"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Nova Fonte</span>
          </button>
        </div>
      </div>

      {notification && (
        <div
          className={`p-4 rounded-lg text-xs flex items-center justify-between ${
            notification.type === 'success' ? 'bg-emerald-50 border border-emerald-200 text-emerald-900' : 'bg-red-50 border border-red-200 text-red-900'
          }`}
        >
          <div className="flex items-center space-x-2">
            {notification.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-red-600" />}
            <span>{notification.message}</span>
          </div>
          <button onClick={() => setNotification(null)} className="font-bold text-sm">×</button>
        </div>
      )}

      {/* Tabs Bar */}
      <div className="flex border-b border-gray-200 bg-white px-4 rounded-t-xl">
        <button
          onClick={() => setActiveTab('sources')}
          className={`py-3 px-4 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors cursor-pointer ${
            activeTab === 'sources' ? 'border-blue-900 text-blue-900' : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Fontes Monitoradas ({sources.length})
        </button>

        <button
          onClick={() => setActiveTab('jobs')}
          className={`py-3 px-4 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors cursor-pointer ${
            activeTab === 'jobs' ? 'border-blue-900 text-blue-900' : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Fila de Importação & Jobs ({jobs.length})
        </button>

        <button
          onClick={() => setActiveTab('new_source')}
          className={`py-3 px-4 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors cursor-pointer ${
            activeTab === 'new_source' ? 'border-blue-900 text-blue-900' : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          {editingSourceId ? 'Editar Fonte' : 'Cadastrar Fonte'}
        </button>
      </div>

      {/* TAB 1: SOURCES LIST */}
      {activeTab === 'sources' && (
        <div className="bg-white rounded-b-xl border border-gray-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 font-bold uppercase tracking-wider">
                <tr>
                  <th className="p-3.5">Nome da Fonte</th>
                  <th className="p-3.5">Tipo</th>
                  <th className="p-3.5">Modo Automático</th>
                  <th className="p-3.5">Filtro de Palavras</th>
                  <th className="p-3.5">Total Coletado</th>
                  <th className="p-3.5 text-right">Ações & Disparos</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-gray-700">
                {sources.map(source => (
                  <tr key={source.id} className="hover:bg-gray-50/80">
                    <td className="p-3.5 min-w-[220px]">
                      <div className="font-bold text-gray-900 text-sm">{source.name}</div>
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] text-blue-700 hover:underline flex items-center space-x-1 font-mono truncate max-w-xs mt-0.5"
                      >
                        <span className="truncate">{source.url}</span>
                        <ExternalLink className="w-3 h-3 flex-shrink-0" />
                      </a>
                    </td>

                    <td className="p-3.5 whitespace-nowrap">
                      <span className="bg-blue-100 text-blue-900 font-bold px-2 py-0.5 rounded-xs uppercase text-[10px]">
                        {source.type}
                      </span>
                    </td>

                    <td className="p-3.5 whitespace-nowrap">
                      {source.auto_mode === 'auto_publish' ? (
                        <span className="text-emerald-700 font-bold text-[11px]">Auto-Publicação Direta</span>
                      ) : (
                        <span className="text-blue-800 font-medium text-[11px]">Processar com IA & Rascunho</span>
                      )}
                    </td>

                    <td className="p-3.5 max-w-xs truncate text-gray-500">
                      {source.required_keywords.length > 0 ? (
                        <span>Obrigatórias: {source.required_keywords.join(', ')}</span>
                      ) : (
                        <span>Sem filtro de palavras</span>
                      )}
                    </td>

                    <td className="p-3.5 whitespace-nowrap font-mono font-bold text-gray-700">
                      {source.total_imported} matérias
                    </td>

                    <td className="p-3.5 whitespace-nowrap text-right space-x-1.5">
                      <button
                        onClick={() => handleTestSource(source.id)}
                        className="px-2.5 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md font-semibold text-[11px] cursor-pointer"
                        title="Testar Conexão"
                      >
                        Testar
                      </button>

                      <button
                        disabled={syncingSourceId === source.id}
                        onClick={() => handleSyncNow(source.id, 20)}
                        className="px-2.5 py-1 bg-blue-900 hover:bg-blue-800 text-white rounded-md font-bold text-[11px] cursor-pointer disabled:opacity-50"
                        title="Sincronizar 20 matérias agora"
                      >
                        {syncingSourceId === source.id ? 'Importando...' : 'Sincronizar'}
                      </button>

                      <button
                        onClick={() => handleEditSource(source)}
                        className="p-1.5 text-blue-700 hover:bg-blue-50 rounded-md cursor-pointer"
                        title="Editar"
                      >
                        <Edit className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleDeleteSource(source.id, source.name)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-md cursor-pointer"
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
        </div>
      )}

      {/* Test Result Dialog */}
      {testResult && (
        <div className="bg-gray-900 text-white p-5 rounded-xl border border-gray-800 shadow-md">
          <div className="flex items-center justify-between mb-3 border-b border-gray-800 pb-2">
            <h3 className="font-bold text-sm">Resultado do Teste de Conexão</h3>
            <button onClick={() => setTestResult(null)} className="text-gray-400 hover:text-white">✕</button>
          </div>
          {testResult.success ? (
            <div className="text-xs space-y-1.5 text-emerald-400">
              <p>✅ <strong>Feed Validado com Sucesso!</strong></p>
              <p className="text-gray-300">Título do Feed: {testResult.feedTitle}</p>
              <p className="text-gray-300">Total de notícias encontradas no XML: {testResult.itemCount}</p>
              <p className="text-gray-300">Exemplo da primeira notícia: <em>"{testResult.sampleTitle}"</em></p>
            </div>
          ) : (
            <div className="text-xs text-red-400">
              <p>❌ <strong>Falha ao conectar:</strong> {testResult.error}</p>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: IMPORT JOBS QUEUE */}
      {activeTab === 'jobs' && (
        <div className="bg-white rounded-b-xl border border-gray-200 overflow-hidden shadow-xs">
          {/* Status Filter */}
          <div className="p-4 border-b border-gray-200 flex items-center justify-between bg-gray-50 text-xs">
            <div className="flex items-center space-x-2">
              <span className="font-bold text-gray-700">Filtrar Status:</span>
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                className="bg-white border border-gray-300 rounded-md px-2.5 py-1 font-medium"
              >
                <option value="all">Todos os Status</option>
                <option value="pending">Pendente (Aguardando IA)</option>
                <option value="completed">Processado pela IA</option>
                <option value="published">Publicado</option>
                <option value="duplicate">Duplicado</option>
                <option value="ignored">Filtrado por Palavra</option>
              </select>
            </div>

            <button
              onClick={loadAll}
              className="flex items-center space-x-1 text-gray-600 hover:text-blue-900 font-semibold"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Atualizar Fila</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 font-bold uppercase tracking-wider">
                <tr>
                  <th className="p-3.5">Notícia Original</th>
                  <th className="p-3.5">Fonte</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">Modelo IA</th>
                  <th className="p-3.5">Data Coleta</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-gray-700">
                {jobs.map(job => (
                  <tr key={job.id} className="hover:bg-gray-50/80">
                    <td className="p-3.5 min-w-[300px]">
                      <div className="font-semibold text-gray-900 line-clamp-1">{job.original_title}</div>
                      <a
                        href={job.original_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] text-blue-700 hover:underline flex items-center space-x-1 truncate max-w-sm mt-0.5"
                      >
                        <span className="truncate">{job.original_url}</span>
                        <ExternalLink className="w-3 h-3 flex-shrink-0" />
                      </a>
                    </td>

                    <td className="p-3.5 whitespace-nowrap font-medium text-gray-600">
                      {job.source_name}
                    </td>

                    <td className="p-3.5 whitespace-nowrap">
                      {jobBadge(job.status)}
                    </td>

                    <td className="p-3.5 whitespace-nowrap font-mono text-[11px] text-gray-500">
                      {job.ai_model || 'gemini-2.5-flash'}
                    </td>

                    <td className="p-3.5 whitespace-nowrap text-gray-500">
                      {new Date(job.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })} • {new Date(job.created_at).toLocaleDateString('pt-BR')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: NEW / EDIT SOURCE FORM */}
      {activeTab === 'new_source' && (
        <form onSubmit={handleSaveSource} className="bg-white p-6 rounded-b-xl border border-gray-200 shadow-xs space-y-4 max-w-3xl">
          <h2 className="font-brand font-bold text-lg text-gray-900 border-b border-gray-100 pb-2">
            {editingSourceId ? 'Editar Fonte de Notícias' : 'Cadastrar Nova Fonte de Notícias'}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Nome da Fonte *</label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Ex: PBH Notícias / Agência Brasil"
                className="w-full bg-gray-50 border border-gray-300 rounded-md px-3.5 py-2 text-sm focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Tipo da Fonte *</label>
              <select
                value={type}
                onChange={e => setType(e.target.value as any)}
                className="w-full bg-gray-50 border border-gray-300 rounded-md px-3.5 py-2 text-sm focus:outline-hidden"
              >
                <option value="rss">Feed RSS / Atom (XML)</option>
                <option value="youtube">Canal do YouTube (Vídeos)</option>
                <option value="api">API REST (JSON)</option>
                <option value="site">Scraper de Portal</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">URL do Feed ou Canal *</label>
            <input
              type="url"
              required
              value={url}
              onChange={e => setUrl(e.target.value)}
              placeholder="https://exemplo.com/rss.xml"
              className="w-full bg-gray-50 border border-gray-300 rounded-md px-3.5 py-2 text-sm font-mono focus:outline-hidden"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Editoria Padrão</label>
              <select
                value={categoryId}
                onChange={e => setCategoryId(e.target.value)}
                className="w-full bg-gray-50 border border-gray-300 rounded-md px-3.5 py-2 text-sm focus:outline-hidden"
              >
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Autor Padrão</label>
              <select
                value={defaultAuthorId}
                onChange={e => setDefaultAuthorId(e.target.value)}
                className="w-full bg-gray-50 border border-gray-300 rounded-md px-3.5 py-2 text-sm focus:outline-hidden"
              >
                {authors.map(a => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Modo de Publicação</label>
              <select
                value={autoMode}
                onChange={e => setAutoMode(e.target.value as any)}
                className="w-full bg-gray-50 border border-gray-300 rounded-md px-3.5 py-2 text-sm focus:outline-hidden font-semibold"
              >
                <option value="process_only">Processar com IA e Salvar como Rascunho/Aprovada</option>
                <option value="auto_publish">Auto-Publicar Imediatamente no Portal</option>
                <option value="draft">Salvar Bruto (Sem IA)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Intervalo de Varredura (Minutos)</label>
              <input
                type="number"
                min={1}
                max={1440}
                value={intervalMinutes}
                onChange={e => setIntervalMinutes(Number(e.target.value))}
                className="w-full bg-gray-50 border border-gray-300 rounded-md px-3.5 py-2 text-sm focus:outline-hidden"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
              Palavras-Chave Obrigatórias (separadas por vírgula)
            </label>
            <input
              type="text"
              value={reqKeywords}
              onChange={e => setReqKeywords(e.target.value)}
              placeholder="Belo Horizonte, BH, Minas Gerais, MG"
              className="w-full bg-gray-50 border border-gray-300 rounded-md px-3.5 py-2 text-sm focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
              Palavras-Chave Excluídas / Bloqueadas (separadas por vírgula)
            </label>
            <input
              type="text"
              value={excKeywords}
              onChange={e => setExcKeywords(e.target.value)}
              placeholder="patrocinado, publicidade, anúncio"
              className="w-full bg-gray-50 border border-gray-300 rounded-md px-3.5 py-2 text-sm focus:outline-hidden"
            />
          </div>

          <div className="flex items-center space-x-3 pt-4 border-t border-gray-200">
            <button
              type="submit"
              className="bg-blue-900 hover:bg-blue-800 text-white font-bold text-xs uppercase tracking-wider px-6 py-2.5 rounded-md transition-colors cursor-pointer shadow-xs"
            >
              {editingSourceId ? 'Atualizar Fonte' : 'Salvar Fonte de Notícias'}
            </button>

            <button
              type="button"
              onClick={() => {
                resetForm();
                setActiveTab('sources');
              }}
              className="px-4 py-2.5 border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 rounded-md text-xs font-semibold"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
