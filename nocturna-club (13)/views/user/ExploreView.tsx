
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Sparkles, ArrowRight, TrendingUp, Zap, ExternalLink, ImageIcon } from 'lucide-react';
import { BookCard } from '../../components/BookCard';
import { HomeSectionConfig, EmotionTheme, Book, HomeBanner } from '../../types';

export default function ExploreView({ store }: any) {
  const { 
    books, favorites, toggleFavorite, readingProgress, 
    homeBanners, homeSections, emotionThemes, carouselTransitionTime 
  } = store;
  const navigate = useNavigate();

  // Refs para controle do Auto-Play Infinito Genuíno (360)
  const emotionScrollRef = useRef<HTMLDivElement>(null);
  const autoScrollRef = useRef<number | null>(null);
  const scrollPositionRef = useRef<number>(0);

  // 1. CARROSSEL HERO
  const activeBanners = homeBanners.filter((b: HomeBanner) => b.isActive).sort((a: HomeBanner, b: HomeBanner) => a.order - b.order);
  const [currentBannerIdx, setCurrentBannerIdx] = useState(0);

  useEffect(() => {
    if (activeBanners.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentBannerIdx(prev => (prev + 1) % activeBanners.length);
    }, carouselTransitionTime * 1000);
    return () => clearInterval(interval);
  }, [activeBanners, carouselTransitionTime]);

  // 2. EFEITO 360° AUTOMÁTICO (LOOP INFINITO)
  useEffect(() => {
    const scrollContainer = emotionScrollRef.current;
    if (!scrollContainer) return;

    // Velocidade ultra-lenta para efeito premium (0.4px por frame)
    const scrollSpeed = 0.4; 
    
    const performAutoScroll = () => {
      if (!scrollContainer) return;
      
      // Acumula a posição em ponto flutuante para evitar stuttering (tremidos)
      scrollPositionRef.current += scrollSpeed;
      
      // Lógica de Reset 360:
      // Como triplicamos os itens, o reset acontece ao final do primeiro terço.
      const oneThird = scrollContainer.scrollWidth / 3;
      
      if (scrollPositionRef.current >= oneThird) {
        scrollPositionRef.current = 0;
      }
      
      // Aplica a posição ao elemento
      scrollContainer.scrollLeft = scrollPositionRef.current;
      
      autoScrollRef.current = requestAnimationFrame(performAutoScroll);
    };

    // Inicia o movimento automático imediatamente
    autoScrollRef.current = requestAnimationFrame(performAutoScroll);

    // Funções de Pausa/Retomada (User Experience)
    const stopScroll = () => {
      if (autoScrollRef.current) cancelAnimationFrame(autoScrollRef.current);
    };
    
    const resumeScroll = () => {
      // Sincroniza a ref com a posição atual caso o usuário tenha arrastado manualmente
      scrollPositionRef.current = scrollContainer.scrollLeft;
      autoScrollRef.current = requestAnimationFrame(performAutoScroll);
    };

    // Eventos para pausar ao interagir
    scrollContainer.addEventListener('mouseenter', stopScroll);
    scrollContainer.addEventListener('mouseleave', resumeScroll);
    scrollContainer.addEventListener('touchstart', stopScroll);
    scrollContainer.addEventListener('touchend', resumeScroll);

    return () => {
      stopScroll();
      scrollContainer.removeEventListener('mouseenter', stopScroll);
      scrollContainer.removeEventListener('mouseleave', resumeScroll);
      scrollContainer.removeEventListener('touchstart', stopScroll);
      scrollContainer.removeEventListener('touchend', resumeScroll);
    };
  }, [emotionThemes]);

  const handleHeroAction = (banner: HomeBanner) => {
    if(banner.actionType === 'book' && banner.bookId) {
      navigate(`/book/${banner.bookId}`);
    } else if (banner.actionType === 'link' && banner.externalLink) {
      window.open(banner.externalLink, '_blank');
    }
  };

  // 3. MOTOR DE RENDERIZAÇÃO DE SESSÕES
  const renderSection = (section: HomeSectionConfig) => {
    if (!section.isActive) return null;

    let filteredBooks: Book[] = [];

    if (section.source === 'manual') {
      filteredBooks = books.filter((b: Book) => section.bookIds.includes(b.id));
    } else if (section.source === 'auto') {
      if (section.tags.length > 0) {
        filteredBooks = books.filter(b => b.tags.some(t => section.tags.includes(t)));
      } else {
         switch(section.id) {
           case 'sec_popular': filteredBooks = books.filter(b => b.isPopular); break;
           case 'sec_continue': filteredBooks = books.filter(b => readingProgress.some((p: any) => p.bookId === b.id)); break;
           default: filteredBooks = books;
         }
      }
    } else if (section.source === 'mixed') {
       const manual = books.filter((b: Book) => section.bookIds.includes(b.id));
       const auto = books.filter(b => b.tags.some(t => section.tags.includes(t)));
       filteredBooks = Array.from(new Set([...manual, ...auto]));
    }

    if (section.type === 'emotions') {
      const activeEmotions = emotionThemes.filter((et: EmotionTheme) => et.isActive);
      // TRIPLICAÇÃO: Essencial para o efeito 360° Seamless
      const infiniteEmotions = [...activeEmotions, ...activeEmotions, ...activeEmotions];

      return (
        <section key={section.id} className="reveal">
          <div className="mb-6">
            <h2 className="text-xl md:text-2xl font-serif font-black mb-1 leading-tight">{section.title}</h2>
            {section.subtitle && <p className="text-zinc-500 text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em]">{section.subtitle}</p>}
            {!section.subtitle && <div className="h-0.5 w-12 bg-red-600"></div>}
          </div>
          
          <div 
            ref={emotionScrollRef}
            className="flex gap-3 md:gap-4 overflow-x-auto pb-6 hide-scrollbar -mx-4 px-4 cursor-grab active:cursor-grabbing"
          >
            {infiniteEmotions.map((emotion: EmotionTheme, idx: number) => (
              <button 
                key={`${emotion.id}-${idx}`}
                className={`${emotion.color} min-w-[140px] md:min-w-[200px] aspect-square rounded-2xl p-4 flex flex-col justify-end text-left border border-white/5 hover:border-white/20 transition-all group overflow-hidden relative shadow-md shadow-black/40 active:scale-95 shrink-0`}
              >
                {emotion.bannerUrl ? (
                  <img src={emotion.bannerUrl} className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000 opacity-60" />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-white/0"></div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent"></div>
                <span className="relative z-10 text-[10px] md:text-[11px] font-black leading-tight uppercase tracking-[0.12em] text-white/90 group-hover:text-white drop-shadow-md line-clamp-2">{emotion.label}</span>
              </button>
            ))}
          </div>
        </section>
      );
    }

    if (section.type === 'trending') {
      return (
        <section key={section.id} className="reveal">
           <div className="mb-8">
              <h2 className="text-2xl md:text-3xl font-serif font-black mb-1 flex items-center gap-3">
                 <TrendingUp className="text-red-600" size={26} /> {section.title}
              </h2>
              {section.subtitle && <p className="text-zinc-500 text-[10px] md:text-xs font-black uppercase tracking-[0.2em]">{section.subtitle}</p>}
           </div>
           <div className="flex gap-12 md:gap-16 overflow-x-auto pb-8 hide-scrollbar px-4 -mx-4">
              {filteredBooks.slice(0, 10).map((book, index) => (
                <div key={book.id} className="relative flex items-end shrink-0 group">
                  <span className="absolute -left-10 md:-left-10 bottom-6 md:bottom-4 text-[100px] md:text-[180px] font-serif font-black leading-none select-none transition-all duration-700 group-hover:scale-110 group-hover:-translate-x-2 opacity-50 md:opacity-100"
                        style={{ color: 'transparent', WebkitTextStroke: '1.5px rgba(255,255,255,0.3)', zIndex: 0 }}>
                    {index + 1}
                  </span>
                  <div className="relative z-10 ml-6 md:ml-8">
                    <BookCard book={book} isFavorite={favorites.includes(book.id)} onFavorite={toggleFavorite} progress={readingProgress.find((p: any) => p.bookId === book.id)?.percent} />
                  </div>
                </div>
              ))}
           </div>
        </section>
      );
    }

    if (filteredBooks.length === 0) return null;

    return (
      <section key={section.id} className="reveal">
        <div className="mb-8">
          <h2 className="text-2xl md:text-3xl font-serif font-black mb-1 leading-tight">{section.title}</h2>
          {section.subtitle && <p className="text-zinc-500 text-[10px] md:text-xs font-black uppercase tracking-[0.2em]">{section.subtitle}</p>}
        </div>
        <div className="flex gap-6 overflow-x-auto pb-8 hide-scrollbar px-4 -mx-4">
          {filteredBooks.map(book => (
            <div key={book.id} className="scale-100 origin-left">
              <BookCard book={book} isFavorite={favorites.includes(book.id)} onFavorite={toggleFavorite} progress={readingProgress.find((p: any) => p.bookId === book.id)?.percent} />
            </div>
          ))}
        </div>
      </section>
    );
  };

  const currentHero = activeBanners[currentBannerIdx];

  return (
    <div className="max-w-7xl mx-auto space-y-16 md:space-y-24">
      
      {/* HERO CAROUSEL */}
      <section className="relative h-[500px] md:h-[650px] overflow-hidden group shadow-2xl bg-[#050505] -mx-4 md:mx-0 md:rounded-[2.5rem] border-b border-zinc-900/50 md:border">
        {currentHero && (
          <div className="absolute inset-0">
            <img 
              key={`${currentHero.id}-img`}
              src={currentHero.imageUrl} 
              className="w-full h-full object-cover animate-hero-cinematic opacity-70 md:opacity-100 scale-110"
              alt="" 
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent flex flex-col justify-end p-8 md:p-20 text-center md:text-left">
              <div key={`${currentHero.id}-text`} className="max-w-3xl animate-hero-text-premium mx-auto md:mx-0">
                
                {currentHero.visualTag && (
                  <span className="text-red-500 font-black uppercase text-[10px] md:text-xs tracking-[0.3em] mb-3 md:mb-5 block flex items-center justify-center md:justify-start gap-2">
                     <Zap size={14} fill="currentColor"/> {currentHero.visualTag}
                  </span>
                )}

                <h1 className="text-4xl md:text-8xl font-serif font-black mb-4 md:mb-6 leading-[1.05] md:leading-[0.9] text-white drop-shadow-2xl">{currentHero.title}</h1>
                <p className="text-zinc-200 text-sm md:text-2xl mb-8 md:mb-10 line-clamp-3 max-w-xl font-medium italic opacity-90 leading-relaxed mx-auto md:mx-0">{currentHero.subtitle}</p>
                <button 
                  onClick={() => handleHeroAction(currentHero)}
                  className="w-full md:w-auto bg-white text-black px-12 py-4 md:py-5 rounded-xl md:rounded-2xl font-black text-sm md:text-xl hover:bg-zinc-200 transition-all shadow-2xl active:scale-95 flex items-center justify-center gap-3"
                >
                  {currentHero.ctaText}
                  {currentHero.actionType === 'link' && <ExternalLink size={18}/>}
                </button>
              </div>
            </div>
          </div>
        )}

        {activeBanners.length > 1 && (
          <div className="absolute bottom-6 md:bottom-12 right-1/2 translate-x-1/2 md:right-12 md:translate-x-0 flex items-center gap-2 md:gap-3">
             {activeBanners.map((_, i) => (
               <button 
                key={i}
                onClick={() => setCurrentBannerIdx(i)}
                className={`h-1 md:h-1.5 rounded-full transition-all duration-700 ${currentBannerIdx === i ? 'bg-red-600 w-8 md:w-12 shadow-[0_0_15px_rgba(220,38,38,0.5)]' : 'bg-zinc-700 w-2 md:w-3 opacity-50'}`}
               ></button>
             ))}
          </div>
        )}
      </section>

      {/* CURADORIA DINÂMICA (ORDEM CMS) */}
      <div className="space-y-16 md:space-y-24 px-4 md:px-0">
        {[...homeSections].sort((a,b) => a.order - b.order).map(section => renderSection(section))}
      </div>
    </div>
  );
}
