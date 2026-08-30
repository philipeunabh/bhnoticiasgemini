export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  color: string;
  order: number;
  is_in_menu: boolean;
  parent_id?: string | null;
  created_at?: string;
}

export interface Author {
  id: string;
  name: string;
  slug: string;
  role_title: string;
  avatar_url: string;
  bio: string;
  email: string;
  social_links?: {
    x?: string;
    instagram?: string;
    linkedin?: string;
  };
  is_columnist: boolean;
  is_active: boolean;
}

export interface ArticleVersion {
  id: string;
  article_id: string;
  version_num: number;
  title: string;
  subtitle: string;
  content: string;
  change_summary: string;
  updated_by: string;
  created_at: string;
}

export interface Article {
  id: string;
  title: string;
  slug: string;
  subtitle: string;
  content: string;
  summary: string;
  category_id: string;
  subcategory_id?: string | null;
  author_id: string;
  featured_image: string;
  image_caption?: string;
  image_credit?: string;
  status: 'draft' | 'in_review' | 'approved' | 'scheduled' | 'published' | 'updated' | 'archived';
  is_breaking: boolean;
  is_lead: boolean;
  is_secondary: boolean;
  views_count: number;
  source_name?: string;
  source_url?: string;
  source_guid?: string;
  tags: string[];
  read_time_minutes: number;
  meta_title?: string;
  meta_description?: string;
  social_post_text?: string;
  audio_tts_url?: string;
  published_at: string;
  scheduled_for?: string | null;
  created_at: string;
  updated_at: string;
  category?: {
    id: string;
    name: string;
    slug: string;
    color: string;
  };
  author?: {
    id: string;
    name: string;
    role_title: string;
    avatar_url: string;
  };
  versions?: ArticleVersion[];
  comments?: Comment[];
}

export interface Source {
  id: string;
  name: string;
  type: 'rss' | 'api' | 'youtube' | 'site';
  url: string;
  category_id: string;
  default_author_id: string;
  auto_mode: 'draft' | 'process_only' | 'auto_publish';
  interval_minutes: number;
  required_keywords: string[];
  excluded_keywords: string[];
  is_active: boolean;
  last_run_at?: string | null;
  next_run_at?: string | null;
  total_imported: number;
  error_count: number;
  last_error?: string | null;
}

export interface ImportJob {
  id: string;
  source_id: string;
  source_name: string;
  original_title: string;
  original_url: string;
  original_content: string;
  original_image?: string;
  original_date?: string;
  original_author?: string;
  status: 'pending' | 'extracting' | 'deduplicating' | 'ai_processing' | 'completed' | 'published' | 'duplicate' | 'ignored' | 'error';
  error_message?: string;
  ai_model?: string;
  article_id?: string;
  created_at: string;
  processed_at?: string;
}

export interface Video {
  id: string;
  title: string;
  description: string;
  youtube_id: string;
  youtube_url: string;
  thumbnail_url: string;
  category_id: string;
  status: 'published' | 'draft';
  is_featured: boolean;
  published_at: string;
}

export interface Banner {
  id: string;
  name: string;
  position: 'top' | 'below_hero' | 'between_sections' | 'sidebar' | 'in_article' | 'before_related' | 'footer';
  image_url?: string;
  target_url?: string;
  script_code?: string;
  is_adsense: boolean;
  is_mobile: boolean;
  is_desktop: boolean;
  is_active: boolean;
  clicks_count: number;
  views_count: number;
}

export interface Comment {
  id: string;
  article_id: string;
  article_title: string;
  author_name: string;
  author_email: string;
  content: string;
  status: 'pending' | 'approved' | 'spam' | 'blocked';
  created_at: string;
}

export interface AISettings {
  active_provider: 'gemini' | 'openai' | 'claude';
  gemini: {
    api_key: string;
    model: string;
    is_active: boolean;
  };
  openai: {
    api_key: string;
    model: string;
    is_active: boolean;
  };
  claude: {
    api_key: string;
    model: string;
    is_active: boolean;
  };
  editorial_prompt: string;
  auto_generate_images: boolean;
  auto_tag_generation: boolean;
  auto_seo: boolean;
}

export interface PortalSettings {
  name?: string;
  portal_name?: string;
  tagline?: string;
  description?: string;
  domain?: string;
  contact_email?: string;
  contact_phone?: string;
  address?: string;
  logo_text?: string;
  accent_color?: string;
  secondary_color?: string;
  header_style?: 'standard' | 'compact' | 'bold';
  enable_tts?: boolean;
  enable_comments?: boolean;
  enable_push?: boolean;
  enable_dark_mode?: boolean;
  adsense_publisher_id?: string;
  adsense_enabled?: boolean;
  google_analytics_id?: string;
  social_links?: {
    instagram?: string;
    facebook?: string;
    x?: string;
    youtube?: string;
    whatsapp?: string;
    tiktok?: string;
  };
  home_sections?: Array<{
    id: string;
    title: string;
    type: 'hero_grid' | 'breaking_ticker' | 'category_feed' | 'video_slider' | 'side_ranking' | 'two_column' | 'bento';
    category_slug?: string;
    limit: number;
    enabled: boolean;
    order: number;
  }>;
}

export interface UserSession {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'editor' | 'journalist' | 'columnist' | 'reviewer';
  avatar_url?: string;
  bio?: string;
}

export type User = UserSession;

export interface NewsletterSubscriber {
  id: string;
  email: string;
  name?: string;
  is_active: boolean;
  created_at: string;
}

export type PageView = 'home' | 'article' | 'category' | 'search' | 'columnists' | 'videos' | 'institutional' | 'admin';

export interface AuditLog {
  id: string;
  user_email: string;
  action: string;
  entity_type: string;
  entity_id?: string;
  details: string;
  created_at: string;
}

export interface ElectionCandidateProfile {
  id: string;
  name: string;
  popular_name: string;
  party: string;
  current_role: string;
  target_office: string;
  coalition_summary: string;
  avatar_url: string;
  banner_url: string;
  polling_average: number;
  recent_news_count: number;
  key_proposals: string[];
  political_alignment: 'Direita / Conservador' | 'Centro-Direita / Liberal' | 'Centro' | 'Centro-Esquerda / Progressista' | 'Esquerda';
}

export interface ElectionRadarItem {
  id: string;
  candidate_name: string;
  candidate_id: string;
  title: string;
  summary: string;
  source_outlet: string;
  published_at: string;
  sentiment: 'positivo' | 'neutro' | 'critico';
  category_tag: 'Pesquisa' | 'Alianças' | 'Discurso' | 'Economia' | 'Minas Gerais' | 'Debate' | 'Judiciário';
  suggested_prompt: string;
  relevance_score: number;
}

export interface ElectionVideoItem {
  id: string;
  title: string;
  channel: string;
  youtube_id: string;
  youtube_url: string;
  thumbnail_url: string;
  duration: string;
  published_at: string;
  candidate_tagged: string;
  description: string;
}

export interface ElectionPollResult {
  institute: string;
  date: string;
  sample_size: number;
  margin_error: string;
  scenario: string;
  results: Array<{ candidate: string; percentage: number; color: string }>;
}


