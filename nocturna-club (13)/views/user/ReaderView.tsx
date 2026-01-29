
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, X, Settings, Type, Moon, Sun, AlertCircle, RefreshCw, Home } from 'lucide-react';

export default function ReaderView({ store }: any) {
  const { bookId, chapterId } = useParams();
  const navigate = useNavigate();
  const { books, chapters, updateProgress } = store;
  
  const [fontSize, setFontSize] = useState('text-lg');
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [showControls, setShowControls] = useState(true);

  const book = books.find((b: any) => b.id === bookId);
  const chapter = chapters.find((c: any) => c.id === chapterId);
  const bookChapters = chapters.filter((c: any) => c.bookId === bookId).sort((a: any, b: any) => a.order - b.order);
  
  const nextChapter = bookChapters.find((c: any) => c.order === (chapter?.order + 1));
  const prevChapter = bookChapters.find((c: any) => c.order === (chapter?.order - 1));

  const loadContent = () => {
    setIsLoading(true);
    setFetchError(null);
    
    setTimeout(() => {
      if (!book || !chapter) {
        setFetchError("Não foi possível localizar o conteúdo solicitado.");
        setIsLoading(false);
        return;
      }

      updateProgress({
        bookId: book.id,
        chapterId: chapter.id,
        percent: (chapter.order / bookChapters.length) * 100,
        lastRead: new Date().toISOString()
      });
      
      setIsLoading(false);
    }, 800);
  };

  useEffect(() => {
    loadContent();
    window.scrollTo(0, 0);
  }, [chapterId, bookId]);

  if (fetchError) {
    return (
      <div className="mobile-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center p-6 text-center space-y-8 animate-in fade-in duration-500">
        <div className="w-20 h-20 bg-red-950/20 text-red-500 rounded-full flex items-center justify-center border border-red-900/30">
          <AlertCircle size={40} />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-serif font-black text-white">Erro de Leitura</h1>
          <p className="text-zinc-500 max-w-xs mx-auto text-sm">{fetchError}</p>
        </div>
        <div className="flex flex-col w-full max-w-xs gap-3">
          <button 
            onClick={loadContent}
            className="w-full bg-white text-black py-4 rounded-xl font-black text-sm flex items-center justify-center gap-2 hover:bg-zinc-200"
          >
            <RefreshCw size={18} /> Tentar Novamente
          </button>
          <button 
            onClick={() => navigate(`/book/${bookId}`)}
            className="w-full bg-zinc-900 text-zinc-400 py-4 rounded-xl font-bold text-sm"
          >
            <Home size={18} /> Voltar ao Livro
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mobile-h-screen bg-[#0a0a0a] text-zinc-300 flex flex-col font-serif selection:bg-red-900 selection:text-white overflow-hidden relative">
      {/* Header Controls */}
      <div className={`fixed top-0 inset-x-0 h-16 bg-black/80 backdrop-blur-xl border-b border-zinc-900 z-50 transition-all duration-500 ${showControls ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'}`}>
        <div className="max-w-4xl mx-auto h-full flex items-center justify-between px-6">
           <button onClick={() => navigate(`/book/${bookId}`)} className="p-2 hover:bg-zinc-800 rounded-full transition-colors">
              <X size={20} />
           </button>
           <div className="text-center px-4">
              <h1 className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-0.5 line-clamp-1">{book?.title}</h1>
              <h2 className="text-xs font-semibold text-white line-clamp-1">{chapter?.title}</h2>
           </div>
           <div className="w-10"></div> {/* Spacer para centralizar */}
        </div>
      </div>

      {/* Reader Content */}
      <div 
        className="flex-1 overflow-y-auto px-6 pt-24 pb-32 md:pb-40 overscroll-contain" 
        onClick={() => setShowControls(!showControls)}
        id="reader-scroll-container"
      >
        <div className={`max-w-2xl mx-auto transition-opacity duration-700 ${isLoading ? 'opacity-0' : 'opacity-100'}`}>
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-40 gap-4">
               <div className="w-12 h-12 border-4 border-red-900 border-t-red-600 rounded-full animate-spin"></div>
               <p className="text-zinc-500 animate-pulse font-sans text-xs">Aguarde, as sombras estão carregando...</p>
            </div>
          ) : (
            <>
              <div className="mb-10 text-center">
                 <span className="text-red-600 font-black text-[10px] md:text-xs uppercase tracking-[0.2em] mb-4 block">Capítulo {chapter?.order}</span>
                 <h1 className="text-3xl md:text-5xl font-black text-white mb-10 leading-tight">{chapter?.title}</h1>
                 <div className="w-12 h-0.5 bg-zinc-800 mx-auto"></div>
              </div>
              
              <div className={`${fontSize} leading-relaxed text-zinc-300 space-y-6 md:space-y-8 tracking-wide font-medium text-justify md:text-left`}>
                {chapter?.content.split('\n').map((para: string, i: number) => (
                  <p key={i}>{para}</p>
                ))}
              </div>

              <div className="mt-20 pt-10 border-t border-zinc-900 text-center">
                <div className="flex flex-col md:flex-row items-center justify-center gap-6">
                   {prevChapter && (
                     <button 
                       onClick={(e) => { e.stopPropagation(); navigate(`/read/${bookId}/${prevChapter.id}`); }}
                       className="flex items-center gap-2 text-zinc-500 hover:text-white transition-colors py-4 px-8"
                     >
                        <ChevronLeft /> Anterior
                     </button>
                   )}
                   
                   {nextChapter ? (
                     <button 
                       onClick={(e) => { e.stopPropagation(); navigate(`/read/${bookId}/${nextChapter.id}`); }}
                       className="w-full md:w-auto bg-white text-black px-12 py-4 rounded-2xl font-black text-lg hover:bg-zinc-200 transition-all flex items-center justify-center gap-2 shadow-2xl"
                     >
                        Próximo <ChevronRight />
                     </button>
                   ) : (
                     <div className="p-8 bg-zinc-900/30 rounded-3xl border border-dashed border-zinc-800 w-full">
                        <h4 className="text-white font-bold mb-2">Fim desta jornada</h4>
                        <button onClick={(e) => { e.stopPropagation(); navigate(`/book/${bookId}`); }} className="text-red-500 font-black text-sm uppercase hover:underline">Voltar para o Catálogo</button>
                     </div>
                   )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Formatting Bar Mobile */}
      <div className={`fixed bottom-0 inset-x-0 h-20 bg-black/80 backdrop-blur-xl border-t border-zinc-900 z-50 transition-all duration-500 mobile-safe-bottom ${showControls ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'}`}>
        <div className="max-w-xl mx-auto h-full flex items-center justify-around px-4">
           <button onClick={(e) => { e.stopPropagation(); setFontSize('text-sm'); }} className={`p-3 rounded-xl transition-all ${fontSize === 'text-sm' ? 'bg-red-600 text-white' : 'text-zinc-500'}`}><Type size={14} /></button>
           <button onClick={(e) => { e.stopPropagation(); setFontSize('text-lg'); }} className={`p-3 rounded-xl transition-all ${fontSize === 'text-lg' ? 'bg-red-600 text-white' : 'text-zinc-500'}`}><Type size={20} /></button>
           <button onClick={(e) => { e.stopPropagation(); setFontSize('text-2xl'); }} className={`p-3 rounded-xl transition-all ${fontSize === 'text-2xl' ? 'bg-red-600 text-white' : 'text-zinc-500'}`}><Type size={28} /></button>
        </div>
      </div>
    </div>
  );
}
