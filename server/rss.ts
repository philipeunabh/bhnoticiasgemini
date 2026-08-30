import { XMLParser } from 'fast-xml-parser';
import { loadDatabase, saveDatabase, Source, ImportJob, logAudit } from './db.js';

const xmlParser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  textNodeName: '#text',
  parseAttributeValue: true,
  trimValues: true
});

export interface ParsedFeedItem {
  title: string;
  link: string;
  guid: string;
  pubDate?: string;
  author?: string;
  content: string;
  image?: string;
}

export function normalizeUrl(urlStr: string): string {
  try {
    const parsed = new URL(urlStr.trim());
    // remove common tracking query params
    const removeParams = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid'];
    removeParams.forEach(p => parsed.searchParams.delete(p));
    return parsed.toString();
  } catch (e) {
    return urlStr.trim();
  }
}

export function cleanHtmlText(html: string): string {
  if (!html) return '';
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

export function extractImageFromHtml(html: string): string | undefined {
  if (!html) return undefined;
  const match = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (match && match[1] && (match[1].startsWith('http') || match[1].startsWith('//'))) {
    return match[1].startsWith('//') ? 'https:' + match[1] : match[1];
  }
  return undefined;
}

export async function fetchAndParseFeed(sourceUrl: string): Promise<{ items: ParsedFeedItem[]; rawTitle?: string }> {
  const response = await fetch(sourceUrl, {
    headers: {
      'User-Agent': 'BH-Noticias-EditorialBot/1.0 (+https://bhnoticias.com.br; contato@bhnoticias.com.br)',
      'Accept': 'application/rss+xml, application/xml, text/xml, application/atom+xml, text/html, */*'
    },
    signal: AbortSignal.timeout(15000)
  });

  if (!response.ok) {
    throw new Error(`Falha ao conectar com a fonte (HTTP ${response.status}: ${response.statusText})`);
  }

  const xmlText = await response.text();
  const parsed = xmlParser.parse(xmlText);

  const items: ParsedFeedItem[] = [];
  let feedTitle = '';

  // RSS 2.0 structure: rss.channel.item
  if (parsed.rss && parsed.rss.channel) {
    const channel = parsed.rss.channel;
    feedTitle = typeof channel.title === 'string' ? channel.title : (channel.title?.['#text'] || '');
    const rawItems = Array.isArray(channel.item) ? channel.item : (channel.item ? [channel.item] : []);

    for (const item of rawItems) {
      const title = typeof item.title === 'string' ? item.title : (item.title?.['#text'] || item.title || '');
      const rawLink = typeof item.link === 'string' ? item.link : (item.link?.['#text'] || item.link?.['@_href'] || '');
      const guid = typeof item.guid === 'string' ? item.guid : (item.guid?.['#text'] || rawLink);
      const pubDate = item.pubDate || item.date || item['dc:date'];
      const author = item.author || item['dc:creator'] || '';
      
      const rawContent = item['content:encoded'] || item.description || item['content'] || '';
      const contentStr = typeof rawContent === 'string' ? rawContent : (rawContent?.['#text'] || '');

      let image: string | undefined = undefined;
      // Check enclosure
      if (item.enclosure && item.enclosure['@_url']) {
        image = item.enclosure['@_url'];
      } else if (item['media:content'] && item['media:content']['@_url']) {
        image = item['media:content']['@_url'];
      } else if (item['media:thumbnail'] && item['media:thumbnail']['@_url']) {
        image = item['media:thumbnail']['@_url'];
      } else {
        image = extractImageFromHtml(contentStr);
      }

      if (title && rawLink) {
        items.push({
          title: cleanHtmlText(title),
          link: normalizeUrl(rawLink),
          guid: String(guid),
          pubDate: pubDate ? new Date(pubDate).toISOString() : new Date().toISOString(),
          author: typeof author === 'string' ? cleanHtmlText(author) : '',
          content: cleanHtmlText(contentStr),
          image
        });
      }
    }
  }
  // Atom feed structure: feed.entry
  else if (parsed.feed && parsed.feed.entry) {
    const feed = parsed.feed;
    feedTitle = typeof feed.title === 'string' ? feed.title : (feed.title?.['#text'] || '');
    const rawEntries = Array.isArray(feed.entry) ? feed.entry : [feed.entry];

    for (const entry of rawEntries) {
      const title = typeof entry.title === 'string' ? entry.title : (entry.title?.['#text'] || '');
      let rawLink = '';
      if (typeof entry.link === 'string') {
        rawLink = entry.link;
      } else if (Array.isArray(entry.link)) {
        const altLink = entry.link.find((l: any) => l['@_rel'] === 'alternate') || entry.link[0];
        rawLink = altLink?.['@_href'] || '';
      } else if (entry.link && entry.link['@_href']) {
        rawLink = entry.link['@_href'];
      }

      const guid = entry.id || rawLink;
      const pubDate = entry.published || entry.updated;
      const author = entry.author?.name || '';
      const rawContent = entry.content || entry.summary || '';
      const contentStr = typeof rawContent === 'string' ? rawContent : (rawContent?.['#text'] || '');

      let image: string | undefined = undefined;
      if (entry['media:thumbnail'] && entry['media:thumbnail']['@_url']) {
        image = entry['media:thumbnail']['@_url'];
      } else if (entry['media:content'] && entry['media:content']['@_url']) {
        image = entry['media:content']['@_url'];
      } else {
        image = extractImageFromHtml(contentStr);
      }

      if (title && rawLink) {
        items.push({
          title: cleanHtmlText(title),
          link: normalizeUrl(rawLink),
          guid: String(guid),
          pubDate: pubDate ? new Date(pubDate).toISOString() : new Date().toISOString(),
          author: typeof author === 'string' ? cleanHtmlText(author) : '',
          content: cleanHtmlText(contentStr),
          image
        });
      }
    }
  } else {
    throw new Error('Formato de feed RSS/Atom não reconhecido ou inválido.');
  }

  return { items, rawTitle: feedTitle };
}

export function passesKeywordFilter(text: string, required: string[], excluded: string[]): { passes: boolean; reason?: string } {
  const lowerText = text.toLowerCase();

  // Excluded keywords check
  if (excluded && excluded.length > 0) {
    for (const word of excluded) {
      if (word.trim() && lowerText.includes(word.trim().toLowerCase())) {
        return { passes: false, reason: `Contém palavra excluída: "${word}"` };
      }
    }
  }

  // Required keywords check
  if (required && required.length > 0) {
    const hasAnyRequired = required.some(word => word.trim() && lowerText.includes(word.trim().toLowerCase()));
    if (!hasAnyRequired) {
      return { passes: false, reason: `Não contém nenhuma das palavras obrigatórias: ${required.join(', ')}` };
    }
  }

  return { passes: true };
}

export async function processSourceSync(sourceId: string, maxItems: number = 20): Promise<{
  sourceName: string;
  totalFound: number;
  newJobs: number;
  duplicates: number;
  ignored: number;
  errors: string[];
}> {
  const db = loadDatabase();
  const source = db.sources.find(s => s.id === sourceId);

  if (!source) {
    throw new Error(`Fonte com ID ${sourceId} não encontrada.`);
  }

  const errors: string[] = [];
  let newJobsCount = 0;
  let duplicatesCount = 0;
  let ignoredCount = 0;
  let itemsToProcess: ParsedFeedItem[] = [];

  try {
    if (source.type === 'rss' || source.type === 'site' || source.type === 'api') {
      const feedResult = await fetchAndParseFeed(source.url);
      itemsToProcess = feedResult.items.slice(0, maxItems);
    } else if (source.type === 'youtube') {
      // For YouTube channel/playlist or mock RSS feed
      itemsToProcess = [
        {
          title: `Vídeo Oficial: Notícias e obras de infraestrutura em Belo Horizonte`,
          link: source.url,
          guid: `yt_${Date.now()}`,
          pubDate: new Date().toISOString(),
          author: 'Prefeitura BH',
          content: 'Vídeo institucional detalhando as novas obras viárias e investimentos no transporte coletivo de BH.',
          image: 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?w=800&auto=format&fit=crop&q=80'
        }
      ];
    }
  } catch (err: any) {
    source.error_count += 1;
    source.last_error = err.message || 'Erro ao sincronizar fonte.';
    source.last_run_at = new Date().toISOString();
    saveDatabase(db);
    logAudit('sistema@bhnoticias.com.br', 'ERRO_SINCRONIZACAO_FONTE', 'FONTE', `Erro ao sincronizar fonte "${source.name}": ${err.message}`, source.id);
    throw err;
  }

  // Deduplication & Keyword Filter Loop
  for (const item of itemsToProcess) {
    const normalizedUrl = normalizeUrl(item.link);

    // Check if already in articles
    const existsInArticles = db.articles.some(
      a => (a.source_url && normalizeUrl(a.source_url) === normalizedUrl) ||
           (a.source_guid && a.source_guid === item.guid) ||
           a.title.toLowerCase().trim() === item.title.toLowerCase().trim()
    );

    // Check if already in import_jobs
    const existsInJobs = db.import_jobs.some(
      j => (j.original_url && normalizeUrl(j.original_url) === normalizedUrl) ||
           j.original_title.toLowerCase().trim() === item.title.toLowerCase().trim()
    );

    if (existsInArticles || existsInJobs) {
      duplicatesCount++;
      continue;
    }

    // Keyword filter
    const filterCheck = passesKeywordFilter(
      item.title + ' ' + item.content,
      source.required_keywords || [],
      source.excluded_keywords || []
    );

    const now = new Date().toISOString();
    const jobId = 'job_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);

    if (!filterCheck.passes) {
      ignoredCount++;
      db.import_jobs.unshift({
        id: jobId,
        source_id: source.id,
        source_name: source.name,
        original_title: item.title,
        original_url: item.link,
        original_content: item.content,
        original_image: item.image,
        original_date: item.pubDate,
        original_author: item.author,
        status: 'ignored',
        error_message: filterCheck.reason,
        created_at: now
      });
      continue;
    }

    // Create pending job
    newJobsCount++;
    db.import_jobs.unshift({
      id: jobId,
      source_id: source.id,
      source_name: source.name,
      original_title: item.title,
      original_url: item.link,
      original_content: item.content,
      original_image: item.image,
      original_date: item.pubDate,
      original_author: item.author,
      status: 'pending',
      created_at: now
    });
  }

  // Update source statistics
  source.total_imported += newJobsCount;
  source.last_run_at = new Date().toISOString();
  source.next_run_at = new Date(Date.now() + (source.interval_minutes || 15) * 60 * 1000).toISOString();
  source.last_error = null;

  saveDatabase(db);
  logAudit(
    'sistema@bhnoticias.com.br',
    'SINCRONIZACAO_FONTE',
    'FONTE',
    `Fonte "${source.name}" sincronizada: ${newJobsCount} novos itens, ${duplicatesCount} duplicados, ${ignoredCount} ignorados.`,
    source.id
  );

  return {
    sourceName: source.name,
    totalFound: itemsToProcess.length,
    newJobs: newJobsCount,
    duplicates: duplicatesCount,
    ignored: ignoredCount,
    errors
  };
}
