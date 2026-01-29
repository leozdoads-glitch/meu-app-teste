
import React from 'react';
import { BookCard } from '../../components/BookCard';
import { Heart, Search } from 'lucide-react';

export default function FavoritesView({ store }: any) {
  const { books, favorites, toggleFavorite, readingProgress } = store;
  const favoriteBooks = books.filter((b: any) => favorites.includes(b.id));

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-12">
        <h1 className="text-5xl font-serif font-black mb-3">Seus Favoritos</h1>
        <p className="text-zinc-500 text-lg">Suas obsessões salvas para ler quando quiser.</p>
      </div>

      {favoriteBooks.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-8">
          {favoriteBooks.map((book: any) => (
            <BookCard 
              key={book.id} 
              book={book} 
              isFavorite={true}
              onFavorite={toggleFavorite}
              progress={readingProgress.find((p: any) => p.bookId === book.id)?.percent}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-40 border-2 border-dashed border-zinc-900 rounded-3xl">
           <Heart size={64} className="text-zinc-800 mb-6" />
           <h3 className="text-2xl font-bold text-zinc-300 mb-2">Nada por aqui ainda</h3>
           <p className="text-zinc-600 mb-8">Comece a explorar e favorite os livros que te deixarem intrigada.</p>
           <button 
             onClick={() => window.location.hash = '#/'}
             className="bg-zinc-800 text-white px-8 py-3 rounded-full font-bold hover:bg-zinc-700 transition-all"
           >
              Explorar Catálogo
           </button>
        </div>
      )}
    </div>
  );
}
