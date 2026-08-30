import React, { useState, useEffect } from 'react';
import { Mail, Download, CheckCircle2, Users } from 'lucide-react';
import { NewsletterSubscriber } from '../../types';
import { api } from '../../lib/api';

export const AdminNewsletterManager: React.FC = () => {
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getNewsletterSubscribers()
      .then(res => setSubscribers(res.subscribers))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const exportCSV = () => {
    const csvRows = [
      ['E-mail', 'Nome', 'Status', 'Data de Inscrição'].join(','),
      ...subscribers.map(s => [s.email, `"${s.name || ''}"`, s.is_active ? 'Ativo' : 'Inativo', s.created_at].join(','))
    ];
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `bh_noticias_newsletter_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
        <div>
          <h1 className="font-brand font-black text-2xl text-gray-900">
            Assinantes da Newsletter • Café com Notícias BH
          </h1>
          <p className="text-gray-500 text-xs mt-0.5">
            Total de {subscribers.length} leitores cadastrados para o resumo diário de notícias.
          </p>
        </div>

        <button
          onClick={exportCSV}
          className="flex items-center space-x-1.5 bg-blue-900 hover:bg-blue-800 text-white px-4 py-2 rounded-md font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Exportar Lista (CSV)</span>
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 font-bold uppercase tracking-wider">
            <tr>
              <th className="p-3.5">E-mail do Leitor</th>
              <th className="p-3.5">Nome</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5">Data Inscrição</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 text-gray-700">
            {subscribers.map(sub => (
              <tr key={sub.id} className="hover:bg-gray-50/80">
                <td className="p-3.5 font-bold font-mono text-gray-900">{sub.email}</td>
                <td className="p-3.5 font-medium text-gray-600">{sub.name || 'Leitor BH'}</td>
                <td className="p-3.5">
                  <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-sm">
                    {sub.is_active ? 'ATIVO' : 'DESATIVADO'}
                  </span>
                </td>
                <td className="p-3.5 text-gray-500 font-mono">
                  {new Date(sub.created_at).toLocaleDateString('pt-BR')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
