import React, { useState, useEffect } from 'react';
import { ArrowLeft, Mail, Twitter, Instagram, Linkedin, UserCheck } from 'lucide-react';
import { Author, Article } from '../types';
import { api } from '../lib/api';

interface ColumnistsPageProps {
  onBack: () => void;
  onSelectArticle: (article: Article) => void;
}

export const ColumnistsPage: React.FC<ColumnistsPageProps> = ({ onBack, onSelectArticle }) => {
  const [authors, setAuthors] = useState<Author[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getAuthors()
      .then(res => setAuthors(Array.isArray(res.authors) ? res.authors : []))
      .catch((err) => {
        console.error(err);
        setAuthors([]);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <button
        onClick={onBack}
        className="flex items-center space-x-1 text-sm text-gray-600 hover:text-blue-900 font-semibold mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Voltar para o Início</span>
      </button>

      <div className="border-b-2 border-gray-200 pb-4 mb-8">
        <h1 className="font-brand font-black text-3xl md:text-4xl text-gray-900 tracking-tight">
          Nossos Colunistas & Equipe Editorial
        </h1>
        <p className="text-gray-600 text-sm md:text-base mt-1">
          Opinião qualificada, análises de bastidores da política mineira, economia, mobilidade urbana e esporte.
        </p>
      </div>

      {loading ? (
        <div className="py-16 text-center text-gray-500">
          <div className="inline-block w-8 h-8 border-3 border-blue-900 border-t-transparent rounded-full animate-spin mb-2" />
          <p>Carregando colunistas...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {authors.map(author => (
            <div
              key={author.id}
              className="bg-white border border-gray-200 rounded-xl p-6 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center space-x-4 mb-4">
                  <img
                    src={author.avatar_url}
                    alt={author.name}
                    className="w-16 h-16 rounded-full object-cover border-2 border-blue-900 shadow-xs"
                  />
                  <div>
                    <h3 className="font-bold text-lg text-gray-900">{author.name}</h3>
                    <span className="text-xs text-blue-900 font-semibold bg-blue-50 px-2 py-0.5 rounded-sm inline-block mt-0.5">
                      {author.role_title}
                    </span>
                  </div>
                </div>

                <p className="text-gray-600 text-xs sm:text-sm leading-relaxed mb-4">
                  {author.bio}
                </p>
              </div>

              <div className="pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400">
                <span className="flex items-center space-x-1">
                  <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Jornalista Registrado</span>
                </span>
                <span className="font-mono text-gray-500">{author.email}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
