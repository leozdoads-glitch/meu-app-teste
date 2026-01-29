
import { useState, useCallback, useEffect } from 'react';
import { Book, Chapter, User, ReadingProgress, Intensity, WorkStatus, UserRole, HomeBanner, HomeSectionConfig, EmotionTheme } from './types';
import { INITIAL_BOOKS, EMOTIONS } from './constants';

export const useStore = () => {
  const [books, setBooks] = useState<Book[]>(INITIAL_BOOKS);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [users, setUsers] = useState<User[]>([
    { id: 'adm1', name: 'Master Curador', email: 'admin@nocturna.club', isPremium: true, role: 'MASTER', createdAt: '2023-12-01' }
  ]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [readingProgress, setReadingProgress] = useState<ReadingProgress[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  // 1. MÓDULO HERO
  const [homeBanners, setHomeBanners] = useState<HomeBanner[]>([
    {
      id: 'b1',
      title: 'Sombras da Obsessão',
      subtitle: '"Ele não queria apenas o meu corpo. Ele queria a minha alma."',
      ctaText: 'Ler Agora',
      visualTag: 'Original Nocturna',
      actionType: 'book',
      bookId: '1',
      imageUrl: 'https://picsum.photos/seed/darkhero/1200/600',
      isActive: true,
      order: 1
    }
  ]);

  // 2. GESTOR DE SESSÕES
  const [homeSections, setHomeSections] = useState<HomeSectionConfig[]>([
    { id: 'sec_emotions', title: 'Descoberta por Emoção', isActive: true, order: 1, type: 'emotions', source: 'auto', bookIds: [], tags: [] },
    { id: 'sec_continue', title: 'Continuar Lendo', isActive: true, order: 2, type: 'horizontal', source: 'auto', tags: [], bookIds: [] },
    { id: 'sec_popular', title: 'Em Alta', subtitle: 'Favoritos do Clube', isActive: true, order: 3, type: 'trending', source: 'auto', tags: [], bookIds: [] },
    { id: 'sec_dark', title: 'Puro Dark Romance', isActive: true, order: 4, type: 'horizontal', source: 'auto', tags: ['Dark Romance'], bookIds: [] },
  ]);

  // 3. CURADORIA DE EMOÇÕES
  const [emotionThemes, setEmotionThemes] = useState<EmotionTheme[]>(
    EMOTIONS.map((e, idx) => ({
      ...e,
      subtitle: '',
      isActive: true,
      order: idx,
      bookIds: [],
      tags: [e.label.split(' ')[2] || e.label]
    }))
  );

  const [carouselTransitionTime, setCarouselTransitionTime] = useState(5);

  useEffect(() => {
    const savedUser = localStorage.getItem('nocturna_user');
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setCurrentUser(parsedUser);
      setIsAdmin(parsedUser.role === 'MASTER' || parsedUser.role === 'ADMIN');
    }
  }, []);

  const login = (email: string, password: string): Promise<User> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
        if (user) {
          setCurrentUser(user);
          setIsAdmin(user.role === 'MASTER' || user.role === 'ADMIN');
          localStorage.setItem('nocturna_user', JSON.stringify(user));
          resolve(user);
        } else {
          reject(new Error("Email ou senha inválidos."));
        }
      }, 500);
    });
  };

  const logout = () => {
    setCurrentUser(null);
    setIsAdmin(false);
    localStorage.removeItem('nocturna_user');
  };

  const updateCurrentUser = (data: Partial<User>) => {
    setCurrentUser(prev => {
      if (!prev) return null;
      const updated = { ...prev, ...data };
      localStorage.setItem('nocturna_user', JSON.stringify(updated));
      return updated;
    });
  };

  const toggleFavorite = (bookId: string) => {
    setFavorites(prev => 
      prev.includes(bookId) ? prev.filter(id => id !== bookId) : [...prev, bookId]
    );
  };

  const updateProgress = (progress: ReadingProgress) => {
    setReadingProgress(prev => {
      const existing = prev.findIndex(p => p.bookId === progress.bookId);
      if (existing >= 0) {
        const updated = [...prev];
        updated[existing] = progress;
        return updated;
      }
      return [...prev, progress];
    });
  };

  return {
    books, setBooks,
    chapters, setChapters,
    favorites, setFavorites,
    toggleFavorite,
    readingProgress, setReadingProgress,
    updateProgress,
    currentUser, isAdmin,
    login, logout, updateCurrentUser,
    homeBanners, setHomeBanners,
    homeSections, setHomeSections,
    emotionThemes, setEmotionThemes,
    carouselTransitionTime, setCarouselTransitionTime,
    addBook: (b: Book) => setBooks(prev => [...prev, b]),
    updateBook: (b: Book) => setBooks(prev => prev.map(item => item.id === b.id ? b : item)),
    addChapter: (c: Chapter) => setChapters(prev => [...prev, c])
  };
};
