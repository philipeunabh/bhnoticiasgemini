import React, { useState, useEffect } from 'react';
import { ArrowLeft, ShieldCheck, Mail, MapPin, Phone, Send, CheckCircle2, Flame, TrendingUp } from 'lucide-react';
import { Article } from '../types';
import { api } from '../lib/api';

interface InstitutionalPagesProps {
  type?: 'about' | 'expediente' | 'terms' | 'privacy' | 'editorial' | 'contact' | 'advertise' | 'sobre' | 'privacidade' | 'cookies' | 'termos' | 'contato' | 'ultimas' | 'mais-lidas';
  pageType?: 'about' | 'expediente' | 'terms' | 'privacy' | 'editorial' | 'contact' | 'advertise' | 'sobre' | 'privacidade' | 'cookies' | 'termos' | 'contato' | 'ultimas' | 'mais-lidas';
  portalSettings?: any;
  onBack?: () => void;
  onNavigate?: (view: any, param?: string) => void;
  onSelectArticle?: (article: any) => void;
}

export const InstitutionalPages: React.FC<InstitutionalPagesProps> = ({
  type = 'about',
  pageType,
  portalSettings,
  onBack = () => {},
  onNavigate = (_view?: any, _param?: string) => {},
  onSelectArticle = (_article?: any) => {}
}) => {
  const currentType = pageType || type;
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(false);

  // Contact form state
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactSubject, setContactSubject] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSubmitted, setContactSubmitted] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (currentType === 'ultimas') {
      setLoading(true);
      api.getArticles({ limit: 40, sort: 'newest' })
        .then(res => setArticles(res.articles))
        .catch(console.error)
        .finally(() => setLoading(false));
    } else if (currentType === 'mais-lidas') {
      setLoading(true);
      api.getArticles({ limit: 30, sort: 'views' })
        .then(res => setArticles(res.articles))
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [currentType]);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setContactSubmitted(true);
  };

  const handleBackClick = () => {
    if (onBack) onBack();
    if (onNavigate) onNavigate('home');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 min-h-[60vh]">
      <button
        onClick={handleBackClick}
        className="flex items-center space-x-1.5 text-sm text-gray-600 hover:text-blue-900 font-semibold mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Voltar para a Capa</span>
      </button>

      {/* SOBRE O BH NOTÍCIAS */}
      {(currentType === 'sobre' || currentType === 'about') && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 md:p-10 shadow-xs">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-12 h-12 bg-blue-900 text-white rounded-md flex items-center justify-center font-brand font-black text-2xl">
              BH
            </div>
            <div>
              <h1 className="font-brand font-black text-2xl sm:text-3xl text-gray-900">
                Sobre o BH Notícias
              </h1>
              <p className="text-xs text-gray-500 font-medium">Jornalismo factual, veloz e comprometido com Minas Gerais</p>
            </div>
          </div>

          <div className="prose max-w-none text-gray-700 leading-relaxed space-y-4 text-sm sm:text-base">
            <p>
              O <strong>BH Notícias</strong> é um veículo de comunicação digital independente fundado com a missão de conectar os cidadãos de Belo Horizonte, da Região Metropolitana e de todo o estado de Minas Gerais às informações que impactam diretamente suas vidas cotidianas.
            </p>
            <h3 className="font-bold text-lg text-gray-900 mt-6">Nossos Pilares Editoriais</h3>
            <ul className="list-disc pl-5 space-y-2">
              <li><strong>Compromisso Factual:</strong> Todas as nossas notícias passam por rigorosa checagem de fontes oficiais e apuração direta.</li>
              <li><strong>Inovação Tecnológica:</strong> Utilizamos inteligência artificial ética como ferramenta assistiva para indexação, síntese e acessibilidade informativa.</li>
              <li><strong>Transparência & Atribuição:</strong> Respeitamos integralmente o direito autoral e sempre atribuímos claramente as fontes originais de dados e apurações.</li>
              <li><strong>Independência:</strong> Não possuímos vínculo partidário ou ideológico; nosso compromisso é exclusivamente com o leitor e a verdade factual.</li>
            </ul>

            <h3 className="font-bold text-lg text-gray-900 mt-6">Estrutura da Redação</h3>
            <p>
              Nossa equipe é composta por repórteres, editores, analistas de dados e colunistas especializados em política estadual, mobilidade urbana, economia mineira e cultura.
            </p>
          </div>
        </div>
      )}

      {/* POLÍTICA DE PRIVACIDADE (LGPD) */}
      {pageType === 'privacidade' && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 md:p-10 shadow-xs">
          <div className="flex items-center space-x-2 text-emerald-700 text-xs font-bold uppercase tracking-wider mb-2">
            <ShieldCheck className="w-5 h-5" />
            <span>Lei Geral de Proteção de Dados (Lei nº 13.709/2018)</span>
          </div>
          <h1 className="font-brand font-black text-2xl sm:text-3xl text-gray-900 mb-6">
            Política de Privacidade
          </h1>

          <div className="prose max-w-none text-gray-700 leading-relaxed space-y-4 text-sm sm:text-base">
            <p>
              Esta Política de Privacidade descreve como o <strong>BH Notícias</strong> coleta, utiliza, armazena e protege os dados pessoais de seus leitores e usuários em conformidade com a LGPD (Lei Geral de Proteção de Dados - Lei Federal nº 13.709/2018).
            </p>
            <h3 className="font-bold text-base text-gray-900">1. Coleta de Dados</h3>
            <p>
              Coletamos informações fornecidas voluntariamente pelo usuário, tais como: nome e e-mail no cadastro de newsletter e envio de comentários editoriais. Dados de navegação anônimos (como páginas visitadas e tempo de permanência) são coletados via Google Analytics para melhoria da experiência de leitura.
            </p>
            <h3 className="font-bold text-base text-gray-900">2. Finalidade do Tratamento</h3>
            <p>
              Os dados coletados destinam-se exclusivamente ao envio do boletim informativo diário solicitado, moderação de comentários contra spam e abusos, e otimização do desempenho do portal.
            </p>
            <h3 className="font-bold text-base text-gray-900">3. Seus Direitos</h3>
            <p>
              O titular dos dados tem o direito de solicitar a qualquer momento a confirmação da existência de tratamento, o acesso aos dados, a correção de dados incompletos ou a exclusão definitiva através do e-mail <code>privacidade@bhnoticias.com.br</code>.
            </p>
          </div>
        </div>
      )}

      {/* POLÍTICA DE COOKIES */}
      {pageType === 'cookies' && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 md:p-10 shadow-xs">
          <h1 className="font-brand font-black text-2xl sm:text-3xl text-gray-900 mb-6">
            Política de Cookies
          </h1>
          <div className="prose max-w-none text-gray-700 leading-relaxed space-y-4 text-sm sm:text-base">
            <p>
              O portal <strong>BH Notícias</strong> utiliza cookies essenciais e analíticos para garantir que você tenha a melhor experiência de leitura possível em nossa plataforma.
            </p>
            <h3 className="font-bold text-base text-gray-900">O que são Cookies?</h3>
            <p>
              Cookies são pequenos arquivos de texto armazenados no seu navegador que nos ajudam a lembrar suas preferências (como tamanho da fonte ou tema) e a compreender como os leitores interagem com nossas reportagens.
            </p>
            <h3 className="font-bold text-base text-gray-900">Como desativar Cookies?</h3>
            <p>
              Você pode alterar as configurações do seu navegador para recusar ou excluir cookies a qualquer momento nas opções de privacidade do seu navegador (Google Chrome, Firefox, Safari ou Edge).
            </p>
          </div>
        </div>
      )}

      {/* TERMOS DE USO */}
      {pageType === 'termos' && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 md:p-10 shadow-xs">
          <h1 className="font-brand font-black text-2xl sm:text-3xl text-gray-900 mb-6">
            Termos de Uso
          </h1>
          <div className="prose max-w-none text-gray-700 leading-relaxed space-y-4 text-sm sm:text-base">
            <p>
              Ao acessar e utilizar o portal <strong>BH Notícias</strong>, o leitor concorda com os termos e condições aqui estabelecidos.
            </p>
            <h3 className="font-bold text-base text-gray-900">Propriedade Intelectual</h3>
            <p>
              O conteúdo editorial, design, logotipos e textos são protegidos pelas leis brasileiras de direitos autorais. É permitida a citação de trechos de matérias, desde que acompanhada de link direto e citação explícita ao <strong>BH Notícias</strong>.
            </p>
            <h3 className="font-bold text-base text-gray-900">Conduta nos Comentários</h3>
            <p>
              Comentários com ofensas, discursos de ódio, calúnia, difamação ou divulgação não autorizada de dados de terceiros serão excluídos sumariamente pela equipe de moderação.
            </p>
          </div>
        </div>
      )}

      {/* CONTATO & REDAÇÃO */}
      {pageType === 'contato' && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 md:p-10 shadow-xs">
          <h1 className="font-brand font-black text-2xl sm:text-3xl text-gray-900 mb-2">
            Fale com a Redação do BH Notícias
          </h1>
          <p className="text-gray-600 text-sm mb-8">
            Envie sugestões de pautas, flagrantes, denúncias de trânsito, correções editoriais ou propostas comerciais.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 pb-8 border-b border-gray-200 text-sm">
            <div className="flex items-start space-x-3 p-4 bg-gray-50 rounded-lg">
              <MapPin className="w-5 h-5 text-blue-900 flex-shrink-0 mt-0.5" />
              <div>
                <strong className="block text-gray-900 mb-0.5">Endereço</strong>
                <span className="text-gray-600 text-xs">Av. Afonso Pena, 1500 - Centro, Belo Horizonte - MG</span>
              </div>
            </div>

            <div className="flex items-start space-x-3 p-4 bg-gray-50 rounded-lg">
              <Mail className="w-5 h-5 text-blue-900 flex-shrink-0 mt-0.5" />
              <div>
                <strong className="block text-gray-900 mb-0.5">E-mail Editorial</strong>
                <span className="text-gray-600 text-xs">redacao@bhnoticias.com.br</span>
              </div>
            </div>

            <div className="flex items-start space-x-3 p-4 bg-gray-50 rounded-lg">
              <Phone className="w-5 h-5 text-blue-900 flex-shrink-0 mt-0.5" />
              <div>
                <strong className="block text-gray-900 mb-0.5">Telefone / WhatsApp</strong>
                <span className="text-gray-600 text-xs">(31) 3290-0000 / (31) 98888-0000</span>
              </div>
            </div>
          </div>

          {contactSubmitted ? (
            <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-900 flex items-center space-x-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 flex-shrink-0" />
              <div>
                <h4 className="font-bold">Mensagem enviada com sucesso!</h4>
                <p className="text-xs text-emerald-800 mt-0.5">Nossa equipe de jornalismo analisará sua sugestão o mais breve possível.</p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleContactSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Seu Nome *</label>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={e => setContactName(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-md px-3.5 py-2.5 text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-900"
                    placeholder="Nome completo"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Seu E-mail *</label>
                  <input
                    type="email"
                    required
                    value={contactEmail}
                    onChange={e => setContactEmail(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-md px-3.5 py-2.5 text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-900"
                    placeholder="seuemail@exemplo.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Assunto / Tipo de Contato *</label>
                <select
                  value={contactSubject}
                  onChange={e => setContactSubject(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-md px-3.5 py-2.5 text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-900"
                >
                  <option value="sugestao">Sugestão de Pauta / Flagrante em BH</option>
                  <option value="denuncia">Denúncia / Investigação</option>
                  <option value="correcao">Correção ou Errata de Matéria</option>
                  <option value="comercial">Anuncie no Portal / Comercial</option>
                  <option value="outro">Outro assunto</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Mensagem ou Detalhes da Pauta *</label>
                <textarea
                  rows={4}
                  required
                  value={contactMessage}
                  onChange={e => setContactMessage(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-md px-3.5 py-2.5 text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-900"
                  placeholder="Descreva com detalhes o fato ocorrido, local, horário e fontes..."
                />
              </div>

              <button
                type="submit"
                className="bg-blue-900 hover:bg-blue-800 text-white font-bold text-xs uppercase tracking-wider px-6 py-3 rounded-md flex items-center space-x-2 transition-colors cursor-pointer shadow-xs"
              >
                <Send className="w-4 h-4" />
                <span>Enviar para a Redação</span>
              </button>
            </form>
          )}
        </div>
      )}

      {/* FEED EM TEMPO REAL (ÚLTIMAS NOTÍCIAS) */}
      {pageType === 'ultimas' && (
        <div>
          <div className="flex items-center space-x-2 border-b-2 border-red-600 pb-3 mb-6">
            <Flame className="w-6 h-6 text-red-600 animate-pulse" />
            <h1 className="font-brand font-black text-2xl sm:text-3xl text-gray-900">
              Últimas Notícias em Tempo Real
            </h1>
          </div>

          {loading ? (
            <div className="py-16 text-center text-gray-500">
              <div className="inline-block w-8 h-8 border-3 border-red-600 border-t-transparent rounded-full animate-spin mb-2" />
              <p>Sincronizando últimas atualizações...</p>
            </div>
          ) : (
            <div className="space-y-4">
              {articles.map(art => (
                <div
                  key={art.id}
                  onClick={() => onSelectArticle(art)}
                  className="group cursor-pointer bg-white border border-gray-200 rounded-lg p-4 hover:border-red-600 hover:shadow-xs transition-all flex flex-col sm:flex-row gap-4"
                >
                  <div className="w-full sm:w-36 h-24 rounded-md overflow-hidden bg-gray-100 flex-shrink-0">
                    <img
                      src={art.featured_image}
                      alt={art.title}
                      className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-300"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    {art.category && (
                      <span
                        className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-xs text-white inline-block mb-1"
                        style={{ backgroundColor: art.category.color || '#1e3a8a' }}
                      >
                        {art.category.name}
                      </span>
                    )}
                    <h3 className="font-sans-title font-bold text-sm sm:text-base text-gray-900 group-hover:text-red-700 transition-colors line-clamp-2 leading-snug">
                      {art.title}
                    </h3>
                    <div className="text-xs text-gray-400 mt-2">
                      {new Date(art.published_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })} • {new Date(art.published_at).toLocaleDateString('pt-BR')}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MAIS LIDAS */}
      {pageType === 'mais-lidas' && (
        <div>
          <div className="flex items-center space-x-2 border-b-2 border-amber-500 pb-3 mb-6">
            <TrendingUp className="w-6 h-6 text-amber-600" />
            <h1 className="font-brand font-black text-2xl sm:text-3xl text-gray-900">
              Ranking de Notícias Mais Lidas
            </h1>
          </div>

          {loading ? (
            <div className="py-16 text-center text-gray-500">
              <div className="inline-block w-8 h-8 border-3 border-amber-600 border-t-transparent rounded-full animate-spin mb-2" />
              <p>Calculando matérias mais populares...</p>
            </div>
          ) : (
            <div className="space-y-4">
              {articles.map((art, idx) => (
                <div
                  key={art.id}
                  onClick={() => onSelectArticle(art)}
                  className="group cursor-pointer bg-white border border-gray-200 rounded-lg p-4 hover:border-amber-500 hover:shadow-xs transition-all flex items-start gap-4"
                >
                  <span className={`w-8 h-8 rounded-full flex items-center justify-center font-brand font-black text-base flex-shrink-0 ${
                    idx === 0 ? 'bg-amber-500 text-white' : idx === 1 ? 'bg-gray-400 text-white' : idx === 2 ? 'bg-amber-700 text-white' : 'bg-gray-100 text-gray-700'
                  }`}>
                    {idx + 1}
                  </span>
                  <div className="w-full sm:w-32 h-20 rounded-md overflow-hidden bg-gray-100 flex-shrink-0 hidden sm:block">
                    <img
                      src={art.featured_image}
                      alt={art.title}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-sans-title font-bold text-sm sm:text-base text-gray-900 group-hover:text-amber-800 transition-colors line-clamp-2 leading-snug">
                      {art.title}
                    </h3>
                    <div className="text-xs text-gray-400 mt-2 flex items-center space-x-3">
                      <span>{art.views_count.toLocaleString()} visualizações</span>
                      <span>•</span>
                      <span>{art.category?.name}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const InstitutionalPage = InstitutionalPages;
