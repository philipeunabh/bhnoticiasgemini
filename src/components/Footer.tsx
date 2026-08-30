import React, { useState } from 'react';
import { Mail, CheckCircle2, ShieldCheck, ArrowRight, Heart } from 'lucide-react';
import { Category, PortalSettings } from '../types';
import { api } from '../lib/api';

interface FooterProps {
  categories?: Category[];
  settings?: PortalSettings | null;
  portalSettings?: PortalSettings | null;
  onNavigate?: (view: any, param?: string) => void;
  onOpenAdmin?: () => void;
  onSelectCategory?: (slug: string) => void;
  onOpenPage?: (page: string) => void;
}

export const Footer: React.FC<FooterProps> = ({
  categories = [],
  settings,
  portalSettings,
  onNavigate,
  onOpenAdmin,
  onSelectCategory,
  onOpenPage
}) => {
  const currentSettings = portalSettings || settings;
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubmitted, setNewsletterSubmitted] = useState(false);
  const [newsletterLoading, setNewsletterLoading] = useState(false);
  const [newsletterMsg, setNewsletterMsg] = useState('');

  const handleCategoryClick = (slug: string) => {
    if (onNavigate) onNavigate('category', slug);
    else if (onSelectCategory) onSelectCategory(slug);
  };

  const handlePageClick = (page: string) => {
    if (page === 'colunistas') {
      if (onNavigate) onNavigate('columnists');
      else if (onOpenPage) onOpenPage(page);
    } else if (page === 'videos') {
      if (onNavigate) onNavigate('videos');
      else if (onOpenPage) onOpenPage(page);
    } else {
      if (onNavigate) onNavigate('institutional', page);
      else if (onOpenPage) onOpenPage(page);
    }
  };

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail || !newsletterEmail.includes('@')) return;

    setNewsletterLoading(true);
    try {
      const res = await api.subscribeNewsletter(newsletterEmail);
      setNewsletterSubmitted(true);
      setNewsletterMsg(res.message);
      setNewsletterEmail('');
    } catch (err: any) {
      setNewsletterMsg(err.message || 'Erro ao cadastrar.');
    } finally {
      setNewsletterLoading(false);
    }
  };

  return (
    <footer className="w-full bg-gray-950 text-gray-300 border-t-4 border-blue-900 pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Top Newsletter & Brand Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-10 border-b border-gray-800">
          {/* Brand Info (5 cols) */}
          <div className="lg:col-span-5">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-blue-900 text-white rounded-md flex items-center justify-center font-brand font-black text-xl border border-blue-800">
                BH
              </div>
              <span className="font-brand font-extrabold text-2xl text-white tracking-tight">
                BH NOTÍCIAS
              </span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed mb-4 max-w-md">
              O portal de notícias de Belo Horizonte, Região Metropolitana e Minas Gerais. Cobertura factual em tempo real, checagem rigorosa de dados e inteligência editorial.
            </p>
            <div className="text-xs text-gray-500 space-y-1">
              <p>📍 {settings?.address || 'Av. Afonso Pena, 1500 - Centro, Belo Horizonte - MG'}</p>
              <p>📞 {settings?.contact_phone || '(31) 3290-0000'} • ✉️ {settings?.contact_email || 'redacao@bhnoticias.com.br'}</p>
            </div>
          </div>

          {/* Newsletter Box (7 cols) */}
          <div className="lg:col-span-7 bg-gray-900/90 border border-gray-800 rounded-xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center space-x-2 text-white font-brand font-bold text-lg mb-1.5">
                <Mail className="w-5 h-5 text-blue-500" />
                <span>Receba o Resumo Diário de Notícias de BH</span>
              </div>
              <p className="text-gray-400 text-xs md:text-sm mb-4">
                As principais manchetes da capital mineira, trânsito, economia e política direto na sua caixa de entrada todas as manhãs.
              </p>
            </div>

            {newsletterSubmitted ? (
              <div className="flex items-center space-x-2 text-emerald-400 bg-emerald-950/60 border border-emerald-800 p-3 rounded-lg text-sm">
                <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
                <span>{newsletterMsg}</span>
              </div>
            ) : (
              <form onSubmit={handleNewsletter} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="email"
                  placeholder="Seu melhor e-mail..."
                  required
                  value={newsletterEmail}
                  onChange={e => setNewsletterEmail(e.target.value)}
                  className="flex-1 bg-gray-950 border border-gray-700 text-white rounded-md px-4 py-2.5 text-sm focus:outline-hidden focus:border-blue-500 placeholder:text-gray-600"
                />
                <button
                  type="submit"
                  disabled={newsletterLoading}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-md font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center space-x-1.5 flex-shrink-0"
                >
                  <span>{newsletterLoading ? 'Inscrevendo...' : 'Assinar Grátis'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Categories Sitemaps Matrix */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6 py-10 border-b border-gray-800 text-xs">
          <div>
            <span className="font-bold text-white uppercase tracking-wider block mb-3">
              Grande BH & MG
            </span>
            <ul className="space-y-2 text-gray-400">
              <li><button onClick={() => handleCategoryClick('belo-horizonte')} className="hover:text-white cursor-pointer">Belo Horizonte</button></li>
              <li><button onClick={() => handleCategoryClick('minas-gerais')} className="hover:text-white cursor-pointer">Minas Gerais</button></li>
              <li><button onClick={() => handleCategoryClick('transito')} className="hover:text-white cursor-pointer">Trânsito & Metrô</button></li>
              <li><button onClick={() => handleCategoryClick('policia')} className="hover:text-white cursor-pointer">Segurança Pública</button></li>
            </ul>
          </div>

          <div>
            <span className="font-bold text-white uppercase tracking-wider block mb-3">
              Poder & Negócios
            </span>
            <ul className="space-y-2 text-gray-400">
              <li><button onClick={() => handleCategoryClick('politica')} className="hover:text-white cursor-pointer">Política & ALMG</button></li>
              <li><button onClick={() => handleCategoryClick('eleicoes-2026')} className="hover:text-white cursor-pointer">Eleições 2026</button></li>
              <li><button onClick={() => handleCategoryClick('economia')} className="hover:text-white cursor-pointer">Economia Mineira</button></li>
              <li><button onClick={() => handleCategoryClick('empregos')} className="hover:text-white cursor-pointer">Sine & Empregos</button></li>
            </ul>
          </div>

          <div>
            <span className="font-bold text-white uppercase tracking-wider block mb-3">
              Esportes & Cultura
            </span>
            <ul className="space-y-2 text-gray-400">
              <li><button onClick={() => handleCategoryClick('esportes')} className="hover:text-white cursor-pointer">Galo & Cruzeiro</button></li>
              <li><button onClick={() => handleCategoryClick('entretenimento')} className="hover:text-white cursor-pointer">Gastronomia & Shows</button></li>
              <li><button onClick={() => handleCategoryClick('educacao')} className="hover:text-white cursor-pointer">Educação & UFMG</button></li>
              <li><button onClick={() => handleCategoryClick('saude')} className="hover:text-white cursor-pointer">Saúde & Bem-Estar</button></li>
            </ul>
          </div>

          <div>
            <span className="font-bold text-white uppercase tracking-wider block mb-3">
              Inovação & Geral
            </span>
            <ul className="space-y-2 text-gray-400">
              <li><button onClick={() => handleCategoryClick('tecnologia')} className="hover:text-white cursor-pointer">San Pedro Valley / Tech</button></li>
              <li><button onClick={() => handleCategoryClick('brasil')} className="hover:text-white cursor-pointer">Brasil</button></li>
              <li><button onClick={() => handleCategoryClick('mundo')} className="hover:text-white cursor-pointer">Mundo</button></li>
              <li><button onClick={() => handleCategoryClick('videos')} className="hover:text-white cursor-pointer">TV BH Notícias</button></li>
            </ul>
          </div>

          <div>
            <span className="font-bold text-white uppercase tracking-wider block mb-3">
              Especiais
            </span>
            <ul className="space-y-2 text-gray-400">
              <li><button onClick={() => handlePageClick('colunistas')} className="hover:text-white cursor-pointer">Nossos Colunistas</button></li>
              <li><button onClick={() => handlePageClick('mais-lidas')} className="hover:text-white cursor-pointer">Ranking Mais Lidas</button></li>
              <li><button onClick={() => handlePageClick('ultimas')} className="hover:text-white cursor-pointer">Feed em Tempo Real</button></li>
              <li><a href="/sitemap.xml" target="_blank" className="hover:text-white cursor-pointer">Sitemap XML</a></li>
            </ul>
          </div>

          <div>
            <span className="font-bold text-white uppercase tracking-wider block mb-3">
              Institucional & LGPD
            </span>
            <ul className="space-y-2 text-gray-400">
              <li><button onClick={() => handlePageClick('sobre')} className="hover:text-white cursor-pointer">Sobre o Portal</button></li>
              <li><button onClick={() => handlePageClick('privacidade')} className="hover:text-white cursor-pointer">Privacidade (LGPD)</button></li>
              <li><button onClick={() => handlePageClick('cookies')} className="hover:text-white cursor-pointer">Política de Cookies</button></li>
              <li><button onClick={() => handlePageClick('termos')} className="hover:text-white cursor-pointer">Termos de Uso</button></li>
              <li><button onClick={() => handlePageClick('contato')} className="hover:text-white cursor-pointer">Contato & Anuncie</button></li>
            </ul>
          </div>
        </div>

        {/* Bottom copyright line */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-gray-500 gap-4">
          <p>
            © {new Date().getFullYear()} BH NOTÍCIAS — Todos os direitos reservados. Informação factual e checada para Minas Gerais.
          </p>
          <div className="flex items-center space-x-1 text-gray-400">
            <ShieldCheck className="w-4 h-4 text-blue-500" />
            <span>Jornalismo Verificado • Google News & Discover Ready</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
