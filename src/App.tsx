import React, { useState, useEffect } from 'react';
import {
  Header,
  Footer,
  BreakingTicker,
  LeadHeroGrid,
  CategorySection,
  RankingSidebar,
  VideoSlider,
  BannerSlot,
  ArticleView,
  CategoryPage,
  SearchPage,
  ColumnistsPage,
  VideosPage,
  InstitutionalPage,
  CookieConsent
} from './components';
import {
  AdminLayout,
  AdminLoginModal,
  AdminDashboardHome,
  AdminArticlesList,
  AdminArticleEditor,
  AdminAutomationCentral,
  AdminAICentral,
  AdminCategoriesManager,
  AdminAuthorsManager,
  AdminBannersManager,
  AdminVideosManager,
  AdminCommentsManager,
  AdminNewsletterManager,
  AdminAnalyticsSEO,
  AdminPortalSettings,
  AdminElectionsManager
} from './components/admin';
import {
  Article,
  Category,
  Author,
  Banner,
  Video,
  PortalSettings,
  User,
  PageView
} from './types';
import { api } from './lib/api';

export default function App() {
  // Navigation State
  const [currentView, setCurrentView] = useState<PageView>('home');
  const [selectedArticleSlug, setSelectedArticleSlug] = useState<string | null>(null);
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [institutionalType, setInstitutionalType] = useState<'about' | 'expediente' | 'terms' | 'privacy' | 'editorial' | 'contact' | 'advertise'>('about');
  
  // Admin State
  const [adminTab, setAdminTab] = useState<string>('dashboard');
  const [editingArticleId, setEditingArticleId] = useState<string | null>(null);
  const [showLoginModal, setShowLoginModal] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Portal Data State
  const [articles, setArticles] = useState<Article[]>([]);
  const [leadArticle, setLeadArticle] = useState<Article | null>(null);
  const [secondaryArticles, setSecondaryArticles] = useState<Article[]>([]);
  const [breakingArticles, setBreakingArticles] = useState<Article[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [authors, setAuthors] = useState<Author[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [videos, setVideos] = useState<Video[]>([]);
  const [portalSettings, setPortalSettings] = useState<PortalSettings | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [weather, setWeather] = useState<{ temp: number; text: string; icon: string }>({
    temp: 27,
    text: 'Ensolarado em BH',
    icon: '☀️'
  });

  // Load initial public data
  const loadPortalData = async () => {
    try {
      const [
        articlesRes,
        categoriesRes,
        authorsRes,
        bannersRes,
        videosRes,
        settingsRes,
        weatherRes
      ] = await Promise.all([
        api.getArticles({ limit: 30 }),
        api.getCategories(),
        api.getAuthors(),
        api.getBanners(),
        api.getVideos(),
        api.getPortalSettings(),
        api.getWeatherBH()
      ]);

      const allArts = articlesRes.articles;
      setArticles(allArts);

      // Distribute Lead & Secondary
      const lead = allArts.find(a => a.is_lead) || allArts[0] || null;
      const secondaries = allArts.filter(a => a.id !== lead?.id && (a.is_secondary || true)).slice(0, 4);
      const breakings = allArts.filter(a => a.is_breaking || false);

      setLeadArticle(lead);
      setSecondaryArticles(secondaries);
      setBreakingArticles(breakings.length > 0 ? breakings : allArts.slice(0, 4));
      setCategories(categoriesRes.categories);
      setAuthors(authorsRes.authors);
      setBanners(bannersRes.banners);
      setVideos(videosRes.videos);
      setPortalSettings(settingsRes.settings);
      setWeather(weatherRes);
    } catch (err) {
      console.error('Failed to load initial portal data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Check login on startup
  useEffect(() => {
    loadPortalData();

    if (api.isAuthenticated()) {
      const cached = api.getCurrentUser();
      if (cached) {
        setCurrentUser(cached);
      }
      api.getMe()
        .then(res => setCurrentUser(res.user))
        .catch(() => {
          api.logout();
          setCurrentUser(null);
        });
    }
  }, []);

  // Handle URL hash changes or browser history back/forward
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentView, selectedArticleSlug, selectedCategorySlug, adminTab]);

  // Navigation handlers
  const handleNavigate = (view: PageView, param?: string) => {
    setCurrentView(view);
    if (view === 'article' && param) {
      setSelectedArticleSlug(param);
    } else if (view === 'category' && param) {
      setSelectedCategorySlug(param);
    } else if (view === 'search') {
      setSearchQuery(param || '');
    } else if (view === 'institutional' && param) {
      setInstitutionalType(param as any);
    } else if (view === 'admin') {
      if (!api.isAuthenticated()) {
        setShowLoginModal(true);
      }
    }
  };

  const handleOpenArticle = (slugOrId: string) => {
    setSelectedArticleSlug(slugOrId);
    setCurrentView('article');
  };

  const handleOpenCategory = (slug: string) => {
    setSelectedCategorySlug(slug);
    setCurrentView('category');
  };

  const handleSearchSubmit = (query: string) => {
    setSearchQuery(query);
    setCurrentView('search');
  };

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    setShowLoginModal(false);
    setCurrentView('admin');
  };

  const handleLogout = () => {
    api.logout();
    setCurrentUser(null);
    setCurrentView('home');
  };

  // ----------------------------------------------------
  // ADMIN VIEW ROUTING
  // ----------------------------------------------------
  if (currentView === 'admin') {
    if (!currentUser) {
      return (
        <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
          <div className="bg-white p-8 rounded-xl max-w-md w-full text-center space-y-4">
            <h2 className="font-brand font-black text-2xl text-gray-900">Acesso Restrito</h2>
            <p className="text-gray-600 text-xs">Você precisa estar autenticado como editor para acessar o painel administrativo.</p>
            <div className="flex space-x-2 pt-2">
              <button
                onClick={() => setShowLoginModal(true)}
                className="flex-1 bg-blue-900 text-white font-bold py-2.5 rounded-md text-xs uppercase tracking-wider"
              >
                Fazer Login
              </button>
              <button
                onClick={() => setCurrentView('home')}
                className="px-4 py-2.5 border border-gray-300 text-gray-700 font-semibold rounded-md text-xs"
              >
                Voltar ao Portal
              </button>
            </div>
          </div>
          {showLoginModal && (
            <AdminLoginModal
              onClose={() => {
                setShowLoginModal(false);
                setCurrentView('home');
              }}
              onSuccess={handleLoginSuccess}
            />
          )}
        </div>
      );
    }

    return (
      <AdminLayout
        currentUser={currentUser}
        activeTab={adminTab}
        onSelectTab={(tab) => {
          setAdminTab(tab);
          if (tab === 'new_article') {
            setEditingArticleId(null);
          }
        }}
        onTabChange={(tab) => {
          setAdminTab(tab);
          if (tab === 'new_article') {
            setEditingArticleId(null);
          }
        }}
        onLogout={handleLogout}
        onOpenPortal={() => setCurrentView('home')}
        onViewPortal={() => setCurrentView('home')}
      >
        {adminTab === 'dashboard' && (
          <AdminDashboardHome
            onNavigate={(tab) => {
              setAdminTab(tab);
              if (tab === 'new_article') {
                setEditingArticleId(null);
              }
            }}
            onEditArticle={(id) => {
              setEditingArticleId(id);
              setAdminTab('new_article');
            }}
            onNewArticle={() => {
              setEditingArticleId(null);
              setAdminTab('new_article');
            }}
            onViewArticles={() => setAdminTab('articles')}
            onViewAutomation={() => setAdminTab('automation')}
            onViewAI={() => setAdminTab('ai_central')}
          />
        )}

        {adminTab === 'elections' && (
          <AdminElectionsManager
            onNavigateToArticle={(id) => {
              setEditingArticleId(id);
              setAdminTab('new_article');
            }}
            onViewPortalArticle={handleOpenArticle}
          />
        )}

        {adminTab === 'articles' && (
          <AdminArticlesList
            categories={categories}
            onNewArticle={() => {
              setEditingArticleId(null);
              setAdminTab('new_article');
            }}
            onEditArticle={(id) => {
              setEditingArticleId(id);
              setAdminTab('new_article');
            }}
            onViewArticle={handleOpenArticle}
          />
        )}

        {adminTab === 'new_article' && (
          <AdminArticleEditor
            articleId={editingArticleId}
            categories={categories}
            authors={authors}
            onBack={() => setAdminTab('articles')}
            onSaved={() => {
              loadPortalData();
              setAdminTab('articles');
            }}
          />
        )}

        {adminTab === 'automation' && (
          <AdminAutomationCentral
            categories={categories}
            authors={authors}
          />
        )}

        {adminTab === 'ai_central' && (
          <AdminAICentral />
        )}

        {adminTab === 'categories' && (
          <AdminCategoriesManager
            categories={categories}
            onRefresh={loadPortalData}
          />
        )}

        {adminTab === 'authors' && (
          <AdminAuthorsManager
            authors={authors}
            onRefresh={loadPortalData}
          />
        )}

        {adminTab === 'banners' && (
          <AdminBannersManager />
        )}

        {adminTab === 'videos' && (
          <AdminVideosManager
            categories={categories}
          />
        )}

        {adminTab === 'comments' && (
          <AdminCommentsManager />
        )}

        {adminTab === 'newsletter' && (
          <AdminNewsletterManager />
        )}

        {adminTab === 'analytics' && (
          <AdminAnalyticsSEO />
        )}

        {adminTab === 'settings' && (
          <AdminPortalSettings />
        )}
      </AdminLayout>
    );
  }

  // ----------------------------------------------------
  // PUBLIC PORTAL VIEWS
  // ----------------------------------------------------
  return (
    <div className="min-h-screen flex flex-col bg-gray-50 text-gray-900 selection:bg-blue-900 selection:text-white">
      {/* Top Header */}
      <Header
        categories={categories}
        weather={weather}
        onNavigate={handleNavigate}
        onSearch={handleSearchSubmit}
        onOpenAdmin={() => {
          if (currentUser) {
            setCurrentView('admin');
          } else {
            setShowLoginModal(true);
          }
        }}
        activeCategory={selectedCategorySlug || undefined}
      />

      {/* Breaking News Ticker */}
      {breakingArticles.length > 0 && (
        <BreakingTicker
          articles={breakingArticles}
          onArticleClick={handleOpenArticle}
        />
      )}

      {/* Superbanner Top Slot */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4 w-full">
        <BannerSlot position="top" banners={banners} />
      </div>

      {/* Main Public Content Switch */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full">
        {loading ? (
          <div className="py-32 text-center text-gray-500">
            <div className="inline-block w-10 h-10 border-4 border-blue-900 border-t-transparent rounded-full animate-spin mb-3" />
            <p className="font-brand font-bold text-sm text-gray-800">Carregando portal BH Notícias...</p>
            <p className="text-xs text-gray-500 mt-1">Conectando às fontes e atualizando tempo real</p>
          </div>
        ) : currentView === 'home' ? (
          <div className="space-y-10">
            {/* Lead Hero Grid: Manchete 1 + 4 Secundárias */}
            {leadArticle && (
              <LeadHeroGrid
                leadArticle={leadArticle}
                secondaryArticles={secondaryArticles}
                onArticleClick={handleOpenArticle}
                onCategoryClick={handleOpenCategory}
              />
            )}

            {/* Banner Below Hero */}
            <BannerSlot position="below_hero" banners={banners} />

            {/* Main Editorial Grid: Categories (Left 8 cols) + Ranking Sidebar (Right 4 cols) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left 8 Cols: Category Sections */}
              <div className="lg:col-span-8 space-y-10">
                {categories.slice(0, 4).map(cat => {
                  const catArticles = articles.filter(a => a.category_id === cat.id || a.category?.slug === cat.slug);
                  return (
                    <CategorySection
                      key={cat.id}
                      category={cat}
                      articles={catArticles}
                      onArticleClick={handleOpenArticle}
                      onCategoryClick={handleOpenCategory}
                    />
                  );
                })}

                {/* Banner Between Sections */}
                <BannerSlot position="between_sections" banners={banners} />

                {categories.slice(4).map(cat => {
                  const catArticles = articles.filter(a => a.category_id === cat.id || a.category?.slug === cat.slug);
                  return (
                    <CategorySection
                      key={cat.id}
                      category={cat}
                      articles={catArticles}
                      onArticleClick={handleOpenArticle}
                      onCategoryClick={handleOpenCategory}
                    />
                  );
                })}
              </div>

              {/* Right 4 Cols: Ranking Sidebar (Mais Lidas, Plantão, Cotações, Clima) */}
              <div className="lg:col-span-4 sticky top-4 space-y-6">
                <RankingSidebar
                  articles={articles}
                  onArticleClick={handleOpenArticle}
                />
                <BannerSlot position="sidebar" banners={banners} />
              </div>
            </div>

            {/* TV BH Notícias Video Slider */}
            {videos.length > 0 && (
              <VideoSlider
                videos={videos}
                onVideoClick={(v) => {
                  setCurrentView('videos');
                }}
              />
            )}
          </div>
        ) : currentView === 'article' ? (
          <ArticleView
            articleSlugOrId={selectedArticleSlug || ''}
            onNavigate={handleNavigate}
            onArticleClick={handleOpenArticle}
            onCategoryClick={handleOpenCategory}
          />
        ) : currentView === 'category' ? (
          <CategoryPage
            categorySlug={selectedCategorySlug || 'geral'}
            onArticleClick={handleOpenArticle}
            onCategoryClick={handleOpenCategory}
          />
        ) : currentView === 'search' ? (
          <SearchPage
            initialQuery={searchQuery}
            categories={categories}
            onArticleClick={handleOpenArticle}
          />
        ) : currentView === 'columnists' ? (
          <ColumnistsPage
            authors={authors.filter(a => a.is_columnist)}
            articles={articles}
            onArticleClick={handleOpenArticle}
          />
        ) : currentView === 'videos' ? (
          <VideosPage
            videos={videos}
            categories={categories}
            onArticleClick={handleOpenArticle}
          />
        ) : currentView === 'institutional' ? (
          <InstitutionalPage
            type={institutionalType}
            portalSettings={portalSettings}
            onNavigate={handleNavigate}
          />
        ) : null}
      </main>

      {/* Footer */}
      <Footer
        categories={categories}
        portalSettings={portalSettings}
        onNavigate={handleNavigate}
        onOpenAdmin={() => {
          if (currentUser) {
            setCurrentView('admin');
          } else {
            setShowLoginModal(true);
          }
        }}
      />

      {/* Cookie Consent Banner */}
      <CookieConsent />

      {/* Admin Login Modal */}
      {showLoginModal && (
        <AdminLoginModal
          onClose={() => setShowLoginModal(false)}
          onSuccess={handleLoginSuccess}
        />
      )}
    </div>
  );
}
