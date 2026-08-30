import React, { useState, useEffect } from 'react';
import { Image as ImageIcon, PlusCircle, Edit, CheckCircle2, Eye, MousePointer } from 'lucide-react';
import { Banner } from '../../types';
import { api } from '../../lib/api';

export const AdminBannersManager: React.FC = () => {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [position, setPosition] = useState<Banner['position']>('top');
  const [imageUrl, setImageUrl] = useState('https://images.unsplash.com/photo-1557804506-669a67965ba0?w=1200&auto=format&fit=crop&q=80');
  const [targetUrl, setTargetUrl] = useState('https://bhnoticias.com.br/anuncie');
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  const loadBanners = () => {
    setLoading(true);
    api.getBanners()
      .then(res => setBanners(res.banners))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBanners();
  }, []);

  const handleEdit = (b: Banner) => {
    setEditingId(b.id);
    setName(b.name);
    setPosition(b.position);
    setImageUrl(b.image_url || '');
    setTargetUrl(b.target_url || '');
    setIsActive(b.is_active);
  };

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setImageUrl('https://images.unsplash.com/photo-1557804506-669a67965ba0?w=1200&auto=format&fit=crop&q=80');
    setTargetUrl('https://bhnoticias.com.br/anuncie');
    setIsActive(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setSaving(true);
    const payload: Partial<Banner> = {
      name,
      position,
      image_url: imageUrl,
      target_url: targetUrl,
      is_active: isActive,
      is_adsense: false,
      is_desktop: true,
      is_mobile: true
    };

    try {
      if (editingId) {
        await api.updateBanner(editingId, payload);
        setNotification('Banner publicitário atualizado!');
      } else {
        await api.createBanner(payload);
        setNotification('Novo banner cadastrado!');
      }
      resetForm();
      loadBanners();
    } catch (err: any) {
      alert(err.message || 'Erro ao salvar banner.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
        <h1 className="font-brand font-black text-2xl text-gray-900">
          Gerenciador de Publicidade & Banners
        </h1>
        <p className="text-gray-500 text-xs mt-0.5">
          Controle espaços publicitários, campanhas diretas de parceiros de BH e métricas de impressões e cliques.
        </p>
      </div>

      {notification && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs rounded-lg flex items-center justify-between">
          <span>{notification}</span>
          <button onClick={() => setNotification(null)} className="font-bold text-sm">×</button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Banners List (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          {banners.map(b => (
            <div key={b.id} className="bg-white border border-gray-200 rounded-xl p-4 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-sm text-gray-900">{b.name}</span>
                  <span className="bg-blue-100 text-blue-900 text-[10px] font-bold px-2 py-0.5 rounded-xs uppercase">
                    {b.position}
                  </span>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-sm uppercase ${b.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-600'}`}>
                  {b.is_active ? 'Ativo' : 'Pausado'}
                </span>
              </div>

              {b.image_url && (
                <div className="aspect-21/9 rounded-md overflow-hidden bg-gray-100 my-2">
                  <img src={b.image_url} alt={b.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>
              )}

              <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                <div className="flex items-center space-x-4">
                  <span className="flex items-center space-x-1">
                    <Eye className="w-3.5 h-3.5" />
                    <span>{b.views_count.toLocaleString()} views</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <MousePointer className="w-3.5 h-3.5" />
                    <span>{b.clicks_count.toLocaleString()} cliques</span>
                  </span>
                </div>
                <button
                  onClick={() => handleEdit(b)}
                  className="text-blue-900 font-bold hover:underline"
                >
                  Editar
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Form (5 cols) */}
        <div className="lg:col-span-5 bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
          <h2 className="font-brand font-bold text-base text-gray-900 border-b border-gray-100 pb-2 mb-4">
            {editingId ? 'Editar Banner' : 'Cadastrar Novo Banner'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-gray-700 uppercase mb-1">Nome da Campanha *</label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Ex: Anúncio Imóveis BH"
                className="w-full bg-gray-50 border border-gray-300 rounded-md px-3 py-2 text-xs focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 uppercase mb-1">Posição / Slot *</label>
              <select
                value={position}
                onChange={e => setPosition(e.target.value as any)}
                className="w-full bg-gray-50 border border-gray-300 rounded-md px-3 py-2 text-xs focus:outline-hidden"
              >
                <option value="top">Topo da Home (Superbanner)</option>
                <option value="below_hero">Abaixo da Manchete Principal</option>
                <option value="between_sections">Entre as Editorias</option>
                <option value="sidebar">Barra Lateral (Retângulo Médio)</option>
                <option value="in_article">No Meio da Matéria</option>
                <option value="footer">Rodapé</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-gray-700 uppercase mb-1">URL da Imagem Criativa</label>
              <input
                type="url"
                required
                value={imageUrl}
                onChange={e => setImageUrl(e.target.value)}
                className="w-full bg-gray-50 border border-gray-300 rounded-md px-3 py-2 text-xs focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 uppercase mb-1">Link de Destino / Redirecionamento</label>
              <input
                type="url"
                required
                value={targetUrl}
                onChange={e => setTargetUrl(e.target.value)}
                className="w-full bg-gray-50 border border-gray-300 rounded-md px-3 py-2 text-xs focus:outline-hidden"
              />
            </div>

            <label className="flex items-center space-x-2 font-semibold text-gray-700 cursor-pointer pt-2">
              <input
                type="checkbox"
                checked={isActive}
                onChange={e => setIsActive(e.target.checked)}
                className="rounded-sm text-blue-900"
              />
              <span>Campanha Ativa e Exibindo</span>
            </label>

            <div className="pt-4 border-t border-gray-100 flex items-center space-x-2">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 bg-blue-900 hover:bg-blue-800 text-white font-bold py-2.5 rounded-md uppercase tracking-wider text-xs transition-colors cursor-pointer"
              >
                {editingId ? 'Atualizar Banner' : 'Salvar Banner'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-3 py-2.5 border border-gray-300 rounded-md text-gray-600 hover:bg-gray-50"
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
