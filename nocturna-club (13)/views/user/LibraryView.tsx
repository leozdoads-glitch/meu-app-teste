
import React, { useMemo } from 'react';
import { BookCard } from '../../components/BookCard';
import { 
  Library, 
  Clock, 
  CheckCircle2, 
  Heart, 
  Flame, 
  Sparkles, 
  BookmarkCheck,
  History
} from 'lucide-react';
import { Intensity } from '../../types';

export default function LibraryView({ store }: any) {
  const { books, readingProgress, toggleFavorite, favorites } = store;
  
  // 1. Continue Lendo (Em andamento < 100%)
  const inProgress = useMemo(() => books.filter((b: any) => 
    readingProgress.some((p: any) => p.bookId === b.id && p.percent > 0 && p.percent < 100)
  ), [books, readingProgress]);

  // 2. Favoritos (Coração)
  const myFavorites = useMemo(() => books.filter((b: any) => 
    favorites.includes(b.id)
  ), [books, favorites]);

  // 3. Lidos Recentemente (Ordenado por data de leitura)
  const recentlyRead = useMemo(() => {
    const sortedProgress = [...readingProgress].sort((a: any, b: any) => 
      new Date(b.lastRead).getTime() - new Date(a.lastRead).getTime()
    );
    return sortedProgress.map(p => books.find((b: any) => b.id === p.bookId)).filter(Boolean);
  }, [books, readingProgress]);

  // 4. Concluídos (100%)
  const completed = useMemo(() => books.filter((b: any) => 
    readingProgress.some((p: any) => p.bookId === b.id && p.percent >= 100)
  ), [books, readingProgress]);

  // 5. Salvos para depois (Favoritos com 0% progresso)
  const savedForLater = useMemo(() => books.filter((b: any) => 
    favorites.includes(b.id) && !readingProgress.some((p: any) => p.bookId === b.id)
  ), [books, favorites, readingProgress]);

  // 6. Gênero: Dark Romance
  const darkRomanceSelection = useMemo(() => books.filter((b: any) => 
    b.tags.some((t: string) => t.toLowerCase().includes('dark romance'))
  ), [books]);

  // 7. Gênero: Obsessivo/Extremo
  const intenseSelection = useMemo(() => books.filter((b: any) => 
    b.intensity === Intensity.EXTREMO || b.tags.some((t: string) => t.toLowerCase().includes('stalker'))
  ), [books]);

  // Função auxiliar para renderizar linha de carrossel
  const renderRow = (title: string, subtitle: string, bookList: any[], icon: any, colorClass: string) => {
    if (bookList.length === 0) return null;
    const Icon = icon;

    return (
      <section className="reveal">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl ${colorClass} bg-opacity-20`}>
              <Icon size={22} className={colorClass.replace('bg-', 'text-')} />
            </div>
            <div>
              <h2 className="text-2xl font-serif font-black tracking-tight">{title}</h2>
              <p className="text-zinc-500 text-xs font-medium uppercase tracking-widest">{subtitle}</p>
            </div>
          </div>
        </div>
        
        <div className="flex gap-6 overflow-x-auto pb-8 hide-scrollbar">
          {bookList.map((book: any) => (
            <BookCard 
              key={book.id} 
              book={book} 
              isFavorite={favorites.includes(book.id)}
              onFavorite={toggleFavorite}
              progress={readingProgress.find((p: any) => p.bookId === book.id)?.percent}
            />
          ))}
        </div>
      </section>
    );
  };

  return (
    <div className="max-w-7xl mx-auto space-y-20 pb-20">
      {/* Header com Identidade Visual */}
      <div className="relative py-10 reveal">
        <div className="absolute -left-10 top-0 w-40 h-40 bg-red-600/10 blur-[80px] rounded-full pointer-events-none"></div>
        <h1 className="text-5xl md:text-6xl font-serif font-black mb-3">Sua Coleção Privada</h1>
        <p className="text-zinc-500 text-lg max-w-2xl">
          Onde cada página virada é um segredo compartilhado. Gerencie suas obsessões e conquistas literárias.
        </p>
      </div>

      <div className="space-y-24">
        {/* Filas da biblioteca */}
        {renderRow("Suas obsessões inacabadas", "Onde você parou?", inProgress, Clock, "bg-red-600")}
        {renderRow("Lidos recentemente", "Sua jornada nos últimos dias", recentlyRead, History, "bg-purple-600")}
        {renderRow("Obras que tocaram sua alma", "Sua seleção de elite", myFavorites, Heart, "bg-pink-600")}
        {renderRow("Desejos aguardando o momento", "Sua lista de espera", savedForLater, BookmarkCheck, "bg-blue-600")}
        {renderRow("Puro Dark Romance", "O coração sombrio do clube", darkRomanceSelection, Sparkles, "bg-orange-600")}
        {renderRow("Desejo sem limites", "Intensidade máxima e perigo", intenseSelection, Flame, "bg-zinc-100")}
        {renderRow("Troféus da sua estante", "Obras totalmente devoradas", completed, CheckCircle2, "bg-emerald-600")}

        {readingProgress.length === 0 && favorites.length === 0 && (
          <div className="flex flex-col items-center justify-center py-40 border-2 border-dashed border-zinc-900 rounded-3xl bg-zinc-900/10 reveal">
            <Library size={64} className="text-zinc-800 mb-6" />
            <h3 className="text-2xl font-bold text-zinc-300 mb-2">Sua biblioteca está silenciosa</h3>
            <p className="text-zinc-600 mb-8 max-w-xs text-center">Comece a explorar o catálogo para preencher este espaço com suas próximas obsessões.</p>
            <button 
              onClick={() => window.location.hash = '#/'}
              className="bg-white text-black px-10 py-3 rounded-full font-black hover:bg-zinc-200 transition-all shadow-xl shadow-white/5"
            >
              Descobrir Obras
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
