import React, { useState } from 'react';
import { Users, PlusCircle, Edit, CheckCircle2, UserCheck } from 'lucide-react';
import { Author } from '../../types';
import { api } from '../../lib/api';

interface AdminAuthorsManagerProps {
  authors: Author[];
  onRefresh: () => void;
}

export const AdminAuthorsManager: React.FC<AdminAuthorsManagerProps> = ({
  authors = [],
  onRefresh = () => {}
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [roleTitle, setRoleTitle] = useState('Repórter de Cidades');
  const [email, setEmail] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80');
  const [bio, setBio] = useState('');
  const [isColumnist, setIsColumnist] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  const handleEdit = (a: Author) => {
    setEditingId(a.id);
    setName(a.name);
    setRoleTitle(a.role_title);
    setEmail(a.email);
    setAvatarUrl(a.avatar_url);
    setBio(a.bio);
    setIsColumnist(a.is_columnist);
  };

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setRoleTitle('Repórter de Cidades');
    setEmail('');
    setAvatarUrl('https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80');
    setBio('');
    setIsColumnist(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setSaving(true);
    const payload: Partial<Author> = {
      name,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      role_title: roleTitle,
      email,
      avatar_url: avatarUrl,
      bio,
      is_columnist: isColumnist,
      is_active: true
    };

    try {
      if (editingId) {
        await api.updateAuthor(editingId, payload);
        setNotification('Perfil do jornalista atualizado!');
      } else {
        await api.createAuthor(payload);
        setNotification('Novo jornalista cadastrado!');
      }
      resetForm();
      onRefresh();
    } catch (err: any) {
      alert(err.message || 'Erro ao salvar autor.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
        <h1 className="font-brand font-black text-2xl text-gray-900">
          Equipe Editorial, Repórteres & Colunistas
        </h1>
        <p className="text-gray-500 text-xs mt-0.5">
          Cadastre autores para atribuição formal de matérias e colunas de opinião.
        </p>
      </div>

      {notification && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs rounded-lg flex items-center justify-between">
          <span>{notification}</span>
          <button onClick={() => setNotification(null)} className="font-bold text-sm">×</button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Authors List (7 cols) */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {authors.map(author => (
            <div key={author.id} className="bg-white border border-gray-200 rounded-xl p-4 shadow-2xs flex flex-col justify-between">
              <div>
                <div className="flex items-center space-x-3 mb-3">
                  <img
                    src={author.avatar_url}
                    alt={author.name}
                    className="w-12 h-12 rounded-full object-cover border border-gray-300"
                  />
                  <div>
                    <h3 className="font-bold text-sm text-gray-900">{author.name}</h3>
                    <span className="text-[11px] text-blue-900 font-semibold">{author.role_title}</span>
                  </div>
                </div>
                <p className="text-gray-600 text-xs line-clamp-2 mb-3">{author.bio}</p>
              </div>

              <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                <span className="text-gray-400 font-mono text-[10px]">{author.email}</span>
                <button
                  onClick={() => handleEdit(author)}
                  className="text-blue-900 font-bold hover:underline"
                >
                  Editar
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Author Form (5 cols) */}
        <div className="lg:col-span-5 bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
          <h2 className="font-brand font-bold text-base text-gray-900 border-b border-gray-100 pb-2 mb-4">
            {editingId ? 'Editar Jornalista' : 'Novo Jornalista'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-gray-700 uppercase mb-1">Nome Completo *</label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Ex: Carlos Eduardo Silveira"
                className="w-full bg-gray-50 border border-gray-300 rounded-md px-3 py-2 text-xs focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 uppercase mb-1">Cargo / Função *</label>
              <input
                type="text"
                required
                value={roleTitle}
                onChange={e => setRoleTitle(e.target.value)}
                placeholder="Ex: Repórter de Cidades & Mobilidade"
                className="w-full bg-gray-50 border border-gray-300 rounded-md px-3 py-2 text-xs focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 uppercase mb-1">E-mail</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="carlos@bhnoticias.com.br"
                className="w-full bg-gray-50 border border-gray-300 rounded-md px-3 py-2 text-xs focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 uppercase mb-1">URL da Foto / Avatar</label>
              <input
                type="url"
                value={avatarUrl}
                onChange={e => setAvatarUrl(e.target.value)}
                className="w-full bg-gray-50 border border-gray-300 rounded-md px-3 py-2 text-xs focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 uppercase mb-1">Minibiografia Editorial</label>
              <textarea
                rows={3}
                value={bio}
                onChange={e => setBio(e.target.value)}
                placeholder="Jornalista formado pela UFMG, cobre os bastidores da política..."
                className="w-full bg-gray-50 border border-gray-300 rounded-md px-3 py-2 text-xs focus:outline-hidden"
              />
            </div>

            <label className="flex items-center space-x-2 font-semibold text-gray-700 cursor-pointer pt-2">
              <input
                type="checkbox"
                checked={isColumnist}
                onChange={e => setIsColumnist(e.target.checked)}
                className="rounded-sm text-blue-900"
              />
              <span>É Colunista / Assina artigos de opinião</span>
            </label>

            <div className="pt-4 border-t border-gray-100 flex items-center space-x-2">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 bg-blue-900 hover:bg-blue-800 text-white font-bold py-2.5 rounded-md uppercase tracking-wider text-xs transition-colors cursor-pointer"
              >
                {editingId ? 'Atualizar Perfil' : 'Cadastrar Jornalista'}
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
