import React, { useState } from 'react';
import { Play, Film, X } from 'lucide-react';
import { Video } from '../types';

interface VideoSliderProps {
  videos?: Video[];
  onOpenVideosPage?: () => void;
  onNavigate?: (view: any) => void;
}

export const VideoSlider: React.FC<VideoSliderProps> = ({
  videos = [],
  onOpenVideosPage,
  onNavigate
}) => {
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);

  const handleOpenVideos = () => {
    if (onOpenVideosPage) onOpenVideosPage();
    else if (onNavigate) onNavigate('videos');
  };

  const safeVideos = Array.isArray(videos) ? videos : [];
  if (safeVideos.length === 0) return null;

  return (
    <section className="my-8 bg-gray-900 text-white rounded-xl p-5 md:p-6 shadow-md border border-gray-800">
      <div className="flex items-center justify-between border-b border-gray-800 pb-3 mb-5">
        <div className="flex items-center space-x-2.5">
          <div className="w-3 h-6 bg-red-600 rounded-xs" />
          <div className="flex items-center space-x-2">
            <Film className="w-5 h-5 text-red-500" />
            <h2 className="font-brand font-extrabold text-xl md:text-2xl text-white tracking-tight">
              TV BH Notícias • Vídeos & Reportagens
            </h2>
          </div>
        </div>

        <button
          onClick={handleOpenVideos}
          className="text-xs font-bold text-red-400 hover:text-red-300 uppercase tracking-wider transition-colors cursor-pointer"
        >
          Ver todos os vídeos →
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {videos.slice(0, 3).map(video => (
          <div
            key={video.id}
            onClick={() => setSelectedVideo(video)}
            className="group cursor-pointer bg-gray-800/80 hover:bg-gray-800 border border-gray-700/60 rounded-lg overflow-hidden transition-all flex flex-col"
          >
            <div className="relative aspect-16/9 bg-black overflow-hidden">
              <img
                src={video.thumbnail_url}
                alt={video.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-90 group-hover:opacity-100"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                <div className="w-12 h-12 rounded-full bg-red-600 group-hover:bg-red-500 text-white flex items-center justify-center shadow-lg transition-transform group-hover:scale-110">
                  <Play className="w-5 h-5 fill-white ml-0.5" />
                </div>
              </div>
              <span className="absolute bottom-2 right-2 bg-black/80 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-sm">
                HD
              </span>
            </div>

            <div className="p-4 flex-1 flex flex-col justify-between">
              <h3 className="font-sans-title font-bold text-sm text-gray-100 group-hover:text-white line-clamp-2 leading-snug">
                {video.title}
              </h3>
              <p className="text-gray-400 text-xs line-clamp-2 mt-1.5">
                {video.description}
              </p>
            </div>
          </div>
        ))}
      </div>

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
    </section>
  );
};
