import React, { useState, useEffect } from 'react';
import {
  Vote,
  Sparkles,
  Search,
  PlusCircle,
  Film,
  BarChart3,
  TrendingUp,
  FileText,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  RefreshCw,
  Eye,
  Check,
  Send,
  Layers,
  Share2,
  Calendar,
  User,
  Sliders,
  Play,
  ArrowRight,
  Download,
  Flame,
  ShieldCheck,
  Cpu,
  Users,
  MapPin,
  Tag,
  Building,
  Trash2,
  Edit3,
  Award,
  Video as VideoIcon
} from 'lucide-react';
import {
  ElectionCandidateProfile,
  ElectionRadarItem,
  ElectionVideoItem,
  ElectionPollResult,
  Article,
  Video
} from '../../types';
import { api } from '../../lib/api';
import { ElectionD3PollsVisualizer } from './ElectionD3PollsVisualizer';

interface AdminElectionsManagerProps {
  onNavigateToArticle?: (id: string) => void;
  onViewPortalArticle?: (slug: string) => void;
}

export const AdminElectionsManager: React.FC<AdminElectionsManagerProps> = ({
  onNavigateToArticle,
  onViewPortalArticle
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'radar' | 'candidates' | 'generator' | 'videos' | 'polls' | 'articles'>('radar');
  const [selectedCandidate, setSelectedCandidate] = useState<string>('todos');
  const [selectedOfficeType, setSelectedOfficeType] = useState<string>('todos');
  const [selectedState, setSelectedState] = useState<string>('todos');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Data state
  const [candidates, setCandidates] = useState<ElectionCandidateProfile[]>([]);
  const [allCandidatesList, setAllCandidatesList] = useState<ElectionCandidateProfile[]>([]);
  const [radarItems, setRadarItems] = useState<ElectionRadarItem[]>([]);
  const [videos, setVideos] = useState<ElectionVideoItem[]>([]);
  const [polls, setPolls] = useState<ElectionPollResult[]>([]);
  const [electionsArticles, setElectionsArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Candidate Search & Form State
  const [isLiveAISearching, setIsLiveAISearching] = useState(false);
  const [aiSearchQuery, setAiSearchQuery] = useState('');
  const [aiSearchResults, setAiSearchResults] = useState<ElectionCandidateProfile[]>([]);
  const [showCandidateModal, setShowCandidateModal] = useState(false);
  const [candidateFormData, setCandidateFormData] = useState<Partial<ElectionCandidateProfile>>({
    name: '',
    popular_name: '',
    party: 'PL',
    current_role: 'Deputado Federal',
    target_office: 'Câmara dos Deputados (MG)',
    office_type: 'deputado_federal_mg',
    state: 'MG',
    coalition_summary: 'Liderança política atuante na bancada de Minas Gerais.',
    polling_average: 0,
    political_alignment: 'Centro-Direita',
    electoral_base: 'Belo Horizonte e Região Metropolitana',
    key_proposals: ['Desenvolvimento Econômico', 'Infraestrutura em Minas', 'Segurança Pública']
  });
  const [proposalInput, setProposalInput] = useState('');

  // AI Generator Form State
  const [genCandidate, setGenCandidate] = useState('Flávio Bolsonaro');
  const [genTopic, setGenTopic] = useState('Articulações políticas no Sudeste e diretrizes para o pleito de 2026 em Minas Gerais');
  const [genStyle, setGenStyle] = useState<'analise_profunda' | 'plantao_urgente' | 'pesquisa_eleitoral' | 'checagem_fatos' | 'bastidores'>('analise_profunda');
  const [genRegion, setGenRegion] = useState<'minas_gerais' | 'nacional' | 'sudeste' | 'cenario_geral'>('minas_gerais');
  const [genCategory, setGenCategory] = useState<'cat_eleicoes_minas' | 'cat_eleicoes2026'>('cat_eleicoes_minas');
  const [genVideoEmbedUrl, setGenVideoEmbedUrl] = useState('');
  const [genAutoPublish, setGenAutoPublish] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isBatchGenerating, setIsBatchGenerating] = useState(false);
  const [generatedArticleResult, setGeneratedArticleResult] = useState<Article | null>(null);

  // Video Import State
  const [importingVideoId, setImportingVideoId] = useState<string | null>(null);
  const [customVideoUrl, setCustomVideoUrl] = useState('');
  const [customVideoTitle, setCustomVideoTitle] = useState('');
  const [customVideoCandidate, setCustomVideoCandidate] = useState('Jair Bolsonaro');
  const [isCustomImporting, setIsCustomImporting] = useState(false);

  // Notifications
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 5000);
  };

  const loadAllData = async () => {
    setRefreshing(true);
    try {
      const [candRes, vidRes, artRes] = await Promise.all([
        api.getElectionCandidates({
          candidate: selectedCandidate === 'todos' ? undefined : selectedCandidate,
          office_type: selectedOfficeType === 'todos' ? undefined : selectedOfficeType,
          state: selectedState === 'todos' ? undefined : selectedState
        }),
        api.getElectionVideos(selectedCandidate === 'todos' ? undefined : selectedCandidate),
        api.getArticles({ limit: 40 })
      ]);

      setCandidates(candRes.candidates || []);
      setAllCandidatesList(candRes.allCandidates || candRes.candidates || []);
      setRadarItems(candRes.radarItems || []);
      setPolls(candRes.polls || []);
      setVideos(vidRes.videos || []);

      // Filter articles belonging to either Eleições em Minas or Eleições 2026
      const electionArticlesList = (artRes.articles || []).filter(
        a => a.category_id === 'cat_eleicoes_minas' || a.category_id === 'cat_eleicoes2026' || a.tags?.some(t => t.toLowerCase().includes('eleições') || t.toLowerCase().includes('eleicoes'))
      );
      setElectionsArticles(electionArticlesList);
    } catch (err: any) {
      console.error('Error loading elections data:', err);
      showToast('Erro ao carregar dados das eleições: ' + (err.message || 'Falha de conexão'), 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, [selectedCandidate, selectedOfficeType, selectedState]);

  const handleGenerateArticle = async (candidateName?: string, customTopic?: string, customCat?: string) => {
    setIsGenerating(true);
    try {
      const targetCandidate = candidateName || genCandidate;
      const targetTopic = customTopic || genTopic;
      const targetCategory = customCat || genCategory;

      const res = await api.generateElectionArticle({
        candidate: targetCandidate,
        topic: targetTopic,
        editorialStyle: genStyle,
        focusRegion: genRegion,
        autoPublish: genAutoPublish,
        categoryId: targetCategory,
        videoEmbedUrl: genVideoEmbedUrl || undefined
      });

      setGeneratedArticleResult(res.article);
      showToast(`Matéria sobre "${targetCandidate}" gerada com sucesso via IA e cadastrada!`, 'success');
      loadAllData();
      setActiveSubTab('generator');
    } catch (err: any) {
      console.error('Generation error:', err);
      showToast('Erro na geração: ' + (err.message || 'Falha no processamento da IA'), 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleBatchGenerate = async () => {
    if (!confirm('Deseja gerar automaticamente um pacote de matérias completas via IA para todos os principais candidatos (Bolsonaro, Flávio Bolsonaro, Lula, Zema, Nikolas Ferreira e Mateus Simões)?')) {
      return;
    }

    setIsBatchGenerating(true);
    try {
      const res = await api.batchGenerateElectionArticles();
      showToast(`Pacote eleitoral criado! ${res.created} matérias completas geradas e publicadas na home.`, 'success');
      loadAllData();
      setActiveSubTab('articles');
    } catch (err: any) {
      console.error('Batch generation error:', err);
      showToast('Erro ao gerar matérias em lote: ' + err.message, 'error');
    } finally {
      setIsBatchGenerating(false);
    }
  };

  const handleLiveAISearchCandidates = async () => {
    if (!aiSearchQuery.trim()) {
      showToast('Digite um nome ou termo para pesquisar candidatos/deputados via IA.', 'error');
      return;
    }

    setIsLiveAISearching(true);
    try {
      const res = await api.searchElectionCandidatesAI({
        query: aiSearchQuery,
        officeType: selectedOfficeType === 'todos' ? undefined : selectedOfficeType
      });

      if (res.results && res.results.length > 0) {
        setAiSearchResults(res.results);
        showToast(`IA localizou ${res.results.length} candidatos/deputados com dados estruturados!`, 'success');
      } else {
        showToast('Nenhum candidato encontrado pela IA para este termo.', 'error');
      }
    } catch (err: any) {
      showToast('Erro na busca de candidatos por IA: ' + err.message, 'error');
    } finally {
      setIsLiveAISearching(false);
    }
  };

  const handleSaveCandidate = async (candidateToSave?: Partial<ElectionCandidateProfile>) => {
    const candidateData = candidateToSave || candidateFormData;
    if (!candidateData.name) {
      showToast('Informe o nome do candidato/deputado.', 'error');
      return;
    }

    try {
      await api.saveElectionCandidate(candidateData as any);
      showToast(`Candidato "${candidateData.name}" salvo no banco com sucesso!`, 'success');
      setShowCandidateModal(false);
      setCandidateFormData({
        name: '',
        popular_name: '',
        party: 'PL',
        current_role: 'Deputado Federal',
        target_office: 'Câmara dos Deputados (MG)',
        office_type: 'deputado_federal_mg',
        state: 'MG',
        coalition_summary: '',
        polling_average: 0,
        political_alignment: 'Centro-Direita',
        electoral_base: 'Minas Gerais',
        key_proposals: []
      });
      loadAllData();
    } catch (err: any) {
      showToast('Erro ao salvar candidato: ' + err.message, 'error');
    }
  };

  const handleDeleteCandidate = async (id: string, name: string) => {
    if (!confirm(`Deseja remover o candidato/deputado "${name}" do banco de dados?`)) return;
    try {
      await api.deleteElectionCandidate(id);
      showToast(`Candidato "${name}" removido com sucesso!`, 'success');
      loadAllData();
    } catch (err: any) {
      showToast('Erro ao remover candidato: ' + err.message, 'error');
    }
  };

  const handleImportVideo = async (video: ElectionVideoItem) => {
    setImportingVideoId(video.id);
    try {
      await api.importElectionVideo({
        id: video.id,
        title: video.title,
        youtube_id: video.youtube_id,
        youtube_url: video.youtube_url,
        thumbnail_url: video.thumbnail_url,
        duration: video.duration,
        channel: video.channel,
        description: video.description,
        candidate_tagged: video.candidate_tagged
      });
      showToast(`Vídeo "${video.title}" importado com sucesso para a TV BH Notícias e Home!`, 'success');
    } catch (err: any) {
      showToast('Erro ao importar vídeo: ' + err.message, 'error');
    } finally {
      setImportingVideoId(null);
    }
  };

  const handleCustomVideoImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customVideoUrl) {
      showToast('Insira uma URL do YouTube válida.', 'error');
      return;
    }

    let youtubeId = 'dQw4w9WgXcQ';
    const match = customVideoUrl.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
    if (match && match[1]) {
      youtubeId = match[1];
    }

    setIsCustomImporting(true);
    try {
      await api.importElectionVideo({
        title: customVideoTitle || `Eleições 2026: Pronunciamento e Debate - ${customVideoCandidate}`,
        youtube_id: youtubeId,
        youtube_url: customVideoUrl,
        thumbnail_url: `https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?w=800&auto=format&fit=crop&q=80`,
        channel: 'BH Notícias TV Eleições',
        duration: '15:00',
        description: `Cobertura especial das Eleições em Minas e no Brasil com ${customVideoCandidate}. Disponível na Home e TV BH Notícias.`,
        candidate_tagged: customVideoCandidate
      });
      showToast('Vídeo do YouTube importado com sucesso para a TV BH Notícias e Home!', 'success');
      setCustomVideoUrl('');
      setCustomVideoTitle('');
    } catch (err: any) {
      showToast('Erro ao importar vídeo: ' + err.message, 'error');
    } finally {
      setIsCustomImporting(false);
    }
  };

  // Filtered lists
  const filteredRadar = radarItems.filter(item => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return item.title.toLowerCase().includes(q) || item.summary.toLowerCase().includes(q) || item.candidate_name.toLowerCase().includes(q);
  });

  const filteredCandidates = (allCandidatesList.length > 0 ? allCandidatesList : candidates).filter(cand => {
    if (selectedOfficeType !== 'todos' && cand.office_type !== selectedOfficeType) return false;
    if (selectedState !== 'todos' && cand.state !== selectedState) return false;
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return cand.name.toLowerCase().includes(q) || cand.party.toLowerCase().includes(q) || cand.target_office.toLowerCase().includes(q) || cand.current_role.toLowerCase().includes(q);
  });

  const filteredVideos = videos.filter(vid => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return vid.title.toLowerCase().includes(q) || vid.candidate_tagged.toLowerCase().includes(q) || vid.description.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Toast Notification */}
      {toast && (
        <div className={`p-4 rounded-xl shadow-lg text-white flex items-center justify-between transition-all ${
          toast.type === 'success' ? 'bg-emerald-600' : 'bg-red-600'
        }`}>
          <div className="flex items-center space-x-3">
            {toast.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            <span className="text-sm font-medium">{toast.message}</span>
          </div>
          <button onClick={() => setToast(null)} className="text-white/80 hover:text-white text-sm font-bold ml-4">
            ✕
          </button>
        </div>
      )}

      {/* Main Header / Banner */}
      <div className="bg-gradient-to-r from-blue-950 via-indigo-950 to-purple-950 text-white rounded-2xl p-6 sm:p-8 shadow-xl border border-indigo-800/40 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center space-x-2 bg-purple-500/20 text-purple-300 border border-purple-400/30 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider">
                <Vote className="w-3.5 h-3.5" />
                <span>Eleições 2026 & Eleições em Minas</span>
              </div>
              <div className="inline-flex items-center space-x-1.5 bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-2.5 py-0.5 rounded-full text-xs font-medium">
                <Sparkles className="w-3 h-3 text-yellow-300" />
                <span>Inteligência Artificial Ativa</span>
              </div>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Central Editorial de Eleições, Candidatos & Deputados
            </h1>
            <p className="text-indigo-200/90 text-sm sm:text-base max-w-3xl leading-relaxed">
              Monitore, pesquise com IA e gere reportagens profundas com vídeos sobre <strong>Bolsonaro</strong>, <strong>Flávio Bolsonaro</strong>, <strong>Lula</strong>, <strong>Romeu Zema</strong>, <strong>Nikolas Ferreira</strong>, <strong>Rodrigo Pacheco</strong>, <strong>Mateus Simões</strong> e todos os deputados e lideranças de Minas Gerais e do Brasil.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => handleBatchGenerate()}
              disabled={isBatchGenerating}
              className="px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl font-semibold text-sm shadow-md flex items-center space-x-2 transition-all disabled:opacity-50"
            >
              {isBatchGenerating ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4 text-yellow-300" />
              )}
              <span>{isBatchGenerating ? 'Gerando Pacote...' : 'Gerar Matérias em Lote (IA)'}</span>
            </button>

            <button
              onClick={() => loadAllData()}
              disabled={refreshing}
              className="p-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-colors border border-white/10"
              title="Atualizar dados"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Office & Category Quick Filter Tabs */}
        <div className="mt-6 pt-5 border-t border-indigo-800/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-indigo-300 uppercase tracking-wider mb-2 flex items-center space-x-1.5">
              <Award className="w-3.5 h-3.5" />
              <span>Filtrar por Cargo Político:</span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'todos', label: 'Todos os Cargos' },
                { id: 'presidencia', label: 'Presidência da República' },
                { id: 'governo_mg', label: 'Governo de Minas Gerais' },
                { id: 'senado_mg', label: 'Senado Federal (MG)' },
                { id: 'deputado_federal_mg', label: 'Deputados Federais (MG)' },
                { id: 'deputado_estadual_mg', label: 'Deputados Estaduais (ALMG)' }
              ].map(office => (
                <button
                  key={office.id}
                  onClick={() => setSelectedOfficeType(office.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    selectedOfficeType === office.id
                      ? 'bg-purple-600 text-white shadow-sm font-semibold'
                      : 'bg-white/10 text-indigo-100 hover:bg-white/20 border border-white/5'
                  }`}
                >
                  {office.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold text-indigo-300 uppercase tracking-wider mb-2 flex items-center space-x-1.5">
              <MapPin className="w-3.5 h-3.5" />
              <span>Região:</span>
            </div>
            <div className="flex items-center gap-1.5">
              {[
                { id: 'todos', label: 'Geral' },
                { id: 'MG', label: 'Minas Gerais (MG)' },
                { id: 'BR', label: 'Nacional (BR)' }
              ].map(st => (
                <button
                  key={st.id}
                  onClick={() => setSelectedState(st.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    selectedState === st.id
                      ? 'bg-emerald-600 text-white font-semibold'
                      : 'bg-white/10 text-indigo-100 hover:bg-white/20'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs & Search Bar */}
      <div className="bg-white rounded-xl border border-gray-200 p-3 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-1 sm:space-x-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          <button
            onClick={() => setActiveSubTab('radar')}
            className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
              activeSubTab === 'radar'
                ? 'bg-indigo-50 text-indigo-700 font-semibold'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            <Flame className="w-4 h-4 text-orange-500" />
            <span>Radar & Fatos em Alta</span>
            <span className="bg-indigo-200/60 text-indigo-800 text-xs px-1.5 py-0.5 rounded-full">
              {filteredRadar.length}
            </span>
          </button>

          <button
            onClick={() => setActiveSubTab('candidates')}
            className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
              activeSubTab === 'candidates'
                ? 'bg-purple-50 text-purple-700 font-semibold'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            <Users className="w-4 h-4 text-purple-600" />
            <span>Candidatos & Deputados</span>
            <span className="bg-purple-100 text-purple-700 text-xs px-1.5 py-0.5 rounded-full">
              {filteredCandidates.length}
            </span>
          </button>

          <button
            onClick={() => setActiveSubTab('generator')}
            className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
              activeSubTab === 'generator'
                ? 'bg-blue-50 text-blue-700 font-semibold'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            <Sparkles className="w-4 h-4 text-blue-600" />
            <span>Gerador de Matérias IA</span>
          </button>

          <button
            onClick={() => setActiveSubTab('videos')}
            className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
              activeSubTab === 'videos'
                ? 'bg-red-50 text-red-700 font-semibold'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            <Film className="w-4 h-4 text-red-600" />
            <span>Vídeos & Debates TV</span>
            <span className="bg-red-100 text-red-700 text-xs px-1.5 py-0.5 rounded-full">
              {videos.length}
            </span>
          </button>

          <button
            onClick={() => setActiveSubTab('polls')}
            className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
              activeSubTab === 'polls'
                ? 'bg-emerald-50 text-emerald-700 font-semibold'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            <BarChart3 className="w-4 h-4 text-emerald-600" />
            <span>Pesquisas Eleitorais (D3.js)</span>
          </button>

          <button
            onClick={() => setActiveSubTab('articles')}
            className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
              activeSubTab === 'articles'
                ? 'bg-amber-50 text-amber-700 font-semibold'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            <FileText className="w-4 h-4 text-amber-600" />
            <span>Matérias Publicadas</span>
            <span className="bg-amber-100 text-amber-700 text-xs px-1.5 py-0.5 rounded-full">
              {electionsArticles.length}
            </span>
          </button>
        </div>

        {/* Free-text Search */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar candidato, deputado, tema..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white"
          />
        </div>
      </div>

      {/* SUB-TAB 1: RADAR & FATOS EM ALTA */}
      {activeSubTab === 'radar' && (
        <div className="space-y-6">
          {/* Quick Filter Candidates Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredCandidates.slice(0, 8).map(cand => (
              <div
                key={cand.id}
                className="bg-white rounded-xl border border-gray-200 p-4 shadow-xs hover:border-indigo-300 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center space-x-3 mb-3">
                    <img
                      src={cand.avatar_url}
                      alt={cand.name}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-full object-cover border-2 border-indigo-100 shadow-xs"
                    />
                    <div>
                      <h3 className="text-sm font-bold text-gray-900 line-clamp-1">{cand.popular_name}</h3>
                      <div className="flex items-center space-x-1.5 text-xs text-gray-500">
                        <span className="font-semibold text-indigo-600 bg-indigo-50 px-1.5 py-0.2 rounded">
                          {cand.party}
                        </span>
                        <span>•</span>
                        <span className="line-clamp-1">{cand.state}</span>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-gray-600 line-clamp-2 mb-3 leading-relaxed">
                    {cand.coalition_summary || cand.biography || cand.current_role}
                  </p>

                  <div className="space-y-1 bg-gray-50 p-2.5 rounded-lg border border-gray-100 mb-3">
                    <div className="flex justify-between text-xs text-gray-600">
                      <span>Cargo pretendido:</span>
                      <strong className="text-indigo-700 font-bold">{cand.target_office.split('(')[0]}</strong>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => {
                      setGenCandidate(cand.name);
                      setGenTopic(`Estratégias e propostas de ${cand.name} (${cand.party}) para ${cand.target_office} nas Eleições 2026`);
                      setGenCategory(cand.state === 'MG' ? 'cat_eleicoes_minas' : 'cat_eleicoes2026');
                      setActiveSubTab('generator');
                    }}
                    className="flex-1 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center space-x-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Gerar Matéria</span>
                  </button>
                  <button
                    onClick={() => {
                      setCustomVideoCandidate(cand.popular_name);
                      setCustomVideoTitle(`Discurso e Pronunciamento: ${cand.popular_name} (${cand.party})`);
                      setActiveSubTab('videos');
                    }}
                    className="p-1.5 bg-gray-50 hover:bg-red-50 text-gray-600 hover:text-red-600 rounded-lg border border-gray-200 transition-colors"
                    title="Buscar/Importar Vídeos deste Candidato"
                  >
                    <Film className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Radar Feed List */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div>
                <h2 className="text-base font-bold text-gray-900 flex items-center space-x-2">
                  <Flame className="w-5 h-5 text-orange-500" />
                  <span>Fatos Recentes & Movimentações das Eleições 2026</span>
                </h2>
                <p className="text-xs text-gray-500">
                  Clique em "Gerar Matéria" para que a Inteligência Artificial do Gemini redija instantaneamente uma reportagem completa e publique no portal.
                </p>
              </div>
              <span className="text-xs text-gray-400">
                {filteredRadar.length} fatos mapeados
              </span>
            </div>

            <div className="space-y-3">
              {filteredRadar.map(item => (
                <div
                  key={item.id}
                  className="p-4 bg-gray-50 hover:bg-indigo-50/50 rounded-xl border border-gray-200/80 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="bg-indigo-100 text-indigo-800 text-xs px-2 py-0.5 rounded-md font-semibold">
                        {item.candidate_name}
                      </span>
                      <span className="bg-purple-100 text-purple-800 text-xs px-2 py-0.5 rounded-md font-medium">
                        {item.category_tag}
                      </span>
                      <span className="text-xs text-gray-400">
                        {item.source_outlet} • Relevância {item.relevance_score}%
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-gray-900 leading-snug">
                      {item.title}
                    </h4>

                    <p className="text-xs text-gray-600 leading-relaxed">
                      {item.summary}
                    </p>
                  </div>

                  <div className="flex sm:flex-col items-center gap-2 sm:min-w-[170px]">
                    <button
                      onClick={() => handleGenerateArticle(item.candidate_name, item.suggested_prompt, item.candidate_name.includes('Minas') || item.category_tag.includes('Minas') ? 'cat_eleicoes_minas' : 'cat_eleicoes2026')}
                      disabled={isGenerating}
                      className="w-full px-3 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-semibold shadow-xs flex items-center justify-center space-x-1.5 transition-colors disabled:opacity-50"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Gerar Matéria</span>
                    </button>
                    <button
                      onClick={() => {
                        setGenCandidate(item.candidate_name);
                        setGenTopic(item.suggested_prompt);
                        setActiveSubTab('generator');
                      }}
                      className="w-full px-3 py-1.5 bg-white hover:bg-gray-100 text-gray-700 border border-gray-200 rounded-lg text-xs font-medium transition-colors flex items-center justify-center space-x-1"
                    >
                      <Sliders className="w-3 h-3 text-gray-400" />
                      <span>Configurar IA</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: CANDIDATOS E DEPUTADOS */}
      {activeSubTab === 'candidates' && (
        <div className="space-y-6">
          {/* AI Search & Registration Toolbar */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-4">
              <div>
                <h3 className="text-base font-bold text-gray-900 flex items-center space-x-2">
                  <Users className="w-5 h-5 text-purple-600" />
                  <span>Candidatos e Deputados Cadastrados ({filteredCandidates.length})</span>
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Gerencie o catálogo completo de lideranças políticas de Minas Gerais e do Brasil. Busque perfis novos usando IA.
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setShowCandidateModal(true)}
                  className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center space-x-1.5 shadow-xs transition-colors"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Cadastrar Candidato/Deputado</span>
                </button>
              </div>
            </div>

            {/* AI Live Search Box */}
            <div className="bg-gradient-to-r from-purple-50 via-indigo-50 to-blue-50 p-4 rounded-xl border border-purple-100 flex flex-col md:flex-row items-center gap-3">
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 text-purple-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Pesquisar qualquer deputado ou candidato em tempo real via IA (ex: 'Nikolas Ferreira', 'Duda Salabert', 'Reginaldo Lopes')..."
                  value={aiSearchQuery}
                  onChange={(e) => setAiSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleLiveAISearchCandidates()}
                  className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <button
                onClick={handleLiveAISearchCandidates}
                disabled={isLiveAISearching}
                className="w-full md:w-auto px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-bold shadow-xs flex items-center justify-center space-x-1.5 transition-colors whitespace-nowrap disabled:opacity-50"
              >
                {isLiveAISearching ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-yellow-300" />}
                <span>{isLiveAISearching ? 'Pesquisando na IA...' : 'Buscar com IA & Estruturar'}</span>
              </button>
            </div>

            {/* AI Search Results Modal/Section */}
            {aiSearchResults.length > 0 && (
              <div className="bg-purple-50/70 rounded-xl p-4 border border-purple-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-purple-900 flex items-center space-x-1.5">
                    <Sparkles className="w-4 h-4 text-purple-600" />
                    <span>Resultados da Busca IA ({aiSearchResults.length})</span>
                  </span>
                  <button
                    onClick={() => setAiSearchResults([])}
                    className="text-xs text-purple-700 hover:text-purple-900 font-semibold"
                  >
                    Fechar Resultados
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {aiSearchResults.map(res => (
                    <div key={res.id} className="bg-white p-3.5 rounded-lg border border-purple-200 shadow-xs flex flex-col justify-between">
                      <div>
                        <div className="flex items-center space-x-2.5 mb-2">
                          <img src={res.avatar_url} alt={res.name} className="w-10 h-10 rounded-full object-cover border" />
                          <div>
                            <h4 className="text-xs font-bold text-gray-900">{res.name}</h4>
                            <span className="text-[11px] font-semibold text-purple-700 bg-purple-100 px-1.5 py-0.2 rounded">
                              {res.party} • {res.target_office}
                            </span>
                          </div>
                        </div>
                        <p className="text-[11px] text-gray-600 line-clamp-2 mb-2">{res.coalition_summary}</p>
                      </div>
                      <button
                        onClick={() => handleSaveCandidate(res)}
                        className="w-full py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-xs font-bold transition-colors flex items-center justify-center space-x-1"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Adicionar ao Banco de Dados</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Candidates Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCandidates.map(cand => (
              <div
                key={cand.id}
                className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Banner / Header */}
                  <div className="h-24 bg-gradient-to-r from-slate-800 to-indigo-900 relative overflow-hidden">
                    <img
                      src={cand.banner_url}
                      alt={cand.name}
                      className="w-full h-full object-cover opacity-40"
                    />
                    <div className="absolute top-2 right-2 flex items-center space-x-1">
                      <span className="bg-black/60 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded">
                        {cand.state}
                      </span>
                      <span className="bg-indigo-600 text-white text-[10px] font-bold px-2 py-0.5 rounded">
                        {cand.office_type.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>
                  </div>

                  {/* Profile info */}
                  <div className="p-5 pt-0 relative space-y-3">
                    <div className="flex items-end space-x-3 -mt-10 mb-2">
                      <img
                        src={cand.avatar_url}
                        alt={cand.name}
                        referrerPolicy="no-referrer"
                        className="w-16 h-16 rounded-full object-cover border-4 border-white shadow-md"
                      />
                      <div className="pb-1">
                        <h3 className="text-base font-bold text-gray-900 leading-snug">{cand.popular_name}</h3>
                        <p className="text-xs text-gray-500">{cand.name}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5 text-xs">
                      <span className="bg-indigo-100 text-indigo-800 font-bold px-2 py-0.5 rounded">
                        {cand.party}
                      </span>
                      <span className="bg-gray-100 text-gray-700 font-medium px-2 py-0.5 rounded">
                        {cand.target_office}
                      </span>
                      <span className="bg-emerald-50 text-emerald-700 font-medium px-2 py-0.5 rounded">
                        {cand.political_alignment}
                      </span>
                    </div>

                    <p className="text-xs text-gray-600 leading-relaxed line-clamp-3">
                      {cand.coalition_summary || cand.biography}
                    </p>

                    {cand.electoral_base && (
                      <div className="text-[11px] text-gray-500 flex items-center space-x-1">
                        <MapPin className="w-3 h-3 text-gray-400" />
                        <span>Base Eleitoral: <strong>{cand.electoral_base}</strong></span>
                      </div>
                    )}

                    {cand.key_proposals && cand.key_proposals.length > 0 && (
                      <div className="space-y-1">
                        <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Principais Pautas:</span>
                        <div className="flex flex-wrap gap-1">
                          {cand.key_proposals.slice(0, 3).map((prop, pIdx) => (
                            <span key={pIdx} className="bg-gray-50 text-gray-600 text-[10px] px-1.5 py-0.5 rounded border border-gray-200">
                              {prop}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-4 pt-0 border-t border-gray-100 mt-3 flex items-center space-x-2">
                  <button
                    onClick={() => {
                      setGenCandidate(cand.name);
                      setGenTopic(`Estratégias e atuação parlamentar de ${cand.name} (${cand.party}) visando as Eleições 2026`);
                      setGenCategory(cand.state === 'MG' ? 'cat_eleicoes_minas' : 'cat_eleicoes2026');
                      setActiveSubTab('generator');
                    }}
                    className="flex-1 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-bold transition-colors flex items-center justify-center space-x-1.5 shadow-xs"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Gerar Matéria IA</span>
                  </button>
                  <button
                    onClick={() => handleDeleteCandidate(cand.id, cand.name)}
                    className="p-2 hover:bg-red-50 text-gray-400 hover:text-red-600 rounded-lg transition-colors border border-gray-200"
                    title="Excluir candidato"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Modal for adding candidate */}
          {showCandidateModal && (
            <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
              <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-gray-200 max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between border-b pb-3">
                  <h3 className="text-base font-bold text-gray-900">Cadastrar Novo Candidato / Deputado</h3>
                  <button onClick={() => setShowCandidateModal(false)} className="text-gray-400 hover:text-gray-600 text-sm font-bold">✕</button>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Nome Completo</label>
                    <input
                      type="text"
                      value={candidateFormData.name || ''}
                      onChange={(e) => setCandidateFormData({ ...candidateFormData, name: e.target.value })}
                      placeholder="Ex: Nikolas Ferreira de Oliveira"
                      className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-gray-700 mb-1">Nome Político / Popular</label>
                      <input
                        type="text"
                        value={candidateFormData.popular_name || ''}
                        onChange={(e) => setCandidateFormData({ ...candidateFormData, popular_name: e.target.value })}
                        placeholder="Ex: Nikolas Ferreira"
                        className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-gray-700 mb-1">Partido</label>
                      <input
                        type="text"
                        value={candidateFormData.party || ''}
                        onChange={(e) => setCandidateFormData({ ...candidateFormData, party: e.target.value })}
                        placeholder="Ex: PL, PT, NOVO, PSD"
                        className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-gray-700 mb-1">Tipo de Cargo</label>
                      <select
                        value={candidateFormData.office_type || 'deputado_federal_mg'}
                        onChange={(e) => setCandidateFormData({ ...candidateFormData, office_type: e.target.value as any })}
                        className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg text-xs"
                      >
                        <option value="presidencia">Presidência</option>
                        <option value="governo_mg">Governo de Minas</option>
                        <option value="senado_mg">Senado (MG)</option>
                        <option value="deputado_federal_mg">Deputado Federal (MG)</option>
                        <option value="deputado_estadual_mg">Deputado Estadual (ALMG)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold text-gray-700 mb-1">Estado</label>
                      <select
                        value={candidateFormData.state || 'MG'}
                        onChange={(e) => setCandidateFormData({ ...candidateFormData, state: e.target.value })}
                        className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg text-xs"
                      >
                        <option value="MG">Minas Gerais (MG)</option>
                        <option value="BR">Nacional (BR)</option>
                        <option value="SP">São Paulo (SP)</option>
                        <option value="RJ">Rio de Janeiro (RJ)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Cargo Almejado / Descrição</label>
                    <input
                      type="text"
                      value={candidateFormData.target_office || ''}
                      onChange={(e) => setCandidateFormData({ ...candidateFormData, target_office: e.target.value })}
                      placeholder="Ex: Câmara dos Deputados (MG) ou Senado Federal"
                      className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg text-xs"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Resumo da Coligação / Trajetória</label>
                    <textarea
                      rows={3}
                      value={candidateFormData.coalition_summary || ''}
                      onChange={(e) => setCandidateFormData({ ...candidateFormData, coalition_summary: e.target.value })}
                      placeholder="Descreva as alianças, posição política e realizações..."
                      className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg text-xs"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">URL da Foto (Avatar)</label>
                    <input
                      type="text"
                      value={candidateFormData.avatar_url || ''}
                      onChange={(e) => setCandidateFormData({ ...candidateFormData, avatar_url: e.target.value })}
                      placeholder="https://..."
                      className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg text-xs"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end space-x-2 pt-3 border-t">
                  <button
                    onClick={() => setShowCandidateModal(false)}
                    className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-semibold"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={() => handleSaveCandidate()}
                    className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-bold"
                  >
                    Salvar no Banco
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 3: GERADOR DE MATÉRIAS IA */}
      {activeSubTab === 'generator' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Generator Form Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-5">
              <div className="border-b border-gray-100 pb-3">
                <h2 className="text-base font-bold text-gray-900 flex items-center space-x-2">
                  <Sparkles className="w-5 h-5 text-purple-600" />
                  <span>Estúdio de Redação IA (Eleições & Minas)</span>
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  Configure o candidato, a categoria no portal, o foco regional e vincule vídeos para publicação na Home.
                </p>
              </div>

              {/* Category Selector */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Categoria de Publicação no Portal
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setGenCategory('cat_eleicoes_minas')}
                    className={`p-2.5 rounded-lg border text-xs font-bold flex items-center justify-center space-x-1.5 transition-all ${
                      genCategory === 'cat_eleicoes_minas'
                        ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
                        : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    <Building className="w-4 h-4" />
                    <span>Eleições em Minas</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setGenCategory('cat_eleicoes2026')}
                    className={`p-2.5 rounded-lg border text-xs font-bold flex items-center justify-center space-x-1.5 transition-all ${
                      genCategory === 'cat_eleicoes2026'
                        ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
                        : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    <Vote className="w-4 h-4" />
                    <span>Eleições 2026 (Nacional)</span>
                  </button>
                </div>
              </div>

              {/* Candidate Selection */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Candidato / Deputado / Figura Política
                </label>
                <select
                  value={genCandidate}
                  onChange={(e) => setGenCandidate(e.target.value)}
                  className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium focus:ring-2 focus:ring-purple-500 focus:bg-white"
                >
                  <option value="Flávio Bolsonaro">Flávio Bolsonaro (PL)</option>
                  <option value="Jair Bolsonaro">Jair Bolsonaro (PL)</option>
                  <option value="Luiz Inácio Lula da Silva">Luiz Inácio Lula da Silva (PT)</option>
                  <option value="Romeu Zema">Romeu Zema (NOVO / MG)</option>
                  <option value="Nikolas Ferreira">Nikolas Ferreira (PL / MG)</option>
                  <option value="Mateus Simões">Mateus Simões (NOVO / MG)</option>
                  <option value="Rodrigo Pacheco">Rodrigo Pacheco (PSD / MG)</option>
                  <option value="Reginaldo Lopes">Reginaldo Lopes (PT / MG)</option>
                  <option value="Bruno Engler">Bruno Engler (PL / MG)</option>
                  <option value="Duda Salabert">Duda Salabert (PDT / MG)</option>
                  <option value="Alexandre Kalil">Alexandre Kalil (Republicanos / MG)</option>
                  <option value="Tarcísio de Freitas">Tarcísio de Freitas (Republicanos)</option>
                </select>
              </div>

              {/* Topic / Prompt */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Tema da Reportagem / Fato em Foco
                </label>
                <textarea
                  rows={3}
                  value={genTopic}
                  onChange={(e) => setGenTopic(e.target.value)}
                  placeholder="Ex: Articulações para montagem de palanques em Minas Gerais, impacto da aprovação do governo e definição de alianças partidárias..."
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg text-xs leading-relaxed focus:ring-2 focus:ring-purple-500 focus:bg-white"
                />

                {/* Preset Suggestions */}
                <div className="mt-2 space-y-1">
                  <span className="text-[11px] font-semibold text-gray-500">Sugestões rápidas:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      'Palanques e alianças em Minas Gerais',
                      'Pesquisas de intenção de voto 2026',
                      'Bancada mineira na Câmara e Senado',
                      'Disputa pelo Palácio Tiradentes (MG)'
                    ].map(preset => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setGenTopic(`Análise sobre ${preset} com foco em ${genCandidate}`)}
                        className="text-[11px] bg-gray-100 hover:bg-purple-100 text-gray-700 hover:text-purple-700 px-2 py-0.5 rounded transition-colors"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Video Embed Option */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Vincular Vídeo / Transmissão (YouTube URL)
                </label>
                <input
                  type="text"
                  placeholder="https://www.youtube.com/watch?v=..."
                  value={genVideoEmbedUrl}
                  onChange={(e) => setGenVideoEmbedUrl(e.target.value)}
                  className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg text-xs"
                />
                <p className="text-[11px] text-gray-400 mt-1">Opcional. Se preenchido, o vídeo será incorporado diretamente no corpo da matéria gerada.</p>
              </div>

              {/* Editorial Style & Region */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Estilo Editorial
                  </label>
                  <select
                    value={genStyle}
                    onChange={(e: any) => setGenStyle(e.target.value)}
                    className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg text-xs"
                  >
                    <option value="analise_profunda">Análise Política Aprofundada</option>
                    <option value="plantao_urgente">Plantão Urgente (Factual)</option>
                    <option value="pesquisa_eleitoral">Análise de Pesquisas</option>
                    <option value="checagem_fatos">Checagem de Declarações</option>
                    <option value="bastidores">Bastidores do Poder</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Foco Regional
                  </label>
                  <select
                    value={genRegion}
                    onChange={(e: any) => setGenRegion(e.target.value)}
                    className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg text-xs"
                  >
                    <option value="minas_gerais">Minas Gerais (BH e interior)</option>
                    <option value="sudeste">Região Sudeste</option>
                    <option value="nacional">Nacional (Brasília / Brasil)</option>
                    <option value="cenario_geral">Cenário Geral</option>
                  </select>
                </div>
              </div>

              {/* Auto-publish toggle */}
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200">
                <div>
                  <span className="text-xs font-bold text-gray-800">Publicar Automaticamente no Portal</span>
                  <p className="text-[11px] text-gray-500">Se marcado, disponibiliza a matéria imediatamente na Home.</p>
                </div>
                <input
                  type="checkbox"
                  checked={genAutoPublish}
                  onChange={(e) => setGenAutoPublish(e.target.checked)}
                  className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                />
              </div>

              {/* Submit Button */}
              <button
                type="button"
                onClick={() => handleGenerateArticle()}
                disabled={isGenerating}
                className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white rounded-xl font-bold text-sm shadow-md flex items-center justify-center space-x-2 transition-all disabled:opacity-50"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Redigindo Matéria com Gemini...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-yellow-300" />
                    <span>Gerar Matéria com Inteligência Artificial</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Generator Preview Column */}
          <div className="lg:col-span-7 space-y-6">
            {generatedArticleResult ? (
              <div className="bg-white rounded-xl border border-purple-200 p-6 shadow-md space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                  <div className="flex items-center space-x-2">
                    <span className="bg-emerald-100 text-emerald-800 text-xs px-2.5 py-1 rounded-full font-bold flex items-center space-x-1">
                      <Check className="w-3 h-3" />
                      <span>{generatedArticleResult.status === 'published' ? 'Publicado no Portal & Home' : 'Salvo como Rascunho'}</span>
                    </span>
                    <span className="text-xs text-gray-400">
                      ID: {generatedArticleResult.id}
                    </span>
                  </div>

                  <div className="flex items-center space-x-2">
                    {onViewPortalArticle && (
                      <button
                        onClick={() => onViewPortalArticle(generatedArticleResult.slug)}
                        className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-semibold flex items-center space-x-1 transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Ver no Portal</span>
                      </button>
                    )}
                    {onNavigateToArticle && (
                      <button
                        onClick={() => onNavigateToArticle(generatedArticleResult.id)}
                        className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-semibold flex items-center space-x-1 transition-colors"
                      >
                        <Sliders className="w-3.5 h-3.5" />
                        <span>Editar</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Featured Image */}
                <div className="relative rounded-xl overflow-hidden aspect-video bg-gray-100">
                  <img
                    src={generatedArticleResult.featured_image}
                    alt={generatedArticleResult.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent p-3 text-white text-xs">
                    {generatedArticleResult.image_caption}
                  </div>
                </div>

                <div className="space-y-3">
                  <h1 className="text-xl font-extrabold text-gray-900 leading-tight">
                    {generatedArticleResult.title}
                  </h1>
                  <p className="text-sm font-medium text-gray-600 leading-relaxed border-l-2 border-purple-500 pl-3">
                    {generatedArticleResult.subtitle}
                  </p>

                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {generatedArticleResult.tags?.map((t, idx) => (
                      <span key={idx} className="bg-gray-100 text-gray-700 text-xs px-2 py-0.5 rounded font-medium">
                        #{t}
                      </span>
                    ))}
                  </div>

                  {/* Body Content */}
                  <div className="mt-4 pt-4 border-t border-gray-100 text-xs text-gray-700 leading-relaxed whitespace-pre-line space-y-2 bg-gray-50 p-4 rounded-xl max-h-96 overflow-y-auto">
                    {generatedArticleResult.content}
                  </div>

                  {/* Social Copy Box */}
                  {generatedArticleResult.social_post_text && (
                    <div className="mt-4 p-3 bg-purple-50 rounded-lg border border-purple-100 space-y-1.5">
                      <span className="text-xs font-bold text-purple-900 flex items-center space-x-1.5">
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Texto para Redes Sociais Gerado:</span>
                      </span>
                      <p className="text-xs text-purple-800 font-mono whitespace-pre-line">
                        {generatedArticleResult.social_post_text}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-dashed border-gray-300 p-12 text-center flex flex-col items-center justify-center h-full min-h-[400px]">
                <div className="w-16 h-16 bg-purple-50 rounded-2xl flex items-center justify-center text-purple-600 mb-4 shadow-xs">
                  <Sparkles className="w-8 h-8" />
                </div>
                <h3 className="text-base font-bold text-gray-800">Aguardando geração com IA</h3>
                <p className="text-xs text-gray-500 max-w-sm mt-1 leading-relaxed">
                  Configure os parâmetros ao lado ou escolha um dos candidatos no Radar para redigir matérias informativas e profissionais.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB 4: VÍDEOS & DEBATES TV */}
      {activeSubTab === 'videos' && (
        <div className="space-y-6">
          {/* Custom YouTube Importer Box */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs">
            <h3 className="text-sm font-bold text-gray-900 flex items-center space-x-2 mb-3">
              <Film className="w-4 h-4 text-red-600" />
              <span>Importar Vídeo do YouTube para a TV BH Notícias e Home</span>
            </h3>
            <form onSubmit={handleCustomVideoImport} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-4">
                <input
                  type="text"
                  placeholder="URL do vídeo (ex: https://youtube.com/watch?v=...)"
                  value={customVideoUrl}
                  onChange={(e) => setCustomVideoUrl(e.target.value)}
                  className="w-full p-2.5 text-xs bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-red-500 focus:bg-white"
                />
              </div>
              <div className="sm:col-span-4">
                <input
                  type="text"
                  placeholder="Título personalizado (opcional)"
                  value={customVideoTitle}
                  onChange={(e) => setCustomVideoTitle(e.target.value)}
                  className="w-full p-2.5 text-xs bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-red-500 focus:bg-white"
                />
              </div>
              <div className="sm:col-span-2">
                <select
                  value={customVideoCandidate}
                  onChange={(e) => setCustomVideoCandidate(e.target.value)}
                  className="w-full p-2.5 text-xs bg-gray-50 border border-gray-200 rounded-lg"
                >
                  <option value="Jair Bolsonaro">Jair Bolsonaro</option>
                  <option value="Flávio Bolsonaro">Flávio Bolsonaro</option>
                  <option value="Lula">Lula</option>
                  <option value="Romeu Zema">Romeu Zema</option>
                  <option value="Nikolas Ferreira">Nikolas Ferreira</option>
                  <option value="Mateus Simões">Mateus Simões</option>
                  <option value="Rodrigo Pacheco">Rodrigo Pacheco</option>
                  <option value="Eleições em Minas Gerais">Eleições em Minas Gerais</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={isCustomImporting}
                  className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold transition-colors shadow-xs flex items-center justify-center space-x-1 disabled:opacity-50"
                >
                  {isCustomImporting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <PlusCircle className="w-3.5 h-3.5" />}
                  <span>Importar para Home</span>
                </button>
              </div>
            </form>
          </div>

          {/* Curated Videos Feed */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredVideos.map(vid => (
              <div
                key={vid.id}
                className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-video bg-gray-900 group">
                    <img
                      src={vid.thumbnail_url}
                      alt={vid.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:opacity-80 transition-opacity"
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-12 h-12 rounded-full bg-red-600/90 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      </div>
                    </div>
                    <span className="absolute bottom-2 right-2 bg-black/80 text-white text-[11px] font-mono px-1.5 py-0.5 rounded">
                      {vid.duration}
                    </span>
                    <span className="absolute top-2 left-2 bg-red-600 text-white text-[10px] font-bold uppercase px-2 py-0.5 rounded shadow-xs">
                      {vid.candidate_tagged}
                    </span>
                  </div>

                  <div className="p-4 space-y-2">
                    <span className="text-[11px] font-medium text-gray-500 flex items-center space-x-1">
                      <span>{vid.channel}</span>
                    </span>
                    <h3 className="text-sm font-bold text-gray-900 line-clamp-2 leading-snug">
                      {vid.title}
                    </h3>
                    <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">
                      {vid.description}
                    </p>
                  </div>
                </div>

                <div className="p-4 pt-0 space-y-2">
                  <button
                    onClick={() => handleImportVideo(vid)}
                    disabled={importingVideoId === vid.id}
                    className="w-full py-2 bg-gray-900 hover:bg-black text-white rounded-lg text-xs font-semibold transition-colors flex items-center justify-center space-x-1.5 shadow-xs disabled:opacity-50"
                  >
                    {importingVideoId === vid.id ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Download className="w-3.5 h-3.5" />
                    )}
                    <span>{importingVideoId === vid.id ? 'Importando...' : 'Disponibilizar na Home'}</span>
                  </button>

                  <button
                    onClick={() => {
                      setGenCandidate(vid.candidate_tagged.split('/')[0].trim());
                      setGenTopic(`Matéria e desdobramentos a partir do vídeo "${vid.title}". ${vid.description}`);
                      setGenVideoEmbedUrl(vid.youtube_url);
                      setActiveSubTab('generator');
                    }}
                    className="w-full py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center space-x-1"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Gerar Matéria a partir deste Vídeo</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 5: PESQUISAS ELEITORAIS (D3.js) */}
      {activeSubTab === 'polls' && (
        <div className="space-y-6">
          {/* D3.js Interactive Polls Visualizer */}
          <ElectionD3PollsVisualizer
            customPolls={polls}
            onGenerateAIAnalysis={(scenarioTitle, dataSummary) => {
              setGenCandidate('Lula, Bolsonaro e Lideranças de Minas (Eleições 2026)');
              setGenTopic(`Análise estatística e política detalhada baseada nos dados do gráfico: ${scenarioTitle}. Dados apurados: ${dataSummary}. Destaque as repercussões e o cenário de Minas Gerais.`);
              setGenStyle('pesquisa_eleitoral');
              setActiveSubTab('generator');
            }}
          />

          {/* Cards de Institutos de Pesquisa Tradicionais */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-gray-900 flex items-center space-x-2">
                <BarChart3 className="w-4 h-4 text-indigo-600" />
                <span>Relatórios Individuais por Instituto Cadastrado</span>
              </h3>
              <span className="text-xs text-gray-500">{polls.length} cenários monitorados</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {polls.map((poll, idx) => (
                <div key={idx} className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-4">
                  <div className="border-b border-gray-100 pb-3">
                    <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">{poll.institute}</span>
                    <h3 className="text-sm font-extrabold text-gray-900 mt-0.5">{poll.scenario}</h3>
                    <div className="flex items-center space-x-2 text-xs text-gray-500 mt-1">
                      <span>{poll.date}</span>
                      <span>•</span>
                      <span>Margem: {poll.margin_error}</span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {poll.results.map((res, rIdx) => (
                      <div key={rIdx} className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold text-gray-700">
                          <span>{res.candidate}</span>
                          <span className="font-bold">{res.percentage}%</span>
                        </div>
                        <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{ width: `${res.percentage * 2}%`, backgroundColor: res.color }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => {
                      setGenCandidate('Lula e Oposição (Eleições 2026)');
                      setGenTopic(`Análise estatística completa da pesquisa ${poll.institute} (${poll.scenario}) apontando tendências para 2026 e o peso do eleitorado de Minas Gerais.`);
                      setGenStyle('pesquisa_eleitoral');
                      setActiveSubTab('generator');
                    }}
                    className="w-full py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-bold transition-colors flex items-center justify-center space-x-1.5 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Gerar Matéria com IA Desta Pesquisa</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 6: MATÉRIAS PUBLICADAS DE ELEIÇÕES */}
      {activeSubTab === 'articles' && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-xs">
          <div className="p-4 border-b border-gray-200 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-gray-900">
                Acervo de Matérias - Eleições 2026 & Eleições em Minas ({electionsArticles.length})
              </h3>
              <p className="text-xs text-gray-500">Matérias catalogadas e disponíveis na Home do BH Notícias.</p>
            </div>
            <button
              onClick={() => setActiveSubTab('generator')}
              className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-semibold flex items-center space-x-1 transition-colors"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Nova Matéria Eleitoral</span>
            </button>
          </div>

          <div className="divide-y divide-gray-100">
            {electionsArticles.length === 0 ? (
              <div className="p-8 text-center text-xs text-gray-500">
                Nenhuma matéria eleitoral publicada ainda. Use o gerador acima para criar suas primeiras reportagens!
              </div>
            ) : (
              electionsArticles.map(art => (
                <div key={art.id} className="p-4 hover:bg-gray-50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start space-x-3">
                    <img
                      src={art.featured_image}
                      alt={art.title}
                      referrerPolicy="no-referrer"
                      className="w-16 h-12 object-cover rounded-lg shrink-0"
                    />
                    <div className="space-y-1">
                      <h4 className="text-sm font-bold text-gray-900 leading-snug line-clamp-1">{art.title}</h4>
                      <p className="text-xs text-gray-500 line-clamp-1">{art.subtitle}</p>
                      <div className="flex items-center space-x-2 text-[11px] text-gray-400">
                        <span className={`px-1.5 py-0.2 rounded font-semibold ${
                          art.status === 'published' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {art.status === 'published' ? 'Publicada na Home' : 'Rascunho'}
                        </span>
                        <span>•</span>
                        <span>{art.category_id === 'cat_eleicoes_minas' ? 'Eleições em Minas' : 'Eleições 2026'}</span>
                        <span>•</span>
                        <span>{art.views_count} visualizações</span>
                        <span>•</span>
                        <span>{new Date(art.published_at).toLocaleDateString('pt-BR')}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 shrink-0">
                    {onViewPortalArticle && (
                      <button
                        onClick={() => onViewPortalArticle(art.slug)}
                        className="p-2 hover:bg-gray-200 rounded-lg text-gray-600 transition-colors"
                        title="Ver no portal"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </button>
                    )}
                    {onNavigateToArticle && (
                      <button
                        onClick={() => onNavigateToArticle(art.id)}
                        className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-semibold transition-colors"
                      >
                        Editar
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
