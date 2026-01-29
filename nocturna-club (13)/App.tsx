
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { HashRouter as Router, Routes, Route, Link, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { 
  Compass, Heart, Library, User, ShieldCheck, 
  Menu, X, Search, Bell, LogOut, ChevronLeft,
  LayoutDashboard, BookOpen, Users, PenTool, Palette, Settings, Zap, 
  ExternalLink, CheckCircle2, AlertCircle, Clock, Sparkles, TrendingUp, Flame, ChevronRight, Tag
} from 'lucide-react';
import { useStore } from './store';
import AuthView from './views/AuthView';
import ExploreView from './views/user/ExploreView';
import BookDetailView from './views/user/BookDetailView';
import ReaderView from './views/user/ReaderView';
import LibraryView from './views/user/LibraryView';
import FavoritesView from './views/user/FavoritesView';
import ProfileView from './views/user/ProfileView';
import DashboardView from './views/admin/DashboardView';
import CatalogView from './views/admin/CatalogView';
import IAWriterView from './views/admin/IAWriterView';
import IADesignerView from './views/admin/IADesignerView';
import CommunityView from './views/admin/CommunityView';
import BrandingView from './views/admin/BrandingView';
import IntegrationsView from './views/admin/IntegrationsView';
import { APP_NAME, ADMIN_NAME, EMOTIONS } from './constants';
import { BookCard } from './components/BookCard';

const SidebarLink = ({ to, icon: Icon, label, active, onClick }: any) => (
  <Link 
    to={to} 
    onClick={onClick}
    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
      active ? 'bg-zinc-800 text-white font-semibold' : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
    }`}
  >
    <Icon size={20} />
    <span>{label}</span>
  </Link>
);

const BottomNavLink = ({ to, icon: Icon, label, active }: any) => (
  <Link 
    to={to} 
    className={`flex flex-col items-center justify-center gap-1 flex-1 transition-all ${
      active ? 'text-red-500' : 'text-zinc-500 hover:text-zinc-300'
    }`}
  >
    <Icon size={24} className={active ? 'animate-pulse' : ''} />
    <span className="text-[10px] font-black uppercase tracking-tighter">{label}</span>
  </Link>
);

const DesktopSearchBar = ({ store }: any) => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { books } = store;

  // Fix: Imported useMemo from react to resolve the 'Cannot find name' error
  const results = useMemo(() => {
    if (!query.trim()) return { books: [], authors: [], tags: [] };
    const q = query.toLowerCase();
    
    const filteredBooks = books.filter((b: any) => b.title.toLowerCase().includes(q));
    const filteredAuthors = Array.from(new Set(books.filter((b: any) => b.author.toLowerCase().includes(q)).map((b: any) => b.author)));
    const filteredTags = Array.from(new Set(books.flatMap((b: any) => b.tags).filter((t: string) => t.toLowerCase().includes(q))));

    return { books: filteredBooks, authors: filteredAuthors, tags: filteredTags };
  }, [query, books]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="hidden md:block relative flex-1 max-w-xl mx-8" ref={dropdownRef}>
      <div className="relative group">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-red-500 transition-colors" size={18} />
        <input 
          type="text" 
          placeholder="Busque por livros, autores ou tropes..."
          className="w-full bg-zinc-900/50 border border-zinc-800 rounded-full py-2.5 pl-12 pr-4 text-sm text-white focus:border-red-900/50 outline-none transition-all placeholder:text-zinc-600"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setIsOpen(true); }}
          onFocus={() => setIsOpen(true)}
        />
      </div>

      {isOpen && (query.trim()) && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-[#121212] border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden z-[100] animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="max-h-[70vh] overflow-y-auto p-4 space-y-6">
            
            {results.books.length > 0 && (
              <div>
                <h3 className="text-[10px] font-black uppercase text-zinc-500 tracking-widest mb-3 px-2">Livros</h3>
                <div className="space-y-1">
                  {results.books.slice(0, 5).map((book: any) => (
                    <button 
                      key={book.id}
                      onClick={() => { navigate(`/book/${book.id}`); setIsOpen(false); setQuery(''); }}
                      className="w-full flex items-center gap-3 p-2 hover:bg-zinc-800 rounded-xl transition-colors text-left group"
                    >
                      <img src={book.coverUrl} className="w-10 h-14 object-cover rounded-lg shadow-md" />
                      <div>
                        <div className="text-sm font-bold text-white group-hover:text-red-500 transition-colors">{book.title}</div>
                        <div className="text-[10px] text-zinc-500 font-medium">{book.author}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {results.authors.length > 0 && (
              <div>
                <h3 className="text-[10px] font-black uppercase text-zinc-500 tracking-widest mb-3 px-2">Autores</h3>
                <div className="flex flex-wrap gap-2 px-2">
                  {results.authors.map((author: any) => (
                    <button 
                      key={author}
                      className="px-3 py-1.5 rounded-lg bg-zinc-800 text-zinc-300 text-[11px] font-bold hover:bg-red-600 hover:text-white transition-all"
                    >
                      {author}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {results.tags.length > 0 && (
              <div>
                <h3 className="text-[10px] font-black uppercase text-zinc-500 tracking-widest mb-3 px-2">Tropes & Tags</h3>
                <div className="flex flex-wrap gap-2 px-2">
                  {results.tags.map((tag: any) => (
                    <button 
                      key={tag}
                      className="px-3 py-1.5 rounded-lg border border-zinc-800 text-zinc-500 text-[10px] font-black uppercase tracking-widest hover:border-red-600 hover:text-red-500 transition-all flex items-center gap-1.5"
                    >
                      <Tag size={10} /> {tag}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {results.books.length === 0 && results.authors.length === 0 && results.tags.length === 0 && (
              <div className="py-10 text-center space-y-2">
                <AlertCircle className="mx-auto text-zinc-800" size={32} />
                <p className="text-zinc-500 text-xs font-medium italic">Nenhum resultado encontrado.</p>
                <p className="text-[10px] text-zinc-600 uppercase font-black">Tente outra palavra ou explore uma categoria.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const SearchOverlay = ({ isOpen, onClose, store }: any) => {
  const navigate = useNavigate();
  const { books, favorites, toggleFavorite, readingProgress } = store;
  
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[120] bg-[#0a0a0a]/95 backdrop-blur-2xl animate-in fade-in duration-300 overflow-y-auto pt-24 px-6 md:px-10 pb-20">
      <div className="max-w-5xl mx-auto space-y-16">
        <button 
          onClick={onClose}
          className="fixed top-6 right-6 p-3 bg-zinc-900 hover:bg-zinc-800 rounded-full text-zinc-400 hover:text-white transition-all z-[130] shadow-2xl"
        >
          <X size={24} />
        </button>

        <section className="space-y-6">
          <h3 className="text-xs font-black uppercase text-zinc-500 tracking-[0.2em]">Explore seus Instintos</h3>
          <div className="flex flex-wrap gap-2 md:gap-3">
            {['Dark Romance', 'Obsessão', 'Psicológico', 'Máfia', 'Suspense', 'Stalker', 'Age Gap', 'Proibido'].map(genre => (
              <button 
                key={genre}
                className="px-4 py-2.5 md:px-6 rounded-full bg-zinc-900/50 border border-zinc-800 text-zinc-300 text-xs md:text-sm font-bold hover:bg-red-600 hover:border-red-600 hover:text-white transition-all"
              >
                {genre}
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-6">
          <h3 className="text-xs font-black uppercase text-zinc-500 tracking-[0.2em] flex items-center gap-2">
            <TrendingUp size={14} /> Sua Próxima Obsessão
          </h3>
          <div className="flex gap-4 md:gap-6 overflow-x-auto pb-4 hide-scrollbar">
            {books.slice(0, 6).map((book: any) => (
              <div key={book.id} className="scale-90 md:scale-100 origin-left">
                <BookCard 
                  book={book} 
                  isFavorite={favorites.includes(book.id)}
                  onFavorite={toggleFavorite}
                  progress={readingProgress.find((p: any) => p.bookId === book.id)?.percent}
                />
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

const UserLayout = ({ children, store }: any) => {
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const mainScrollRef = useRef<HTMLElement>(null);

  // Efeito global de IntersectionObserver para scroll reveal
  useEffect(() => {
    const observerOptions = {
      root: null, // viewport
      rootMargin: '0px',
      threshold: 0.1 // aciona quando 10% do elemento está visível
    };

    const handleIntersect = (entries: IntersectionObserverEntry[]) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
        }
      });
    };

    const observer = new IntersectionObserver(handleIntersect, observerOptions);
    
    const timeoutId = setTimeout(() => {
      const revealElements = document.querySelectorAll('.reveal');
      revealElements.forEach(el => observer.observe(el));
    }, 100);

    return () => {
      observer.disconnect();
      clearTimeout(timeoutId);
    };
  }, [location.pathname]);

  useEffect(() => {
    if (mainScrollRef.current) {
      mainScrollRef.current.scrollTop = 0;
    }
  }, [location.pathname]);

  if (!store.currentUser) return <Navigate to="/login" replace />;

  return (
    <div className="flex h-screen bg-[#0a0a0a] text-zinc-100 overflow-hidden flex-col md:flex-row">
      <SearchOverlay isOpen={isSearchFocused} onClose={() => setIsSearchFocused(false)} store={store} />

      {/* Sidebar Desktop */}
      <aside className="hidden md:flex flex-col w-64 border-r border-zinc-900 p-6">
        <div className="mb-10">
          <h1 className="text-2xl font-black tracking-tighter text-red-600 font-serif">{APP_NAME}</h1>
        </div>
        <nav className="flex-1 space-y-2">
          <SidebarLink to="/" icon={Compass} label="Explorar" active={location.pathname === '/'} />
          <SidebarLink to="/favorites" icon={Heart} label="Favoritos" active={location.pathname === '/favorites'} />
          <SidebarLink to="/library" icon={Library} label="Biblioteca" active={location.pathname === '/library'} />
          <SidebarLink to="/profile" icon={User} label="Meu Perfil" active={location.pathname === '/profile'} />
        </nav>
        <div className="mt-auto pt-6 border-t border-zinc-900 space-y-4">
          {store.isAdmin && (
            <button 
              onClick={() => navigate('/admin')}
              className="flex items-center gap-2 text-xs text-zinc-500 hover:text-red-500 transition-colors"
            >
              <ShieldCheck size={14} />
              Acesso Curadoria
            </button>
          )}
          <button 
            onClick={() => { store.logout(); navigate('/login'); }}
            className="flex items-center gap-2 text-xs text-zinc-600 hover:text-white transition-colors"
          >
            <LogOut size={14} />
            Sair da conta
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative mobile-h-screen">
        <header className="h-16 flex items-center justify-between px-6 border-b border-zinc-900 sticky top-0 bg-[#0a0a0a]/80 backdrop-blur-md z-[60]">
          <div className="flex items-center gap-4">
             <h1 className="text-lg md:text-xl font-black tracking-[0.1em] text-red-600 font-serif md:hidden mobile-logo uppercase">{APP_NAME}</h1>
          </div>

          <DesktopSearchBar store={store} />

          <div className="flex items-center gap-4">
            <button onClick={() => setIsSearchFocused(true)} className="p-2 text-zinc-400 hover:text-white md:hidden">
              <Search size={20} />
            </button>
            <button className="p-2 text-zinc-400 hover:text-white transition-colors relative">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-600 rounded-full border border-[#0a0a0a]"></span>
            </button>
            <div 
              onClick={() => navigate('/profile')}
              className="w-8 h-8 rounded-full bg-gradient-to-br from-red-600 to-purple-800 cursor-pointer border border-zinc-800 overflow-hidden"
            >
              {store.currentUser?.avatarUrl && <img src={store.currentUser.avatarUrl} className="w-full h-full object-cover" />}
            </div>
          </div>
        </header>

        <section ref={mainScrollRef} className="flex-1 overflow-y-auto overflow-x-hidden p-4 md:p-10 pb-24 md:pb-20">
          {children}
        </section>

        {/* Bottom Nav Mobile */}
        <nav className="fixed bottom-0 inset-x-0 h-16 md:hidden bg-[#0a0a0a]/95 backdrop-blur-xl border-t border-zinc-900 flex items-center px-2 z-[90] shadow-[0_-10px_30px_rgba(0,0,0,0.5)] mobile-safe-bottom">
          <BottomNavLink to="/" icon={Compass} label="Explorar" active={location.pathname === '/'} />
          <BottomNavLink to="/favorites" icon={Heart} label="Salvos" active={location.pathname === '/favorites'} />
          <BottomNavLink to="/library" icon={Library} label="Biblioteca" active={location.pathname === '/library'} />
          <BottomNavLink to="/profile" icon={User} label="Perfil" active={location.pathname === '/profile'} />
        </nav>
      </main>
    </div>
  );
};

const AdminLayout = ({ children, store }: any) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  if (!store.currentUser) return <Navigate to="/login" replace />;
  if (!store.isAdmin) return <Navigate to="/" replace />;

  const adminRoutes = [
    { to: "/admin", icon: LayoutDashboard, label: "Métricas" },
    { to: "/admin/catalog", icon: BookOpen, label: "Obras" },
    { to: "/admin/community", icon: Users, label: "Usuárias" },
    { to: "/admin/writer", icon: PenTool, label: "Escritor IA" },
    { to: "/admin/designer", icon: Palette, label: "Designer IA" },
    { to: "/admin/branding", icon: Settings, label: "Branding & UX" },
    { to: "/admin/integrations", icon: Zap, label: "Integrações" },
  ];

  return (
    <div className="flex h-screen bg-[#050505] text-zinc-100 overflow-hidden">
      {/* Admin Sidebar Desktop */}
      <aside className="hidden lg:flex flex-col w-64 border-r border-zinc-900 p-6 bg-black/40">
        <div className="mb-10 flex flex-col gap-1">
          <h1 className="text-lg font-black tracking-tighter text-zinc-100">{ADMIN_NAME}</h1>
          <span className="text-[10px] uppercase tracking-widest text-red-500 font-bold">Master Control</span>
        </div>
        <nav className="flex-1 space-y-1">
          {adminRoutes.map(route => (
            <SidebarLink key={route.to} to={route.to} icon={route.icon} label={route.label} active={location.pathname === route.to} />
          ))}
        </nav>
        <div className="mt-auto pt-6 border-t border-zinc-900 space-y-4">
          <SidebarLink to="/" icon={Compass} label="Voltar ao App" />
          <button 
            onClick={() => { store.logout(); navigate('/login'); }}
            className="flex items-center gap-3 px-4 py-3 text-sm text-zinc-600 hover:text-red-500 transition-all w-full text-left"
          >
            <LogOut size={18} />
            <span>Encerrar Sessão</span>
          </button>
        </div>
      </aside>

      {/* Admin Mobile Menu Fullscreen Drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-[150] lg:hidden bg-[#050505] animate-in fade-in slide-in-from-left duration-300">
          <div className="flex flex-col h-full p-6 pb-20 overflow-y-auto">
            <div className="flex justify-between items-center mb-10 shrink-0">
              <div className="flex flex-col">
                <h1 className="text-xl font-black text-white font-serif tracking-tighter">{ADMIN_NAME}</h1>
                <span className="text-[10px] font-bold uppercase text-red-500 tracking-widest">Painel Administrativo</span>
              </div>
              <button onClick={() => setIsMobileMenuOpen(false)} className="p-3 bg-zinc-900 rounded-2xl text-white">
                <X size={24} />
              </button>
            </div>
            
            <nav className="flex flex-col gap-3">
              {adminRoutes.map(route => (
                <Link 
                  key={route.to} 
                  to={route.to} 
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center justify-between p-5 rounded-2xl border transition-all ${
                    location.pathname === route.to 
                      ? 'bg-zinc-800 border-zinc-700 text-white shadow-lg shadow-black/20' 
                      : 'bg-zinc-900/50 border-zinc-800 text-zinc-400 hover:bg-zinc-900 hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-2.5 rounded-xl ${location.pathname === route.to ? 'bg-red-600 text-white' : 'bg-zinc-800 text-zinc-500'}`}>
                      <route.icon size={20} />
                    </div>
                    <span className="font-bold text-sm tracking-tight">{route.label}</span>
                  </div>
                  <ChevronRight size={18} className={location.pathname === route.to ? 'text-white' : 'text-zinc-700'} />
                </Link>
              ))}
            </nav>

            <div className="mt-12 space-y-4 pt-10 border-t border-zinc-900 shrink-0">
              <button 
                onClick={() => { setIsMobileMenuOpen(false); navigate('/'); }}
                className="w-full flex items-center justify-center gap-3 p-5 bg-zinc-900 text-zinc-300 rounded-2xl font-black text-sm uppercase tracking-widest"
              >
                <Compass size={20} /> Voltar ao App
              </button>
              <button 
                onClick={() => { store.logout(); navigate('/login'); }}
                className="w-full flex items-center justify-center gap-3 p-5 bg-red-950/20 text-red-500 border border-red-900/30 rounded-2xl font-black text-sm uppercase tracking-widest"
              >
                <LogOut size={20} /> Sair da conta
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Admin Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative mobile-h-screen">
        <header className="h-16 flex items-center justify-between px-6 border-b border-zinc-900 sticky top-0 bg-black/60 backdrop-blur-md z-[100]">
          <div className="flex items-center gap-4">
             <button 
               onClick={() => setIsMobileMenuOpen(true)} 
               className="lg:hidden p-3 bg-zinc-900 rounded-2xl text-white shadow-lg active:scale-95 transition-all"
               aria-label="Abrir Menu Administrativo"
             >
               <Menu size={22} />
             </button>
             
             <button onClick={() => navigate(-1)} className="hidden md:flex p-2 hover:bg-zinc-900 rounded-full transition-colors">
               <ChevronLeft size={20} />
             </button>
             
             <div className="hidden md:flex text-xs text-zinc-500 items-center gap-2">
                <span>Nocturna</span> / 
                <span className="text-white capitalize font-bold tracking-tight">
                  {adminRoutes.find(r => r.to === location.pathname)?.label || 'Dashboard'}
                </span>
             </div>
             
             <div className="md:hidden flex flex-col">
                <span className="text-[9px] font-black text-zinc-500 uppercase tracking-widest leading-none">Admin</span>
                <span className="text-sm font-bold text-white tracking-tight leading-tight">
                   {adminRoutes.find(r => r.to === location.pathname)?.label || 'Métricas'}
                </span>
             </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 bg-red-950/30 text-red-500 px-3 py-1 rounded-full border border-red-900/50 text-[10px] font-bold uppercase tracking-wider">
               <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse"></div>
               Sincronizado
            </div>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-zinc-800 to-zinc-900 border border-zinc-700 flex items-center justify-center font-black text-xs uppercase text-zinc-100">
              {store.currentUser?.name.substring(0,2)}
            </div>
          </div>
        </header>

        <section className="flex-1 overflow-y-auto p-4 md:p-10 pb-20 overscroll-contain">
          {children}
        </section>
      </main>
    </div>
  );
};

export default function App() {
  const store = useStore();

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<AuthView store={store} />} />
        <Route path="/" element={<UserLayout store={store}><ExploreView store={store} /></UserLayout>} />
        <Route path="/book/:id" element={<UserLayout store={store}><BookDetailView store={store} /></UserLayout>} />
        <Route path="/read/:bookId/:chapterId" element={<ReaderView store={store} />} />
        <Route path="/library" element={<UserLayout store={store}><LibraryView store={store} /></UserLayout>} />
        <Route path="/favorites" element={<UserLayout store={store}><FavoritesView store={store} /></UserLayout>} />
        <Route path="/profile" element={<UserLayout store={store}><ProfileView store={store} /></UserLayout>} />
        
        <Route path="/admin" element={<AdminLayout store={store}><DashboardView store={store} /></AdminLayout>} />
        <Route path="/admin/catalog" element={<AdminLayout store={store}><CatalogView store={store} /></AdminLayout>} />
        <Route path="/admin/community" element={<AdminLayout store={store}><CommunityView store={store} /></AdminLayout>} />
        <Route path="/admin/writer" element={<AdminLayout store={store}><IAWriterView store={store} /></AdminLayout>} />
        <Route path="/admin/designer" element={<AdminLayout store={store}><IADesignerView store={store} /></AdminLayout>} />
        <Route path="/admin/branding" element={<AdminLayout store={store}><BrandingView store={store} /></AdminLayout>} />
        <Route path="/admin/integrations" element={<AdminLayout store={store}><IntegrationsView store={store} /></AdminLayout>} />

        <Route path="*" element={<Navigate to={store.currentUser ? "/" : "/login"} replace />} />
      </Routes>
    </Router>
  );
}
