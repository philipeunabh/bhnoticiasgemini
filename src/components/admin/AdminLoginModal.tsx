import React, { useState } from 'react';
import { X, Lock, Mail, ShieldCheck, KeyRound, Sparkles } from 'lucide-react';
import { User } from '../../types';
import { api, saveSession } from '../../lib/api';

interface AdminLoginModalProps {
  onClose: () => void;
  onSuccess: (user: User) => void;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({ onClose, onSuccess }) => {
  const [email, setEmail] = useState('admin@bhnoticias.com.br');
  const [password, setPassword] = useState('admin123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await api.login(email, password);
      saveSession(res.token, res.user);
      onSuccess(res.user);
    } catch (err: any) {
      setError(err.message || 'Erro de autenticação. Verifique seu e-mail e senha.');
    } finally {
      setLoading(false);
    }
  };

  const setDemoAccount = (role: 'admin' | 'editor' | 'journalist') => {
    if (role === 'admin') {
      setEmail('admin@bhnoticias.com.br');
      setPassword('admin123');
    } else if (role === 'editor') {
      setEmail('editor@bhnoticias.com.br');
      setPassword('admin123');
    } else {
      setEmail('jornalista@bhnoticias.com.br');
      setPassword('admin123');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative w-full max-w-md bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden">
        {/* Header */}
        <div className="bg-blue-900 text-white p-6 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white text-blue-900 rounded-md font-brand font-black text-xl flex items-center justify-center">
              BH
            </div>
            <div>
              <h2 className="font-brand font-bold text-lg">Área da Redação</h2>
              <p className="text-xs text-blue-200">Painel Administrativo & Editorial</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-blue-800 rounded-md text-white/80 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-md">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
              E-mail Institucional
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="seu.email@bhnoticias.com.br"
                className="w-full bg-white border border-gray-300 rounded-md pl-9 pr-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-900"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
              Senha de Acesso
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-white border border-gray-300 rounded-md pl-9 pr-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-900"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-900 hover:bg-blue-800 text-white font-bold text-xs uppercase tracking-wider py-2.5 rounded-md transition-colors cursor-pointer shadow-xs disabled:opacity-50 flex items-center justify-center space-x-2"
          >
            <KeyRound className="w-4 h-4" />
            <span>{loading ? 'Autenticando...' : 'Entrar no Painel Editorial'}</span>
          </button>

          {/* Quick demo credentials bar */}
          <div className="pt-4 border-t border-gray-200">
            <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block mb-2">
              Acesso Rápido de Demonstração:
            </span>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <button
                type="button"
                onClick={() => setDemoAccount('admin')}
                className="bg-gray-100 hover:bg-gray-200 border border-gray-300 py-1.5 px-2 rounded-md font-semibold text-gray-700 text-center"
              >
                Administrador
              </button>
              <button
                type="button"
                onClick={() => setDemoAccount('editor')}
                className="bg-gray-100 hover:bg-gray-200 border border-gray-300 py-1.5 px-2 rounded-md font-semibold text-gray-700 text-center"
              >
                Editor-Chefe
              </button>
              <button
                type="button"
                onClick={() => setDemoAccount('journalist')}
                className="bg-gray-100 hover:bg-gray-200 border border-gray-300 py-1.5 px-2 rounded-md font-semibold text-gray-700 text-center"
              >
                Repórter
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
