import React, { useState, useEffect } from 'react';
import {
  Save,
  ArrowLeft,
  Sparkles,
  RefreshCw,
  Eye,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Wand2,
  FileCheck,
  Tag,
  Share2,
  Layers,
  Search,
  ExternalLink,
  History
} from 'lucide-react';
import { Article, Category, Author } from '../../types';
import { api } from '../../lib/api';

interface AdminArticleEditorProps {
  articleId?: string | null;
  categories: Category[];
  authors: Author[];
  onBack: () => void;
  onSaved: () => void;
}

export const AdminArticleEditor: React.FC<AdminArticleEditorProps> = ({
  articleId,
  categories = [],
  authors = [],
  onBack = () => {},
  onSaved = () => {}
}) => {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [aiRunning, setAiRunning] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [content, setContent] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '');
  const [authorId, setAuthorId] = useState(authors[0]?.id || '');
  const [featuredImage, setFeaturedImage] = useState('https://images.unsplash.com/photo-1578575437130-527eed3abbec?w=1200&auto=format&fit=crop&q=80');
  const [imageCaption, setImageCaption] = useState('');
  const [imageCredit, setImageCredit] = useState('Divulgação / BH Notícias');
  const [status, setStatus] = useState<Article['status']>('published');
  const [isBreaking, setIsBreaking] = useState(false);
  const [isLead, setIsLead] = useState(false);
  const [isSecondary, setIsSecondary] = useState(false);
  const [tagsInput, setTagsInput] = useState('Belo Horizonte, Notícias MG, Trânsito BH');
  const [sourceName, setSourceName] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [socialPostText, setSocialPostText] = useState('');
  const [activeTab, setActiveTab] = useState<'editor' | 'preview' | 'seo'>('editor');

  // Load existing article if editing
  useEffect(() => {
    if (articleId) {
      setLoading(true);
      api.getArticle(articleId)
        .then(res => {
          const art = res.article;
          setTitle(art.title || '');
          setSlug(art.slug || '');
          setSubtitle(art.subtitle || '');
          setContent(art.content || '');
          setCategoryId(art.category_id || categories[0]?.id || '');
          setAuthorId(art.author_id || authors[0]?.id || '');
          setFeaturedImage(art.featured_image || '');
          setImageCaption(art.image_caption || '');
          setImageCredit(art.image_credit || '');
          setStatus(art.status || 'published');
          setIsBreaking(!!art.is_breaking);
          setIsLead(!!art.is_lead);
          setIsSecondary(!!art.is_secondary);
          setTagsInput(art.tags ? art.tags.join(', ') : '');
          setSourceName(art.source_name || '');
          setSourceUrl(art.source_url || '');
          setMetaTitle(art.meta_title || '');
          setMetaDescription(art.meta_description || '');
          setSocialPostText(art.social_post_text || '');
        })
        .catch(err => {
          setNotification({ type: 'error', message: err.message || 'Erro ao carregar matéria' });
        })
        .finally(() => setLoading(false));
    }
  }, [articleId]);

  // Auto-generate slug from title
  const handleTitleChange = (newTitle: string) => {
    setTitle(newTitle);
    if (!articleId) {
      const generatedSlug = newTitle
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      setSlug(generatedSlug);
    }
  };

  // Run AI Action
  const triggerAIAction = async (action: string) => {
    if (!title && !content) {
      setNotification({ type: 'error', message: 'Preencha ao menos o título ou conteúdo para a IA processar.' });
      return;
    }

    setAiRunning(action);
    setNotification(null);

    try {
      const currentCategoryName = categories.find(c => c.id === categoryId)?.name;
      const res = await api.runAIAction(action, {
        title,
        subtitle,
        content,
        category: currentCategoryName
      });

      if (action === 'generate_title' || action === 'improve_title') {
        if (res.title) setTitle(res.title);
      } else if (action === 'generate_subtitle') {
        if (res.subtitle) setSubtitle(res.subtitle);
      } else if (action === 'rewrite') {
        if (res.content) setContent(res.content);
        if (res.title) setTitle(res.title);
        if (res.subtitle) setSubtitle(res.subtitle);
      } else if (action === 'bullet_summary') {
        if (res.summary) {
          setContent(prev => `${prev}\n\n### Principais Destaques:\n${res.summary}`);
        }
      } else if (action === 'expand_context') {
        if (res.content) setContent(res.content);
      } else if (action === 'grammar_check') {
        if (res.content) setContent(res.content);
        if (res.title) setTitle(res.title);
      } else if (action === 'optimize_seo' || action === 'meta_description') {
        if (res.meta_title) setMetaTitle(res.meta_title);
        if (res.meta_description) setMetaDescription(res.meta_description);
      } else if (action === 'suggest_tags') {
        if (res.tags && Array.isArray(res.tags)) {
          setTagsInput(res.tags.join(', '));
        }
      } else if (action === 'suggest_category') {
        if (res.suggested_category) {
          const match = categories.find(c => c.name.toLowerCase() === res.suggested_category.toLowerCase() || c.slug === res.suggested_category.toLowerCase());
          if (match) setCategoryId(match.id);
        }
      } else if (action === 'social_post') {
        if (res.social_post) setSocialPostText(res.social_post);
      }

      setNotification({ type: 'success', message: `Ação de IA "${action}" executada com sucesso!` });
    } catch (err: any) {
      setNotification({ type: 'error', message: err.message || 'Erro ao chamar assistente de IA.' });
    } finally {
      setAiRunning(null);
    }
  };

  const handleSave = async (customStatus?: Article['status']) => {
    if (!title.trim() || !content.trim()) {
      setNotification({ type: 'error', message: 'Título e Conteúdo são obrigatórios.' });
      return;
    }

    setSaving(true);
    setNotification(null);

    const tagsArray = tagsInput.split(',').map(t => t.trim()).filter(Boolean);
    const postStatus = customStatus || status;

    const payload: Partial<Article> = {
      title,
      slug: slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      subtitle,
      content,
      category_id: categoryId,
      author_id: authorId,
      featured_image: featuredImage,
      image_caption: imageCaption,
      image_credit: imageCredit,
      status: postStatus,
      is_breaking: isBreaking,
      is_lead: isLead,
      is_secondary: isSecondary,
      tags: tagsArray,
      source_name: sourceName,
      source_url: sourceUrl,
      meta_title: metaTitle || title,
      meta_description: metaDescription || subtitle,
      social_post_text: socialPostText
    };

    try {
      if (articleId) {
        await api.updateArticle(articleId, { ...payload, change_summary: 'Edição manual no painel editorial' });
      } else {
        await api.createArticle(payload);
      }
      setNotification({ type: 'success', message: 'Matéria salva com sucesso!' });
      setTimeout(() => onSaved(), 800);
    } catch (err: any) {
      setNotification({ type: 'error', message: err.message || 'Erro ao salvar matéria.' });
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center text-gray-500">
        <div className="inline-block w-8 h-8 border-3 border-blue-900 border-t-transparent rounded-full animate-spin mb-2" />
        <p className="font-semibold text-xs">Carregando editor de matérias...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
        <div className="flex items-center space-x-3">
          <button
            onClick={onBack}
            className="p-2 hover:bg-gray-100 rounded-md text-gray-600 transition-colors cursor-pointer"
            title="Voltar"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="font-brand font-black text-2xl text-gray-900">
              {articleId ? 'Editar Matéria' : 'Nova Matéria Jornalística'}
            </h1>
            <p className="text-gray-500 text-xs">
              Composição editorial com suporte a 12 ações de IA Gemini.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={() => handleSave('draft')}
            disabled={saving}
            className="px-4 py-2 border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 rounded-md font-semibold text-xs transition-colors cursor-pointer disabled:opacity-50"
          >
            Salvar Rascunho
          </button>

          <button
            type="button"
            onClick={() => handleSave('published')}
            disabled={saving}
            className="flex items-center space-x-1.5 bg-blue-900 hover:bg-blue-800 text-white px-5 py-2 rounded-md font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer shadow-xs disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Publicando...' : 'Publicar Agora'}</span>
          </button>
        </div>
      </div>

      {notification && (
        <div
          className={`p-4 rounded-lg text-xs flex items-center justify-between ${
            notification.type === 'success'
              ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
              : 'bg-red-50 border border-red-200 text-red-900'
          }`}
        >
          <div className="flex items-center space-x-2">
            {notification.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
            )}
            <span>{notification.message}</span>
          </div>
          <button onClick={() => setNotification(null)} className="font-bold text-sm">×</button>
        </div>
      )}

      {/* AI Assistant Banner / Actions Toolbox (12 Actions) */}
      <div className="bg-linear-to-r from-blue-900 to-indigo-950 text-white rounded-xl p-5 shadow-sm border border-blue-800">
        <div className="flex items-center justify-between mb-3 border-b border-blue-800/80 pb-2.5">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <h2 className="font-brand font-bold text-sm text-white">
              Assistente Editorial Inteligente (Google Gemini)
            </h2>
          </div>
          <span className="text-[11px] text-blue-200 font-medium hidden sm:inline">
            Clique em uma ação para transformar ou enriquecer o texto
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 text-xs">
          <button
            type="button"
            disabled={!!aiRunning}
            onClick={() => triggerAIAction('generate_title')}
            className="p-2 bg-white/10 hover:bg-white/20 rounded-md text-left transition-colors cursor-pointer disabled:opacity-50"
          >
            <div className="font-bold text-amber-300">1. Gerar Título</div>
            <div className="text-[10px] text-blue-100">Criar manchete forte</div>
          </button>

          <button
            type="button"
            disabled={!!aiRunning}
            onClick={() => triggerAIAction('improve_title')}
            className="p-2 bg-white/10 hover:bg-white/20 rounded-md text-left transition-colors cursor-pointer disabled:opacity-50"
          >
            <div className="font-bold text-amber-300">2. Melhorar Título</div>
            <div className="text-[10px] text-blue-100">Aumentar clique/CTR</div>
          </button>

          <button
            type="button"
            disabled={!!aiRunning}
            onClick={() => triggerAIAction('generate_subtitle')}
            className="p-2 bg-white/10 hover:bg-white/20 rounded-md text-left transition-colors cursor-pointer disabled:opacity-50"
          >
            <div className="font-bold text-blue-200">3. Gerar Subtítulo</div>
            <div className="text-[10px] text-blue-100">Linha fina jornalística</div>
          </button>

          <button
            type="button"
            disabled={!!aiRunning}
            onClick={() => triggerAIAction('rewrite')}
            className="p-2 bg-white/10 hover:bg-white/20 rounded-md text-left transition-colors cursor-pointer disabled:opacity-50"
          >
            <div className="font-bold text-emerald-300">4. Reescrever Tudo</div>
            <div className="text-[10px] text-blue-100">Humanizar & polir</div>
          </button>

          <button
            type="button"
            disabled={!!aiRunning}
            onClick={() => triggerAIAction('bullet_summary')}
            className="p-2 bg-white/10 hover:bg-white/20 rounded-md text-left transition-colors cursor-pointer disabled:opacity-50"
          >
            <div className="font-bold text-purple-300">5. Resumo Tópicos</div>
            <div className="text-[10px] text-blue-100">Bullet points rápidos</div>
          </button>

          <button
            type="button"
            disabled={!!aiRunning}
            onClick={() => triggerAIAction('expand_context')}
            className="p-2 bg-white/10 hover:bg-white/20 rounded-md text-left transition-colors cursor-pointer disabled:opacity-50"
          >
            <div className="font-bold text-amber-200">6. Expandir Contexto</div>
            <div className="text-[10px] text-blue-100">Histórico de BH/MG</div>
          </button>

          <button
            type="button"
            disabled={!!aiRunning}
            onClick={() => triggerAIAction('grammar_check')}
            className="p-2 bg-white/10 hover:bg-white/20 rounded-md text-left transition-colors cursor-pointer disabled:opacity-50"
          >
            <div className="font-bold text-emerald-300">7. Revisar Português</div>
            <div className="text-[10px] text-blue-100">Ortografia e fluidez</div>
          </button>

          <button
            type="button"
            disabled={!!aiRunning}
            onClick={() => triggerAIAction('optimize_seo')}
            className="p-2 bg-white/10 hover:bg-white/20 rounded-md text-left transition-colors cursor-pointer disabled:opacity-50"
          >
            <div className="font-bold text-blue-300">8. Otimizar SEO</div>
            <div className="text-[10px] text-blue-100">Google News & ranking</div>
          </button>

          <button
            type="button"
            disabled={!!aiRunning}
            onClick={() => triggerAIAction('meta_description')}
            className="p-2 bg-white/10 hover:bg-white/20 rounded-md text-left transition-colors cursor-pointer disabled:opacity-50"
          >
            <div className="font-bold text-blue-300">9. Meta Description</div>
            <div className="text-[10px] text-blue-100">Snippet de busca</div>
          </button>

          <button
            type="button"
            disabled={!!aiRunning}
            onClick={() => triggerAIAction('suggest_tags')}
            className="p-2 bg-white/10 hover:bg-white/20 rounded-md text-left transition-colors cursor-pointer disabled:opacity-50"
          >
            <div className="font-bold text-purple-300">10. Tags Automáticas</div>
            <div className="text-[10px] text-blue-100">Keywords de Minas</div>
          </button>

          <button
            type="button"
            disabled={!!aiRunning}
            onClick={() => triggerAIAction('suggest_category')}
            className="p-2 bg-white/10 hover:bg-white/20 rounded-md text-left transition-colors cursor-pointer disabled:opacity-50"
          >
            <div className="font-bold text-amber-300">11. Sugerir Editoria</div>
            <div className="text-[10px] text-blue-100">Classificação correta</div>
          </button>

          <button
            type="button"
            disabled={!!aiRunning}
            onClick={() => triggerAIAction('social_post')}
            className="p-2 bg-white/10 hover:bg-white/20 rounded-md text-left transition-colors cursor-pointer disabled:opacity-50"
          >
            <div className="font-bold text-emerald-300">12. Redes & Discover</div>
            <div className="text-[10px] text-blue-100">Texto para WhatsApp/X</div>
          </button>
        </div>

        {aiRunning && (
          <div className="mt-3 pt-3 border-t border-blue-800 flex items-center space-x-2 text-xs text-amber-300">
            <RefreshCw className="w-4 h-4 animate-spin" />
            <span>Processando ação <strong>{aiRunning}</strong> com a inteligência artificial do Gemini...</span>
          </div>
        )}
      </div>

      {/* Main Grid: Form Inputs (8 cols) + Side Config (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (8 cols) */}
        <div className="lg:col-span-8 space-y-5">
          {/* Main Title & Subtitle */}
          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Título Principal da Matéria (H1) *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={e => handleTitleChange(e.target.value)}
                placeholder="Ex: PBH entrega primeira fase das obras de contenção de enchentes na Avenida Vilarinho"
                className="w-full bg-gray-50 border border-gray-300 rounded-md px-3.5 py-2.5 text-base font-serif-headline font-bold text-gray-900 focus:outline-hidden focus:ring-2 focus:ring-blue-900"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Slug / URL Amigável
              </label>
              <div className="flex items-center text-xs text-gray-400 bg-gray-100 border border-gray-300 rounded-md px-3 py-2">
                <span>/noticia/</span>
                <input
                  type="text"
                  value={slug}
                  onChange={e => setSlug(e.target.value)}
                  className="bg-transparent border-0 text-gray-800 font-mono flex-1 focus:outline-hidden"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Linha Fina / Subtítulo
              </label>
              <textarea
                rows={2}
                value={subtitle}
                onChange={e => setSubtitle(e.target.value)}
                placeholder="Resumo complementar que contextualiza a notícia e atrai o leitor..."
                className="w-full bg-gray-50 border border-gray-300 rounded-md px-3.5 py-2 text-sm text-gray-700 focus:outline-hidden focus:ring-2 focus:ring-blue-900"
              />
            </div>
          </div>

          {/* Content Editor */}
          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-gray-200 pb-2">
              <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                Corpo da Matéria (Texto & Markdown) *
              </label>
              <div className="flex items-center space-x-2 text-xs">
                <button
                  type="button"
                  onClick={() => setActiveTab('editor')}
                  className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                    activeTab === 'editor' ? 'bg-blue-900 text-white' : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  Editor
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('preview')}
                  className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                    activeTab === 'preview' ? 'bg-blue-900 text-white' : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  Prévia Visual
                </button>
              </div>
            </div>

            {activeTab === 'editor' ? (
              <textarea
                rows={16}
                required
                value={content}
                onChange={e => setContent(e.target.value)}
                placeholder="Escreva a reportagem completa aqui. Utilize parágrafos bem definidos e '### Subtítulo' para intertítulos..."
                className="w-full bg-gray-50 border border-gray-300 rounded-md p-4 text-sm font-sans text-gray-800 leading-relaxed focus:outline-hidden focus:ring-2 focus:ring-blue-900 font-mono"
              />
            ) : (
              <div className="p-4 bg-gray-50 border border-gray-200 rounded-md min-h-[360px] prose text-gray-800 leading-relaxed text-sm">
                {content ? (
                  content.split('\n\n').map((p, i) => (
                    <p key={i} className="mb-3">{p}</p>
                  ))
                ) : (
                  <span className="text-gray-400 italic">Nenhum texto inserido para pré-visualização.</span>
                )}
              </div>
            )}
          </div>

          {/* Social Post / Discover snippet */}
          {socialPostText && (
            <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl text-xs space-y-1.5">
              <span className="font-bold uppercase tracking-wider text-emerald-800 block">
                Texto Sugerido para Redes Sociais & WhatsApp
              </span>
              <p className="text-emerald-900 leading-relaxed">{socialPostText}</p>
            </div>
          )}
        </div>

        {/* Right Column: Metadata & Settings (4 cols) */}
        <div className="lg:col-span-4 space-y-5">
          {/* Publication Config */}
          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs space-y-4">
            <h3 className="font-brand font-bold text-sm text-gray-900 border-b border-gray-100 pb-2">
              Publicação & Destaques
            </h3>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Status da Publicação
              </label>
              <select
                value={status}
                onChange={e => setStatus(e.target.value as any)}
                className="w-full bg-gray-50 border border-gray-300 rounded-md px-3 py-2 text-xs font-semibold focus:outline-hidden"
              >
                <option value="published">Publicada Imediatamente</option>
                <option value="draft">Rascunho</option>
                <option value="in_review">Em Revisão Editorial</option>
                <option value="scheduled">Agendada</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Editoria / Categoria *
              </label>
              <select
                value={categoryId}
                onChange={e => setCategoryId(e.target.value)}
                className="w-full bg-gray-50 border border-gray-300 rounded-md px-3 py-2 text-xs font-medium focus:outline-hidden"
              >
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Jornalista / Autor *
              </label>
              <select
                value={authorId}
                onChange={e => setAuthorId(e.target.value)}
                className="w-full bg-gray-50 border border-gray-300 rounded-md px-3 py-2 text-xs font-medium focus:outline-hidden"
              >
                {authors.map(a => (
                  <option key={a.id} value={a.id}>{a.name} ({a.role_title})</option>
                ))}
              </select>
            </div>

            {/* Destaque Flags */}
            <div className="space-y-2 pt-2 border-t border-gray-100">
              <label className="flex items-center space-x-2 text-xs text-gray-700 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={isLead}
                  onChange={e => setIsLead(e.target.checked)}
                  className="rounded-sm text-blue-900"
                />
                <span>Manchete Principal (Lead Hero)</span>
              </label>

              <label className="flex items-center space-x-2 text-xs text-gray-700 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={isSecondary}
                  onChange={e => setIsSecondary(e.target.checked)}
                  className="rounded-sm text-blue-900"
                />
                <span>Destaque Secundário na Home</span>
              </label>

              <label className="flex items-center space-x-2 text-xs text-red-700 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={isBreaking}
                  onChange={e => setIsBreaking(e.target.checked)}
                  className="rounded-sm text-red-600"
                />
                <span>Urgente / Plantão (Breaking News)</span>
              </label>
            </div>
          </div>

          {/* Featured Image */}
          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs space-y-3">
            <h3 className="font-brand font-bold text-sm text-gray-900 border-b border-gray-100 pb-2">
              Imagem Destacada
            </h3>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                URL da Imagem
              </label>
              <input
                type="url"
                value={featuredImage}
                onChange={e => setFeaturedImage(e.target.value)}
                placeholder="https://..."
                className="w-full bg-gray-50 border border-gray-300 rounded-md px-3 py-2 text-xs focus:outline-hidden"
              />
            </div>

            {featuredImage && (
              <div className="rounded-md overflow-hidden border border-gray-200 aspect-16/10 bg-gray-100">
                <img
                  src={featuredImage}
                  alt="Prévia"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Legenda da Foto
              </label>
              <input
                type="text"
                value={imageCaption}
                onChange={e => setImageCaption(e.target.value)}
                placeholder="Ex: Obras de drenagem no córrego da Vilarinho"
                className="w-full bg-gray-50 border border-gray-300 rounded-md px-3 py-1.5 text-xs focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Créditos da Foto
              </label>
              <input
                type="text"
                value={imageCredit}
                onChange={e => setImageCredit(e.target.value)}
                placeholder="Ex: PBH / Divulgação"
                className="w-full bg-gray-50 border border-gray-300 rounded-md px-3 py-1.5 text-xs focus:outline-hidden"
              />
            </div>
          </div>

          {/* Tags & Source */}
          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs space-y-3">
            <h3 className="font-brand font-bold text-sm text-gray-900 border-b border-gray-100 pb-2">
              Tags & Fonte Original
            </h3>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Tags (separadas por vírgula)
              </label>
              <input
                type="text"
                value={tagsInput}
                onChange={e => setTagsInput(e.target.value)}
                placeholder="Belo Horizonte, Obras, PBH, Trânsito"
                className="w-full bg-gray-50 border border-gray-300 rounded-md px-3 py-2 text-xs focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Nome da Fonte
              </label>
              <input
                type="text"
                value={sourceName}
                onChange={e => setSourceName(e.target.value)}
                placeholder="Ex: Agência Minas / PBH"
                className="w-full bg-gray-50 border border-gray-300 rounded-md px-3 py-2 text-xs focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Link da Fonte Original
              </label>
              <input
                type="url"
                value={sourceUrl}
                onChange={e => setSourceUrl(e.target.value)}
                placeholder="https://..."
                className="w-full bg-gray-50 border border-gray-300 rounded-md px-3 py-2 text-xs focus:outline-hidden"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
