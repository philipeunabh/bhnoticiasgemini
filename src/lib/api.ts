import { Article, Category, Author, Source, ImportJob, Video, Banner, Comment, AISettings, PortalSettings, UserSession, AuditLog, ElectionCandidateProfile, ElectionRadarItem, ElectionVideoItem, ElectionPollResult } from '../types';

const TOKEN_KEY = 'bh_noticias_token';
const USER_KEY = 'bh_noticias_user';

export function getAuthToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function getCurrentUser(): UserSession | null {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveSession(token: string, user: UserSession): void {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {})
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(endpoint, {
    ...options,
    headers
  });

  if (!response.ok) {
    let errorMsg = `Erro na requisição (HTTP ${response.status})`;
    try {
      const errJson = await response.json();
      if (errJson.error) errorMsg = errJson.error;
    } catch {}
    throw new Error(errorMsg);
  }

  return response.json();
}

export const api = {
  // Auth helpers
  isAuthenticated: () => !!getAuthToken(),
  getCurrentUser: () => getCurrentUser(),
  logout: () => clearSession(),
  login: (email: string, password: string) =>
    request<{ token: string; user: UserSession }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    }),
  getMe: () => request<{ user: UserSession }>('/api/auth/me'),

  // Articles
  getArticles: (params: { category?: string; tag?: string; status?: string; search?: string; limit?: number; page?: number; sort?: string; all_status?: boolean } = {}) => {
    const query = new URLSearchParams();
    if (params.category) query.set('category', params.category);
    if (params.tag) query.set('tag', params.tag);
    if (params.status) query.set('status', params.status);
    if (params.search) query.set('search', params.search);
    if (params.limit) query.set('limit', String(params.limit));
    if (params.page) query.set('page', String(params.page));
    if (params.sort) query.set('sort', params.sort);
    if (params.all_status) query.set('all_status', 'true');
    return request<{ articles: Article[]; total: number; page: number; limit: number; totalPages: number }>(`/api/articles?${query.toString()}`);
  },
  getArticle: (slugOrId: string) =>
    request<{ article: Article; related: Article[] }>(`/api/articles/${slugOrId}`),
  createArticle: (data: Partial<Article>) =>
    request<{ article: Article }>('/api/articles', { method: 'POST', body: JSON.stringify(data) }),
  updateArticle: (id: string, data: Partial<Article> & { change_summary?: string }) =>
    request<{ article: Article }>(`/api/articles/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteArticle: (id: string) =>
    request<{ success: boolean }>(`/api/articles/${id}`, { method: 'DELETE' }),

  // Categories
  getCategories: () => request<{ categories: Category[] }>('/api/categories'),
  createCategory: (data: Partial<Category>) =>
    request<{ category: Category }>('/api/categories', { method: 'POST', body: JSON.stringify(data) }),
  updateCategory: (id: string, data: Partial<Category>) =>
    request<{ category: Category }>(`/api/categories/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteCategory: (id: string) =>
    request<{ success: boolean }>(`/api/categories/${id}`, { method: 'DELETE' }),

  // Authors
  getAuthors: () => request<{ authors: Author[] }>('/api/authors'),
  createAuthor: (data: Partial<Author>) =>
    request<{ author: Author }>('/api/authors', { method: 'POST', body: JSON.stringify(data) }),
  updateAuthor: (id: string, data: Partial<Author>) =>
    request<{ author: Author }>(`/api/authors/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  // Sources & Automation
  getSources: () => request<{ sources: Source[] }>('/api/sources'),
  createSource: (data: Partial<Source>) =>
    request<{ source: Source }>('/api/sources', { method: 'POST', body: JSON.stringify(data) }),
  updateSource: (id: string, data: Partial<Source>) =>
    request<{ source: Source }>(`/api/sources/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteSource: (id: string) =>
    request<{ success: boolean }>(`/api/sources/${id}`, { method: 'DELETE' }),
  testSource: (id: string) =>
    request<{ success: boolean; feedTitle: string; itemCount: number; sampleTitle: string; error?: string }>(`/api/sources/${id}/test`, { method: 'POST' }),
  syncSource: (id: string, maxItems: number = 20) =>
    request<{ success: boolean; sync: any; ai: any }>(`/api/sources/${id}/sync`, { method: 'POST', body: JSON.stringify({ maxItems }) }),

  // Import Jobs
  getImportJobs: (status?: string, limit: number = 50) => {
    const q = new URLSearchParams();
    if (status) q.set('status', status);
    q.set('limit', String(limit));
    return request<{ jobs: ImportJob[]; total: number }>(`/api/import-jobs?${q.toString()}`);
  },
  processPendingJobs: (limit: number = 10) =>
    request<{ success: boolean; processed: number; published: number; errors: number }>('/api/import-jobs/process-pending', { method: 'POST', body: JSON.stringify({ limit }) }),

  // AI Central
  getAISettings: () => request<{ ai_settings: AISettings }>('/api/ai/settings'),
  updateAISettings: (data: Partial<AISettings>) =>
    request<{ ai_settings: AISettings }>('/api/ai/settings', { method: 'PUT', body: JSON.stringify(data) }),
  testAIConnection: (provider: string) =>
    request<{ success: boolean; message?: string; error?: string }>('/api/ai/test-connection', { method: 'POST', body: JSON.stringify({ provider }) }),
  runAIAction: (action: string, input: { title?: string; subtitle?: string; content?: string; category?: string }) =>
    request<any>('/api/ai/action', { method: 'POST', body: JSON.stringify({ action, input }) }),

  // Videos
  getVideos: () => request<{ videos: Video[] }>('/api/videos'),
  createVideo: (data: Partial<Video>) =>
    request<{ video: Video }>('/api/videos', { method: 'POST', body: JSON.stringify(data) }),

  // Banners
  getBanners: () => request<{ banners: Banner[] }>('/api/banners'),
  createBanner: (data: Partial<Banner>) =>
    request<{ banner: Banner }>('/api/banners', { method: 'POST', body: JSON.stringify(data) }),
  updateBanner: (id: string, data: Partial<Banner>) =>
    request<{ banner: Banner }>(`/api/banners/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  clickBanner: (id: string) =>
    request<{ success: boolean }>(`/api/banners/${id}/click`, { method: 'POST' }),

  // Comments
  getComments: () => request<{ comments: Comment[] }>('/api/comments'),
  postComment: (data: { article_id: string; article_title: string; author_name: string; author_email: string; content: string }) =>
    request<{ comment: Comment; message: string }>('/api/comments', { method: 'POST', body: JSON.stringify(data) }),
  updateCommentStatus: (id: string, status: Comment['status']) =>
    request<{ comment: Comment }>(`/api/comments/${id}`, { method: 'PUT', body: JSON.stringify({ status }) }),

  // Eleições 2026 & Eleições em Minas Module
  getElectionCandidates: (params?: { candidate?: string; office_type?: string; state?: string } | string) => {
    let q = '';
    if (typeof params === 'string') {
      q = params ? `?candidate=${encodeURIComponent(params)}` : '';
    } else if (params) {
      const searchParams = new URLSearchParams();
      if (params.candidate && params.candidate !== 'todos') searchParams.set('candidate', params.candidate);
      if (params.office_type && params.office_type !== 'todos') searchParams.set('office_type', params.office_type);
      if (params.state && params.state !== 'todos') searchParams.set('state', params.state);
      const str = searchParams.toString();
      if (str) q = `?${str}`;
    }
    return request<{
      candidates: ElectionCandidateProfile[];
      allCandidates?: ElectionCandidateProfile[];
      radarItems: ElectionRadarItem[];
      polls: ElectionPollResult[];
    }>(`/api/elections/candidates${q}`);
  },
  searchElectionCandidatesAI: (data: { query: string; officeType?: string }) =>
    request<{ success: boolean; results: ElectionCandidateProfile[]; source: string }>('/api/elections/candidates/search-ai', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
  saveElectionCandidate: (data: Partial<ElectionCandidateProfile> & { name: string }) =>
    request<{ success: boolean; candidate: ElectionCandidateProfile }>('/api/elections/candidates', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
  deleteElectionCandidate: (id: string) =>
    request<{ success: boolean; message: string }>(`/api/elections/candidates/${id}`, {
      method: 'DELETE'
    }),
  getElectionRadar: (params?: { candidate?: string; office_type?: string } | string) => {
    let q = '';
    if (typeof params === 'string') {
      q = params ? `?candidate=${encodeURIComponent(params)}` : '';
    } else if (params) {
      const searchParams = new URLSearchParams();
      if (params.candidate && params.candidate !== 'todos') searchParams.set('candidate', params.candidate);
      if (params.office_type && params.office_type !== 'todos') searchParams.set('office_type', params.office_type);
      const str = searchParams.toString();
      if (str) q = `?${str}`;
    }
    return request<{ radarItems: ElectionRadarItem[]; polls: ElectionPollResult[] }>(`/api/elections/radar${q}`);
  },
  getElectionVideos: (candidate?: string, categoryTag?: string) => {
    const searchParams = new URLSearchParams();
    if (candidate && candidate !== 'todos') searchParams.set('candidate', candidate);
    if (categoryTag && categoryTag !== 'todos') searchParams.set('category_tag', categoryTag);
    const q = searchParams.toString() ? `?${searchParams.toString()}` : '';
    return request<{ videos: ElectionVideoItem[] }>(`/api/elections/videos${q}`);
  },
  generateElectionArticle: (data: {
    candidate: string;
    topic?: string;
    editorialStyle?: string;
    focusRegion?: string;
    autoPublish?: boolean;
    categoryId?: string;
    videoEmbedUrl?: string;
  }) => request<{ article: Article; aiData: any }>('/api/elections/generate-article', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  batchGenerateElectionArticles: (candidateIds?: string[]) =>
    request<{ created: number; articles: Article[] }>('/api/elections/batch-generate', {
      method: 'POST',
      body: JSON.stringify({ candidateIds })
    }),
  importElectionVideo: (data: {
    id?: string;
    title: string;
    youtube_id: string;
    youtube_url?: string;
    thumbnail_url?: string;
    duration?: string;
    channel?: string;
    description?: string;
    candidate_tagged?: string;
  }) => request<{ success: boolean; video: Video }>('/api/elections/import-video', {
    method: 'POST',
    body: JSON.stringify(data)
  }),

  // Newsletter
  subscribeNewsletter: (email: string, name?: string) =>
    request<{ success: boolean; message: string }>('/api/newsletter/subscribe', { method: 'POST', body: JSON.stringify({ email, name }) }),
  getNewsletterSubscribers: () => request<{ subscribers: any[]; total: number }>('/api/newsletter'),

  // Settings & Analytics
  getSettings: () => request<{ settings: PortalSettings }>('/api/settings'),
  getPortalSettings: () => request<{ settings: PortalSettings }>('/api/settings'),
  updateSettings: (data: Partial<PortalSettings>) =>
    request<{ settings: PortalSettings }>('/api/settings', { method: 'PUT', body: JSON.stringify(data) }),
  updatePortalSettings: (data: Partial<PortalSettings>) =>
    request<{ settings: PortalSettings }>('/api/settings', { method: 'PUT', body: JSON.stringify(data) }),
  getAnalytics: () => request<{
    metrics: {
      totalArticles: number;
      publishedArticles: number;
      draftArticles: number;
      totalViews: number;
      activeSources: number;
      pendingJobs: number;
      totalUsers: number;
      totalSubscribers: number;
    };
    viewsByDay: Array<{ name: string; visualizacoes: number; artigos: number }>;
    categoryStats: Array<{ name: string; count: number; views: number; color: string }>;
    topArticles: Array<{ id: string; title: string; views: number; category: string }>;
  }>('/api/analytics'),
  getAnalyticsStats: () => request<{ stats: any }>('/api/analytics'),
  getWeatherBH: () => Promise.resolve({ temp: 27, text: 'Ensolarado em BH', icon: '☀️' }),
  getLogs: () => request<{ logs: AuditLog[] }>('/api/logs'),
  exportDatabaseBackup: () => request<any>('/api/backup/export'),
  restoreBackup: (data: any) =>
    request<{ success: boolean; message: string }>('/api/backup/restore', { method: 'POST', body: JSON.stringify(data) })
};
