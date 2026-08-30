import fs from 'fs';
import path from 'path';

// Data storage file path
const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'bh_noticias_db.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export interface User {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: 'admin' | 'editor' | 'journalist' | 'columnist' | 'reviewer';
  bio?: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  color: string;
  order: number;
  is_in_menu: boolean;
  parent_id?: string | null;
  created_at: string;
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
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
  required_keywords: string[]; // e.g. ["Belo Horizonte", "Minas Gerais"]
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
  start_date?: string;
  end_date?: string;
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

export interface Newsletter {
  id: string;
  email: string;
  name?: string;
  status: 'subscribed' | 'unsubscribed';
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
  name: string;
  description: string;
  domain: string;
  contact_email: string;
  contact_phone: string;
  address: string;
  logo_text: string;
  accent_color: string;
  secondary_color: string;
  header_style: 'standard' | 'compact' | 'bold';
  enable_tts: boolean;
  enable_comments: boolean;
  enable_push: boolean;
  enable_dark_mode: boolean;
  adsense_publisher_id: string;
  adsense_enabled: boolean;
  google_analytics_id: string;
  social_links: {
    instagram: string;
    facebook: string;
    x: string;
    youtube: string;
    whatsapp: string;
    tiktok: string;
  };
  home_sections: Array<{
    id: string;
    title: string;
    type: 'hero_grid' | 'breaking_ticker' | 'category_feed' | 'video_slider' | 'side_ranking' | 'two_column' | 'bento';
    category_slug?: string;
    limit: number;
    enabled: boolean;
    order: number;
  }>;
}

export interface ElectionCandidateProfile {
  id: string;
  name: string;
  popular_name: string;
  party: string;
  current_role: string;
  target_office: string;
  office_type: 'presidencia' | 'governo_mg' | 'senado_mg' | 'deputado_federal_mg' | 'deputado_estadual_mg';
  state: string; // 'BR' or 'MG'
  coalition_summary: string;
  avatar_url: string;
  banner_url: string;
  polling_average: number;
  recent_news_count: number;
  key_proposals: string[];
  political_alignment: 'Direita / Conservador' | 'Centro-Direita / Liberal' | 'Centro-Direita / Conservador' | 'Centro' | 'Centro-Esquerda / Progressista' | 'Esquerda' | string;
  biography?: string;
  electoral_base?: string;
  recent_votes?: string;
  video_highlights?: Array<{ title: string; youtube_id: string }>;
  is_featured?: boolean;
}

export interface AuditLog {
  id: string;
  user_email: string;
  action: string;
  entity_type: string;
  entity_id?: string;
  details: string;
  created_at: string;
}

export interface PageView {
  id: string;
  article_id?: string;
  url: string;
  device: 'desktop' | 'mobile' | 'tablet';
  referrer?: string;
  created_at: string;
}

export interface DatabaseSchema {
  users: User[];
  categories: Category[];
  tags: Tag[];
  authors: Author[];
  articles: Article[];
  article_versions: ArticleVersion[];
  sources: Source[];
  import_jobs: ImportJob[];
  videos: Video[];
  banners: Banner[];
  comments: Comment[];
  newsletters: Newsletter[];
  ai_settings: AISettings;
  portal_settings: PortalSettings;
  audit_logs: AuditLog[];
  page_views: PageView[];
  election_candidates?: ElectionCandidateProfile[];
}

export const INITIAL_ELECTION_CANDIDATES: ElectionCandidateProfile[] = [
  // Presidência da República 2026
  {
    id: 'lula',
    name: 'Luiz Inácio Lula da Silva',
    popular_name: 'Lula',
    party: 'PT',
    current_role: 'Presidente da República',
    target_office: 'Presidência da República 2026',
    office_type: 'presidencia',
    state: 'BR',
    coalition_summary: 'Federação Brasil da Esperança (PT, PCdoB, PV), PSB, PSD (setores), MDB (setores), PDT',
    avatar_url: 'https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?w=400&auto=format&fit=crop&q=80',
    banner_url: 'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=1200&auto=format&fit=crop&q=80',
    polling_average: 38.5,
    recent_news_count: 34,
    key_proposals: [
      'Fortalecimento do PAC em Minas Gerais (Anel Rodoviário e Metrô de BH)',
      'Reindustrialização verde e transição energética no Sudeste',
      'Ampliação de programas sociais e valorização real do salário mínimo',
      'Pacto federativo com estados para investimentos em infraestrutura e saúde'
    ],
    political_alignment: 'Centro-Esquerda / Progressista',
    biography: 'Atual Presidente da República em seu terceiro mandato. Foca a estratégia de 2026 na consolidação de palanques estratégicos em Minas Gerais, segundo maior colégio eleitoral do país.',
    electoral_base: 'Nacional, Nordeste, Região Metropolitana de BH e Norte de Minas',
    recent_votes: '60,3 milhões de votos no 2º turno de 2022',
    is_featured: true
  },
  {
    id: 'flavio_bolsonaro',
    name: 'Flávio Nantes Bolsonaro',
    popular_name: 'Flávio Bolsonaro',
    party: 'PL',
    current_role: 'Senador da República pelo Rio de Janeiro',
    target_office: 'Presidência da República / Liderança Conservadora 2026',
    office_type: 'presidencia',
    state: 'BR',
    coalition_summary: 'Partido Liberal (PL), Republicanos (setores), PP (setores), frentes conservadoras e evangélicas',
    avatar_url: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&auto=format&fit=crop&q=80',
    banner_url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&auto=format&fit=crop&q=80',
    polling_average: 24.2,
    recent_news_count: 28,
    key_proposals: [
      'Defesa de pautas conservadoras e liberdade econômica plena',
      'Redução de gastos públicos, corte de impostos e desregulamentação',
      'Segurança pública com endurecimento penal e apoio irrestrito às polícias',
      'Alianças fortes com o agronegócio mineiro e o setor produtivo'
    ],
    political_alignment: 'Direita / Conservador',
    biography: 'Senador da República e articulador político central do Partido Liberal, construindo pontes com lideranças em Minas Gerais e no Congresso.',
    electoral_base: 'Sudeste, Sul, Centro-Oeste e capitais',
    recent_votes: 'Eleito Senador com mais de 4,3 milhões de votos',
    is_featured: true
  },
  {
    id: 'jair_bolsonaro',
    name: 'Jair Messias Bolsonaro',
    popular_name: 'Jair Bolsonaro',
    party: 'PL',
    current_role: 'Ex-Presidente da República e Presidente de Honra do PL',
    target_office: 'Presidência da República (Cenário / Liderança Nacional)',
    office_type: 'presidencia',
    state: 'BR',
    coalition_summary: 'Partido Liberal (PL), movimentos conservadores e base patriota',
    avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    banner_url: 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?w=1200&auto=format&fit=crop&q=80',
    polling_average: 33.0,
    recent_news_count: 42,
    key_proposals: [
      'Garantia das liberdades individuais e valores da família',
      'Privatizações estratégicas e controle rígido das contas públicas',
      'Fortalecimento do agronegócio e segurança jurídica no campo',
      'Apoio a bancadas fortes no Senado e na Câmara para 2026'
    ],
    political_alignment: 'Direita / Conservador',
    biography: 'Ex-Presidente do Brasil e principal figura de oposição, exercendo papel decisivo de cabo eleitoral e liderança em Minas Gerais.',
    electoral_base: 'Nacional, interior de MG, Sul e Centro-Oeste',
    recent_votes: '58,2 milhões de votos no 2º turno de 2022',
    is_featured: true
  },
  {
    id: 'tarcisio_freitas',
    name: 'Tarcísio Gomes de Freitas',
    popular_name: 'Tarcísio de Freitas',
    party: 'Republicanos',
    current_role: 'Governador do Estado de São Paulo',
    target_office: 'Presidência da República / Reeleição em SP 2026',
    office_type: 'presidencia',
    state: 'BR',
    coalition_summary: 'Republicanos, PL, PSD, PP, União Brasil e grandes grupos empresariais',
    avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80',
    banner_url: 'https://images.unsplash.com/photo-1444723121867-7a241cacace9?w=1200&auto=format&fit=crop&q=80',
    polling_average: 19.8,
    recent_news_count: 22,
    key_proposals: [
      'Plano Nacional de Concessões e Parcerias Público-Privadas (PPPs)',
      'Modernização da infraestrutura logística e corredores de escoamento MG-SP',
      'Gestão técnica focada em metas de eficiência e digitalização pública',
      'Reforma administrativa focada em produtividade do Estado'
    ],
    political_alignment: 'Centro-Direita / Liberal',
    biography: 'Governador de São Paulo e ex-Ministro da Infraestrutura, desponta como alternativa técnica de grande prestígio no empresariado.',
    electoral_base: 'São Paulo, Sudeste e setor produtivo',
    recent_votes: 'Eleito Governador de SP com 13,4 milhões de votos',
    is_featured: true
  },
  {
    id: 'romeu_zema',
    name: 'Romeu Zema Neto',
    popular_name: 'Romeu Zema',
    party: 'NOVO',
    current_role: 'Governador do Estado de Minas Gerais',
    target_office: 'Presidência da República / Senado por MG 2026',
    office_type: 'presidencia',
    state: 'MG',
    coalition_summary: 'Partido Novo, lideranças liberais, setores do comércio e indústria mineira',
    avatar_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&auto=format&fit=crop&q=80',
    banner_url: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=1200&auto=format&fit=crop&q=80',
    polling_average: 12.5,
    recent_news_count: 26,
    key_proposals: [
      'Austeridade fiscal e modelo mineiro de atração de investimentos privados',
      'Desestatização e privatização de empresas públicas deficitárias',
      'Desregulamentação para geração de emprego e apoio ao empreendedor',
      'Redução de privilégios na máquina pública e simplificação de tributos'
    ],
    political_alignment: 'Centro-Direita / Liberal',
    biography: 'Governador reeleito de Minas Gerais em primeiro turno. Apresenta seu modelo de gestão econômica e corte de gastos para a disputa nacional.',
    electoral_base: 'Minas Gerais (todas as mesorregiões), empresariado e eleitorado liberal',
    recent_votes: '6,05 milhões de votos no 1º turno em MG (2022)',
    is_featured: true
  },
  {
    id: 'ratinho_junior',
    name: 'Carlos Massa Ratinho Júnior',
    popular_name: 'Ratinho Júnior',
    party: 'PSD',
    current_role: 'Governador do Estado do Paraná',
    target_office: 'Presidência da República 2026',
    office_type: 'presidencia',
    state: 'BR',
    coalition_summary: 'PSD, PP, MDB, setores do agronegócio e centro democrático',
    avatar_url: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&auto=format&fit=crop&q=80',
    banner_url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop&q=80',
    polling_average: 10.8,
    recent_news_count: 14,
    key_proposals: [
      'Hub logístico nacional e agronegócio 4.0 integrado com MG',
      'Educação integral com robótica, inglês e ensino técnico',
      'Governo 100% digital e desburocratização de alvarás',
      'Alianças amplas de centro e moderação política'
    ],
    political_alignment: 'Centro-Direita / Liberal',
    biography: 'Governador reeleito do Paraná, lidera o bloco de governadores do Cosud e articula palanque de centro com capilaridade partidária.',
    electoral_base: 'Sul, Centro-Oeste e setor agro',
    recent_votes: '4,2 milhões de votos no Paraná (2022)'
  },
  {
    id: 'ronaldo_caiado',
    name: 'Ronaldo Ramos Caiado',
    popular_name: 'Ronaldo Caiado',
    party: 'União Brasil',
    current_role: 'Governador do Estado de Goiás',
    target_office: 'Presidência da República 2026',
    office_type: 'presidencia',
    state: 'BR',
    coalition_summary: 'União Brasil, bancada ruralista e lideranças do agronegócio',
    avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    banner_url: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1200&auto=format&fit=crop&q=80',
    polling_average: 9.5,
    recent_news_count: 18,
    key_proposals: [
      'Tolerância zero com o crime organizado e modelo goiano de segurança',
      'Fortalecimento do agronegócio e defesa da propriedade privada',
      'Equilíbrio fiscal rigoroso e investimentos em saúde regionalizada',
      'Autonomia aos estados e combate à centralização em Brasília'
    ],
    political_alignment: 'Direita / Conservador',
    biography: 'Governador de Goiás com alta aprovação popular, médico e líder histórico do agronegócio brasileiro.',
    electoral_base: 'Centro-Oeste, agronegócio e frentes de segurança',
    recent_votes: '1,8 milhão de votos em Goiás (2022)'
  },
  {
    id: 'ciro_gomes',
    name: 'Ciro Ferreira Gomes',
    popular_name: 'Ciro Gomes',
    party: 'PDT',
    current_role: 'Ex-Ministro da Fazenda e da Integração Nacional',
    target_office: 'Presidência da República / Alternativa Desenvolvimentista 2026',
    office_type: 'presidencia',
    state: 'BR',
    coalition_summary: 'PDT (setores), trabalhistas e desenvolvimentistas',
    avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    banner_url: 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=1200&auto=format&fit=crop&q=80',
    polling_average: 7.2,
    recent_news_count: 12,
    key_proposals: [
      'Projeto Nacional de Desenvolvimento (PND) com foco na indústria 4.0',
      'Tributação de lucros e dividendos para financiar a educação integral',
      'Refinanciamento emergencial de dívidas das famílias e microempresas',
      'Investimento de 2% do PIB em pesquisa e inovação tecnológica'
    ],
    political_alignment: 'Centro-Esquerda / Progressista',
    biography: 'Ex-Governador do Ceará e ex-Ministro da Fazenda, conhecido por suas teses de soberania nacional e crítica contundente à polarização.',
    electoral_base: 'Ceará, Nordeste urbano e intelectuais',
    recent_votes: '3,5 milhões de votos em 2022'
  },
  {
    id: 'simone_tebet',
    name: 'Simone Nassar Tebet',
    popular_name: 'Simone Tebet',
    party: 'MDB',
    current_role: 'Ministra do Planejamento e Orçamento',
    target_office: 'Presidência / Vice-Presidência ou Senado 2026',
    office_type: 'presidencia',
    state: 'BR',
    coalition_summary: 'MDB, Cidadania, PSDB e base de centro democrático',
    avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80',
    banner_url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&auto=format&fit=crop&q=80',
    polling_average: 8.0,
    recent_news_count: 15,
    key_proposals: [
      'Responsabilidade fiscal com sensibilidade social e planejamento orçamentário',
      'Cinco rotas de integração sul-americana e corredores de exportação',
      'Equidade de gênero e reforço na educação na primeira infância',
      'Estabilidade institucional e diálogo com todos os poderes'
    ],
    political_alignment: 'Centro',
    biography: 'Ministra do Planejamento e ex-senadora pelo Mato Grosso do Sul, defensora do centro democrático e da governança fiscal.',
    electoral_base: 'Centro-Oeste, eleitorado feminino e centro político',
    recent_votes: '4,9 milhões de votos no 1º turno de 2022'
  },

  // Governo de Minas Gerais 2026
  {
    id: 'mateus_simoes',
    name: 'Mateus Simões de Castro',
    popular_name: 'Mateus Simões',
    party: 'NOVO',
    current_role: 'Vice-Governador do Estado de Minas Gerais',
    target_office: 'Governo de Minas Gerais 2026',
    office_type: 'governo_mg',
    state: 'MG',
    coalition_summary: 'Partido Novo, PP, PL (setores), Republicanos (setores), base aliada de Zema',
    avatar_url: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&auto=format&fit=crop&q=80',
    banner_url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&auto=format&fit=crop&q=80',
    polling_average: 21.5,
    recent_news_count: 24,
    key_proposals: [
      'Continuidade do equilíbrio fiscal e desestatização de estatais em MG',
      'Atração de R$ 100 bilhões em investimentos para o interior e Vale do Jequitinhonha',
      'Universalização do saneamento e conclusão de concessões rodoviárias',
      'Modernização da gestão da saúde pública estadual e digitalização do SUS mineiro'
    ],
    political_alignment: 'Centro-Direita / Liberal',
    biography: 'Vice-Governador de Minas Gerais, jurista e professor universitário. É o candidato natural da Cidade Administrativa para a sucessão de Romeu Zema.',
    electoral_base: 'Belo Horizonte, Triângulo Mineiro, Centro-Oeste de MG e base empresarial',
    recent_votes: 'Eleito na chapa vitoriosa de Romeu Zema em 2022 (6,05 mi votos)',
    is_featured: true
  },
  {
    id: 'rodrigo_pacheco',
    name: 'Rodrigo Otavio Soares Pacheco',
    popular_name: 'Rodrigo Pacheco',
    party: 'PSD',
    current_role: 'Presidente do Senado Federal e do Congresso Nacional',
    target_office: 'Governo de Minas Gerais 2026',
    office_type: 'governo_mg',
    state: 'MG',
    coalition_summary: 'PSD, PT/Federação, MDB, PSB, ampla aliança multipartidária',
    avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    banner_url: 'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=1200&auto=format&fit=crop&q=80',
    polling_average: 23.0,
    recent_news_count: 32,
    key_proposals: [
      'Renegociação estrutural da dívida pública de Minas com a União (Propag)',
      'Pacote histórico de investimentos na duplicação da BR-381 e BR-040',
      'Pacto federativo de valorização dos servidores da saúde, educação e segurança de MG',
      'Diálogo institucional e fortalecimento dos 853 municípios mineiros'
    ],
    political_alignment: 'Centro',
    biography: 'Senador por Minas Gerais e Presidente do Congresso Nacional, liderança com amplo diálogo entre Planalto, ALMG e municípios mineiros.',
    electoral_base: 'Minas Gerais (853 municípios), advocacia, prefeituras e setor produtivo',
    recent_votes: 'Eleito Senador em 2018 com 3,7 milhões de votos',
    is_featured: true
  },
  {
    id: 'alexandre_kalil',
    name: 'Alexandre Kalil',
    popular_name: 'Alexandre Kalil',
    party: 'Republicanos',
    current_role: 'Ex-Prefeito de Belo Horizonte',
    target_office: 'Governo de Minas Gerais / Senado 2026',
    office_type: 'governo_mg',
    state: 'MG',
    coalition_summary: 'Republicanos, setores independentes, base popular metropolitana',
    avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80',
    banner_url: 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?w=1200&auto=format&fit=crop&q=80',
    polling_average: 18.0,
    recent_news_count: 20,
    key_proposals: [
      'Prioridade absoluta para investimentos nos postos de saúde e UPAs',
      'Defesa das empresas públicas mineiras (Cemig e Copasa) como patrimônio do povo',
      'Obras de contenção de enchentes na Grande BH e interior',
      'Gestão executiva direta com foco na população mais vulnerável'
    ],
    political_alignment: 'Centro',
    biography: 'Ex-Prefeito de Belo Horizonte reeleito no 1º turno em 2020 e ex-presidente do Clube Atlético Mineiro. Destaca-se pelo estilo direto e comunicação popular.',
    electoral_base: 'Região Metropolitana de BH, Vale do Aço e Zona da Mata',
    recent_votes: '3,8 milhões de votos na disputa para governador em 2022',
    is_featured: true
  },
  {
    id: 'cleitinho_azevedo',
    name: 'Cleiton Gontijo de Azevedo',
    popular_name: 'Cleitinho',
    party: 'Republicanos',
    current_role: 'Senador da República por Minas Gerais',
    target_office: 'Governo de Minas Gerais / Liderança Política 2026',
    office_type: 'governo_mg',
    state: 'MG',
    coalition_summary: 'Republicanos, PL (setores), movimentos populares e base digital',
    avatar_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&auto=format&fit=crop&q=80',
    banner_url: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=1200&auto=format&fit=crop&q=80',
    polling_average: 22.0,
    recent_news_count: 27,
    key_proposals: [
      'Fiscalização rigorosa de pedágios nas rodovias e cobrança de serviços de energia',
      'Corte de privilégios políticos e redução de verbas indenizatórias',
      'Defesa contundente do trabalhador e de pequenas empresas mineiras',
      'Transparência total dos gastos estaduais com prestação de contas nas redes'
    ],
    political_alignment: 'Direita / Conservador',
    biography: 'Senador mais votado da história recente de Minas Gerais, conhecido pelo estilo enérgico de fiscalização presencial e forte apelo popular.',
    electoral_base: 'Centro-Oeste de Minas (Divinópolis), RMBH, Sul de Minas e redes sociais',
    recent_votes: '4,27 milhões de votos para o Senado em 2022',
    is_featured: true
  },
  {
    id: 'alexandre_silveira',
    name: 'Alexandre Silveira de Oliveira',
    popular_name: 'Alexandre Silveira',
    party: 'PSD',
    current_role: 'Ministro de Minas e Energia',
    target_office: 'Senado Federal / Governo de MG 2026',
    office_type: 'senado_mg',
    state: 'MG',
    coalition_summary: 'PSD, PT, PSB, base governista federal em Minas',
    avatar_url: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&auto=format&fit=crop&q=80',
    banner_url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop&q=80',
    polling_average: 17.5,
    recent_news_count: 25,
    key_proposals: [
      'Transformação de Minas no polo nacional de lítio e transição energética (Vale do Lítio)',
      'Tarifa social de energia elétrica ampliada para famílias de baixa renda em MG',
      'Atração de gasodutos e investimentos em infraestrutura para o Norte de MG',
      'Integração entre recursos minerais e desenvolvimento social sustentável'
    ],
    political_alignment: 'Centro',
    biography: 'Ministro de Minas e Energia, ex-delegado da Polícia Federal e ex-senador por Minas. Principal articulador do governo federal em temas de energia e mineração em MG.',
    electoral_base: 'Vale do Rio Doce, RMBH, Norte de Minas e setor de infraestrutura',
    recent_votes: '3,68 milhões de votos para o Senado em 2022'
  },

  // Deputados Federais de Minas Gerais em Destaque
  {
    id: 'nikolas_ferreira',
    name: 'Nikolas Ferreira de Oliveira',
    popular_name: 'Nikolas Ferreira',
    party: 'PL',
    current_role: 'Deputado Federal por Minas Gerais',
    target_office: 'Deputado Federal / Senado Federal por MG 2026',
    office_type: 'deputado_federal_mg',
    state: 'MG',
    coalition_summary: 'Partido Liberal (PL), juventude conservadora e base cristã',
    avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    banner_url: 'https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?w=1200&auto=format&fit=crop&q=80',
    polling_average: 45.0,
    recent_news_count: 48,
    key_proposals: [
      'Defesa intransigente da liberdade de expressão e pautas da juventude de direita',
      'Combate ao ativismo judicial e defesa das prerrogativas do Poder Legislativo',
      'Fiscalização rigorosa dos ministérios e gastos públicos federais',
      'Fortalecimento da educação com foco em mérito acadêmico e sem ideologias'
    ],
    political_alignment: 'Direita / Conservador',
    biography: 'Deputado Federal mais votado do Brasil nas eleições de 2022 (1,49 milhão de votos). Presidente da Comissão de Educação da Câmara dos Deputados em 2024.',
    electoral_base: 'Belo Horizonte, todas as 853 cidades mineiras e mobilização digital',
    recent_votes: '1.492.047 votos em 2022 (Recorde nacional)',
    is_featured: true
  },
  {
    id: 'duda_salabert',
    name: 'Duda Salabert Rosa',
    popular_name: 'Duda Salabert',
    party: 'PDT',
    current_role: 'Deputada Federal por Minas Gerais',
    target_office: 'Deputada Federal / Senado por MG 2026',
    office_type: 'deputado_federal_mg',
    state: 'MG',
    coalition_summary: 'PDT, Rede, PSB, movimentos socioambientais e de direitos humanos',
    avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80',
    banner_url: 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=1200&auto=format&fit=crop&q=80',
    polling_average: 28.0,
    recent_news_count: 22,
    key_proposals: [
      'Preservação da Serra do Curral e proteção dos mananciais de água de Minas',
      'Valorização salarial dos professores e piso nacional da enfermagem e educação',
      'Políticas de direitos humanos, diversidade e combate às desigualdades',
      'Transição ecológica e fomento a cooperativas de reciclagem e agricultura familiar'
    ],
    political_alignment: 'Centro-Esquerda / Progressista',
    biography: 'Professora de literatura, deputada federal e ex-vereadora mais votada da história de Belo Horizonte em 2020. Forte atuação nas pautas de educação e meio ambiente.',
    electoral_base: 'Belo Horizonte, RMBH, comunidade universitária e movimentos ambientais',
    recent_votes: '208.332 votos em 2022 (3ª mais votada de MG)',
    is_featured: true
  },
  {
    id: 'reginaldo_lopes',
    name: 'Reginaldo Lázaro de Oliveira Lopes',
    popular_name: 'Reginaldo Lopes',
    party: 'PT',
    current_role: 'Deputado Federal por Minas Gerais',
    target_office: 'Senado Federal por MG / Deputado Federal 2026',
    office_type: 'deputado_federal_mg',
    state: 'MG',
    coalition_summary: 'Federação Brasil da Esperança (PT, PCdoB, PV), movimentos sindicais e sociais',
    avatar_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&auto=format&fit=crop&q=80',
    banner_url: 'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=1200&auto=format&fit=crop&q=80',
    polling_average: 22.5,
    recent_news_count: 26,
    key_proposals: [
      'Implementação da Reforma Tributária com cashback para famílias de baixa renda',
      'Expansão dos Institutos Federais (IFMG) e campus universitários em Minas',
      'Linhas de crédito para o café, queijo e agricultura familiar mineira',
      'Garantia de recursos federais para a duplicação de rodovias em MG'
    ],
    political_alignment: 'Centro-Esquerda / Progressista',
    biography: 'Deputado Federal em sexto mandato, ex-líder da bancada do PT na Câmara e coordenador do grupo de trabalho da histórica Reforma Tributária.',
    electoral_base: 'Campo das Vertentes (São João del-Rei), Zona da Mata, RMBH e base sindical',
    recent_votes: '255.789 votos em 2022 (2º mais votado de MG)',
    is_featured: true
  },
  {
    id: 'celia_xakriaba',
    name: 'Célia Nunes Correa (Célia Xakriabá)',
    popular_name: 'Célia Xakriabá',
    party: 'PSOL',
    current_role: 'Deputada Federal por Minas Gerais',
    target_office: 'Deputada Federal por MG 2026',
    office_type: 'deputado_federal_mg',
    state: 'MG',
    coalition_summary: 'Federação PSOL/Rede, movimentos indígenas, quilombolas e agroecológicos',
    avatar_url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&auto=format&fit=crop&q=80',
    banner_url: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1200&auto=format&fit=crop&q=80',
    polling_average: 15.0,
    recent_news_count: 16,
    key_proposals: [
      'Demarcação de terras indígenas e proteção das bacias hidrográficas dos rios São Francisco e Doce',
      'Fortalecimento da educação escolar indígena e quilombola',
      'Combate às mudanças climáticas com punição severa ao desmatamento ilegal no Cerrado mineiro',
      'Defesa dos direitos das mulheres e comunidades tradicionais'
    ],
    political_alignment: 'Esquerda',
    biography: 'Primeira deputada federal indígena eleita na história de Minas Gerais, professora e doutora em antropologia pela UFMG.',
    electoral_base: 'Norte de Minas (São João das Missões), Belo Horizonte e movimentos sociais',
    recent_votes: '101.154 votos em 2022'
  },
  {
    id: 'euclydes_pettersen',
    name: 'Euclydes Marcos Pettersen Neto',
    popular_name: 'Euclydes Pettersen',
    party: 'Republicanos',
    current_role: 'Deputado Federal por Minas Gerais',
    target_office: 'Deputado Federal por MG 2026',
    office_type: 'deputado_federal_mg',
    state: 'MG',
    coalition_summary: 'Republicanos, prefeitos do interior e setor empresarial',
    avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    banner_url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&auto=format&fit=crop&q=80',
    polling_average: 16.0,
    recent_news_count: 14,
    key_proposals: [
      'Destinação de emendas parlamentares para hospitais regionais e Santas Casas',
      'Incentivo à indústria têxtil e comercial de Governador Valadares e Vale do Rio Doce',
      'Apoio às forças de segurança pública e guardas municipais em Minas Gerais'
    ],
    political_alignment: 'Centro-Direita / Liberal',
    biography: 'Presidente estadual do Republicanos em Minas Gerais e deputado federal reeleito com expressiva votação no Leste mineiro.',
    electoral_base: 'Governador Valadares, Vale do Rio Doce e Vale do Mucuri',
    recent_votes: '146.721 votos em 2022'
  },

  // Deputados Estaduais de Minas Gerais (ALMG) em Destaque
  {
    id: 'bruno_engler',
    name: 'Bruno de Castro Engler Florencio de Andrade',
    popular_name: 'Bruno Engler',
    party: 'PL',
    current_role: 'Deputado Estadual por Minas Gerais',
    target_office: 'Deputado Estadual / Federal por MG 2026',
    office_type: 'deputado_estadual_mg',
    state: 'MG',
    coalition_summary: 'Partido Liberal (PL), movimentos conservadores de BH e MG',
    avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80',
    banner_url: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=1200&auto=format&fit=crop&q=80',
    polling_average: 35.0,
    recent_news_count: 38,
    key_proposals: [
      'Fiscalização rigorosa dos serviços públicos municipais e estaduais',
      'Defesa incondicional dos policiais civis, militares e penais de Minas',
      'Redução de alíquotas do IPVA e do ICMS sobre combustíveis e energia',
      'Garantia de segurança pública nas áreas centrais e corredores comerciais'
    ],
    political_alignment: 'Direita / Conservador',
    biography: 'Deputado estadual mais votado da história de Minas Gerais em 2022 (637 mil votos). Candidato a prefeito de BH com votação expressiva no segundo turno.',
    electoral_base: 'Belo Horizonte, RMBH, Zona da Mata e Sul de Minas',
    recent_votes: '637.412 votos para a ALMG em 2022 (Recorde histórico)',
    is_featured: true
  },
  {
    id: 'bella_goncalves',
    name: 'Bella Gonçalves',
    popular_name: 'Bella Gonçalves',
    party: 'PSOL',
    current_role: 'Deputada Estadual por Minas Gerais',
    target_office: 'Deputada Estadual / Federal por MG 2026',
    office_type: 'deputado_estadual_mg',
    state: 'MG',
    coalition_summary: 'Federação PSOL/Rede, movimentos de moradia e direitos humanos',
    avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    banner_url: 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=1200&auto=format&fit=crop&q=80',
    polling_average: 18.0,
    recent_news_count: 18,
    key_proposals: [
      'Defesa do direito à moradia digna e regularização fundiária urbana',
      'Fiscalização de mineradoras e responsabilização por danos socioambientais',
      'Ampliação do transporte público gratuito para estudantes e tarifa zero progressiva'
    ],
    political_alignment: 'Esquerda',
    biography: 'Cientista política graduada e mestra pela UFMG, ex-vereadora de BH e deputada estadual atuante na comissão de direitos humanos da ALMG.',
    electoral_base: 'Belo Horizonte e Região Metropolitana',
    recent_votes: '43.768 votos em 2022'
  },
  {
    id: 'chiara_biondini',
    name: 'Chiara Biondini',
    popular_name: 'Chiara Biondini',
    party: 'PP',
    current_role: 'Deputada Estadual por Minas Gerais',
    target_office: 'Deputada Estadual / Federal por MG 2026',
    office_type: 'deputado_estadual_mg',
    state: 'MG',
    coalition_summary: 'Progressistas (PP), juventude cristã e frentes comunitárias',
    avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80',
    banner_url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&auto=format&fit=crop&q=80',
    polling_average: 16.0,
    recent_news_count: 12,
    key_proposals: [
      'Incentivo a projetos sociais para jovens em situação de vulnerabilidade',
      'Apoio à saúde mental e prevenção ao suicídio nas escolas de MG',
      'Fortalecimento de entidades filantrópicas e de assistência social'
    ],
    political_alignment: 'Centro-Direita / Conservador',
    biography: 'Deputada estadual mais jovem eleita para a Assembleia Legislativa de Minas Gerais, comunicadora e defensora de causas sociais.',
    electoral_base: 'Belo Horizonte, RMBH e Leste de Minas',
    recent_votes: '34.126 votos em 2022'
  },
  {
    id: 'cristiano_silveira',
    name: 'Cristiano Silveira',
    popular_name: 'Cristiano Silveira',
    party: 'PT',
    current_role: 'Deputado Estadual por Minas Gerais',
    target_office: 'Deputado Estadual / Federal por MG 2026',
    office_type: 'deputado_estadual_mg',
    state: 'MG',
    coalition_summary: 'Federação Brasil da Esperança (PT, PCdoB, PV)',
    avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    banner_url: 'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=1200&auto=format&fit=crop&q=80',
    polling_average: 15.0,
    recent_news_count: 14,
    key_proposals: [
      'Apoio aos direitos humanos e defesa dos servidores públicos estaduais',
      'Investimentos em hospitais regionais no Vale do Jequitinhonha e Norte de MG',
      'Fiscalização do acordo de reparação de Mariana e Brumadinho'
    ],
    political_alignment: 'Centro-Esquerda / Progressista',
    biography: 'Deputado estadual reeleito, ex-presidente estadual do PT em Minas Gerais e líder ativo na oposição da ALMG.',
    electoral_base: 'Norte de Minas, Vale do Jequitinhonha e RMBH',
    recent_votes: '90.271 votos em 2022'
  },
  {
    id: 'beatriz_cerqueira',
    name: 'Beatriz da Silva Cerqueira',
    popular_name: 'Beatriz Cerqueira',
    party: 'PT',
    current_role: 'Deputada Estadual por Minas Gerais',
    target_office: 'Deputada Estadual / Federal por MG 2026',
    office_type: 'deputado_estadual_mg',
    state: 'MG',
    coalition_summary: 'Federação Brasil da Esperança (PT, PCdoB, PV), Sind-UTE/MG e CUT',
    avatar_url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&auto=format&fit=crop&q=80',
    banner_url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&auto=format&fit=crop&q=80',
    polling_average: 17.0,
    recent_news_count: 16,
    key_proposals: [
      'Cumprimento integral do Piso Salarial Nacional dos Profissionais da Educação em MG',
      'Manutenção do IPSEMG e valorização do atendimento aos servidores estaduais',
      'Combate à privatização e municipalização forçada de escolas públicas'
    ],
    political_alignment: 'Esquerda',
    biography: 'Presidente da Comissão de Educação, Ciência e Tecnologia da ALMG, ex-coordenadora-geral do Sind-UTE/MG e da CUT Minas.',
    electoral_base: 'Professores e servidores da educação em todo o estado de Minas Gerais',
    recent_votes: '248.915 votos em 2022 (Deputada do PT mais votada para a ALMG)'
  }
];

// In-memory cache + file sync
let dbCache: DatabaseSchema | null = null;

export function loadDatabase(): DatabaseSchema {
  if (dbCache) {
    ensureDatabaseIntegrity(dbCache);
    return dbCache;
  }

  if (fs.existsSync(DB_FILE)) {
    try {
      const content = fs.readFileSync(DB_FILE, 'utf-8');
      dbCache = JSON.parse(content);
      ensureDatabaseIntegrity(dbCache!);
      return dbCache!;
    } catch (e) {
      console.error('Error reading database file, loading seed default:', e);
    }
  }

  // If no DB exists, initialize default
  dbCache = getInitialSeed();
  ensureDatabaseIntegrity(dbCache);
  saveDatabase(dbCache);
  return dbCache;
}

function ensureDatabaseIntegrity(db: DatabaseSchema): void {
  const now = new Date().toISOString();

  // 1. Ensure 'Eleições em Minas' category exists and is in menu
  let eleicoesMinasCat = db.categories.find(c => c.slug === 'eleicoes-em-minas' || c.id === 'cat_eleicoes_minas');
  if (!eleicoesMinasCat) {
    eleicoesMinasCat = {
      id: 'cat_eleicoes_minas',
      name: 'Eleições em Minas',
      slug: 'eleicoes-em-minas',
      description: 'Cobertura especial das Eleições 2026: Presidência, Governo de Minas, Senado e Deputados Federais e Estaduais',
      color: '#7c3aed',
      order: 3,
      is_in_menu: true,
      created_at: now
    };
    db.categories.splice(2, 0, eleicoesMinasCat);
  } else {
    eleicoesMinasCat.is_in_menu = true;
    eleicoesMinasCat.name = 'Eleições em Minas';
  }

  // Ensure 'Eleições 2026' category also exists
  let eleicoes2026Cat = db.categories.find(c => c.slug === 'eleicoes-2026' || c.id === 'cat_eleicoes2026');
  if (!eleicoes2026Cat) {
    eleicoes2026Cat = {
      id: 'cat_eleicoes2026',
      name: 'Eleições 2026',
      slug: 'eleicoes-2026',
      description: 'Cobertura eleitoral para Governo de Minas, Senado e Presidência',
      color: '#9333ea',
      order: 15,
      is_in_menu: true,
      created_at: now
    };
    db.categories.push(eleicoes2026Cat);
  }

  // 2. Ensure Candidates and Deputies are populated
  if (!db.election_candidates || db.election_candidates.length < 10) {
    db.election_candidates = [...INITIAL_ELECTION_CANDIDATES];
  } else {
    // Merge new candidates if missing
    for (const cand of INITIAL_ELECTION_CANDIDATES) {
      if (!db.election_candidates.some(c => c.id === cand.id)) {
        db.election_candidates.push(cand);
      }
    }
  }

  // 3. Ensure we have featured video articles in 'Eleições em Minas'
  const hasEleicoesArticle = db.articles.some(a => a.category_id === 'cat_eleicoes_minas' || a.category_id === 'cat_eleicoes2026');
  if (!hasEleicoesArticle) {
    const seedArticle1: Article = {
      id: 'art_eleic_seed_1',
      title: 'Eleições 2026 em Minas Gerais: Pesquisas indicam disputa acirrada entre Lula e candidatos de centro-direita no estado',
      slug: 'eleicoes-2026-minas-gerais-pesquisas-disputa-lula-centro-direita',
      subtitle: 'Com o segundo maior colégio eleitoral do Brasil, Minas Gerais torna-se o epicentro das articulações para Presidência, Governo e Senado.',
      content: `Minas Gerais consolidou sua posição histórica de termômetro das eleições presidenciais no Brasil. As mais recentes sondagens qualitativas e quantitativas apontam um cenário de intensa disputa entre o projeto de reeleição do presidente Luiz Inácio Lula da Silva e as articulações da centro-direita e do Partido Liberal, lideradas por Flávio Bolsonaro, Tarcísio de Freitas e pelo governador Romeu Zema.
      
### O peso estratégico do eleitorado mineiro

Com mais de 16,3 milhões de eleitores aptos a votar em 853 municípios, Minas Gerais reflete a diversidade geopolítica do país. Quem vence em Minas historicamente conquista a Presidência da República.

<div class="video-embed my-6 p-4 bg-gray-900 rounded-xl text-white">
  <div class="aspect-video w-full rounded-lg overflow-hidden bg-black mb-3">
    <iframe class="w-full h-full" src="https://www.youtube.com/embed/dQw4w9WgXcQ" title="Vídeo Debate Eleições 2026" allowfullscreen></iframe>
  </div>
  <p class="text-xs text-gray-300 font-medium">Cobertura Especial: Análise dos bastidores políticos em Minas Gerais e alianças para 2026.</p>
</div>

### Disputa pelo Governo de Minas e bancada no Congresso

No plano estadual, a sucessão de Romeu Zema movimenta nomes de peso como o atual vice-governador Mateus Simões (NOVO), o presidente do Congresso Nacional Rodrigo Pacheco (PSD), o senador Cleitinho Azevedo (Republicanos) e o ex-prefeito de BH Alexandre Kalil.

Na Assembleia Legislativa de Minas Gerais (ALMG) e na Câmara dos Deputados, lideranças como Nikolas Ferreira (PL), Duda Salabert (PDT), Reginaldo Lopes (PT) e Bruno Engler (PL) intensificam agendas em polos regionais do estado, fortalecendo palanques municipais.`,
      summary: 'Minas Gerais consolida-se como o palco decisivo das eleições de 2026 com disputas intensas para Presidência, Governo do Estado, Senado e Deputados.',
      category_id: 'cat_eleicoes_minas',
      author_id: 'author_lucas',
      featured_image: 'https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?w=1200&auto=format&fit=crop&q=80',
      image_caption: 'Palácio da Liberdade e Cidade Administrativa em BH: cenário das articulações eleitorais de 2026.',
      image_credit: 'Lucas Drummond / BH Notícias',
      status: 'published',
      is_breaking: true,
      is_lead: false,
      is_secondary: true,
      views_count: 19420,
      tags: ['Eleições em Minas', 'Eleições 2026', 'Minas Gerais', 'Presidência', 'Belo Horizonte'],
      read_time_minutes: 4,
      published_at: new Date(Date.now() - 1000 * 60 * 50).toISOString(),
      created_at: now,
      updated_at: now
    };

    const seedArticle2: Article = {
      id: 'art_eleic_seed_2',
      title: 'Bancada mineira no Congresso: Deputados Nikolas Ferreira e Reginaldo Lopes debatem rumos econômicos e reformas',
      slug: 'bancada-mineira-congresso-deputados-nikolas-ferreira-reginaldo-lopes-reformas',
      subtitle: 'Parlamentares de Minas Gerais assumem papéis centrais nas comissões temáticas de Educação, Reforma Tributária e Orçamento da União.',
      content: `A representação de Minas Gerais na Câmara dos Deputados e no Senado Federal tem se destacado pelo protagonismo nas votações mais decisivas de Brasília.

O deputado federal Nikolas Ferreira (PL-MG), o mais votado do país, tem liderado a oposição na Comissão de Educação e mobilizado eventos pelo interior de Minas. Do outro lado, o deputado federal Reginaldo Lopes (PT-MG), coordenador da bancada mineira e relator da Reforma Tributária, articula repasses de investimentos federais para a infraestrutura de transporte e saúde no estado.

### Atuação dos deputados estaduais na ALMG

Na Assembleia Legislativa de Minas Gerais, deputados como Bruno Engler (PL), Beatriz Cerqueira (PT), Bella Gonçalves (PSOL) e Cristiano Silveira (PT) polarizam os debates sobre a renegociação da dívida estadual de Minas com a União (projeto Propag) e a privatização de estatais como a Copasa e a Cemig.`,
      summary: 'Deputados federais e estaduais de Minas Gerais protagonizam debates sobre a Reforma Tributária, educação e dívida pública estadual.',
      category_id: 'cat_eleicoes_minas',
      author_id: 'author_lucas',
      featured_image: 'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=1200&auto=format&fit=crop&q=80',
      image_caption: 'Congresso Nacional em Brasília com a bancada mineira em destaque.',
      image_credit: 'Redação / BH Notícias',
      status: 'published',
      is_breaking: false,
      is_lead: false,
      is_secondary: true,
      views_count: 12350,
      tags: ['Eleições em Minas', 'Deputados MG', 'Assembleia MG', 'Congresso Nacional'],
      read_time_minutes: 3,
      published_at: new Date(Date.now() - 1000 * 60 * 110).toISOString(),
      created_at: now,
      updated_at: now
    };

    db.articles.unshift(seedArticle1, seedArticle2);
  }

  // 4. Ensure Videos have at least one election video
  const hasElectionVideo = db.videos.some(v => v.category_id === 'cat_eleicoes_minas' || v.category_id === 'cat_eleicoes2026');
  if (!hasElectionVideo) {
    db.videos.unshift({
      id: 'vid_eleic_1',
      title: 'Debate Especial Eleições 2026: Análise do Cenário Político em Minas Gerais e no Brasil',
      description: 'Especialistas e analistas políticos debatem as pesquisas de intenção de voto, os palanques presidenciais e a disputa pelo Governo de Minas Gerais.',
      youtube_id: 'dQw4w9WgXcQ',
      youtube_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      thumbnail_url: 'https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?w=800&auto=format&fit=crop&q=80',
      category_id: 'cat_eleicoes_minas',
      status: 'published',
      is_featured: true,
      published_at: now
    });
  }
}

export function saveDatabase(data: DatabaseSchema): void {
  dbCache = data;
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (e) {
    console.error('Error saving database to file:', e);
  }
}

export function logAudit(user_email: string, action: string, entity_type: string, details: string, entity_id?: string) {
  const db = loadDatabase();
  const log: AuditLog = {
    id: 'log_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
    user_email,
    action,
    entity_type,
    entity_id,
    details,
    created_at: new Date().toISOString()
  };
  db.audit_logs.unshift(log);
  if (db.audit_logs.length > 500) {
    db.audit_logs = db.audit_logs.slice(0, 500);
  }
  saveDatabase(db);
}

export function getInitialSeed(): DatabaseSchema {
  const now = new Date().toISOString();

  const categories: Category[] = [
    { id: 'cat_bh', name: 'Belo Horizonte', slug: 'belo-horizonte', description: 'Notícias da capital mineira, bairros, prefeitura e cotidiano', color: '#1d4ed8', order: 1, is_in_menu: true, created_at: now },
    { id: 'cat_mg', name: 'Minas Gerais', slug: 'minas-gerais', description: 'Cobertura completa de todas as regiões de Minas Gerais', color: '#047857', order: 2, is_in_menu: true, created_at: now },
    { id: 'cat_politica', name: 'Política', slug: 'politica', description: 'Bastidores do poder em BH, ALMG, Congresso e Planalto', color: '#b91c1c', order: 3, is_in_menu: true, created_at: now },
    { id: 'cat_economia', name: 'Economia', slug: 'economia', description: 'Negócios, mercado, agronegócio mineiro e finanças', color: '#0f766e', order: 4, is_in_menu: true, created_at: now },
    { id: 'cat_brasil', name: 'Brasil', slug: 'brasil', description: 'As principais notícias dos estados e do país', color: '#4338ca', order: 5, is_in_menu: true, created_at: now },
    { id: 'cat_mundo', name: 'Mundo', slug: 'mundo', description: 'Acontecimentos internacionais e geopolítica', color: '#6b7280', order: 6, is_in_menu: true, created_at: now },
    { id: 'cat_policia', name: 'Polícia', slug: 'policia', description: 'Segurança pública, ocorrências e investigações em MG', color: '#374151', order: 7, is_in_menu: true, created_at: now },
    { id: 'cat_saude', name: 'Saúde', slug: 'saude', description: 'Medicina, bem-estar, SUS e saúde pública', color: '#0891b2', order: 8, is_in_menu: true, created_at: now },
    { id: 'cat_educacao', name: 'Educação', slug: 'educacao', description: 'Escolas, UFMG, vestibulares, Enem e concursos', color: '#d97706', order: 9, is_in_menu: true, created_at: now },
    { id: 'cat_esportes', name: 'Esportes', slug: 'esportes', description: 'Atlético, Cruzeiro, América, vôlei e esportes em MG', color: '#15803d', order: 10, is_in_menu: true, created_at: now },
    { id: 'cat_entretenimento', name: 'Entretenimento', slug: 'entretenimento', description: 'Cultura, shows em BH, gastronomia mineira e cinema', color: '#be185d', order: 11, is_in_menu: true, created_at: now },
    { id: 'cat_tecnologia', name: 'Tecnologia', slug: 'tecnologia', description: 'Inovação, startups do San Pedro Valley e inteligência artificial', color: '#7c3aed', order: 12, is_in_menu: true, created_at: now },
    { id: 'cat_empregos', name: 'Empregos', slug: 'empregos', description: 'Vagas de trabalho, Sine BH e oportunidades em Minas', color: '#0284c7', order: 13, is_in_menu: true, created_at: now },
    { id: 'cat_transito', name: 'Trânsito', slug: 'transito', description: 'Anel Rodoviário, BR-381, Move e trânsito na Grande BH', color: '#ea580c', order: 14, is_in_menu: true, created_at: now },
    { id: 'cat_eleicoes2026', name: 'Eleições 2026', slug: 'eleicoes-2026', description: 'Cobertura eleitoral para Governo de Minas, Senado e Presidência', color: '#9333ea', order: 15, is_in_menu: true, created_at: now },
    { id: 'cat_videos', name: 'Vídeos', slug: 'videos', description: 'Reportagens em vídeo e coberturas especiais', color: '#dc2626', order: 16, is_in_menu: true, created_at: now },
  ];

  const authors: Author[] = [
    {
      id: 'author_redacao',
      name: 'Redação BH Notícias',
      slug: 'redacao-bh-noticias',
      role_title: 'Equipe de Jornalismo',
      avatar_url: 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=300&auto=format&fit=crop&q=80',
      bio: 'Equipe de redação do BH Notícias, comprometida com a checagem rigorosa e informação em tempo real para Belo Horizonte e Minas Gerais.',
      email: 'redacao@bhnoticias.com.br',
      is_columnist: false,
      is_active: true
    },
    {
      id: 'author_lucas',
      name: 'Lucas Drummond',
      slug: 'lucas-drummond',
      role_title: 'Repórter Especial de Política',
      avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80',
      bio: 'Jornalista graduado pela UFMG, cobre os bastidores da Assembleia Legislativa de Minas Gerais e da Prefeitura de Belo Horizonte.',
      email: 'lucas.drummond@bhnoticias.com.br',
      social_links: { x: 'https://x.com', instagram: 'https://instagram.com' },
      is_columnist: true,
      is_active: true
    },
    {
      id: 'author_mariana',
      name: 'Mariana Guimarães',
      slug: 'mariana-guimaraes',
      role_title: 'Colunista de Economia e Negócios',
      avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&auto=format&fit=crop&q=80',
      bio: 'Especialista em finanças e agronegócio mineiro, analisa tendências do mercado e o ecossistema empresarial de Minas.',
      email: 'mariana.guimaraes@bhnoticias.com.br',
      social_links: { linkedin: 'https://linkedin.com' },
      is_columnist: true,
      is_active: true
    },
    {
      id: 'author_thiago',
      name: 'Thiago Alvarenga',
      slug: 'thiago-alvarenga',
      role_title: 'Editor de Esportes',
      avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80',
      bio: 'Acompanha o dia a dia de Atlético, Cruzeiro e América, além dos grandes eventos esportivos na Arena MRV e Mineirão.',
      email: 'thiago.esportes@bhnoticias.com.br',
      is_columnist: false,
      is_active: true
    }
  ];

  const users: User[] = [
    {
      id: 'user_admin',
      name: 'Administrador Chefe',
      email: 'admin@bhnoticias.com.br',
      password_hash: '$2a$10$YourAdminSecureHashedPasswordDemo123456789012345', // standard default
      role: 'admin',
      bio: 'Administrador Geral e Editor Executivo do BH Notícias',
      avatar_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300&auto=format&fit=crop&q=80',
      created_at: now,
      updated_at: now
    },
    {
      id: 'user_editor',
      name: 'Camila Peixoto',
      email: 'editor@bhnoticias.com.br',
      password_hash: '$2a$10$YourAdminSecureHashedPasswordDemo123456789012345',
      role: 'editor',
      bio: 'Editora de Fechamento e Curadoria Editorial',
      avatar_url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=300&auto=format&fit=crop&q=80',
      created_at: now,
      updated_at: now
    }
  ];

  const tags: Tag[] = [
    { id: 'tag_1', name: 'Belo Horizonte', slug: 'belo-horizonte' },
    { id: 'tag_2', name: 'Minas Gerais', slug: 'minas-gerais' },
    { id: 'tag_3', name: 'Metrô BH', slug: 'metro-bh' },
    { id: 'tag_4', name: 'Anel Rodoviário', slug: 'anel-rodoviario' },
    { id: 'tag_5', name: 'Assembleia MG', slug: 'assembleia-mg' },
    { id: 'tag_6', name: 'Cruzeiro', slug: 'cruzeiro' },
    { id: 'tag_7', name: 'Atlético-MG', slug: 'atletico-mg' },
    { id: 'tag_8', name: 'Prefeitura de BH', slug: 'prefeitura-de-bh' },
    { id: 'tag_9', name: 'Economia Mineira', slug: 'economia-mineira' },
    { id: 'tag_10', name: 'Savassi', slug: 'savassi' },
    { id: 'tag_11', name: 'Pampulha', slug: 'pampulha' }
  ];

  const articles: Article[] = [
    {
      id: 'art_1',
      title: 'Obras de modernização e expansão da Linha 2 do Metrô de Belo Horizonte avançam com novas frentes de trabalho',
      slug: 'obras-modernizacao-expansao-linha-2-metro-belo-horizonte-avancam',
      subtitle: 'Com intervenções simultâneas no Barreiro e na região Oeste, cronograma prevê entrega das novas estações com tecnologia de ponta e trens climatizados.',
      content: `As obras de construção da Linha 2 do Metrô de Belo Horizonte registraram novos avanços nesta semana, com o início das fundações estruturais em três futuras estações que ligarão a região do Barreiro à estação Nova Suíça.

De acordo com o consórcio responsável pela operação e expansão do modal sobre trilhos, mais de 800 profissionais estão mobilizados diretamente nos canteiros de obras. O trajeto de 10,5 quilômetros contará com sete novas estações modernas, dotadas de acessibilidade plena, portas de plataforma e integração tarifária com as linhas de ônibus metropolitanas e municipais de BH.

### Impacto na mobilidade urbana da capital

A implantação da Linha 2 é aguardada há mais de duas décadas pela população da capital mineira. Estima-se que mais de 250 mil passageiros utilizem o sistema diariamente após a conclusão integral das obras, reduzindo em até 45 minutos o tempo médio de deslocamento entre o Barreiro e a área central de Belo Horizonte.

"Estamos cumprindo rigorosamente as etapas técnicas e de licenciamento ambiental. A Linha 2 transformará o fluxo de trânsito na Avenida Amazonas e na Via do Minério, retirando milhares de veículos de circulação diária", destacou a coordenação técnica do projeto.

### Renovação da frota existente

Além da nova linha, o plano de investimentos inclui a aquisição de 24 novos trens com ar-condicionado de alta capacidade, sistema de frenagem regenerativa e painéis informativos digitais em tempo real. Os primeiros comboios já estão em fase final de testes de segurança na via permanente.`,
      summary: 'Intervenções da Linha 2 do Metrô de BH avançam no Barreiro e região Oeste com mais de 800 operários e previsão de beneficiar 250 mil passageiros.',
      category_id: 'cat_bh',
      author_id: 'author_lucas',
      featured_image: 'https://images.unsplash.com/photo-1519817650390-64a93db51149?w=1200&auto=format&fit=crop&q=80',
      image_caption: 'Obras de infraestrutura metroviária avançam nos canteiros da capital mineira.',
      image_credit: 'Acervo / BH Notícias',
      status: 'published',
      is_breaking: true,
      is_lead: true,
      is_secondary: false,
      views_count: 14280,
      tags: ['Belo Horizonte', 'Metrô BH', 'Prefeitura de BH', 'Minas Gerais'],
      read_time_minutes: 4,
      meta_title: 'Obras da Linha 2 do Metrô de BH avançam no Barreiro | BH Notícias',
      meta_description: 'Avanço nas obras da Linha 2 do Metrô de Belo Horizonte mobiliza operários no Barreiro e região Oeste. Veja prazos e detalhes.',
      published_at: new Date(Date.now() - 1000 * 60 * 35).toISOString(), // 35 min ago
      created_at: now,
      updated_at: now
    },
    {
      id: 'art_2',
      title: 'Governo de Minas anuncia novo pacote de incentivos para atração de indústrias de alta tecnologia no estado',
      slug: 'governo-minas-anuncia-pacote-incentivos-industrias-alta-tecnologia',
      subtitle: 'Medida visa consolidar o ecossistema mineiro como polo de semicondutores, baterias elétricas e soluções de inteligência artificial.',
      content: `O Governo de Minas Gerais oficializou nesta sexta-feira um novo marco regulatório e financeiro voltado à atração de investimentos privados em setores estratégicos de tecnologia e transição energética.

O programa prevê desonerações tributárias coordenadas e linhas de crédito subsidiadas pelo BDMG (Banco de Desenvolvimento de Minas Gerais) para empresas que instalarem centros de pesquisa, plantas de semicondutores e fábricas de equipamentos para geração de energia solar e eólica no estado.

### Foco no San Pedro Valley e polos regionais

Além da capital Belo Horizonte, reconhecida internacionalmente pelo San Pedro Valley, o programa contemplará polos tecnológicos em Santa Rita do Sapucaí, Itajubá, Juiz de Fora e Uberlândia. O objetivo é descentralizar o desenvolvimento e criar mais de 15 mil empregos diretos qualificados até 2027.`,
      summary: 'Minas Gerais lança incentivos fiscais e linhas de financiamento pelo BDMG para atrair indústrias de alta tecnologia e transição energética.',
      category_id: 'cat_economia',
      author_id: 'author_mariana',
      featured_image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&auto=format&fit=crop&q=80',
      image_caption: 'Sede administrativa em BH onde o anúncio de investimentos foi realizado.',
      image_credit: 'Divulgação / Governo de Minas',
      status: 'published',
      is_breaking: false,
      is_lead: false,
      is_secondary: true,
      views_count: 8940,
      tags: ['Minas Gerais', 'Economia Mineira', 'Tecnologia'],
      read_time_minutes: 3,
      published_at: new Date(Date.now() - 1000 * 60 * 80).toISOString(),
      created_at: now,
      updated_at: now
    },
    {
      id: 'art_3',
      title: 'Assembleia Legislativa de Minas Gerais aprova em definitivo projeto que reforça segurança no Anel Rodoviário',
      slug: 'almg-aprova-projeto-seguranca-anel-rodoviario-bh',
      subtitle: 'Texto estabelece novas áreas de escape, reforço na fiscalização eletrônica e sinalização inteligente em trechos com alta incidência de acidentes.',
      content: `Em sessão plenária conclusiva, os deputados estaduais da Assembleia Legislativa de Minas Gerais (ALMG) aprovaram por unanimidade o projeto de lei que institui o Plano Emergencial de Segurança Viária para o Anel Rodoviário de Belo Horizonte.

A proposta determina a construção imediata de duas novas caixas de escape no trecho da descida do Betânia e entre os bairros Olhos D'Água e Buritis, além da substituição de radares por sistemas de leitura de velocidade média e balanças de pesagem dinâmica para caminhões de carga pesada.`,
      summary: 'ALMG aprova plano com novas caixas de escape e fiscalização inteligente para o Anel Rodoviário de Belo Horizonte.',
      category_id: 'cat_politica',
      author_id: 'author_lucas',
      featured_image: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=1200&auto=format&fit=crop&q=80',
      image_caption: 'Tráfego intenso no Anel Rodoviário na altura da região Oeste da capital.',
      image_credit: 'Lucas Drummond / BH Notícias',
      status: 'published',
      is_breaking: false,
      is_lead: false,
      is_secondary: true,
      views_count: 7320,
      tags: ['Anel Rodoviário', 'Assembleia MG', 'Belo Horizonte', 'Trânsito'],
      read_time_minutes: 3,
      published_at: new Date(Date.now() - 1000 * 60 * 150).toISOString(),
      created_at: now,
      updated_at: now
    },
    {
      id: 'art_4',
      title: 'Mineirão e Arena MRV se preparam para rodada decisiva com esquemas especiais de trânsito e transporte',
      slug: 'mineirao-arena-mrv-preparacao-rodada-decisiva-esquema-transito',
      subtitle: 'BHTrans e Polícia Militar detalham interdições viárias, reforço nas linhas de ônibus e esquema de segurança para os jogos de Galo e Cruzeiro.',
      content: `A capital mineira terá um final de semana movimentado no futebol com compromissos decisivos para Atlético e Cruzeiro. As operações integradas de segurança e trânsito foram anunciadas nesta tarde pela BHTrans, Guarda Municipal e Polícia Militar de Minas Gerais.

Para os torcedores que forem à Arena MRV no bairro Califórnia, o acesso contará com faixas exclusivas para o Move e linhas expressas saindo da estação Eldorado e do centro de BH. No Mineirão, na Pampulha, o anel interno e a Avenida Coronel Oscar Paschoal terão monitoramento por câmeras e fiscalização rigorosa contra estacionamento irregular.`,
      summary: 'Operações de transporte público e segurança reforçadas para os jogos no Mineirão e na Arena MRV neste fim de semana.',
      category_id: 'cat_esportes',
      author_id: 'author_thiago',
      featured_image: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=1200&auto=format&fit=crop&q=80',
      image_caption: 'Estádio Governador Magalhães Pinto, o Mineirão, em Belo Horizonte.',
      image_credit: 'Acervo Esportivo / BH Notícias',
      status: 'published',
      is_breaking: false,
      is_lead: false,
      is_secondary: true,
      views_count: 11050,
      tags: ['Atlético-MG', 'Cruzeiro', 'Pampulha', 'Belo Horizonte'],
      read_time_minutes: 3,
      published_at: new Date(Date.now() - 1000 * 60 * 210).toISOString(),
      created_at: now,
      updated_at: now
    },
    {
      id: 'art_5',
      title: 'Circuito Gastronômico da Savassi e Mercado Central celebra sabores tradicionais e novidades da cozinha mineira',
      slug: 'circuito-gastronomico-savassi-mercado-central-cozinha-mineira',
      subtitle: 'Festival reúne mais de 60 bares e restaurantes da capital apresentando pratos autorais que homenageiam o queijo artesanal e o café de Minas.',
      content: `Belo Horizonte, detentora do título de Cidade Criativa da Gastronomia pela Unesco, abre nesta semana a programação oficial do Circuito Gastronômico da Savassi, que neste ano integra também corredores históricos do Mercado Central e do bairro Santa Tereza.

O evento oferece ao público a oportunidade de degustar criações exclusivas onde os ingredientes emblemáticos de Minas Gerais ganham releituras contemporâneas preparadas por renomados chefs locais e tradicionais cozinheiros de boteco.`,
      summary: 'Festival gastronômico reúne mais de 60 estabelecimentos em BH com foco na valorização do queijo artesanal e ingredientes de Minas.',
      category_id: 'cat_entretenimento',
      author_id: 'author_redacao',
      featured_image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&auto=format&fit=crop&q=80',
      image_caption: 'Gastronomia em destaque nos tradicionais estabelecimentos da Savassi.',
      image_credit: 'Redação / BH Notícias',
      status: 'published',
      is_breaking: false,
      is_lead: false,
      is_secondary: true,
      views_count: 6180,
      tags: ['Savassi', 'Belo Horizonte', 'Minas Gerais'],
      read_time_minutes: 2,
      published_at: new Date(Date.now() - 1000 * 60 * 300).toISOString(),
      created_at: now,
      updated_at: now
    }
  ];

  const sources: Source[] = [
    {
      id: 'src_g1_mg',
      name: 'G1 Minas Gerais (RSS Oficial)',
      type: 'rss',
      url: 'https://g1.globo.com/rss/g1/minas-gerais/',
      category_id: 'cat_mg',
      default_author_id: 'author_redacao',
      auto_mode: 'draft',
      interval_minutes: 15,
      required_keywords: ['Belo Horizonte', 'Minas Gerais', 'BH', 'MG', 'RMBH', 'Grande BH', 'Governo de Minas'],
      excluded_keywords: ['fofoca', 'horóscopo'],
      is_active: true,
      total_imported: 18,
      error_count: 0
    },
    {
      id: 'src_agencia_brasil',
      name: 'Agência Brasil - Notícias Gerais (RSS)',
      type: 'rss',
      url: 'https://agenciabrasil.ebc.com.br/rss/ultimasnoticias/feed.xml',
      category_id: 'cat_brasil',
      default_author_id: 'author_redacao',
      auto_mode: 'process_only',
      interval_minutes: 30,
      required_keywords: [],
      excluded_keywords: [],
      is_active: true,
      total_imported: 12,
      error_count: 0
    },
    {
      id: 'src_yt_prefeitura_bh',
      name: 'Prefeitura de BH - Vídeos Oficiais (YouTube)',
      type: 'youtube',
      url: 'https://www.youtube.com/user/prefeiturabh',
      category_id: 'cat_bh',
      default_author_id: 'author_redacao',
      auto_mode: 'draft',
      interval_minutes: 60,
      required_keywords: ['BH', 'Belo Horizonte', 'Obras'],
      excluded_keywords: [],
      is_active: true,
      total_imported: 4,
      error_count: 0
    }
  ];

  const videos: Video[] = [
    {
      id: 'vid_1',
      title: 'Reportagem Especial: As transformações urbanas na Lagoa da Pampulha e patrimônio cultural',
      description: 'Acompanhe a cobertura especial do BH Notícias sobre os cuidados ambientais e obras no complexo da Pampulha.',
      youtube_id: 'dQw4w9WgXcQ',
      youtube_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      thumbnail_url: 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?w=800&auto=format&fit=crop&q=80',
      category_id: 'cat_videos',
      status: 'published',
      is_featured: true,
      published_at: now
    },
    {
      id: 'vid_2',
      title: 'Bastidores: Entrevista exclusiva sobre o futuro do polo tecnológico de Belo Horizonte',
      description: 'Especialistas debatem os investimentos em inteligência artificial e startups em Minas Gerais.',
      youtube_id: 'jNQXAC9IVRw',
      youtube_url: 'https://www.youtube.com/watch?v=jNQXAC9IVRw',
      thumbnail_url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&auto=format&fit=crop&q=80',
      category_id: 'cat_tecnologia',
      status: 'published',
      is_featured: false,
      published_at: now
    }
  ];

  const banners: Banner[] = [
    {
      id: 'ban_top',
      name: 'Banner Superior - Topo Header',
      position: 'top',
      image_url: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=1200&h=120&auto=format&fit=crop&q=80',
      target_url: 'https://bhnoticias.com.br/anuncie',
      is_adsense: false,
      is_mobile: true,
      is_desktop: true,
      is_active: true,
      clicks_count: 142,
      views_count: 3890
    },
    {
      id: 'ban_sidebar',
      name: 'Banner Lateral Retângulo (300x250)',
      position: 'sidebar',
      image_url: 'https://images.unsplash.com/photo-1542744094-3a31f272c490?w=400&h=300&auto=format&fit=crop&q=80',
      target_url: 'https://bhnoticias.com.br/anuncie',
      is_adsense: false,
      is_mobile: false,
      is_desktop: true,
      is_active: true,
      clicks_count: 87,
      views_count: 2450
    }
  ];

  const comments: Comment[] = [
    {
      id: 'comm_1',
      article_id: 'art_1',
      article_title: 'Obras de modernização e expansão da Linha 2 do Metrô de Belo Horizonte...',
      author_name: 'Carlos Alberto Ferreira',
      author_email: 'carlos.bh@gmail.com',
      content: 'Excelente notícia para quem mora no Barreiro e trabalha no centro. Essa obra era esperada há anos!',
      status: 'approved',
      created_at: new Date(Date.now() - 1000 * 60 * 20).toISOString()
    },
    {
      id: 'comm_2',
      article_id: 'art_1',
      article_title: 'Obras de modernização e expansão da Linha 2 do Metrô de Belo Horizonte...',
      author_name: 'Renata Vasconcelos',
      author_email: 'renata.v@outlook.com',
      content: 'Esperamos que os prazos sejam cumpridos à risca. O transporte público de BH precisa muito dessa melhoria.',
      status: 'approved',
      created_at: new Date(Date.now() - 1000 * 60 * 12).toISOString()
    }
  ];

  const newsletters: Newsletter[] = [
    { id: 'nl_1', email: 'leitor.bh@gmail.com', name: 'Leitor Assíduo', status: 'subscribed', created_at: now }
  ];

  const ai_settings: AISettings = {
    active_provider: 'gemini',
    gemini: {
      api_key: '',
      model: 'gemini-3.7-flash',
      is_active: true
    },
    openai: {
      api_key: '',
      model: 'gpt-4o-mini',
      is_active: false
    },
    claude: {
      api_key: '',
      model: 'claude-3-5-sonnet-20241022',
      is_active: false
    },
    editorial_prompt: `Atue como jornalista profissional do portal BH Notícias. Utilize exclusivamente os fatos identificados na fonte. Não invente dados, nomes, números, declarações ou acontecimentos. Produza conteúdo jornalístico original, claro e objetivo. Preserve nomes, locais, datas, valores e fatos verificáveis. Não copie integralmente o conteúdo da fonte. Reestruture a informação em linguagem própria. Crie título jornalístico, subtítulo, corpo organizado, contexto necessário, intertítulos quando apropriado, meta description, palavras-chave e tags. Quando uma informação não puder ser confirmada, não a apresente como fato.`,
    auto_generate_images: true,
    auto_tag_generation: true,
    auto_seo: true
  };

  const portal_settings: PortalSettings = {
    name: 'BH Notícias',
    description: 'Portal de notícias de Belo Horizonte, Minas Gerais, Brasil e do mundo, com informação em tempo real e automação editorial com IA.',
    domain: 'bhnoticias.com.br',
    contact_email: 'contato@bhnoticias.com.br',
    contact_phone: '(31) 3290-0000',
    address: 'Av. Afonso Pena, 1500 - Centro, Belo Horizonte - MG, 30130-005',
    logo_text: 'BH NOTÍCIAS',
    accent_color: '#1e3a8a',
    secondary_color: '#dc2626',
    header_style: 'standard',
    enable_tts: true,
    enable_comments: true,
    enable_push: true,
    enable_dark_mode: true,
    adsense_publisher_id: '',
    adsense_enabled: false,
    google_analytics_id: '',
    social_links: {
      instagram: 'https://instagram.com/bhnoticiasoficial',
      facebook: 'https://facebook.com/bhnoticiasoficial',
      x: 'https://x.com/bhnoticias_mg',
      youtube: 'https://youtube.com/@bhnoticias',
      whatsapp: 'https://whatsapp.com/channel/bhnoticias',
      tiktok: 'https://tiktok.com/@bhnoticias'
    },
    home_sections: [
      { id: 'sec_hero', title: 'Destaque Principal & Manchetes', type: 'hero_grid', limit: 5, enabled: true, order: 1 },
      { id: 'sec_ticker', title: 'Últimas Notícias - Ticker', type: 'breaking_ticker', limit: 8, enabled: true, order: 2 },
      { id: 'sec_bh', title: 'Belo Horizonte', type: 'category_feed', category_slug: 'belo-horizonte', limit: 4, enabled: true, order: 3 },
      { id: 'sec_mg', title: 'Minas Gerais', type: 'category_feed', category_slug: 'minas-gerais', limit: 4, enabled: true, order: 4 },
      { id: 'sec_politica', title: 'Política & Poder', type: 'category_feed', category_slug: 'politica', limit: 3, enabled: true, order: 5 },
      { id: 'sec_videos', title: 'Vídeos & TV BH Notícias', type: 'video_slider', limit: 4, enabled: true, order: 6 },
      { id: 'sec_economia', title: 'Economia & Negócios', type: 'category_feed', category_slug: 'economia', limit: 3, enabled: true, order: 7 },
      { id: 'sec_esportes', title: 'Esportes - Galo, Cruzeiro & América', type: 'category_feed', category_slug: 'esportes', limit: 4, enabled: true, order: 8 },
      { id: 'sec_ranking', title: 'Mais Lidas da Semana', type: 'side_ranking', limit: 5, enabled: true, order: 9 }
    ]
  };

  return {
    users,
    categories,
    tags,
    authors,
    articles,
    article_versions: [],
    sources,
    import_jobs: [],
    videos,
    banners,
    comments,
    newsletters,
    ai_settings,
    portal_settings,
    audit_logs: [
      {
        id: 'log_init',
        user_email: 'sistema@bhnoticias.com.br',
        action: 'INICIALIZACAO',
        entity_type: 'SISTEMA',
        details: 'Portal BH Notícias inicializado com sucesso com estrutura editorial completa.',
        created_at: now
      }
    ],
    page_views: []
  };
}
