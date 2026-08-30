import React, { useState, useEffect } from 'react';
import { Film, PlusCircle, Sparkles, Play, CheckCircle2 } from 'lucide-react';
import { Video, Category } from '../../types';
import { api } from '../../lib/api';

interface AdminVideosManagerProps {
  categories: Category[];
}

export const AdminVideosManager: React.FC<AdminVideosManagerProps> = ({ categories = [] }) => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [youtubeId, setYoutubeId] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '');
  const [saving, setSaving] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  const loadVideos = () => {
    setLoading(true);
    api.getVideos()
      .then(res => setVideos(res.videos))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadVideos();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !youtubeId) return;

    setSaving(true);
    const cleanId = youtubeId.includes('v=') ? youtubeId.split('v=')[1].split('&')[0] : youtubeId;
    const payload: Partial<Video> = {
      title,
      youtube_id: cleanId,
      youtube_url: `https://www.youtube.com/watch?v=${cleanId}`,
      thumbnail_url: `https://img.youtube.com/vi/${cleanId}/maxresdefault.jpg`,
      description,
      category_id: categoryId,
      status: 'published',
      is_featured: true,
      published_at: new Date().toISOString()
    };

    try {
      await api.createVideo(payload);
      setNotification('Vídeo publicado com sucesso na TV BH Notícias!');
      setTitle('');
      setYoutubeId('');
      setDescription('');
      loadVideos();
    } catch (err: any) {
      alert(err.message || 'Erro ao cadastrar vídeo.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
        <h1 className="font-brand font-black text-2xl text-gray-900">
          TV BH Notícias • Gerenciador de Vídeos & Reportagens
        </h1>
        <p className="text-gray-500 text-xs mt-0.5">
          Integre reportagens do YouTube, canais parceiros e transforme vídeos em matérias escritas com a IA.
        </p>
      </div>

      {notification && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs rounded-lg flex items-center justify-between">
          <span>{notification}</span>
          <button onClick={() => setNotification(null)} className="font-bold text-sm">×</button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Videos Grid (7 cols) */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {videos.map(v => (
            <div key={v.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-2xs flex flex-col justify-between">
              <div className="aspect-16/9 bg-black relative">
                <img src={v.thumbnail_url} alt={v.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                  <Play className="w-8 h-8 text-white fill-white" />
                </div>
              </div>
              <div className="p-3.5">
                <h3 className="font-bold text-xs text-gray-900 line-clamp-2 mb-1">{v.title}</h3>
                <p className="text-gray-500 text-[11px] line-clamp-2">{v.description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* New Video Form (5 cols) */}
        <div className="lg:col-span-5 bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
          <h2 className="font-brand font-bold text-base text-gray-900 border-b border-gray-100 pb-2 mb-4">
            Adicionar Novo Vídeo
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-gray-700 uppercase mb-1">Título do Vídeo *</label>
              <input
                type="text"
                required
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Ex: Obras do Rodoanel Metropolitano de BH avançam"
                className="w-full bg-gray-50 border border-gray-300 rounded-md px-3 py-2 text-xs focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 uppercase mb-1">ID ou Link do YouTube *</label>
              <input
                type="text"
                required
                value={youtubeId}
                onChange={e => setYoutubeId(e.target.value)}
                placeholder="Ex: dQw4w9WgXcQ ou https://youtube.com/watch?v=..."
                className="w-full bg-gray-50 border border-gray-300 rounded-md px-3 py-2 text-xs font-mono focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 uppercase mb-1">Editoria</label>
              <select
                value={categoryId}
                onChange={e => setCategoryId(e.target.value)}
                className="w-full bg-gray-50 border border-gray-300 rounded-md px-3 py-2 text-xs focus:outline-hidden"
              >
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-gray-700 uppercase mb-1">Descrição</label>
              <textarea
                rows={3}
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Resumo da reportagem..."
                className="w-full bg-gray-50 border border-gray-300 rounded-md px-3 py-2 text-xs focus:outline-hidden"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 rounded-md uppercase tracking-wider text-xs transition-colors cursor-pointer"
            >
              Publicar Vídeo
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
