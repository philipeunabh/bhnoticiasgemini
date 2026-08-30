import React, { useState, useEffect } from 'react';
import { MessageSquare, Check, X, ShieldAlert, Trash2, CheckCircle2 } from 'lucide-react';
import { Comment } from '../../types';
import { api } from '../../lib/api';

export const AdminCommentsManager: React.FC = () => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState<string | null>(null);

  const loadComments = () => {
    setLoading(true);
    api.getComments()
      .then(res => setComments(res.comments))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadComments();
  }, []);

  const handleStatus = async (id: string, status: Comment['status']) => {
    try {
      await api.updateCommentStatus(id, status);
      setNotification(`Status do comentário atualizado para "${status}".`);
      loadComments();
    } catch (err: any) {
      alert(err.message || 'Erro ao atualizar comentário.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
        <h1 className="font-brand font-black text-2xl text-gray-900">
          Moderação Editorial de Comentários
        </h1>
        <p className="text-gray-500 text-xs mt-0.5">
          Revise, aprove ou bloqueie comentários enviados por leitores nas matérias do portal.
        </p>
      </div>

      {notification && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs rounded-lg flex items-center justify-between">
          <span>{notification}</span>
          <button onClick={() => setNotification(null)} className="font-bold text-sm">×</button>
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 font-bold uppercase tracking-wider">
            <tr>
              <th className="p-3.5">Leitor / Autor</th>
              <th className="p-3.5">Matéria</th>
              <th className="p-3.5">Comentário</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5 text-right">Moderação</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 text-gray-700">
            {comments.map(c => (
              <tr key={c.id} className="hover:bg-gray-50/80">
                <td className="p-3.5 whitespace-nowrap">
                  <div className="font-bold text-gray-900">{c.author_name}</div>
                  <div className="text-[11px] text-gray-400 font-mono">{c.author_email}</div>
                </td>

                <td className="p-3.5 max-w-xs truncate font-medium text-blue-900">
                  {c.article_title}
                </td>

                <td className="p-3.5 max-w-md text-gray-700 leading-relaxed">
                  {c.content}
                </td>

                <td className="p-3.5 whitespace-nowrap">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-sm uppercase ${
                    c.status === 'approved' ? 'bg-emerald-100 text-emerald-800' : c.status === 'pending' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {c.status}
                  </span>
                </td>

                <td className="p-3.5 whitespace-nowrap text-right space-x-1">
                  <button
                    onClick={() => handleStatus(c.id, 'approved')}
                    className="p-1.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 rounded-md cursor-pointer"
                    title="Aprovar Comentário"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleStatus(c.id, 'spam')}
                    className="p-1.5 bg-amber-100 hover:bg-amber-200 text-amber-800 rounded-md cursor-pointer"
                    title="Marcar como Spam"
                  >
                    <ShieldAlert className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleStatus(c.id, 'blocked')}
                    className="p-1.5 bg-red-100 hover:bg-red-200 text-red-800 rounded-md cursor-pointer"
                    title="Bloquear"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
