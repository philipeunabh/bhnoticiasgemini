import React, { useState, useEffect } from 'react';
import { ArrowLeft, Play, X, Film, Radio } from 'lucide-react';
import { Video } from '../types';
import { api } from '../lib/api';

interface VideosPageProps {
  onBack: () => void;
}

export const VideosPage: React.FC<VideosPageProps> = ({ onBack }) => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getVideos()
      .then(res => setVideos(Array.isArray(res.videos) ? res.videos : []))
      .catch((err) => {
        console.error(err);
        setVideos([]);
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

      <div className="bg-gray-900 text-white rounded-xl p-6 md:p-8 mb-8 flex items-center justify-between border border-gray-800 shadow-md">
        <div>
          <div className="flex items-center space-x-2 text-red-500 text-xs font-bold uppercase tracking-wider mb-2">
            <Radio className="w-4 h-4 animate-pulse" />
            <span>Audiovisual & Reportagens</span>
          </div>
          <h1 className="font-brand font-black text-3xl sm:text-4xl text-white tracking-tight">
            TV BH Notícias
          </h1>
          <p className="text-gray-400 text-sm md:text-base mt-1 max-w-xl">
            Assista às principais matérias em vídeo, entrevistas exclusivas e reportagens especiais sobre Belo Horizonte e Minas Gerais.
          </p>
        </div>
        <div className="hidden sm:flex w-16 h-16 rounded-full bg-red-600 items-center justify-center shadow-lg">
          <Play className="w-7 h-7 fill-white ml-1 text-white" />
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center text-gray-500">
          <div className="inline-block w-8 h-8 border-3 border-blue-900 border-t-transparent rounded-full animate-spin mb-2" />
          <p>Carregando vídeos...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {videos.map(vid => (
            <div
              key={vid.id}
              onClick={() => setSelectedVideo(vid)}
              className="group cursor-pointer bg-white border border-gray-200 rounded-xl overflow-hidden shadow-2xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div className="relative aspect-16/9 bg-black overflow-hidden">
                <img
                  src={vid.thumbnail_url}
                  alt={vid.title}
                  className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-300"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-black/30 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-red-600 group-hover:bg-red-500 text-white flex items-center justify-center shadow-lg transition-transform group-hover:scale-110">
                    <Play className="w-5 h-5 fill-white ml-0.5" />
                  </div>
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between">
                <h3 className="font-sans-title font-bold text-sm md:text-base text-gray-900 group-hover:text-blue-900 transition-colors line-clamp-2 leading-snug mb-2">
                  {vid.title}
                </h3>
                <p className="text-gray-600 text-xs line-clamp-2 leading-relaxed mb-3">
                  {vid.description}
                </p>
                <div className="text-[11px] text-gray-400 border-t border-gray-100 pt-2">
                  {new Date(vid.published_at).toLocaleDateString('pt-BR')}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Video Modal Player */}
      {selectedVideo && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="relative w-full max-w-3xl bg-gray-900 rounded-xl overflow-hidden shadow-2xl border border-gray-700">
            <div className="flex items-center justify-between p-4 border-b border-gray-800 text-white">
              <h3 className="font-bold text-base line-clamp-1">{selectedVideo.title}</h3>
              <button
                onClick={() => setSelectedVideo(null)}
                className="p-1 hover:bg-gray-800 rounded-md text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-16/9 w-full bg-black">
              <iframe
                src={`https://www.youtube.com/embed/${selectedVideo.youtube_id}?autoplay=1`}
                title={selectedVideo.title}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <div className="p-4 text-sm text-gray-300">
              <p>{selectedVideo.description}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
