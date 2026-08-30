import React, { useState } from 'react';
import {
  LayoutDashboard,
  FileText,
  PlusCircle,
  Radio,
  Sparkles,
  Layers,
  Users,
  Image as ImageIcon,
  Film,
  MessageSquare,
  Mail,
  BarChart3,
  Sliders,
  Settings,
  History,
  LogOut,
  ExternalLink,
  Menu,
  X,
  ShieldCheck,
  ChevronRight,
  Vote
} from 'lucide-react';
import { UserSession } from '../../types';
import { clearSession } from '../../lib/api';

interface AdminLayoutProps {
  currentUser: UserSession;
  activeTab: string;
  onSelectTab?: (tab: string) => void;
  onTabChange?: (tab: string) => void;
  onOpenPortal?: () => void;
  onViewPortal?: () => void;
  onLogout?: () => void;
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  currentUser,
  activeTab,
  onSelectTab,
  onTabChange,
  onOpenPortal,
  onViewPortal,
  onLogout,
  children
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleSelectTab = (tabId: string) => {
    const normalizedTab = tabId === 'article_new' ? 'new_article' : tabId;
    if (onTabChange) {
      onTabChange(normalizedTab);
    } else if (onSelectTab) {
      onSelectTab(normalizedTab);
    }
    setSidebarOpen(false);
  };

  const handleOpenPortal = () => {
    if (onViewPortal) {
      onViewPortal();
    } else if (onOpenPortal) {
      onOpenPortal();
    }
  };

  const menuItems = [
    { id: 'dashboard', label: 'Visão Geral & KPIs', icon: LayoutDashboard, badge: null },
    { id: 'elections', label: 'Eleições 2026 (Radar & IA)', icon: Vote, badge: '2026' },
    { id: 'articles', label: 'Matérias & Notícias', icon: FileText, badge: null },
    { id: 'new_article', label: 'Nova Matéria (+ IA)', icon: PlusCircle, badge: 'IA' },
    { id: 'automation', label: 'Central de Automação', icon: Radio, badge: 'RSS' },
    { id: 'ai_central', label: 'Central de Inteligência Artificial', icon: Sparkles, badge: 'Gemini' },
    { id: 'categories', label: 'Editorias & Categorias', icon: Layers, badge: null },
    { id: 'authors', label: 'Jornalistas & Colunistas', icon: Users, badge: null },
    { id: 'banners', label: 'Publicidade & Banners', icon: ImageIcon, badge: null },
    { id: 'videos', label: 'TV BH Notícias & Vídeos', icon: Film, badge: null },
    { id: 'comments', label: 'Moderação de Comentários', icon: MessageSquare, badge: null },
    { id: 'newsletter', label: 'Newsletter & Leads', icon: Mail, badge: null },
    { id: 'analytics', label: 'Analytics, SEO & Discover', icon: BarChart3, badge: null },
    { id: 'settings', label: 'Configurações do Portal', icon: Settings, badge: null }
  ];

  const handleLogout = () => {
    clearSession();
    if (onLogout) onLogout();
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Top Admin Navigation Header */}
      <header className="bg-blue-950 text-white border-b border-blue-900 sticky top-0 z-40 px-4 py-2.5 flex items-center justify-between shadow-xs">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden p-1.5 hover:bg-blue-900 rounded-md"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div
            onClick={() => handleSelectTab('dashboard')}
            className="cursor-pointer flex items-center space-x-2 select-none"
          >
            <div className="w-8 h-8 bg-white text-blue-900 font-brand font-black rounded-md flex items-center justify-center text-sm shadow-xs">
              BH
            </div>
            <div>
              <span className="font-brand font-extrabold text-base tracking-tight text-white block leading-none">
                BH NOTÍCIAS
              </span>
              <span className="text-[10px] text-blue-300 font-medium">Painel Editorial</span>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-3 text-xs">
          <button
            onClick={handleOpenPortal}
            className="flex items-center space-x-1.5 bg-blue-900 hover:bg-blue-800 text-white px-3 py-1.5 rounded-md font-semibold transition-colors cursor-pointer"
          >
            <span>Ver Portal Ao Vivo</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>

          <div className="hidden sm:flex items-center space-x-2 border-l border-blue-900 pl-3">
            <img
              src={currentUser.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
              alt={currentUser.name}
              className="w-7 h-7 rounded-full object-cover border border-blue-400"
            />
            <div className="text-left">
              <span className="font-bold block text-white leading-tight">{currentUser.name}</span>
              <span className="text-[10px] text-blue-300 uppercase font-semibold">{currentUser.role}</span>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="p-1.5 text-gray-300 hover:text-white hover:bg-blue-900 rounded-md cursor-pointer ml-2"
            title="Sair do Painel"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar Navigation */}
        <aside
          className={`fixed inset-y-0 left-0 z-30 w-64 bg-gray-900 text-gray-300 transform transition-transform duration-200 ease-in-out lg:translate-x-0 lg:static lg:inset-0 flex flex-col ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="p-4 border-b border-gray-800 flex items-center justify-between lg:hidden">
            <span className="font-bold text-white text-sm">Menu Administrativo</span>
            <button onClick={() => setSidebarOpen(false)} className="text-gray-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Nav Items */}
          <nav className="flex-1 overflow-y-auto p-3 space-y-1">
            {menuItems.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id || (item.id === 'new_article' && activeTab === 'article_new') || (item.id === 'article_new' && activeTab === 'new_article');
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    handleSelectTab(item.id);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-blue-700 text-white shadow-xs font-bold'
                      : 'text-gray-400 hover:text-white hover:bg-gray-800'
                  }`}
                >
                  <div className="flex items-center space-x-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-gray-400'}`} />
                    <span>{item.label}</span>
                  </div>

                  {item.badge && (
                    <span className="text-[9px] bg-blue-500/20 text-blue-300 font-bold px-1.5 py-0.5 rounded-sm">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Sidebar Footer */}
          <div className="p-3 bg-gray-950 border-t border-gray-800 text-[11px] text-gray-500">
            <div className="flex items-center space-x-1.5 text-emerald-400 mb-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-bold">Robô Editorial Ativo</span>
            </div>
            <span>Auto-sync a cada 60 segundos</span>
          </div>
        </aside>

        {/* Main Content View */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
};
