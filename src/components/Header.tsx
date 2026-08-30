import React, { useState, useEffect } from 'react';
import {
  Search,
  Menu,
  X,
  CloudSun,
  ShieldCheck,
  TrendingUp,
  Flame,
  Radio,
  ChevronDown,
  Sparkles,
  User,
  Share2,
  Bookmark
} from 'lucide-react';
import { Category, PortalSettings, UserSession } from '../types';

interface HeaderProps {
  categories?: Category[];
  settings?: PortalSettings | null;
  portalSettings?: PortalSettings | null;
  currentUser?: UserSession | null;
  activeCategory?: string;
  weather?: { temp: number; text: string; icon: string };
  onNavigate?: (view: any, param?: string) => void;
  onSearch?: (query: string) => void;
  onOpenAdmin?: () => void;
  onSelectCategory?: (slug: string) => void;
  onSelectHome?: () => void;
  onOpenSearch?: () => void;
  onOpenAdminLogin?: () => void;
  onOpenAdminDashboard?: () => void;
  onOpenPage?: (page: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  categories = [],
  settings,
  portalSettings,
  currentUser = null,
  activeCategory,
  weather,
  onNavigate,
  onSearch,
  onOpenAdmin,
  onSelectCategory,
  onSelectHome,
  onOpenSearch,
  onOpenAdminLogin,
  onOpenAdminDashboard,
  onOpenPage
}) => {
  const currentSettings = portalSettings || settings;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentDateTime, setCurrentDateTime] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const handleHomeClick = () => {
    if (onNavigate) onNavigate('home');
    else if (onSelectHome) onSelectHome();
    setMobileMenuOpen(false);
  };

  const handleCategoryClick = (slug: string) => {
    if (onNavigate) onNavigate('category', slug);
    else if (onSelectCategory) onSelectCategory(slug);
    setMobileMenuOpen(false);
  };

  const handleSearchClick = () => {
    if (onNavigate) onNavigate('search');
    else if (onOpenSearch) onOpenSearch();
    setMobileMenuOpen(false);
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
    setMobileMenuOpen(false);
  };

  const handleAdminClick = () => {
    if (onOpenAdmin) onOpenAdmin();
    else if (currentUser && onOpenAdminDashboard) onOpenAdminDashboard();
    else if (onOpenAdminLogin) onOpenAdminLogin();
    setMobileMenuOpen(false);
  };
  const menuCategories = categories.filter(c => c.is_in_menu).sort((a, b) => a.order - b.order);
  const extraCategories = categories.filter(c => !c.is_in_menu).sort((a, b) => a.order - b.order);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(searchQuery);
    } else {
      handleSearchClick();
    }
  };

  return (
    <header className="w-full bg-white border-b border-gray-200 sticky top-0 z-40 shadow-xs">
      {/* Top Utility Bar */}
      <div className="bg-gray-900 text-gray-200 text-xs py-1.5 px-4 hidden md:block border-b border-gray-800">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <span className="font-medium text-gray-300">{currentDateTime}</span>
            <span className="text-gray-600">|</span>
            <div className="flex items-center space-x-1.5 text-amber-400 font-medium">
              <CloudSun className="w-3.5 h-3.5" />
              <span>{weather ? `BH: ${weather.temp}°C • ${weather.text}` : 'BH: 24°C • Tempo Bom'}</span>
            </div>
            <span className="text-gray-600">|</span>
            <div className="flex items-center space-x-1 text-red-400 font-semibold tracking-wide uppercase text-[10px]">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
              <span>Tempo Real</span>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={() => handlePageClick('sobre')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Sobre o BH Notícias
            </button>
            <button
              onClick={() => handlePageClick('contato')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Fale com a Redação
            </button>
            <span className="text-gray-700">|</span>
            {currentUser ? (
              <button
                onClick={handleAdminClick}
                className="flex items-center space-x-1.5 bg-blue-600 hover:bg-blue-700 text-white px-2.5 py-0.5 rounded-sm font-medium transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-3 h-3" />
                <span>Dashboard ({currentUser.role})</span>
              </button>
            ) : (
              <button
                onClick={handleAdminClick}
                className="flex items-center space-x-1 text-gray-400 hover:text-white transition-colors cursor-pointer"
              >
                <User className="w-3 h-3" />
                <span>Acesso Redação</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Brand & Search Bar */}
      <div className="max-w-7xl mx-auto px-4 py-3 md:py-4 flex items-center justify-between gap-4">
        {/* Mobile menu button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 text-gray-700 hover:bg-gray-100 rounded-md"
          aria-label="Abrir menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>

        {/* Brand Logo */}
        <div
          onClick={handleHomeClick}
          className="cursor-pointer flex items-center space-x-3 select-none flex-shrink-0"
        >
          <div className="w-10 h-10 md:w-12 md:h-12 bg-blue-900 text-white rounded-md flex items-center justify-center font-brand font-black text-xl md:text-2xl shadow-sm border border-blue-950">
            BH
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <span className="font-brand font-extrabold text-2xl md:text-3xl text-gray-900 tracking-tight">
                {currentSettings?.portal_name || currentSettings?.name || 'BH NOTÍCIAS'}
              </span>
              <span className="hidden sm:inline-block bg-red-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-sm uppercase tracking-wider">
                MG
              </span>
            </div>
            <p className="text-[10px] md:text-xs text-gray-500 font-medium tracking-wide hidden sm:block">
              {currentSettings?.tagline || currentSettings?.description || 'Jornalismo factual, em tempo real e independente de Belo Horizonte e Minas Gerais'}
            </p>
          </div>
        </div>

        {/* Search Input Bar (Desktop) */}
        <div className="hidden lg:flex flex-1 max-w-md mx-6">
          <form onSubmit={handleSearchSubmit} className="w-full relative flex items-center bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded-full px-4 py-2 text-sm text-gray-700 transition-all shadow-inner">
            <Search className="w-4 h-4 text-gray-500 mr-2.5 flex-shrink-0" />
            <input
              type="text"
              placeholder="Buscar notícias em BH, MG, política, trânsito..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-transparent border-none outline-none text-xs text-gray-900 placeholder:text-gray-500"
            />
            <span className="ml-auto text-[11px] bg-white border border-gray-300 px-1.5 py-0.5 rounded-md text-gray-400 font-mono">
              /
            </span>
          </form>
        </div>

        {/* Right Action Buttons */}
        <div className="flex items-center space-x-2 md:space-x-3">
          <button
            onClick={handleSearchClick}
            className="lg:hidden p-2 text-gray-700 hover:bg-gray-100 rounded-full"
            aria-label="Pesquisar"
          >
            <Search className="w-5 h-5" />
          </button>

          <button
            onClick={() => handlePageClick('ultimas')}
            className="hidden sm:flex items-center space-x-1.5 bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer"
          >
            <Flame className="w-3.5 h-3.5 text-red-600" />
            <span>Últimas Notícias</span>
          </button>

          <button
            onClick={() => handlePageClick('videos')}
            className="hidden md:flex items-center space-x-1.5 bg-gray-100 text-gray-800 hover:bg-gray-200 border border-gray-300 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer"
          >
            <Radio className="w-3.5 h-3.5 text-blue-700" />
            <span>TV BH Notícias</span>
          </button>

          {currentUser ? (
            <button
              onClick={handleAdminClick}
              className="md:hidden flex items-center justify-center w-9 h-9 bg-blue-900 text-white rounded-md font-bold text-xs"
              title="Dashboard"
            >
              ADM
            </button>
          ) : (
            <button
              onClick={handleAdminClick}
              className="md:hidden p-2 text-gray-700 hover:bg-gray-100 rounded-md"
              title="Entrar"
            >
              <User className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Categories Navigation Bar (Desktop) */}
      <nav className="border-t border-gray-200 bg-white hidden md:block">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center space-x-1 overflow-x-auto py-1 scrollbar-none">
            <button
              onClick={handleHomeClick}
              className={`px-3 py-2 text-xs font-bold uppercase tracking-wider rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                !activeCategory
                  ? 'text-blue-900 bg-blue-50 border-b-2 border-blue-900'
                  : 'text-gray-700 hover:text-blue-900 hover:bg-gray-50'
              }`}
            >
              Início
            </button>

            {menuCategories.map(cat => {
              const isActive = activeCategory === cat.slug;
              return (
                <button
                  key={cat.id}
                  onClick={() => handleCategoryClick(cat.slug)}
                  className={`px-3 py-2 text-xs font-bold uppercase tracking-wider rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'text-blue-900 bg-blue-50 border-b-2 border-blue-900'
                      : 'text-gray-700 hover:text-blue-900 hover:bg-gray-50'
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}

            {extraCategories.length > 0 && (
              <div className="relative group">
                <button className="flex items-center space-x-1 px-3 py-2 text-xs font-bold uppercase tracking-wider text-gray-600 hover:text-blue-900 hover:bg-gray-50 rounded-md">
                  <span>Mais</span>
                  <ChevronDown className="w-3 h-3" />
                </button>
                <div className="absolute left-0 top-full hidden group-hover:block bg-white border border-gray-200 shadow-lg rounded-md py-2 w-48 z-50">
                  {extraCategories.map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => handleCategoryClick(cat.slug)}
                      className="w-full text-left px-4 py-2 text-xs font-medium text-gray-700 hover:bg-blue-50 hover:text-blue-900 block"
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="hidden lg:flex items-center space-x-3 text-xs font-semibold text-gray-600 border-l border-gray-200 pl-4 py-2">
            <button
              onClick={() => handlePageClick('colunistas')}
              className="hover:text-blue-900 transition-colors"
            >
              Colunistas
            </button>
            <button
              onClick={() => handlePageClick('mais-lidas')}
              className="hover:text-blue-900 transition-colors flex items-center space-x-1 text-amber-700"
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Mais Lidas</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-4/5 max-w-sm bg-white h-full shadow-2xl flex flex-col z-50 overflow-y-auto">
            <div className="p-4 bg-blue-900 text-white flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-white text-blue-900 rounded font-black flex items-center justify-center text-base">
                  BH
                </div>
                <span className="font-brand font-bold text-lg">{currentSettings?.portal_name || 'BH NOTÍCIAS'}</span>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 text-white hover:bg-blue-800 rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Mobile search */}
            <div className="p-4 border-b border-gray-200 bg-gray-50">
              <button
                onClick={handleSearchClick}
                className="w-full flex items-center space-x-2 bg-white border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-500 shadow-inner"
              >
                <Search className="w-4 h-4" />
                <span>Buscar notícias...</span>
              </button>
            </div>

            {/* Mobile Categories list */}
            <div className="p-4 flex-1">
              <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                Editorias & Categorias
              </div>
              <div className="space-y-1">
                <button
                  onClick={handleHomeClick}
                  className={`w-full text-left px-3 py-2 rounded-md text-sm font-semibold ${
                    !activeCategory ? 'bg-blue-50 text-blue-900' : 'text-gray-800 hover:bg-gray-100'
                  }`}
                >
                  Início
                </button>
                {categories.map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => handleCategoryClick(cat.slug)}
                    className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium flex items-center justify-between ${
                      activeCategory === cat.slug ? 'bg-blue-50 text-blue-900 font-bold' : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <span>{cat.name}</span>
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: cat.color || '#3b82f6' }}
                    />
                  </button>
                ))}
              </div>

              <div className="border-t border-gray-200 my-4 pt-4">
                <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                  Especiais
                </div>
                <div className="space-y-1">
                  <button
                    onClick={() => handlePageClick('ultimas')}
                    className="w-full text-left px-3 py-2 rounded-md text-sm font-medium text-red-600 hover:bg-red-50 flex items-center space-x-2"
                  >
                    <Flame className="w-4 h-4" />
                    <span>Últimas Notícias</span>
                  </button>
                  <button
                    onClick={() => handlePageClick('mais-lidas')}
                    className="w-full text-left px-3 py-2 rounded-md text-sm font-medium text-amber-700 hover:bg-amber-50 flex items-center space-x-2"
                  >
                    <TrendingUp className="w-4 h-4" />
                    <span>Mais Lidas de BH e MG</span>
                  </button>
                  <button
                    onClick={() => handlePageClick('videos')}
                    className="w-full text-left px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100 flex items-center space-x-2"
                  >
                    <Radio className="w-4 h-4 text-blue-700" />
                    <span>TV BH Notícias & Vídeos</span>
                  </button>
                  <button
                    onClick={() => handlePageClick('colunistas')}
                    className="w-full text-left px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100"
                  >
                    Colunistas & Opinião
                  </button>
                </div>
              </div>
            </div>

            {/* Mobile Footer Area */}
            <div className="p-4 border-t border-gray-200 bg-gray-50">
              {currentUser ? (
                <button
                  onClick={handleAdminClick}
                  className="w-full bg-blue-900 text-white py-2.5 rounded-md font-bold text-sm shadow-sm flex items-center justify-center space-x-2"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Painel Administrativo</span>
                </button>
              ) : (
                <button
                  onClick={handleAdminClick}
                  className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 py-2.5 rounded-md font-semibold text-sm flex items-center justify-center space-x-2"
                >
                  <User className="w-4 h-4" />
                  <span>Área da Redação / Login</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
