
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Heart, Star, Flame } from 'lucide-react';
import { Book, Intensity } from '../types';

interface BookCardProps {
  book: Book;
  progress?: number;
  onFavorite?: (id: string) => void;
  isFavorite?: boolean;
}

export const BookCard: React.FC<BookCardProps> = ({ book, progress, onFavorite, isFavorite }) => {
  const navigate = useNavigate();

  const getIntensityColor = (intensity: Intensity) => {
    switch (intensity) {
      case Intensity.LEVE: return 'text-green-500';
      case Intensity.MEDIO: return 'text-yellow-500';
      case Intensity.PESADO: return 'text-orange-500';
      case Intensity.EXTREMO: return 'text-red-600';
      default: return 'text-zinc-500';
    }
  };

  return (
    <div className="group relative w-36 sm:w-40 md:w-56 shrink-0 transition-all duration-500 hover:scale-105 z-10 hover:z-20">
      <div 
        onClick={() => navigate(`/book/${book.id}`)}
        className="aspect-[2/3] w-full rounded-xl md:rounded-2xl overflow-hidden shadow-2xl bg-zinc-900 border border-zinc-800/50 cursor-pointer relative"
      >
        <img src={book.coverUrl} alt={book.title} className="w-full h-full object-cover group-hover:opacity-40 transition-opacity duration-700" />
        
        {/* Hover Overlay Profissional */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 flex flex-col justify-end p-4 md:p-5 bg-gradient-to-t from-black via-black/80 to-transparent transition-opacity duration-500">
           <div className="mb-3">
              <h3 className="text-sm md:text-lg font-bold leading-tight font-serif text-white line-clamp-2">{book.title}</h3>
              <p className="text-[10px] md:text-xs text-zinc-400 font-black uppercase tracking-wider mb-2">{book.author}</p>
              
              {/* Tags no Hover (Top 2) */}
              <div className="flex flex-wrap gap-1.5 mb-4">
                {book.tags.slice(0, 2).map(tag => (
                  <span key={tag} className="text-[8px] md:text-[9px] font-black uppercase tracking-widest bg-white/10 px-1.5 py-0.5 rounded border border-white/10 text-white/80">
                    {tag}
                  </span>
                ))}
              </div>
           </div>

           <div className="flex items-center justify-between">
              <button 
                onClick={(e) => { e.stopPropagation(); navigate(`/read/${book.id}/1`); }}
                className="w-10 h-10 md:w-11 md:h-11 rounded-full bg-white text-black flex items-center justify-center hover:bg-red-600 hover:text-white transition-all shadow-xl active:scale-90"
              >
                <Play fill="currentColor" size={16} className="md:w-5 md:h-5" />
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); onFavorite?.(book.id); }}
                className={`p-2 md:p-2.5 rounded-full border border-zinc-700/50 hover:bg-zinc-800 transition-colors ${isFavorite ? 'text-red-500 bg-red-500/10' : 'text-white'}`}
              >
                <Heart size={18} fill={isFavorite ? 'currentColor' : 'none'} className="md:w-[18px] md:h-[18px]" />
              </button>
           </div>
        </div>

        {/* Badges Fixos */}
        <div className="absolute top-2 left-2 md:top-3 md:left-3 flex flex-col gap-1.5 z-10">
          {book.isOriginal && (
            <span className="bg-red-600 text-white text-[8px] md:text-[9px] font-black uppercase px-2 py-1 rounded shadow-2xl tracking-[0.05em]">
              Original
            </span>
          )}
          {book.isNew && (
            <span className="bg-[#10b981] text-black text-[8px] md:text-[9px] font-black uppercase px-2 py-1 rounded shadow-2xl tracking-[0.05em]">
              Novo
            </span>
          )}
        </div>

        {progress !== undefined && (
          <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-zinc-800">
            <div className="h-full bg-red-600 transition-all duration-1000 shadow-[0_0_10px_rgba(220,38,38,0.5)]" style={{ width: `${progress}%` }}></div>
          </div>
        )}
      </div>

      <div className="mt-3 md:mt-3.5 flex items-center justify-between px-1">
        <div className="flex items-center gap-1.5 md:gap-2">
          <Flame size={12} className={`${getIntensityColor(book.intensity)} md:w-3.5 md:h-3.5`} />
          <span className={`text-[10px] md:text-[10px] font-black uppercase tracking-tight ${getIntensityColor(book.intensity)}`}>{book.intensity}</span>
        </div>
        {book.isPopular && (
          <div className="text-[9px] md:text-[10px] text-zinc-500 font-bold flex items-center gap-1">
            <Star size={10} fill="currentColor" className="text-yellow-600 md:w-2.5 md:h-2.5" /> 
            Clube
          </div>
        )}
      </div>
    </div>
  );
};
