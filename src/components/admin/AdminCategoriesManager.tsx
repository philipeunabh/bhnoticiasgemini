import React, { useState } from 'react';
import { Layers, PlusCircle, Edit, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';
import { Category } from '../../types';
import { api } from '../../lib/api';

interface AdminCategoriesManagerProps {
  categories: Category[];
  onRefresh: () => void;
}

export const AdminCategoriesManager: React.FC<AdminCategoriesManagerProps> = ({
  categories = [],
  onRefresh = () => {}
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('#1e3a8a');
  const [isInMenu, setIsInMenu] = useState(true);
  const [order, setOrder] = useState(1);
  const [saving, setSaving] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setSlug('');
    setDescription('');
    setColor('#1e3a8a');
    setIsInMenu(true);
    setOrder(categories.length + 1);
  };

  const handleEdit = (cat: Category) => {
    setEditingId(cat.id);
    setName(cat.name);
    setSlug(cat.slug);
    setDescription(cat.description || '');
    setColor(cat.color || '#1e3a8a');
    setIsInMenu(cat.is_in_menu);
    setOrder(cat.order || 1);
  };

  const handleDelete = async (id: string, catName: string) => {
    if (!window.confirm(`Tem certeza que deseja excluir a editoria "${catName}"?`)) return;
    try {
      await api.deleteCategory(id);
      onRefresh();
    } catch (err: any) {
      alert(err.message || 'Erro ao excluir categoria.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setSaving(true);
    setNotification(null);

    const payload: Partial<Category> = {
      name,
      slug: slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      description,
      color,
      is_in_menu: isInMenu,
      order: Number(order)
    };

    try {
      if (editingId) {
        await api.updateCategory(editingId, payload);
        setNotification({ type: 'success', message: 'Editoria atualizada!' });
      } else {
        await api.createCategory(payload);
        setNotification({ type: 'success', message: 'Nova editoria criada!' });
      }
      resetForm();
      onRefresh();
    } catch (err: any) {
      setNotification({ type: 'error', message: err.message || 'Erro ao salvar categoria.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
        <div>
          <h1 className="font-brand font-black text-2xl text-gray-900">
            Editorias & Categorias do Portal
          </h1>
          <p className="text-gray-500 text-xs mt-0.5">
            Configure as seções temáticas, cores de identificação e visibilidade no menu principal.
          </p>
        </div>
      </div>

      {notification && (
        <div
          className={`p-4 rounded-lg text-xs flex items-center justify-between ${
            notification.type === 'success' ? 'bg-emerald-50 border border-emerald-200 text-emerald-900' : 'bg-red-50 border border-red-200 text-red-900'
          }`}
        >
          <span>{notification.message}</span>
          <button onClick={() => setNotification(null)} className="font-bold text-sm">×</button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Categories Table (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-gray-200 overflow-hidden shadow-xs">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 font-bold uppercase tracking-wider">
              <tr>
                <th className="p-3.5">Editoria</th>
                <th className="p-3.5">Slug</th>
                <th className="p-3.5">No Menu?</th>
                <th className="p-3.5">Ordem</th>
                <th className="p-3.5 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-gray-700">
              {categories.sort((a, b) => a.order - b.order).map(cat => (
                <tr key={cat.id} className="hover:bg-gray-50/80">
                  <td className="p-3.5 font-bold text-gray-900 flex items-center space-x-2">
                    <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: cat.color || '#1e3a8a' }} />
                    <span>{cat.name}</span>
                  </td>
                  <td className="p-3.5 font-mono text-gray-500">/{cat.slug}</td>
                  <td className="p-3.5">
                    {cat.is_in_menu ? (
                      <span className="text-emerald-700 font-semibold">Sim</span>
                    ) : (
                      <span className="text-gray-400">Não</span>
                    )}
                  </td>
                  <td className="p-3.5 font-mono">{cat.order}</td>
                  <td className="p-3.5 text-right space-x-1">
                    <button
                      onClick={() => handleEdit(cat)}
                      className="p-1 text-blue-700 hover:bg-blue-50 rounded-md cursor-pointer"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(cat.id, cat.name)}
                      className="p-1 text-red-600 hover:bg-red-50 rounded-md cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Category Form (5 cols) */}
        <div className="lg:col-span-5 bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
          <h2 className="font-brand font-bold text-base text-gray-900 border-b border-gray-100 pb-2 mb-4">
            {editingId ? 'Editar Editoria' : 'Adicionar Nova Editoria'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-gray-700 uppercase mb-1">Nome da Editoria *</label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Ex: Trânsito & Mobilidade"
                className="w-full bg-gray-50 border border-gray-300 rounded-md px-3 py-2 text-xs focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 uppercase mb-1">Slug / URL</label>
              <input
                type="text"
                value={slug}
                onChange={e => setSlug(e.target.value)}
                placeholder="Ex: transito-mobilidade"
                className="w-full bg-gray-50 border border-gray-300 rounded-md px-3 py-2 text-xs font-mono focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 uppercase mb-1">Cor de Destaque</label>
              <div className="flex items-center space-x-2">
                <input
                  type="color"
                  value={color}
                  onChange={e => setColor(e.target.value)}
                  className="w-10 h-8 rounded border border-gray-300 cursor-pointer"
                />
                <span className="font-mono text-gray-500">{color}</span>
              </div>
            </div>

            <div>
              <label className="block font-bold text-gray-700 uppercase mb-1">Ordem no Menu</label>
              <input
                type="number"
                value={order}
                onChange={e => setOrder(Number(e.target.value))}
                className="w-full bg-gray-50 border border-gray-300 rounded-md px-3 py-2 text-xs focus:outline-hidden"
              />
            </div>

            <label className="flex items-center space-x-2 font-semibold text-gray-700 cursor-pointer pt-2">
              <input
                type="checkbox"
                checked={isInMenu}
                onChange={e => setIsInMenu(e.target.checked)}
                className="rounded-sm text-blue-900"
              />
              <span>Exibir no Menu Superior Principal</span>
            </label>

            <div className="pt-4 border-t border-gray-100 flex items-center space-x-2">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 bg-blue-900 hover:bg-blue-800 text-white font-bold py-2.5 rounded-md uppercase tracking-wider text-xs transition-colors cursor-pointer"
              >
                {editingId ? 'Atualizar Editoria' : 'Criar Editoria'}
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
