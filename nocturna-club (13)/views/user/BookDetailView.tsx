
import React, { useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Play, Heart, Share2, Flame, AlertTriangle, BookOpen, Clock, ChevronRight, Zap, Sparkles } from 'lucide-react';
import { Intensity, Book } from '../../types';
import { BookCard } from '../../components/BookCard';

export default function BookDetailView({ store }: any) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { books, chapters, favorites, toggleFavorite, currentUser, readingProgress } = store;

  useEffect(() => {
    window.scrollTo(0, 0);
    const mainContentContainer = document.querySelector('main > section');
    if (mainContentContainer) {
      mainContentContainer.scrollTop = 0;
    }
  }, [id]);

  const book = books.find((b: any) => b.id === id);
  if (!book) return <div className="text-center py-10 md:py-20"><p>Obra não encontrada.</p><button onClick={() => navigate('/')} className="text-red-500 font-bold hover:underline">Voltar para Início</button></div>;

  const bookChapters = chapters.filter((c: any) => c.bookId === id).sort((a: any, b: any) => a.order - b.order);
  const isFavorite = favorites.includes(id);

  const handleStartReading = () => {
    const progress = readingProgress.find((p: any) => p.bookId === id);
    const startChapterId = progress?.chapterId || bookChapters[0]?.id;
    
    if (startChapterId) {
      navigate(`/read/${book.id}/${startChapterId}`);
    } else {
      alert("Conteúdo indisponível no momento.");
    }
  };

  const recommendationsBasedOnBook = useMemo(() => {
    return books
      .filter((b: Book) => b.id !== book.id)
      .map((b: Book) => {
        let score = 0;
        const commonTags = b.tags.filter(tag => book.tags.includes(tag));
        score += commonTags.length * 3;
        if (b.intensity === book.intensity) score += 2;
        const commonWarnings = b.triggerWarnings.filter(w => book.triggerWarnings.includes(w));
        score += commonWarnings.length * 2;
        if (b.author === book.author) score += 1;
        return { book: b, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 12)
      .map(item => item.book);
  }, [book, books]);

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
    <div className="max-w-5xl mx-auto pb-10 md:pb-20 px-3 md:px-0">
      <div className="flex flex-col md:flex-row gap-6 md:gap-10">
        <div className="w-full md:w-80 shrink-0">
          <div className="aspect-[2/3] w-48 mx-auto md:w-full rounded-lg md:rounded-2xl overflow-hidden shadow-2xl border border-zinc-800 mb-4 md:mb-6">
            <img src={book.coverUrl} className="w-full h-full object-cover" alt={book.title} />
          </div>
          <div className="flex flex-col gap-2.5">
            <button 
              onClick={handleStartReading}
              className="w-full bg-white text-black py-2.5 md:py-4 rounded-lg md:rounded-xl font-black text-sm md:text-lg flex items-center justify-center gap-2 hover:bg-zinc-200 transition-all shadow-xl"
            >
              <Play fill="currentColor" size={18} className="md:w-6 md:h-6" />
              Ler Agora
            </button>
            <div className="flex gap-2.5">
              <button 
                onClick={() => toggleFavorite(book.id)}
                className={`flex-1 flex items-center justify-center gap-2 py-2 md:py-3 rounded-lg md:rounded-xl border border-zinc-800 hover:bg-zinc-900 transition-all text-xs md:text-sm ${isFavorite ? 'text-red-500 border-red-900/50 bg-red-900/10' : 'text-zinc-300'}`}
              >
                <Heart size={16} fill={isFavorite ? 'currentColor' : 'none'} className="md:w-5 md:h-5" />
                {isFavorite ? 'Salvo' : 'Salvar'}
              </button>
              <button className="p-2 md:p-3 rounded-lg md:rounded-xl border border-zinc-800 hover:bg-zinc-900 transition-all text-zinc-300">
                <Share2 size={16} className="md:w-5 md:h-5" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex-1 space-y-4 md:space-y-6">
          <div className="text-center md:text-left">
            <h1 className="text-2xl md:text-5xl font-serif font-black mb-1 leading-tight">{book.title}</h1>
            <p className="text-sm md:text-xl text-zinc-400 font-medium mb-4">{book.subtitle}</p>
          </div>
          
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 md:gap-6 py-3 border-y border-zinc-900/50">
            <div className="flex flex-col items-center md:items-start">
              <span className="text-[8px] md:text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-0.5">Intensidade</span>
              <div className="flex items-center gap-1.5">
                <Flame size={12} className={`${getIntensityColor(book.intensity)} md:w-4 md:h-4`} />
                <span className={`text-xs md:text-sm font-bold uppercase tracking-tight ${getIntensityColor(book.intensity)}`}>{book.intensity}</span>
              </div>
            </div>
            <div className="flex flex-col items-center md:items-start">
              <span className="text-[8px] md:text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-0.5">Capítulos</span>
              <span className="text-xs md:text-sm font-bold text-white">{book.totalChapters}</span>
            </div>
            <div className="flex flex-col items-center md:items-start">
              <span className="text-[8px] md:text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-0.5">Palavras</span>
              <span className="text-xs md:text-sm font-bold text-white">{(book.wordCount/1000).toFixed(0)}k</span>
            </div>
          </div>

          <div className="space-y-2">
             <h3 className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest">Sinopse</h3>
             <p className="text-zinc-300 text-sm md:text-lg leading-relaxed text-justify md:text-left">{book.synopsis}</p>
          </div>

          <div className="flex flex-wrap gap-1.5 mb-6">
            {book.tags.map((tag: string) => (
              <span key={tag} className="bg-zinc-900 text-zinc-400 px-2 py-1 rounded-full text-[10px] md:text-xs font-medium border border-zinc-800 transition-colors">#{tag}</span>
            ))}
          </div>

          {book.triggerWarnings && book.triggerWarnings.length > 0 && (
            <div className="bg-orange-950/10 border border-orange-900/20 p-3 rounded-lg">
               <div className="flex items-center gap-1.5 text-orange-500 font-black text-[9px] uppercase tracking-widest mb-1.5">
                  <AlertTriangle size={12} />
                  Gatilhos (18+)
               </div>
               <div className="flex flex-wrap gap-x-3 gap-y-1">
                  {book.triggerWarnings.map((w: string) => (
                    <span key={w} className="text-orange-200/50 text-[11px]">• {w}</span>
                  ))}
               </div>
            </div>
          )}

          <div className="mt-8 md:mt-12">
            <div className="flex items-center justify-between mb-4 md:mb-6">
              <h3 className="text-lg md:text-2xl font-serif font-bold">Capítulos</h3>
              <span className="text-zinc-600 text-xs">{bookChapters.length} disponíveis</span>
            </div>
            
            <div className="space-y-2 md:space-y-3">
              {bookChapters.map((chapter: any, index: number) => {
                const isLocked = !currentUser.isPremium && index > 1;
                return (
                  <div 
                    key={chapter.id}
                    onClick={() => !isLocked && navigate(`/read/${book.id}/${chapter.id}`)}
                    className={`group flex items-center justify-between p-2.5 md:p-4 rounded-lg md:rounded-xl border border-zinc-900/50 transition-all ${isLocked ? 'opacity-40 bg-black/10' : 'hover:bg-zinc-900/50 cursor-pointer'}`}
                  >
                    <div className="flex items-center gap-3 md:gap-4">
                       <div className="w-6 h-6 md:w-8 md:h-8 rounded-md bg-zinc-900 border border-zinc-800 flex items-center justify-center text-[10px] md:text-xs font-bold text-zinc-500">
                          {chapter.order}
                       </div>
                       <div>
                          <h4 className="text-xs md:text-sm font-semibold text-zinc-200 line-clamp-1">{chapter.title}</h4>
                          <div className="flex items-center gap-3 mt-0.5 md:mt-1">
                             <span className="text-[8px] md:text-[10px] text-zinc-600 flex items-center gap-1"><Clock size={9} /> 8 min</span>
                          </div>
                       </div>
                    </div>
                    {isLocked ? ( <Zap size={14} className="text-red-500" /> ) : ( <ChevronRight size={16} className="text-zinc-700" /> )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-12 md:mt-20 pt-8 md:pt-10 border-t border-zinc-900/50">
        <h2 className="text-lg md:text-3xl font-serif font-black mb-6 flex items-center gap-2">
          <Sparkles size={18} className="text-red-600 md:w-6 md:h-6" /> Recomendações
        </h2>
        <div className="flex gap-3 md:gap-6 overflow-x-auto pb-4 hide-scrollbar -mx-1">
          {recommendationsBasedOnBook.map(rec => (
            <div key={rec.id} className="scale-100">
              <BookCard book={rec} isFavorite={favorites.includes(rec.id)} onFavorite={toggleFavorite} progress={readingProgress.find((p: any) => p.bookId === rec.id)?.percent} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
