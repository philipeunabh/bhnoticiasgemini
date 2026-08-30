import React, { useState, useEffect } from 'react';
import {
  Clock,
  Eye,
  Share2,
  Volume2,
  VolumeX,
  Volume1,
  Bookmark,
  Check,
  ArrowLeft,
  Calendar,
  User,
  MessageSquare,
  Send,
  ExternalLink,
  ZoomIn,
  ZoomOut,
  Sparkles
} from 'lucide-react';
import { Article, Comment } from '../types';
import { api } from '../lib/api';

interface ArticleViewProps {
  slugOrId: string;
  onBack: () => void;
  onSelectArticle: (article: Article) => void;
  onSelectCategory: (slug: string) => void;
}

export const ArticleView: React.FC<ArticleViewProps> = ({
  slugOrId,
  onBack,
  onSelectArticle,
  onSelectCategory
}) => {
  const [article, setArticle] = useState<Article | null>(null);
  const [related, setRelated] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Audio TTS state
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [speechRate, setSpeechRate] = useState(1);

  // Font size scale
  const [fontSizeLevel, setFontSizeLevel] = useState<'normal' | 'large' | 'xlarge'>('normal');

  // Share copy link state
  const [copied, setCopied] = useState(false);

  // Comment submission form
  const [commentName, setCommentName] = useState('');
  const [commentEmail, setCommentEmail] = useState('');
  const [commentText, setCommentText] = useState('');
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [commentMessage, setCommentMessage] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    api.getArticle(slugOrId)
      .then(res => {
        if (isMounted) {
          setArticle(res.article);
          setRelated(res.related || []);
          setLoading(false);
        }
      })
      .catch(err => {
        if (isMounted) {
          setError(err.message || 'Erro ao carregar a matéria.');
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, [slugOrId]);

  // Audio Speech synthesis
  const togglePlayAudio = () => {
    if (!('speechSynthesis' in window)) {
      alert('Seu navegador não suporta reprodução de voz nativa.');
      return;
    }

    if (isPlayingAudio) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
    } else if (article) {
      window.speechSynthesis.cancel();
      const textToRead = `${article.title}. ${article.subtitle || ''}. ${article.content.replace(/###/g, '').replace(/[*_#]/g, '')}`;
      const utterance = new SpeechSynthesisUtterance(textToRead);
      utterance.lang = 'pt-BR';
      utterance.rate = speechRate;

      utterance.onend = () => setIsPlayingAudio(false);
      utterance.onerror = () => setIsPlayingAudio(false);

      window.speechSynthesis.speak(utterance);
      setIsPlayingAudio(true);
    }
  };

  const handleCopyLink = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handleShareWhatsApp = () => {
    if (!article) return;
    const text = `${article.title} - Leia no BH Notícias: ${window.location.href}`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
  };

  const handleShareX = () => {
    if (!article) return;
    const text = `${article.title} via @bhnoticias_mg`;
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(window.location.href)}`, '_blank');
  };

  const handleShareFacebook = () => {
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`, '_blank');
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!article || !commentText.trim() || !commentName.trim() || !commentEmail.trim()) return;

    setCommentSubmitting(true);
    setCommentMessage(null);

    try {
      await api.postComment({
        article_id: article.id,
        article_title: article.title,
        author_name: commentName,
        author_email: commentEmail,
        content: commentText
      });
      setCommentMessage('Seu comentário foi enviado com sucesso e está aguardando moderação editorial.');
      setCommentText('');
    } catch (err: any) {
      setCommentMessage(err.message || 'Erro ao enviar comentário.');
    } finally {
      setCommentSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto py-16 px-4 text-center">
        <div className="inline-block w-8 h-8 border-3 border-blue-900 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-gray-600 font-medium">Carregando reportagem completa...</p>
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="max-w-xl mx-auto my-12 p-8 bg-white border border-gray-200 rounded-lg text-center shadow-xs">
        <h2 className="text-xl font-bold text-gray-900 mb-2">Matéria não encontrada</h2>
        <p className="text-gray-600 text-sm mb-6">{error || 'A reportagem solicitada não está mais disponível ou foi movida.'}</p>
        <button
          onClick={onBack}
          className="inline-flex items-center space-x-2 bg-blue-900 text-white px-4 py-2 rounded-md font-semibold text-sm hover:bg-blue-800"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar para a página inicial</span>
        </button>
      </div>
    );
  }

  // Format content paragraphs
  const contentParagraphs = article.content.split('\n\n').filter(p => p.trim());

  return (
    <article className="w-full bg-white pb-16">
      {/* Article Header & Breadcrumbs */}
      <div className="max-w-4xl mx-auto px-4 pt-6">
        <div className="flex items-center justify-between text-xs text-gray-500 mb-4 pb-2 border-b border-gray-100">
          <div className="flex items-center space-x-2">
            <button onClick={onBack} className="hover:text-blue-900 font-medium flex items-center space-x-1 cursor-pointer">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Início</span>
            </button>
            <span>/</span>
            {article.category && (
              <button
                onClick={() => onSelectCategory(article.category!.slug)}
                className="font-bold uppercase tracking-wider hover:underline"
                style={{ color: article.category.color || '#1e3a8a' }}
              >
                {article.category.name}
              </button>
            )}
          </div>

          <div className="flex items-center space-x-2 text-gray-400">
            <Eye className="w-3.5 h-3.5" />
            <span>{article.views_count.toLocaleString()} visualizações</span>
          </div>
        </div>

        {/* Title */}
        <h1 className="font-serif-headline font-extrabold text-2xl sm:text-3xl md:text-4xl text-gray-900 leading-tight mb-3">
          {article.title}
        </h1>

        {/* Subtitle (Linha fina) */}
        {article.subtitle && (
          <p className="text-gray-600 font-sans-title text-base sm:text-lg leading-relaxed mb-6 font-normal">
            {article.subtitle}
          </p>
        )}

        {/* Author Card & Date bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-3.5 border-y border-gray-200 mb-6 bg-gray-50/50 px-3 rounded-md">
          <div className="flex items-center space-x-3">
            <img
              src={article.author?.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
              alt={article.author?.name || 'Autor'}
              className="w-11 h-11 rounded-full object-cover border border-gray-300 shadow-2xs"
            />
            <div>
              <div className="text-sm font-bold text-gray-900">
                Por {article.author?.name || 'Redação BH Notícias'}
              </div>
              <div className="text-xs text-gray-500 flex items-center space-x-2">
                <span>{article.author?.role_title || 'Jornalismo BH'}</span>
                <span>•</span>
                <span>Publicado em {new Date(article.published_at).toLocaleDateString('pt-BR')}</span>
              </div>
            </div>
          </div>

          {/* Action Toolbar */}
          <div className="flex items-center space-x-2">
            {/* Audio Read Aloud button */}
            <button
              onClick={togglePlayAudio}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer shadow-2xs ${
                isPlayingAudio
                  ? 'bg-red-600 text-white animate-pulse'
                  : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-100'
              }`}
            >
              {isPlayingAudio ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-blue-900" />}
              <span>{isPlayingAudio ? 'Pausar Áudio' : 'Ouvir Notícia'}</span>
            </button>

            {/* Font Size controls */}
            <div className="hidden sm:flex items-center bg-white border border-gray-300 rounded-md p-0.5 text-xs">
              <button
                onClick={() => setFontSizeLevel('normal')}
                className={`px-2 py-1 rounded-sm font-bold ${fontSizeLevel === 'normal' ? 'bg-gray-200' : 'text-gray-500'}`}
                title="Tamanho padrão"
              >
                A
              </button>
              <button
                onClick={() => setFontSizeLevel('large')}
                className={`px-2 py-1 rounded-sm font-bold ${fontSizeLevel === 'large' ? 'bg-gray-200' : 'text-gray-500'}`}
                title="Texto maior"
              >
                A+
              </button>
            </div>
          </div>
        </div>

        {/* Featured Image */}
        {article.featured_image && (
          <div className="my-6">
            <div className="rounded-lg overflow-hidden border border-gray-200 shadow-xs bg-gray-100">
              <img
                src={article.featured_image}
                alt={article.title}
                className="w-full max-h-[500px] object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            {(article.image_caption || article.image_credit) && (
              <div className="mt-2 text-xs text-gray-500 flex flex-wrap justify-between gap-1 italic px-1">
                <span>{article.image_caption}</span>
                {article.image_credit && (
                  <span className="font-medium text-gray-400 not-italic">
                    Foto: {article.image_credit}
                  </span>
                )}
              </div>
            )}
          </div>
        )}

        {/* Social Share Floating Ribbon */}
        <div className="flex items-center justify-between py-3 my-4 border-y border-gray-100">
          <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
            Compartilhar
          </span>
          <div className="flex items-center space-x-2">
            <button
              onClick={handleShareWhatsApp}
              className="bg-emerald-600 hover:bg-emerald-700 text-white p-2 rounded-full text-xs font-semibold flex items-center space-x-1 cursor-pointer"
              title="WhatsApp"
            >
              <Share2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleShareX}
              className="bg-black hover:bg-gray-800 text-white p-2 rounded-full text-xs font-semibold cursor-pointer"
              title="X / Twitter"
            >
              <span className="font-bold text-xs">𝕏</span>
            </button>
            <button
              onClick={handleShareFacebook}
              className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-full text-xs font-semibold cursor-pointer"
              title="Facebook"
            >
              <span className="font-bold text-xs">f</span>
            </button>
            <button
              onClick={handleCopyLink}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-full text-xs font-medium flex items-center space-x-1 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Bookmark className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copiado!' : 'Copiar Link'}</span>
            </button>
          </div>
        </div>

        {/* Article Body Content */}
        <div
          className={`prose max-w-none text-gray-800 leading-relaxed my-8 font-sans ${
            fontSizeLevel === 'large'
              ? 'text-lg leading-loose'
              : fontSizeLevel === 'xlarge'
              ? 'text-xl leading-loose'
              : 'text-base sm:text-lg'
          }`}
        >
          {contentParagraphs.map((para, pIdx) => {
            if (para.startsWith('### ')) {
              return (
                <h3
                  key={pIdx}
                  className="font-serif-headline font-bold text-xl sm:text-2xl text-gray-900 mt-8 mb-3"
                >
                  {para.replace('### ', '')}
                </h3>
              );
            }
            if (para.startsWith('## ')) {
              return (
                <h2
                  key={pIdx}
                  className="font-serif-headline font-bold text-2xl sm:text-3xl text-gray-900 mt-8 mb-4"
                >
                  {para.replace('## ', '')}
                </h2>
              );
            }
            return (
              <p key={pIdx} className="mb-5 text-gray-800 leading-relaxed font-normal">
                {para}
              </p>
            );
          })}
        </div>

        {/* Source Attribution Box */}
        {article.source_name && (
          <div className="bg-blue-50/70 border border-blue-200 rounded-lg p-4 my-6 text-xs text-blue-900 flex items-center justify-between">
            <div>
              <span className="font-bold block uppercase tracking-wide text-[10px] text-blue-800 mb-0.5">
                Transparência Editorial & Atribuição de Fonte
              </span>
              <p>
                Esta reportagem foi apurada e estruturada com base nas informações oficiais divulgadas por: <strong className="font-semibold">{article.source_name}</strong>.
              </p>
            </div>
            {article.source_url && (
              <a
                href={article.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-1 font-bold text-blue-900 hover:underline flex-shrink-0 ml-4"
              >
                <span>Ver publicação original</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        )}

        {/* Tags */}
        {article.tags && article.tags.length > 0 && (
          <div className="my-6 pt-4 border-t border-gray-200">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400 block mb-2.5">
              Tópicos Relacionados
            </span>
            <div className="flex flex-wrap gap-2">
              {article.tags.map((tag, tIdx) => (
                <span
                  key={tIdx}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-medium px-3 py-1.5 rounded-full transition-colors cursor-pointer"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Comments Section */}
        <div className="my-10 pt-8 border-t-2 border-gray-200">
          <div className="flex items-center space-x-2 mb-6">
            <MessageSquare className="w-5 h-5 text-blue-900" />
            <h3 className="font-brand font-extrabold text-xl text-gray-900">
              Comentários ({article.comments?.length || 0})
            </h3>
          </div>

          {/* Existing Comments */}
          {article.comments && article.comments.length > 0 ? (
            <div className="space-y-4 mb-8">
              {article.comments.map(c => (
                <div key={c.id} className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-1.5">
                    <span className="font-bold text-gray-900">{c.author_name}</span>
                    <span>{new Date(c.created_at).toLocaleDateString('pt-BR')}</span>
                  </div>
                  <p className="text-sm text-gray-700 leading-relaxed">{c.content}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500 mb-6 italic">
              Nenhum comentário até o momento. Seja o primeiro a comentar com respeito às normas da comunidade.
            </p>
          )}

          {/* Comment Form */}
          <form onSubmit={handleCommentSubmit} className="bg-gray-50 border border-gray-200 rounded-lg p-5">
            <h4 className="font-bold text-sm text-gray-900 mb-3">Deixe seu comentário</h4>

            {commentMessage && (
              <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-md">
                {commentMessage}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
              <input
                type="text"
                placeholder="Seu nome completo *"
                required
                value={commentName}
                onChange={e => setCommentName(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-900"
              />
              <input
                type="email"
                placeholder="Seu e-mail (não será publicado) *"
                required
                value={commentEmail}
                onChange={e => setCommentEmail(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-900"
              />
            </div>

            <textarea
              rows={3}
              placeholder="Escreva sua opinião sobre a matéria..."
              required
              value={commentText}
              onChange={e => setCommentText(e.target.value)}
              className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-900 mb-3"
            />

            <button
              type="submit"
              disabled={commentSubmitting}
              className="bg-blue-900 hover:bg-blue-800 text-white font-bold text-xs uppercase tracking-wider px-5 py-2.5 rounded-md flex items-center space-x-2 transition-colors cursor-pointer disabled:opacity-50 shadow-xs"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{commentSubmitting ? 'Enviando...' : 'Enviar Comentário'}</span>
            </button>
          </form>
        </div>

        {/* Related Stories Grid */}
        {related.length > 0 && (
          <div className="my-12 pt-8 border-t-2 border-gray-200">
            <h3 className="font-brand font-extrabold text-xl text-gray-900 mb-6">
              Veja Também
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {related.map(rel => (
                <div
                  key={rel.id}
                  onClick={() => onSelectArticle(rel)}
                  className="group cursor-pointer bg-white rounded-lg border border-gray-200 p-3 hover:shadow-xs transition-all flex flex-col justify-between"
                >
                  <div className="aspect-16/10 rounded-md overflow-hidden bg-gray-100 mb-2.5">
                    <img
                      src={rel.featured_image}
                      alt={rel.title}
                      className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-300"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <h4 className="font-sans-title font-bold text-xs text-gray-900 group-hover:text-blue-900 transition-colors line-clamp-2 leading-snug">
                    {rel.title}
                  </h4>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  );
};
