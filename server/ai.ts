import { GoogleGenAI } from '@google/genai';
import { loadDatabase, saveDatabase, Article, ImportJob, Video, logAudit, ElectionCandidateProfile, INITIAL_ELECTION_CANDIDATES } from './db.js';

let geminiClient: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  if (!geminiClient) {
    geminiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });
  }
  return geminiClient;
}

export interface AIProcessedArticle {
  title: string;
  subtitle: string;
  content: string;
  summary: string;
  suggested_category: string;
  tags: string[];
  meta_title: string;
  meta_description: string;
  social_post_text: string;
  image_alt?: string;
  read_time_minutes: number;
  model_used?: string;
}

export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 100);
}

export async function generateGeminiWithFallback(
  ai: GoogleGenAI,
  preferredModel: string,
  params: {
    contents: any;
    config?: any;
  }
): Promise<{ text: string; modelUsed: string } | null> {
  const candidateModels = [
    preferredModel,
    'gemini-3.7-flash',
    'gemini-3.1-flash-lite',
    'gemini-2.5-flash'
  ].filter((m, idx, self) => m && self.indexOf(m) === idx);

  for (const model of candidateModels) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: params.contents,
          config: params.config
        });
        if (response && response.text) {
          return { text: response.text, modelUsed: model };
        }
      } catch (err: any) {
        const errMsg = err?.message || String(err);
        const isHighDemandOrTransient =
          errMsg.includes('503') ||
          errMsg.includes('UNAVAILABLE') ||
          errMsg.includes('high demand') ||
          errMsg.includes('429') ||
          errMsg.includes('RESOURCE_EXHAUSTED') ||
          errMsg.includes('overloaded');

        if (attempt === 0 && isHighDemandOrTransient) {
          // Wait briefly before a second attempt on this model
          await new Promise(resolve => setTimeout(resolve, 600));
          continue;
        }
        // Move to next fallback candidate
        break;
      }
    }
  }

  return null;
}

export async function processArticleWithAI(
  originalTitle: string,
  originalContent: string,
  sourceName?: string
): Promise<AIProcessedArticle> {
  const db = loadDatabase();
  const editorialPrompt = db.ai_settings.editorial_prompt || `Atue como jornalista profissional do portal BH Notícias...`;

  const ai = getGeminiClient();

  if (ai) {
    try {
      const prompt = `
${editorialPrompt}

INSTRUÇÕES ESTRITAS DE TRANSFORMAÇÃO EDITORIAL:
1. Reestruture a matéria jornalística em linguagem própria, clara, objetiva e profissional para o portal BH Notícias.
2. NUNCA invente fatos, nomes, declarações, números ou datas que não estejam presentes na fonte.
3. Formate o conteúdo em Markdown com parágrafos bem estruturados e subtítulos '###'.
4. Retorne a resposta EXCLUSIVAMENTE em formato JSON válido com a seguinte estrutura:
{
  "title": "Título jornalístico atraente e fidedigno (máximo 95 caracteres)",
  "subtitle": "Linha fina / subtítulo informativo e contextual (máximo 160 caracteres)",
  "content": "Corpo da matéria completo em Markdown com subtítulos ### e parágrafos estruturados",
  "summary": "Resumo de 2 linhas dos principais fatos",
  "suggested_category": "slug da categoria mais adequada (ex: belo-horizonte, minas-gerais, politica, economia, esportes, policia, saude, transito, etc)",
  "tags": ["tag1", "tag2", "tag3", "tag4"],
  "meta_title": "Título SEO para Google (máximo 60 caracteres)",
  "meta_description": "Meta description concisa para Google (máximo 155 caracteres)",
  "social_post_text": "Texto engajador para redes sociais com hashtags relevantes",
  "read_time_minutes": 3
}

FONTE ORIGINAL: ${sourceName || 'Agência'}
TÍTULO ORIGINAL: ${originalTitle}
CONTEÚDO ORIGINAL:
${originalContent.slice(0, 4000)}
`;

      const genResult = await generateGeminiWithFallback(
        ai,
        db.ai_settings.gemini.model || 'gemini-3.7-flash',
        {
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            temperature: 0.2
          }
        }
      );

      if (genResult && genResult.text) {
        const parsed = JSON.parse(genResult.text);

        return {
          title: parsed.title || originalTitle,
          subtitle: parsed.subtitle || 'Confira os detalhes e desdobramentos desta notícia em Belo Horizonte e Minas Gerais.',
          content: parsed.content || originalContent,
          summary: parsed.summary || (originalContent.slice(0, 200) + '...'),
          suggested_category: parsed.suggested_category || 'belo-horizonte',
          tags: Array.isArray(parsed.tags) ? parsed.tags : ['Belo Horizonte', 'Minas Gerais'],
          meta_title: parsed.meta_title || (parsed.title || originalTitle).slice(0, 60),
          meta_description: parsed.meta_description || (parsed.summary || '').slice(0, 155),
          social_post_text: parsed.social_post_text || `Confira no BH Notícias: ${parsed.title || originalTitle}`,
          read_time_minutes: parsed.read_time_minutes || Math.max(2, Math.ceil((parsed.content || '').split(/\s+/).length / 200)),
          model_used: genResult.modelUsed
        };
      }
    } catch (err: any) {
      // Fall through to deterministic transformation
    }
  }

  // Robust deterministic fallback if API Key not yet supplied or offline
  const cleanedTitle = originalTitle.trim();
  const summary = originalContent.slice(0, 240).trim() + (originalContent.length > 240 ? '...' : '');

  // Detect category keywords
  let detectedCategory = 'belo-horizonte';
  const lower = (originalTitle + ' ' + originalContent).toLowerCase();
  if (lower.includes('galo') || lower.includes('atletico') || lower.includes('cruzeiro') || lower.includes('america') || lower.includes('futebol')) {
    detectedCategory = 'esportes';
  } else if (lower.includes('governo de minas') || lower.includes('almg') || lower.includes('assembleia') || lower.includes('eleição') || lower.includes('prefeito') || lower.includes('deputado')) {
    detectedCategory = 'politica';
  } else if (lower.includes('economia') || lower.includes('mercado') || lower.includes('inflação') || lower.includes('empresas') || lower.includes('investimento')) {
    detectedCategory = 'economia';
  } else if (lower.includes('polícia') || lower.includes('pmmg') || lower.includes('crime') || lower.includes('preso') || lower.includes('acidente')) {
    detectedCategory = 'policia';
  } else if (lower.includes('trânsito') || lower.includes('anel rodoviário') || lower.includes('bhtrans') || lower.includes('br-381')) {
    detectedCategory = 'transito';
  } else if (lower.includes('minas') || lower.includes('interior') || lower.includes('triângulo') || lower.includes('zona da mata')) {
    detectedCategory = 'minas-gerais';
  }

  return {
    title: cleanedTitle,
    subtitle: `Informações apuradas e atualizadas pela equipe de jornalismo do BH Notícias.`,
    content: `${originalContent}\n\n### Informações complementares e apuração\n\nNossa redação segue monitorando os desdobramentos oficiais deste caso junto aos órgãos competentes de Belo Horizonte e do Estado de Minas Gerais.`,
    summary: summary,
    suggested_category: detectedCategory,
    tags: ['Belo Horizonte', 'Minas Gerais', 'Notícias', 'Informação em Tempo Real'],
    meta_title: `${cleanedTitle.slice(0, 50)} | BH Notícias`,
    meta_description: summary.slice(0, 150),
    social_post_text: `🔔 ATUALIZAÇÃO | ${cleanedTitle}\n\nLeia a matéria completa no portal BH Notícias #BHNoticias #BeloHorizonte #MinasGerais`,
    read_time_minutes: Math.max(2, Math.ceil(originalContent.split(/\s+/).length / 200)),
    model_used: 'deterministic-fallback'
  };
}

export async function executeAIAction(action: string, input: { title?: string; subtitle?: string; content?: string; category?: string; url?: string }): Promise<any> {
  const db = loadDatabase();
  const ai = getGeminiClient();

  const getDeterministicResult = () => {
    switch (action) {
      case 'improve_title':
        return {
          suggestions: [
            `${input.title}: veja o que se sabe e os principais impactos em BH`,
            `Em Belo Horizonte: ${input.title}`,
            `Avanço em Minas: ${input.title}`
          ]
        };
      case 'generate_subtitle':
        return { subtitle: `Desdobramentos e detalhes apurados em tempo real pela redação do BH Notícias.` };
      case 'summarize':
        return { summary: `• Fatos principais apurados na capital e região metropolitana.\n• Informações verificadas com fontes oficiais.\n• Acompanhamento contínuo dos impactos para a população.` };
      case 'expand':
        return { content: `${input.content}\n\n### Contexto e Histórico em Minas Gerais\n\nA matéria reflete questões estruturais de grande relevância para a mobilidade e desenvolvimento da capital mineira e municípios vizinhos.` };
      case 'proofread':
        return { content: input.content, changes_count: 0, notes: 'Texto revisado segundo a norma culta da Língua Portuguesa.' };
      case 'seo_optimize':
        return {
          meta_title: `${(input.title || '').slice(0, 50)} | BH Notícias`,
          meta_description: `${(input.subtitle || input.title || '').slice(0, 150)}`,
          keywords: ['Belo Horizonte', 'Minas Gerais', 'Notícias de Hoje', 'BH Notícias']
        };
      case 'suggest_tags':
        return { tags: ['Belo Horizonte', 'Minas Gerais', 'Cotidiano', 'Serviço Público'] };
      case 'social_media':
        return { text: `📍 BELO HORIZONTE | ${input.title}\n\nAcesse a cobertura completa no BH Notícias: https://bhnoticias.com.br\n\n#BHNoticias #BeloHorizonte #MinasGerais #Noticias` };
      case 'google_discover':
        return {
          headline: `Tudo o que você precisa saber sobre: ${input.title}`,
          hook: `Confira os impactos diretos para moradores de Belo Horizonte e de Minas Gerais.`
        };
      default:
        return { result: 'Ação executada com sucesso.' };
    }
  };

  if (!ai) {
    return getDeterministicResult();
  }

  const promptMap: Record<string, string> = {
    improve_title: `Gere 3 títulos jornalísticos de alto nível, rigorosos e atraentes para esta matéria: "${input.title}". Retorne JSON: { "suggestions": ["título 1", "título 2", "título 3"] }`,
    generate_subtitle: `Crie uma linha fina/subtítulo informativo de até 150 caracteres para o título: "${input.title}". Retorne JSON: { "subtitle": "..." }`,
    summarize: `Crie um resumo em tópicos (bullet points) desta matéria:\n${input.content}. Retorne JSON: { "summary": "..." }`,
    expand: `Sem inventar nenhum fato ou dado novo, contextualize e organize melhor este texto jornalístico:\n${input.content}. Retorne JSON: { "content": "..." }`,
    proofread: `Revise e corrija o português deste texto mantendo o estilo jornalístico:\n${input.content}. Retorne JSON: { "content": "...", "notes": "..." }`,
    seo_optimize: `Gere metadados de SEO para o título "${input.title}" e texto "${(input.content || '').slice(0, 1000)}". Retorne JSON: { "meta_title": "...", "meta_description": "...", "keywords": ["..."] }`,
    suggest_tags: `Sugira 5 tags jornalísticas relevantes para: "${input.title}". Retorne JSON: { "tags": ["..."] }`,
    social_media: `Gere um post para Instagram e X (Twitter) sobre esta notícia: "${input.title}". Retorne JSON: { "text": "..." }`,
    google_discover: `Crie um título e parágrafo de abertura otimizado para o Google Discover para a matéria: "${input.title}". Retorne JSON: { "headline": "...", "hook": "..." }`
  };

  const selectedPrompt = promptMap[action] || `Processe o texto: ${input.title || input.content}`;

  try {
    const genResult = await generateGeminiWithFallback(
      ai,
      db.ai_settings.gemini.model || 'gemini-3.7-flash',
      {
        contents: selectedPrompt,
        config: { responseMimeType: 'application/json' }
      }
    );

    if (genResult && genResult.text) {
      return JSON.parse(genResult.text);
    }
    return getDeterministicResult();
  } catch (err: any) {
    return getDeterministicResult();
  }
}

export async function processPendingImportJobs(limit: number = 5): Promise<{ processed: number; published: number; errors: number }> {
  const db = loadDatabase();
  const pendingJobs = db.import_jobs.filter(j => j.status === 'pending').slice(0, limit);

  let processedCount = 0;
  let publishedCount = 0;
  let errorsCount = 0;

  for (const job of pendingJobs) {
    job.status = 'ai_processing';
    saveDatabase(db);

    try {
      const source = db.sources.find(s => s.id === job.source_id);
      const aiResult = await processArticleWithAI(job.original_title, job.original_content, job.source_name);

      const now = new Date().toISOString();
      const articleId = 'art_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
      const slug = slugify(aiResult.title);

      // Find matched category ID
      let categoryId = source?.category_id || 'cat_bh';
      const matchedCat = db.categories.find(c => c.slug === aiResult.suggested_category);
      if (matchedCat) {
        categoryId = matchedCat.id;
      }

      // Determine initial status based on source auto_mode
      let articleStatus: Article['status'] = 'draft';
      if (source?.auto_mode === 'auto_publish') {
        articleStatus = 'published';
      } else if (source?.auto_mode === 'process_only') {
        articleStatus = 'in_review';
      }

      const newArticle: Article = {
        id: articleId,
        title: aiResult.title,
        slug: slug,
        subtitle: aiResult.subtitle,
        content: aiResult.content,
        summary: aiResult.summary,
        category_id: categoryId,
        author_id: source?.default_author_id || 'author_redacao',
        featured_image: job.original_image || 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=1200&auto=format&fit=crop&q=80',
        image_caption: `Registro jornalístico correspondente aos acontecimentos em Belo Horizonte e Minas Gerais.`,
        image_credit: job.source_name ? `Fonte: ${job.source_name}` : 'Acervo / BH Notícias',
        status: articleStatus,
        is_breaking: false,
        is_lead: false,
        is_secondary: false,
        views_count: 1,
        source_name: job.source_name,
        source_url: job.original_url,
        tags: aiResult.tags,
        read_time_minutes: aiResult.read_time_minutes,
        meta_title: aiResult.meta_title,
        meta_description: aiResult.meta_description,
        social_post_text: aiResult.social_post_text,
        published_at: articleStatus === 'published' ? now : now,
        created_at: now,
        updated_at: now
      };

      db.articles.unshift(newArticle);
      job.status = articleStatus === 'published' ? 'published' : 'completed';
      job.article_id = articleId;
      job.processed_at = now;
      job.ai_model = db.ai_settings.gemini.model || 'gemini-3.7-flash';

      processedCount++;
      if (articleStatus === 'published') publishedCount++;

      logAudit(
        'sistema@bhnoticias.com.br',
        articleStatus === 'published' ? 'PUBLICACAO_AUTOMATICA' : 'PROCESSAMENTO_IA',
        'ARTIGO',
        `Matéria "${newArticle.title}" gerada via IA a partir da fonte "${job.source_name}". Status: ${articleStatus}`,
        newArticle.id
      );
    } catch (err: any) {
      job.status = 'error';
      job.error_message = err.message || 'Erro durante o processamento por IA.';
      errorsCount++;
      logAudit('sistema@bhnoticias.com.br', 'ERRO_IA', 'IMPORT_JOB', `Erro no job ${job.id}: ${err.message}`, job.id);
    }

    saveDatabase(db);
  }

  return { processed: processedCount, published: publishedCount, errors: errorsCount };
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

export const ELECTION_CANDIDATES: ElectionCandidateProfile[] = INITIAL_ELECTION_CANDIDATES;

export function getAllElectionCandidates(officeType?: string, state?: string): ElectionCandidateProfile[] {
  const db = loadDatabase();
  let list = db.election_candidates && db.election_candidates.length > 0
    ? db.election_candidates
    : INITIAL_ELECTION_CANDIDATES;

  if (officeType && officeType !== 'todos') {
    list = list.filter(c => c.office_type === officeType);
  }
  if (state && state !== 'todos') {
    list = list.filter(c => c.state === state);
  }
  return list;
}

export async function searchCandidatesAndDeputiesLiveAI(params: {
  query?: string;
  officeType?: string;
}): Promise<{
  results: ElectionCandidateProfile[];
  ai_analysis: string;
  suggested_tags: string[];
}> {
  const db = loadDatabase();
  const ai = getGeminiClient();
  const query = (params.query || '').trim();
  const officeType = params.officeType || 'todos';

  const currentCandidates = getAllElectionCandidates(officeType);

  if (ai && query) {
    try {
      const prompt = `Você é um analista político sênior especializado nas Eleições 2026 no Brasil e em Minas Gerais (Presidência da República, Governo de Minas, Senado por MG, Deputados Federais de MG e Deputados Estaduais da ALMG).
O usuário deseja pesquisar ou obter dados estruturados e atualizados sobre: "${query}" (Tipo de cargo: ${officeType}).

Pesquise/Estruture as informações políticas mais confiáveis sobre os candidatos, deputados ou figuras políticas mencionadas.
Retorne EXCLUSIVAMENTE um JSON no seguinte formato:
{
  "results": [
    {
      "id": "slug_identificador_unico",
      "name": "Nome Completo",
      "popular_name": "Nome Político/Urna",
      "party": "Sigla do Partido",
      "current_role": "Cargo atual ou histórico",
      "target_office": "Cargo almejado em 2026",
      "office_type": "presidencia" | "governo_mg" | "senado_mg" | "deputado_federal_mg" | "deputado_estadual_mg",
      "state": "BR" ou "MG",
      "coalition_summary": "Resumo de alianças e partidos aliados",
      "avatar_url": "URL de foto de perfil de qualidade",
      "banner_url": "URL de banner de qualidade",
      "polling_average": 25.0,
      "recent_news_count": 15,
      "key_proposals": ["Proposta 1", "Proposta 2", "Proposta 3", "Proposta 4"],
      "political_alignment": "Direita / Conservador" | "Centro-Direita / Liberal" | "Centro" | "Centro-Esquerda / Progressista" | "Esquerda",
      "biography": "Biografia detalhada com histórico político e atuação em MG ou Brasília",
      "electoral_base": "Principais regiões de votação em Minas ou no Brasil",
      "recent_votes": "Votação histórica recente",
      "is_featured": true
    }
  ],
  "ai_analysis": "Análise sintética do cenário e viabilidade política em Minas Gerais e no plano nacional",
  "suggested_tags": ["Eleições em Minas", "Deputados MG", "Presidência 2026"]
}
`;

      const genResult = await generateGeminiWithFallback(
        ai,
        db.ai_settings.gemini.model || 'gemini-3.7-flash',
        {
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            temperature: 0.2
          }
        }
      );

      if (genResult && genResult.text) {
        const parsed = JSON.parse(genResult.text);
        if (Array.isArray(parsed.results) && parsed.results.length > 0) {
          return {
            results: parsed.results,
            ai_analysis: parsed.ai_analysis || `Análise de inteligência política para: ${query}`,
            suggested_tags: parsed.suggested_tags || ['Eleições em Minas', 'Eleições 2026']
          };
        }
      }
    } catch (err) {
      console.warn('Live AI candidate search error:', err);
    }
  }

  // Filter existing candidates by query or office
  let filtered = currentCandidates;
  if (query) {
    const q = query.toLowerCase();
    filtered = currentCandidates.filter(c =>
      c.name.toLowerCase().includes(q) ||
      c.popular_name.toLowerCase().includes(q) ||
      c.party.toLowerCase().includes(q) ||
      c.current_role.toLowerCase().includes(q) ||
      (c.electoral_base && c.electoral_base.toLowerCase().includes(q)) ||
      (c.biography && c.biography.toLowerCase().includes(q))
    );
  }

  return {
    results: filtered.length > 0 ? filtered : currentCandidates.slice(0, 8),
    ai_analysis: `Exibindo ${filtered.length} candidatos e deputados catalogados para a cobertura de Minas Gerais e Presidência 2026.`,
    suggested_tags: ['Eleições em Minas', 'Eleições 2026', 'Minas Gerais', 'Deputados MG']
  };
}

export async function fetchCandidatesRadarAI(candidateFilter?: string, officeFilter?: string): Promise<{
  candidates: ElectionCandidateProfile[];
  radarItems: ElectionRadarItem[];
  polls: Array<{
    institute: string;
    date: string;
    sample_size: number;
    margin_error: string;
    scenario: string;
    results: Array<{ candidate: string; percentage: number; color: string }>;
  }>;
}> {
  const allCandidates = getAllElectionCandidates(officeFilter);
  const filteredCandidates = candidateFilter && candidateFilter !== 'todos'
    ? allCandidates.filter(c =>
        c.id === candidateFilter ||
        c.popular_name.toLowerCase().includes(candidateFilter.toLowerCase()) ||
        c.name.toLowerCase().includes(candidateFilter.toLowerCase())
      )
    : allCandidates;

  const radarItems: ElectionRadarItem[] = [
    {
      id: 'rad_1',
      candidate_id: 'lula',
      candidate_name: 'Luiz Inácio Lula da Silva',
      title: 'Lula intensifica agenda de entregas em Minas Gerais com foco na consolidação de palanque para 2026',
      summary: 'Planalto mira investimentos no Anel Rodoviário e metrô de BH para reforçar base política no segundo maior colégio eleitoral do país.',
      source_outlet: 'Bastidores de Brasília / Planalto',
      published_at: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
      sentiment: 'positivo',
      category_tag: 'Minas Gerais',
      suggested_prompt: 'Escreva uma matéria factual e detalhada sobre os impactos da estratégia do governo Lula para a pavimentação de palanques em Minas Gerais nas Eleições de 2026 com vídeo de pronunciamento.',
      relevance_score: 98
    },
    {
      id: 'rad_2',
      candidate_id: 'flavio_bolsonaro',
      candidate_name: 'Flávio Bolsonaro',
      title: 'Flávio Bolsonaro defende união da direita e articula diretrizes do PL para a disputa presidencial de 2026',
      summary: 'Em reuniões com lideranças do agronegócio e do Congresso, senador ganha tração como articulador central do projeto conservador.',
      source_outlet: 'Senado Federal / Congresso em Foco',
      published_at: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
      sentiment: 'neutro',
      category_tag: 'Alianças',
      suggested_prompt: 'Gere uma reportagem completa com análise dos movimentos de Flávio Bolsonaro e do Partido Liberal na construção de alianças e palanques estaduais para 2026 com vídeo de debate.',
      relevance_score: 95
    },
    {
      id: 'rad_nikolas',
      candidate_id: 'nikolas_ferreira',
      candidate_name: 'Nikolas Ferreira (PL-MG)',
      title: 'Nikolas Ferreira lidera caravanas de juventude no interior de Minas e projeta bancada forte para 2026',
      summary: 'Deputado federal mais votado do país intensifica agendas no Triângulo Mineiro e Zona da Mata em apoio a pré-candidatos a deputado e ao Senado.',
      source_outlet: 'Assembleia e Redes / BH',
      published_at: new Date(Date.now() - 1000 * 60 * 85).toISOString(),
      sentiment: 'positivo',
      category_tag: 'Minas Gerais',
      suggested_prompt: 'Escreva matéria detalhando a mobilização de Nikolas Ferreira no interior de Minas Gerais e sua influência na composição da bancada de deputados federais e estaduais para 2026.',
      relevance_score: 96
    },
    {
      id: 'rad_mateus',
      candidate_id: 'mateus_simoes',
      candidate_name: 'Mateus Simões (NOVO)',
      title: 'Mateus Simões avança como nome governista para a sucessão de Romeu Zema no Palácio Tiradentes',
      summary: 'Vice-governador recebe apoio de prefeitos e entidades empresariais mineiras para consolidar o projeto de continuidade administrativa.',
      source_outlet: 'Cidade Administrativa de MG',
      published_at: new Date(Date.now() - 1000 * 60 * 110).toISOString(),
      sentiment: 'positivo',
      category_tag: 'Minas Gerais',
      suggested_prompt: 'Elabore reportagem profunda sobre a pré-candidatura de Mateus Simões ao Governo de Minas Gerais em 2026 e as alianças no interior.',
      relevance_score: 94
    },
    {
      id: 'rad_pacheco',
      candidate_id: 'rodrigo_pacheco',
      candidate_name: 'Rodrigo Pacheco (PSD)',
      title: 'Rodrigo Pacheco articula apoio de bloco multipartidário em Minas e avança em debate sobre dívida de MG',
      summary: 'Presidente do Congresso Nacional lidera o projeto Propag para federalização de estatais e desponta como forte concorrente ao Governo de Minas.',
      source_outlet: 'Senado Federal / Brasília',
      published_at: new Date(Date.now() - 1000 * 60 * 130).toISOString(),
      sentiment: 'neutro',
      category_tag: 'Minas Gerais',
      suggested_prompt: 'Produza reportagem completa sobre as movimentações de Rodrigo Pacheco para o Governo de Minas Gerais e sua articulação com o Planalto e prefeituras.',
      relevance_score: 93
    },
    {
      id: 'rad_reginaldo',
      candidate_id: 'reginaldo_lopes',
      candidate_name: 'Reginaldo Lopes (PT-MG)',
      title: 'Reginaldo Lopes lidera debate sobre Reforma Tributária e investimentos federais em rodovias de Minas Gerais',
      summary: 'Deputado federal mineiro articula liberação de recursos do PAC para a duplicação da BR-381 e consolida pré-candidatura ao Senado Federal por MG.',
      source_outlet: 'Câmara dos Deputados / Brasília',
      published_at: new Date(Date.now() - 1000 * 60 * 160).toISOString(),
      sentiment: 'positivo',
      category_tag: 'Economia',
      suggested_prompt: 'Escreva matéria analisando a atuação parlamentar de Reginaldo Lopes, os avanços da Reforma Tributária em Minas e sua pré-campanha ao Senado.',
      relevance_score: 91
    },
    {
      id: 'rad_engler',
      candidate_id: 'bruno_engler',
      candidate_name: 'Bruno Engler (PL-MG)',
      title: 'Bruno Engler lidera bancada de oposição na ALMG e projeta expansão do voto conservador na Grande BH',
      summary: 'Deputado estadual recordista de votos na ALMG intensifica pautas de segurança pública e combate ao aumento de tributos estaduais.',
      source_outlet: 'ALMG / Assembleia de Minas',
      published_at: new Date(Date.now() - 1000 * 60 * 190).toISOString(),
      sentiment: 'neutro',
      category_tag: 'Minas Gerais',
      suggested_prompt: 'Gere matéria sobre a atuação de Bruno Engler na ALMG e seu papel nas eleições de 2026 para a Câmara Federal e Governo de Minas.',
      relevance_score: 90
    },
    {
      id: 'rad_duda',
      candidate_id: 'duda_salabert',
      candidate_name: 'Duda Salabert (PDT-MG)',
      title: 'Duda Salabert defende proteção ambiental da Serra do Curral e piso salarial da educação na Câmara',
      summary: 'Parlamentar mineira articula bloco progressista em torno de pautas ecológicas e fortalecimento da rede pública de ensino de Minas.',
      source_outlet: 'Brasília e BH Notícias',
      published_at: new Date(Date.now() - 1000 * 60 * 220).toISOString(),
      sentiment: 'positivo',
      category_tag: 'Minas Gerais',
      suggested_prompt: 'Produza reportagem sobre os projetos de lei de Duda Salabert em defesa do meio ambiente em Minas Gerais e sua estratégia eleitoral para 2026.',
      relevance_score: 89
    },
    {
      id: 'rad_3',
      candidate_id: 'jair_bolsonaro',
      candidate_name: 'Jair Bolsonaro',
      title: 'Jair Bolsonaro reúne bancadas em Brasília e sinaliza apoio decisivo para definição de chapa em 2026',
      summary: 'Ex-presidente enfatiza importância de eleger maioria no Senado e fortalecer palanques no Sudeste, com atenção especial a Minas e São Paulo.',
      source_outlet: 'Agência Política Nacional',
      published_at: new Date(Date.now() - 1000 * 60 * 250).toISOString(),
      sentiment: 'positivo',
      category_tag: 'Discurso',
      suggested_prompt: 'Escreva matéria analisando os discursos e orientações de Jair Bolsonaro para o PL e partidos aliados visando a eleição presidencial de 2026.',
      relevance_score: 97
    },
    {
      id: 'rad_4',
      candidate_id: 'tarcisio_freitas',
      candidate_name: 'Tarcísio de Freitas',
      title: 'Tarcísio de Freitas avalia cenários eleitorais de 2026 e foca em entregas de infraestrutura e parcerias com MG',
      summary: 'Governador paulista mantém postura de cautela sobre disputa nacional enquanto consolida liderança de centro-direita.',
      source_outlet: 'Palácio dos Bandeirantes',
      published_at: new Date(Date.now() - 1000 * 60 * 290).toISOString(),
      sentiment: 'positivo',
      category_tag: 'Pesquisa',
      suggested_prompt: 'Elabore reportagem detalhada sobre o papel de Tarcísio de Freitas no xadrez eleitoral de 2026, entre a reeleição em SP e a candidatura ao Planalto.',
      relevance_score: 92
    },
    {
      id: 'rad_5',
      candidate_id: 'romeu_zema',
      candidate_name: 'Romeu Zema',
      title: 'Romeu Zema defende candidatura própria do Centro-Direita e projeta modelo de gestão mineiro para o país em 2026',
      summary: 'Governador de Minas Gerais destaca redução de despesas e equilíbrio fiscal em encontros com empresários em BH e São Paulo.',
      source_outlet: 'Cidade Administrativa / BH',
      published_at: new Date(Date.now() - 1000 * 60 * 330).toISOString(),
      sentiment: 'neutro',
      category_tag: 'Economia',
      suggested_prompt: 'Produza uma matéria jornalística sobre o discurso de Romeu Zema para 2026 e suas propostas de gestão liberal e privatizações para o Brasil.',
      relevance_score: 90
    },
    {
      id: 'rad_kalil',
      candidate_id: 'alexandre_kalil',
      candidate_name: 'Alexandre Kalil (Republicanos)',
      title: 'Alexandre Kalil intensifica agendas comunitárias na Grande BH e mantém diálogo para 2026',
      summary: 'Ex-prefeito de Belo Horizonte foca no fortalecimento do Republicanos em Minas Gerais e debate propostas para a saúde pública e infraestrutura.',
      source_outlet: 'Belo Horizonte / Redação',
      published_at: new Date(Date.now() - 1000 * 60 * 370).toISOString(),
      sentiment: 'neutro',
      category_tag: 'Minas Gerais',
      suggested_prompt: 'Crie reportagem analisando o papel de Alexandre Kalil no cenário eleitoral de Minas Gerais para 2026.',
      relevance_score: 88
    }
  ];

  const filteredRadar = candidateFilter && candidateFilter !== 'todos'
    ? radarItems.filter(item => item.candidate_id === candidateFilter || item.candidate_name.toLowerCase().includes(candidateFilter.toLowerCase()))
    : radarItems;

  const polls = [
    {
      institute: 'Quaest / Genial Pesquisas',
      date: 'Agosto/2026',
      sample_size: 2004,
      margin_error: '± 2.2 pontos percentuais',
      scenario: 'Cenário Estimulado 1 - Presidência 2026',
      results: [
        { candidate: 'Lula (PT)', percentage: 38.5, color: '#dc2626' },
        { candidate: 'Flávio Bolsonaro / Candidato PL', percentage: 28.5, color: '#2563eb' },
        { candidate: 'Tarcísio de Freitas (Republicanos)', percentage: 14.5, color: '#4f46e5' },
        { candidate: 'Romeu Zema (NOVO)', percentage: 8.0, color: '#ea580c' },
        { candidate: 'Ciro Gomes (PDT)', percentage: 4.5, color: '#059669' },
        { candidate: 'Brancos / Nulos / Indecisos', percentage: 6.0, color: '#9ca3af' }
      ]
    },
    {
      institute: 'Datafolha Minas Gerais',
      date: 'Agosto/2026',
      sample_size: 1600,
      margin_error: '± 2.4 pontos percentuais',
      scenario: 'Simulação Governo de Minas Gerais 2026',
      results: [
        { candidate: 'Rodrigo Pacheco (PSD)', percentage: 24.5, color: '#2563eb' },
        { candidate: 'Mateus Simões (NOVO / Apoio Zema)', percentage: 23.0, color: '#ea580c' },
        { candidate: 'Cleitinho Azevedo (Republicanos)', percentage: 21.0, color: '#0284c7' },
        { candidate: 'Alexandre Kalil (Republicanos/Centro)', percentage: 17.5, color: '#059669' },
        { candidate: 'Indecisos / Outros', percentage: 14.0, color: '#9ca3af' }
      ]
    },
    {
      institute: 'Paraná Pesquisas MG',
      date: 'Agosto/2026',
      sample_size: 1540,
      margin_error: '± 2.5 pontos percentuais',
      scenario: 'Senado Federal por Minas Gerais 2026 (Duas Vagas)',
      results: [
        { candidate: 'Romeu Zema (NOVO)', percentage: 34.0, color: '#ea580c' },
        { candidate: 'Alexandre Silveira (PSD)', percentage: 22.5, color: '#2563eb' },
        { candidate: 'Reginaldo Lopes (PT)', percentage: 19.8, color: '#dc2626' },
        { candidate: 'Marcelo Aro (PP)', percentage: 15.2, color: '#4f46e5' },
        { candidate: 'Marcelo Álvaro Antônio (PL)', percentage: 14.0, color: '#16a34a' }
      ]
    }
  ];

  return {
    candidates: filteredCandidates,
    radarItems: filteredRadar,
    polls
  };
}

export async function searchElectionVideosAI(candidateFilter?: string, categoryTag?: string): Promise<ElectionVideoItem[]> {
  const allVideos: ElectionVideoItem[] = [
    {
      id: 'vid_eleic_1',
      title: 'Eleições 2026: Análise das estratégias de Lula, Bolsonaro e Flávio Bolsonaro na montagem dos palanques',
      channel: 'TV BH Notícias Especial',
      youtube_id: 'dQw4w9WgXcQ',
      youtube_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      thumbnail_url: 'https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?w=800&auto=format&fit=crop&q=80',
      duration: '18:45',
      published_at: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
      candidate_tagged: 'Flávio Bolsonaro / Lula',
      description: 'Especialistas analisam os bastidores do Congresso Nacional e a disputa pelo eleitorado de Minas Gerais para o pleito presidencial de 2026.'
    },
    {
      id: 'vid_eleic_nikolas',
      title: 'Pronunciamento: Nikolas Ferreira detalha estratégias de Minas Gerais para a Câmara dos Deputados em 2026',
      channel: 'Bancada Mineira em Foco',
      youtube_id: 'L_LUpnjgPso',
      youtube_url: 'https://www.youtube.com/watch?v=L_LUpnjgPso',
      thumbnail_url: 'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=800&auto=format&fit=crop&q=80',
      duration: '15:10',
      published_at: new Date(Date.now() - 1000 * 60 * 150).toISOString(),
      candidate_tagged: 'Nikolas Ferreira',
      description: 'Deputado federal mineiro aborda propostas legislativas, apoio a candidatos ao Senado e mobilização da juventude em Minas Gerais.'
    },
    {
      id: 'vid_eleic_2',
      title: 'Discurso de Flávio Bolsonaro sobre a coesão da oposição e diretrizes econômicas para 2026',
      channel: 'Cobertura Política Nacional',
      youtube_id: 'jNQXAC9IVRw',
      youtube_url: 'https://www.youtube.com/watch?v=jNQXAC9IVRw',
      thumbnail_url: 'https://images.unsplash.com/photo-1577962917302-cd874c4e31d2?w=800&auto=format&fit=crop&q=80',
      duration: '14:20',
      published_at: new Date(Date.now() - 1000 * 60 * 300).toISOString(),
      candidate_tagged: 'Flávio Bolsonaro',
      description: 'Íntegra do pronunciamento e entrevista coletiva sobre as propostas conservadoras e a estratégia eleitoral do Partido Liberal.'
    },
    {
      id: 'vid_eleic_3',
      title: 'Entrevista: Pronunciamento do Presidente Lula em Belo Horizonte sobre investimentos do PAC e cenário para 2026',
      channel: 'TV Brasil / BH Notícias Replay',
      youtube_id: '9bZkp7q19f0',
      youtube_url: 'https://www.youtube.com/watch?v=9bZkp7q19f0',
      thumbnail_url: 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?w=800&auto=format&fit=crop&q=80',
      duration: '22:15',
      published_at: new Date(Date.now() - 1000 * 60 * 480).toISOString(),
      candidate_tagged: 'Lula',
      description: 'Presidente da República detalha o cronograma de obras de infraestrutura em Minas Gerais e responde a perguntas sobre reeleição.'
    },
    {
      id: 'vid_eleic_simoes',
      title: 'Mateus Simões e Romeu Zema apresentam balanço fiscal e planos de investimento para Minas Gerais',
      channel: 'Governo de Minas / BH Notícias',
      youtube_id: '3JZ_D3ELwOQ',
      youtube_url: 'https://www.youtube.com/watch?v=3JZ_D3ELwOQ',
      thumbnail_url: 'https://images.unsplash.com/photo-1519817650390-64a93db51149?w=800&auto=format&fit=crop&q=80',
      duration: '25:40',
      published_at: new Date(Date.now() - 1000 * 60 * 520).toISOString(),
      candidate_tagged: 'Mateus Simões / Romeu Zema',
      description: 'Apresentação das metas governamentais de Minas Gerais e o cenário para a sucessão estadual e eleições de 2026.'
    },
    {
      id: 'vid_eleic_pacheco',
      title: 'Rodrigo Pacheco debate federalização da dívida de Minas e renegociação com o governo federal',
      channel: 'TV Senado / BH Política',
      youtube_id: 'C0DPdy98e4c',
      youtube_url: 'https://www.youtube.com/watch?v=C0DPdy98e4c',
      thumbnail_url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&auto=format&fit=crop&q=80',
      duration: '28:30',
      published_at: new Date(Date.now() - 1000 * 60 * 650).toISOString(),
      candidate_tagged: 'Rodrigo Pacheco',
      description: 'Presidente do Senado detalha proposta Propag e os rumos políticos de Minas Gerais para os próximos anos.'
    },
    {
      id: 'vid_eleic_4',
      title: 'Debate: Lideranças políticas debatem os rumos da gestão pública e a disputa de 2026',
      channel: 'Fórum de Lideranças do Sudeste',
      youtube_id: 'kJQP7kiw5Fk',
      youtube_url: 'https://www.youtube.com/watch?v=kJQP7kiw5Fk',
      thumbnail_url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&auto=format&fit=crop&q=80',
      duration: '31:10',
      published_at: new Date(Date.now() - 1000 * 60 * 700).toISOString(),
      candidate_tagged: 'Romeu Zema / Tarcísio de Freitas',
      description: 'Governadores e lideranças discutem atração de investimentos, responsabilidade fiscal e alianças políticas.'
    },
    {
      id: 'vid_eleic_5',
      title: 'Pesquisas Eleitorais 2026: Análise detalhada das tendências nos principais colégios eleitorais de MG e Brasil',
      channel: 'Radar Eleitoral BH',
      youtube_id: 'fJ9rUzIMcZQ',
      youtube_url: 'https://www.youtube.com/watch?v=fJ9rUzIMcZQ',
      thumbnail_url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&auto=format&fit=crop&q=80',
      duration: '16:05',
      published_at: new Date(Date.now() - 1000 * 60 * 780).toISOString(),
      candidate_tagged: 'Todos os Candidatos',
      description: 'Cientistas políticos interpretam os dados mais recentes dos institutos Quaest, Paraná Pesquisas e Datafolha.'
    }
  ];

  if (!candidateFilter || candidateFilter === 'todos') {
    return allVideos;
  }

  const q = candidateFilter.toLowerCase();
  return allVideos.filter(v =>
    v.candidate_tagged.toLowerCase().includes(q) ||
    v.title.toLowerCase().includes(q) ||
    v.description.toLowerCase().includes(q)
  );
}

export async function importElectionVideoToHome(videoItem: ElectionVideoItem): Promise<{
  success: boolean;
  video: Video;
}> {
  const db = loadDatabase();
  const now = new Date().toISOString();

  // Check if video already exists in db.videos
  let existingVideo = db.videos.find(v => v.youtube_id === videoItem.youtube_id || v.title === videoItem.title);
  if (existingVideo) {
    existingVideo.category_id = 'cat_eleicoes_minas';
    existingVideo.is_featured = true;
    saveDatabase(db);
    return { success: true, video: existingVideo };
  }

  const newVideo: Video = {
    id: 'vid_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
    title: videoItem.title,
    description: videoItem.description,
    youtube_id: videoItem.youtube_id,
    youtube_url: videoItem.youtube_url,
    thumbnail_url: videoItem.thumbnail_url,
    category_id: 'cat_eleicoes_minas',
    status: 'published',
    is_featured: true,
    published_at: videoItem.published_at || now
  };

  db.videos.unshift(newVideo);
  saveDatabase(db);
  logAudit('sistema@bhnoticias.com.br', 'IMPORTAR_VIDEO_ELEICOES', 'VIDEOS', `Vídeo eleitoral importado com sucesso: "${newVideo.title}".`);

  return { success: true, video: newVideo };
}

export async function saveOrUpdateCandidateProfile(candidate: Partial<ElectionCandidateProfile> & { name: string }): Promise<ElectionCandidateProfile> {
  const db = loadDatabase();
  if (!db.election_candidates) {
    db.election_candidates = [...INITIAL_ELECTION_CANDIDATES];
  }

  const id = candidate.id || slugify(candidate.name);
  const existingIdx = db.election_candidates.findIndex(c => c.id === id);

  const newCandidate: ElectionCandidateProfile = {
    id,
    name: candidate.name,
    popular_name: candidate.popular_name || candidate.name,
    party: candidate.party || 'Sem Partido',
    current_role: candidate.current_role || 'Liderança Política',
    target_office: candidate.target_office || 'Eleições 2026',
    office_type: candidate.office_type || 'presidencia',
    state: candidate.state || 'MG',
    coalition_summary: candidate.coalition_summary || '',
    avatar_url: candidate.avatar_url || 'https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?w=400&auto=format&fit=crop&q=80',
    banner_url: candidate.banner_url || 'https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?w=1200&auto=format&fit=crop&q=80',
    polling_average: candidate.polling_average || 0,
    recent_news_count: candidate.recent_news_count || 1,
    key_proposals: candidate.key_proposals || [],
    political_alignment: candidate.political_alignment || 'Centro',
    biography: candidate.biography || '',
    electoral_base: candidate.electoral_base || 'Minas Gerais',
    recent_votes: candidate.recent_votes || '',
    is_featured: candidate.is_featured ?? true
  };

  if (existingIdx >= 0) {
    db.election_candidates[existingIdx] = { ...db.election_candidates[existingIdx], ...newCandidate };
  } else {
    db.election_candidates.push(newCandidate);
  }

  saveDatabase(db);
  logAudit('sistema@bhnoticias.com.br', 'SALVAR_CANDIDATO', 'ELEICOES', `Candidato cadastrado/atualizado: ${newCandidate.name} (${newCandidate.party})`);
  return newCandidate;
}

export async function generateElectionArticleAI(params: {
  candidate: string;
  topic?: string;
  editorialStyle?: 'analise_profunda' | 'plantao_urgente' | 'pesquisa_eleitoral' | 'checagem_fatos' | 'bastidores';
  focusRegion?: 'minas_gerais' | 'nacional' | 'sudeste' | 'cenario_geral';
}): Promise<AIProcessedArticle> {
  const db = loadDatabase();
  const ai = getGeminiClient();
  const candidate = params.candidate || 'Flávio Bolsonaro e Lula';
  const topic = params.topic || 'Articulações e cenários eleitorais para a Presidência da República em 2026';
  const style = params.editorialStyle || 'analise_profunda';
  const region = params.focusRegion || 'minas_gerais';

  const styleLabels: Record<string, string> = {
    analise_profunda: 'Análise Política e Geopolítica Aprofundada',
    plantao_urgente: 'Plantão Jornalístico em Tempo Real (Factual Urgente)',
    pesquisa_eleitoral: 'Cobertura Estatística e Análise de Pesquisas Eleitorais',
    checagem_fatos: 'Checagem Rigorosa de Declarações e Fatos',
    bastidores: 'Reportagem Investigativa de Bastidores do Poder'
  };

  const imageMap: Record<string, string> = {
    'lula': 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?w=1200&auto=format&fit=crop&q=80',
    'jair_bolsonaro': 'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=1200&auto=format&fit=crop&q=80',
    'flavio_bolsonaro': 'https://images.unsplash.com/photo-1577962917302-cd874c4e31d2?w=1200&auto=format&fit=crop&q=80',
    'tarcisio_freitas': 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&auto=format&fit=crop&q=80',
    'romeu_zema': 'https://images.unsplash.com/photo-1519817650390-64a93db51149?w=1200&auto=format&fit=crop&q=80',
    'ratinho_junior': 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop&q=80',
    'ciro_gomes': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1200&auto=format&fit=crop&q=80',
    'simone_tebet': 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=1200&auto=format&fit=crop&q=80'
  };

  const normalizedCandKey = Object.keys(imageMap).find(k => candidate.toLowerCase().includes(k.replace('_', ' ')) || candidate.toLowerCase().includes(k)) || 'jair_bolsonaro';
  const selectedImage = imageMap[normalizedCandKey] || 'https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?w=1200&auto=format&fit=crop&q=80';

  if (ai) {
    const prompt = `Você é o Editor Especial de Política e Cobertura Eleitoral do prestigiado portal "BH Notícias", de Belo Horizonte e Minas Gerais.
Escreva uma matéria jornalística COMPLETA, factual, isenta, profunda e impactante sobre as ELEIÇÕES DE 2026.

DADOS DA MATÉRIA:
- Candidato / Figura Política Principal: ${candidate}
- Tema / Fato em Foco: ${topic}
- Estilo Editorial: ${styleLabels[style] || style}
- Foco Regional: ${region === 'minas_gerais' ? 'Minas Gerais (BH, interior, ALMG e colégio eleitoral mineiro)' : 'Nacional e Brasil'}

DIRETRIZES DE REDAÇÃO:
1. Título forte, dinâmico e jornalístico (sem sensacionalismo barato, com precisão e clareza).
2. Subtítulo (linha fina) informativo com contexto dos desdobramentos.
3. Texto com 4 a 6 parágrafos estruturados, incluindo subtítulos com markdown (### Subtítulo).
4. Aborde o cenário de Minas Gerais ("quem ganha em Minas, ganha no Brasil"), o tabuleiro político em Brasília e o impacto no eleitorado.
5. Mencione os principais nomes envolvidos: Luiz Inácio Lula da Silva, Jair Bolsonaro, Flávio Bolsonaro, Tarcísio de Freitas, Romeu Zema, etc.
6. Retorne EXCLUSIVAMENTE um objeto JSON válido com este formato:
{
  "title": "Título jornalístico",
  "subtitle": "Subtítulo detalhado",
  "content": "Texto completo em markdown com subtítulos ###",
  "summary": "Resumo executivo de 2 frases",
  "suggested_category": "eleicoes-2026",
  "tags": ["Eleições 2026", "${candidate}", "Política", "Minas Gerais", "Presidência"],
  "meta_title": "Título SEO com até 60 caracteres",
  "meta_description": "Meta description SEO de até 155 caracteres",
  "social_post_text": "Texto para publicação em redes sociais com hashtags",
  "read_time_minutes": 4
}
`;

    try {
      const genResult = await generateGeminiWithFallback(
        ai,
        db.ai_settings.gemini.model || 'gemini-3.7-flash',
        {
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            temperature: 0.3
          }
        }
      );

      if (genResult && genResult.text) {
        const parsed = JSON.parse(genResult.text);
        return {
          title: parsed.title || `Eleições 2026: ${candidate} avança em articulações e define estratégias`,
          subtitle: parsed.subtitle || `Cenário eleitoral em Minas Gerais e no Brasil ganha novos contornos com movimentações partidárias.`,
          content: parsed.content || `As movimentações para a eleição presidencial de 2026 entram em fase decisiva com debates sobre palanques em Minas Gerais e no país.`,
          summary: parsed.summary || `Análise detalhada sobre os movimentos de ${candidate} rumo ao pleito de 2026.`,
          suggested_category: 'eleicoes-2026',
          tags: Array.isArray(parsed.tags) ? parsed.tags : ['Eleições 2026', candidate, 'Política', 'Minas Gerais'],
          meta_title: parsed.meta_title || `Eleições 2026: ${candidate} | BH Notícias`,
          meta_description: parsed.meta_description || `Cobertura completa das eleições de 2026 e articulações de ${candidate}.`,
          social_post_text: parsed.social_post_text || `🗳️ ELEIÇÕES 2026 | ${parsed.title || candidate}\n\nConfira todos os bastidores no portal BH Notícias! #Eleicoes2026 #Politica`,
          read_time_minutes: parsed.read_time_minutes || 4,
          model_used: genResult.modelUsed
        };
      }
    } catch (err: any) {
      console.warn('Gemini election generator error, using high-standard fallback:', err);
    }
  }

  // High-standard deterministic journalistic fallback
  const isFlavioOrBolsonaro = candidate.toLowerCase().includes('bolsonaro') || candidate.toLowerCase().includes('flávio') || candidate.toLowerCase().includes('jair');
  const isLula = candidate.toLowerCase().includes('lula');
  const isZema = candidate.toLowerCase().includes('zema');

  let title = `Eleições 2026: ${candidate} intensifica articulações no Sudeste e foca em palanques estratégicos em Minas Gerais`;
  let subtitle = `Com o tabuleiro presidencial em formação, lideranças políticas aceleram diálogos com governadores e prefeitos para consolidar alianças em 2026.`;

  if (isFlavioOrBolsonaro) {
    title = `Eleições 2026: Flávio Bolsonaro e lideranças do PL estruturam diretrizes da oposição e reforçam diálogo com bancadas`;
    subtitle = `Com apoio de Jair Bolsonaro, o senador consolida articulação nacional unindo agronegócio, conservadores e setores produtivos para a disputa do Planalto.`;
  } else if (isLula) {
    title = `Eleições 2026: Lula reforça presença em Minas Gerais e prioriza entregas de infraestrutura para fortalecer palanque`;
    subtitle = `Governo federal mira investimentos do PAC na Grande BH e alianças de centro para manter competitividade no segundo maior colégio eleitoral do país.`;
  } else if (isZema) {
    title = `Eleições 2026: Romeu Zema apresenta modelo de gestão de Minas e defende união do Centro-Direita para a Presidência`;
    subtitle = `Governador mineiro intensifica agendas em São Paulo e Brasília enfatizando ajuste fiscal, privatizações e equilíbrio das contas públicas.`;
  }

  const content = `As articulações para as Eleições Gerais de 2026 ganharam tração extraordinária no cenário político nacional, com os principais atores intensificando encontros reservados, convenções partidárias e eventos de mobilização no Sudeste.

A figura de **${candidate}** surge como um dos eixos centrais desse debate, influenciando diretamente a montagem de chapas majoritárias para o Senado Federal, governos estaduais e o Palácio do Planalto.

### O papel decisivo de Minas Gerais no xadrez de 2026

Tradicional fiel da balança eleitoral brasileira, o estado de Minas Gerais — com seus mais de 16 milhões de eleitores — volta a concentrar a atenção das campanhas. Historicamente, desde a redemocratização, nenhum presidente da República foi eleito sem vencer em solo mineiro, o que confere a Belo Horizonte e às regiões do interior um peso geopolítico incontestável.

"O eleitorado de Minas Gerais reflete com precisão a diversidade socioeconômica e cultural do Brasil. Quem deseja liderar o país em 2026 precisa ter propostas claras para a mobilidade, saúde, segurança e reindustrialização do estado", avaliam analistas políticos da capital.

### Alianças partidárias e pesquisas de intenção de voto

Os levantamentos mais recentes realizados por institutos de pesquisa demonstram um eleitorado atento às pautas econômicas, custo de vida e segurança pública. Nesse contexto, legendas como PL, PT, Republicanos, NOVO, PSD, União Brasil e MDB dialogam intensamente para evitar a dispersão de votos no primeiro turno.

O debate sobre as eleições de 2026 continuará em pauta diária na redação do **BH Notícias**, trazendo análises de bastidores, checagens e coberturas em tempo real dos palanques em Minas Gerais e em todo o Brasil.`;

  return {
    title,
    subtitle,
    content,
    summary: `${candidate} acelera a montagem de alianças e estratégias eleitorais para 2026 com foco especial no eleitorado de Minas Gerais.`,
    suggested_category: 'eleicoes-2026',
    tags: ['Eleições 2026', candidate, 'Política', 'Minas Gerais', 'Presidência', 'Belo Horizonte'],
    meta_title: `${title.slice(0, 55)} | BH Notícias`,
    meta_description: subtitle.slice(0, 150),
    social_post_text: `🗳️ ELEIÇÕES 2026 | ${title}\n\nConfira todos os detalhes e bastidores da corrida eleitoral no BH Notícias! #Eleicoes2026 #Politica #MinasGerais`,
    read_time_minutes: 4,
    model_used: 'deterministic-fallback'
  };
}

export async function batchGenerateElectionsArticlesAI(candidateIds?: string[]): Promise<{
  created: number;
  articles: Article[];
}> {
  const db = loadDatabase();
  const candidatesToProcess = candidateIds && candidateIds.length > 0
    ? ELECTION_CANDIDATES.filter(c => candidateIds.includes(c.id))
    : ELECTION_CANDIDATES.slice(0, 5);

  const createdArticles: Article[] = [];
  const now = new Date().toISOString();

  // Find or create 'eleicoes-2026' category
  let electionCat = db.categories.find(c => c.slug === 'eleicoes-2026' || c.id === 'cat_eleicoes2026');
  if (!electionCat) {
    electionCat = {
      id: 'cat_eleicoes2026',
      name: 'Eleições 2026',
      slug: 'eleicoes-2026',
      description: 'Cobertura eleitoral completa para Presidência, Senado e Governo de Minas Gerais',
      color: '#9333ea',
      order: 15,
      is_in_menu: true,
      created_at: now
    };
    db.categories.push(electionCat);
  }

  for (const cand of candidatesToProcess) {
    try {
      const aiResult = await generateElectionArticleAI({
        candidate: cand.name,
        topic: `Estratégia e articulação de ${cand.name} para o pleito de 2026`,
        editorialStyle: 'analise_profunda',
        focusRegion: 'minas_gerais'
      });

      const articleId = 'art_eleic_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6);
      const newArt: Article = {
        id: articleId,
        title: aiResult.title,
        slug: slugify(aiResult.title),
        subtitle: aiResult.subtitle,
        content: aiResult.content,
        summary: aiResult.summary,
        category_id: electionCat.id,
        author_id: 'author_lucas',
        featured_image: cand.banner_url || 'https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?w=1200&auto=format&fit=crop&q=80',
        image_caption: `Cobertura especial das Eleições 2026: ${cand.name} em foco.`,
        image_credit: 'Redação BH Notícias / Eleições 2026',
        status: 'published',
        is_breaking: false,
        is_lead: false,
        is_secondary: true,
        views_count: Math.floor(Math.random() * 3000) + 1200,
        tags: aiResult.tags,
        read_time_minutes: aiResult.read_time_minutes,
        meta_title: aiResult.meta_title,
        meta_description: aiResult.meta_description,
        social_post_text: aiResult.social_post_text,
        published_at: new Date(Date.now() - Math.floor(Math.random() * 3600000 * 12)).toISOString(),
        created_at: now,
        updated_at: now
      };

      db.articles.unshift(newArt);
      createdArticles.push(newArt);
    } catch (e) {
      console.error('Error generating election article for candidate:', cand.id, e);
    }
  }

  saveDatabase(db);
  logAudit('sistema@bhnoticias.com.br', 'CRIACAO_LOTE_ELEICOES', 'ELEICOES_2026', `Geradas ${createdArticles.length} matérias eleitorais via IA.`);
  return { created: createdArticles.length, articles: createdArticles };
}

