
import React, { useState, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Search, Filter, Plus, Edit2, Trash2, Eye, MoreVertical, 
  CheckCircle2, Clock, AlertTriangle, FileUp, X, ChevronLeft,
  Save, Globe, Lock, ArrowUp, ArrowDown, Book as BookIcon
} from 'lucide-react';
import { WorkStatus, Intensity, Book } from '../../types';

export default function CatalogView({ store }: any) {
  const { books, setBooks, addBook, updateBook, addChapter } = store;
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // State for View Management
  const [viewMode, setViewMode] = useState<'list' | 'form'>('list');
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<Book>>({
    title: '',
    subtitle: '',
    author: '',
    synopsis: '',
    coverUrl: '',
    intensity: Intensity.MEDIO,
    tags: [],
    status: WorkStatus.DRAFT,
    triggerWarnings: [],
    isOriginal: true,
    isNew: true,
    isPopular: false,
    totalChapters: 0,
    wordCount: 0
  });

  // Novos estados para gerenciamento manual de capítulos
  const [tempChapters, setTempChapters] = useState<{ title: string; content: string }[]>([]);

  // State for Filtering & Sorting
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    status: 'all',
    intensity: 'all',
    visibility: 'all'
  });
  const [sortBy, setSortBy] = useState('recent');

  // --- Logic: Filtering & Sorting ---
  const filteredBooks = useMemo(() => {
    let result = books.filter((b: Book) => {
      const matchesSearch = b.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            b.author.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filters.status === 'all' || b.status === filters.status;
      const matchesIntensity = filters.intensity === 'all' || b.intensity === filters.intensity;
      return matchesSearch && matchesStatus && matchesIntensity;
    });

    if (sortBy === 'recent') {
       return [...result].reverse();
    }
    if (sortBy === 'az') {
      return [...result].sort((a, b) => a.title.localeCompare(b.title));
    }
    if (sortBy === 'popular') {
      return [...result].sort((a, b) => (b.isPopular ? 1 : 0) - (a.isPopular ? 1 : 0));
    }
    return result;
  }, [books, searchTerm, filters, sortBy]);

  // --- Actions ---
  const handleEdit = (book: Book) => {
    setFormData(book);
    setIsEditing(true);
    setViewMode('form');
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir esta obra permanentemente?')) {
      setBooks(books.filter((b: Book) => b.id !== id));
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, coverUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddChapter = () => {
    setTempChapters([...tempChapters, { title: '', content: '' }]);
  };

  const handleUpdateChapter = (index: number, field: 'title' | 'content', value: string) => {
    const updated = [...tempChapters];
    updated[index][field] = value;
    setTempChapters(updated);
  };

  const handleRemoveChapter = (index: number) => {
    setTempChapters(tempChapters.filter((_, i) => i !== index));
  };

  const handleMoveChapter = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index > 0) {
      const updated = [...tempChapters];
      [updated[index], updated[index - 1]] = [updated[index - 1], updated[index]];
      setTempChapters(updated);
    } else if (direction === 'down' && index < tempChapters.length - 1) {
      const updated = [...tempChapters];
      [updated[index], updated[index + 1]] = [updated[index + 1], updated[index]];
      setTempChapters(updated);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Cálculo de palavras total dos capítulos manuais
    const totalWords = tempChapters.reduce((acc, ch) => acc + (ch.content.trim().split(/\s+/).filter(Boolean).length), 0);
    
    const bookData = {
      ...formData,
      totalChapters: tempChapters.length || formData.totalChapters || 0,
      wordCount: totalWords || formData.wordCount || 0
    };

    let savedBookId = formData.id || '';

    if (isEditing) {
      updateBook(bookData as Book);
    } else {
      const newBook = {
        ...bookData,
        id: Math.random().toString(36).substr(2, 9),
      } as Book;
      savedBookId = newBook.id;
      addBook(newBook);
    }

    // Adiciona capítulos à store se houver capítulos temporários criados manualmente
    if (tempChapters.length > 0) {
      tempChapters.forEach((ch, idx) => {
        addChapter({
          id: Math.random().toString(36).substr(2, 9),
          bookId: savedBookId,
          title: ch.title,
          content: ch.content,
          isReviewed: true,
          order: idx + 1
        });
      });
    }

    setViewMode('list');
    setIsEditing(false);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      title: '', subtitle: '', author: '', synopsis: '', coverUrl: '',
      intensity: Intensity.MEDIO, tags: [], status: WorkStatus.DRAFT,
      triggerWarnings: [], isOriginal: true, isNew: true, isPopular: false,
      totalChapters: 0, wordCount: 0
    });
    setTempChapters([]);
  };

  const getStatusBadge = (status: WorkStatus, compact = false) => {
    const commonClasses = "flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest";
    switch (status) {
      case WorkStatus.PUBLISHED: 
        return <span className={`${commonClasses} text-emerald-500 bg-emerald-950/20 border border-emerald-900/30`}><CheckCircle2 size={12} /> {compact ? '' : 'Publicado'}</span>;
      case WorkStatus.DRAFT: 
        return <span className={`${commonClasses} text-yellow-500 bg-yellow-950/20 border border-yellow-900/30`}><Clock size={12} /> {compact ? '' : 'Rascunho'}</span>;
      default: 
        return <span className={`${commonClasses} text-zinc-500 bg-zinc-950/20 border border-zinc-800`}>{compact ? 'Arq' : 'Arquivado'}</span>;
    }
  };

  const getIntensityColor = (intensity: Intensity) => {
    switch (intensity) {
      case Intensity.EXTREMO: return 'text-red-600';
      case Intensity.PESADO: return 'text-orange-600';
      case Intensity.MEDIO: return 'text-yellow-600';
      default: return 'text-emerald-600';
    }
  };

  // --- View: Manual Upload Form ---
  if (viewMode === 'form') {
    return (
      <div className="max-w-4xl mx-auto pb-40 animate-in fade-in slide-in-from-bottom-4 duration-500 px-2 md:px-0">
        <header className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-6">
          <div className="flex items-center gap-4">
            <button onClick={() => setViewMode('list')} className="p-3 bg-zinc-900 rounded-2xl hover:bg-zinc-800 transition-colors">
              <ChevronLeft size={24} />
            </button>
            <div>
              <h1 className="text-2xl md:text-3xl font-black tracking-tight">{isEditing ? 'Editar Obra' : 'Nova Obra'}</h1>
              <p className="text-zinc-500 text-xs md:text-sm">Upload manual de conteúdo e metadados.</p>
            </div>
          </div>
          <div className="flex items-center gap-2 md:gap-3 w-full md:w-auto">
             <button onClick={() => setViewMode('list')} className="flex-1 md:flex-none px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest text-zinc-500 bg-zinc-900/50 hover:text-white transition-colors">Sair</button>
             <button onClick={handleSave} className="flex-[2] md:flex-none bg-red-600 text-white px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-red-900/20 hover:bg-red-700 transition-all">
               <Save size={18} /> {isEditing ? 'Salvar' : 'Publicar'}
             </button>
          </div>
        </header>

        <form onSubmit={handleSave} className="space-y-8 md:space-y-12">
          {/* Section: Basic Info */}
          <div className="bg-zinc-900/30 border border-zinc-800 rounded-3xl p-6 md:p-8 space-y-6">
            <h3 className="text-xs font-black uppercase text-red-500 tracking-widest flex items-center gap-2">Informações Básicas</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Título</label>
                  <input 
                    type="text" required 
                    value={formData.title} 
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    placeholder="Título da obra"
                    className="w-full bg-black border border-zinc-800 rounded-2xl p-4 text-sm outline-none focus:border-red-600 transition-all" 
                  />
               </div>
               <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Autor</label>
                  <input 
                    type="text" required 
                    value={formData.author} 
                    onChange={(e) => setFormData({...formData, author: e.target.value})}
                    placeholder="Pseudônimo"
                    className="w-full bg-black border border-zinc-800 rounded-2xl p-4 text-sm outline-none focus:border-red-600 transition-all" 
                  />
               </div>
               <div className="md:col-span-2 space-y-2">
                  <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Sinopse</label>
                  <textarea 
                    rows={4} required
                    value={formData.synopsis} 
                    onChange={(e) => setFormData({...formData, synopsis: e.target.value})}
                    placeholder="Sinopse impactante..."
                    className="w-full bg-black border border-zinc-800 rounded-2xl p-4 text-sm outline-none focus:border-red-600 transition-all resize-none font-medium" 
                  />
               </div>
               <div className="md:col-span-2 space-y-2">
                  <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Capa</label>
                  <div className="flex flex-col sm:flex-row gap-6 items-center sm:items-start">
                    <div 
                      onClick={() => fileInputRef.current?.click()}
                      className="w-32 h-44 rounded-2xl bg-black border border-dashed border-zinc-800 flex items-center justify-center shrink-0 overflow-hidden cursor-pointer hover:border-red-600 transition-colors group"
                    >
                       {formData.coverUrl ? (
                         <img src={formData.coverUrl} className="w-full h-full object-cover" alt="Preview" />
                       ) : (
                         <div className="flex flex-col items-center gap-2 text-zinc-700 group-hover:text-red-500">
                           <FileUp size={24} />
                           <span className="text-[8px] font-bold uppercase tracking-widest">Upload</span>
                         </div>
                       )}
                    </div>
                    <div className="flex-1 space-y-4 py-2 text-center sm:text-left">
                       <p className="text-[10px] text-zinc-600 font-medium">Proporção 3:4 sugerida. Formatos: JPG, PNG, WEBP.</p>
                       <input 
                         type="file" 
                         accept="image/*"
                         className="hidden" 
                         ref={fileInputRef}
                         onChange={handleImageUpload}
                       />
                       <button 
                         type="button" 
                         onClick={() => fileInputRef.current?.click()}
                         className="bg-zinc-800 text-white text-xs font-black uppercase tracking-widest py-3 px-6 rounded-xl border border-zinc-700 hover:bg-zinc-700 transition-colors"
                       >
                         Selecionar Capa
                       </button>
                    </div>
                  </div>
               </div>
            </div>
          </div>

          {/* Section: Conteúdo da Obra (Capítulos Manuais) */}
          <div className="bg-zinc-900/30 border border-zinc-800 rounded-3xl p-6 md:p-8 space-y-6 md:space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h3 className="text-xs font-black uppercase text-zinc-100 tracking-widest flex items-center gap-2">
                <BookIcon size={16} className="text-red-600" /> Conteúdo
              </h3>
              <button 
                type="button"
                onClick={handleAddChapter}
                className="w-full sm:w-auto bg-red-600/10 text-red-500 border border-red-900/30 px-5 py-3 rounded-2xl text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-red-600/20 transition-all"
              >
                <Plus size={16} /> Novo Capítulo
              </button>
            </div>

            <div className="space-y-4 md:space-y-6">
               {tempChapters.length > 0 ? tempChapters.map((ch, idx) => (
                 <div key={idx} className="bg-black/40 border border-zinc-800 rounded-2xl overflow-hidden animate-in slide-in-from-right-4 duration-300">
                    <div className="p-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/20">
                       <div className="flex items-center gap-4 flex-1">
                          <span className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center font-black text-xs text-zinc-500">
                            {idx + 1}
                          </span>
                          <input 
                             type="text"
                             value={ch.title}
                             onChange={(e) => handleUpdateChapter(idx, 'title', e.target.value)}
                             placeholder="Título do capítulo"
                             className="bg-transparent border-b border-transparent focus:border-red-600 outline-none font-bold text-white text-sm flex-1 transition-all"
                          />
                       </div>
                       <div className="flex items-center gap-1 md:gap-2">
                          <button type="button" onClick={() => handleMoveChapter(idx, 'up')} className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-500 hover:text-white" disabled={idx === 0}><ArrowUp size={16} /></button>
                          <button type="button" onClick={() => handleMoveChapter(idx, 'down')} className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-500 hover:text-white" disabled={idx === tempChapters.length - 1}><ArrowDown size={16} /></button>
                          <button type="button" onClick={() => handleRemoveChapter(idx)} className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-500 hover:text-red-500"><Trash2 size={16} /></button>
                       </div>
                    </div>
                    <div className="p-4 md:p-6">
                       <textarea 
                          rows={8}
                          value={ch.content}
                          onChange={(e) => handleUpdateChapter(idx, 'content', e.target.value)}
                          placeholder="Texto do capítulo..."
                          className="w-full bg-transparent border border-zinc-800 rounded-2xl p-4 outline-none focus:border-red-900/50 transition-all resize-none font-serif text-sm md:text-base text-zinc-300 italic"
                       />
                    </div>
                 </div>
               )) : (
                 <div className="py-16 md:py-20 border-2 border-dashed border-zinc-900 rounded-3xl flex flex-col items-center justify-center text-center px-10">
                    <BookIcon size={40} className="text-zinc-800 mb-4 opacity-20" />
                    <p className="text-zinc-500 text-sm font-medium italic">Nenhum capítulo adicionado. Comece clicando no botão acima.</p>
                 </div>
               )}
            </div>
          </div>

          {/* Section: Classification */}
          <div className="bg-zinc-900/30 border border-zinc-800 rounded-3xl p-6 md:p-8 space-y-6">
            <h3 className="text-xs font-black uppercase text-purple-500 tracking-widest">Classificação</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Intensidade</label>
                  <select 
                    value={formData.intensity}
                    onChange={(e) => setFormData({...formData, intensity: e.target.value as Intensity})}
                    className="w-full bg-black border border-zinc-800 rounded-2xl p-4 text-sm outline-none focus:border-red-600 appearance-none"
                  >
                    <option value={Intensity.LEVE}>Leve</option>
                    <option value={Intensity.MEDIO}>Médio</option>
                    <option value={Intensity.PESADO}>Pesado</option>
                    <option value={Intensity.EXTREMO}>Extremo</option>
                  </select>
               </div>
               <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Tags (Vírgula)</label>
                  <input 
                    type="text" 
                    value={formData.tags?.join(', ')} 
                    onChange={(e) => setFormData({...formData, tags: e.target.value.split(',').map(t => t.trim())})}
                    placeholder="Tag1, Tag2..."
                    className="w-full bg-black border border-zinc-800 rounded-2xl p-4 text-sm outline-none focus:border-red-600 transition-all" 
                  />
               </div>
            </div>
          </div>
        </form>
      </div>
    );
  }

  // --- View: List (Default) ---
  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500 px-1 md:px-0">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight mb-1">Acervo Literário</h1>
          <p className="text-zinc-500 text-xs md:text-sm">Gestão completa de títulos e publicações.</p>
        </div>
        
        <div className="flex items-center gap-2 md:gap-3 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
          <button 
            onClick={() => { resetForm(); setIsEditing(false); setViewMode('form'); }}
            className="shrink-0 bg-zinc-900 border border-zinc-800 text-white px-5 py-3 rounded-2xl font-black text-[10px] md:text-xs uppercase tracking-widest flex items-center gap-2 hover:bg-zinc-800 transition-all"
          >
            <FileUp size={18} /> Upload
          </button>
          <button 
            onClick={() => navigate('/admin/writer')}
            className="shrink-0 flex-1 md:flex-none bg-red-600 text-white px-6 py-3 rounded-2xl font-black text-[10px] md:text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-red-700 transition-all shadow-lg shadow-red-900/20"
          >
            <Plus size={18} /> Nova Obra IA
          </button>
        </div>
      </div>

      <div className="bg-zinc-900/30 border border-zinc-800 rounded-3xl p-4 md:p-6 relative">
        {/* Table Filters Top Bar */}
        <div className="flex flex-col lg:flex-row items-center gap-4 mb-6">
           <div className="flex-1 relative w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600" size={18} />
              <input 
                type="text" 
                placeholder="Pesquisar obras..." 
                className="w-full bg-black border border-zinc-800 rounded-2xl py-3 pl-12 pr-4 text-sm focus:border-red-900/50 outline-none transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && <button onClick={() => setSearchTerm('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"><X size={14}/></button>}
           </div>
           <div className="flex items-center gap-2 w-full lg:w-auto overflow-x-auto pb-2 lg:pb-0">
              <button 
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border shrink-0 ${showFilters ? 'bg-red-950/20 border-red-900/50 text-red-500' : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-800'}`}
              >
                 <Filter size={16} /> Filtros
              </button>
              <select 
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-zinc-900 border border-zinc-800 px-5 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest outline-none text-zinc-300 shrink-0 appearance-none min-w-[140px]"
              >
                 <option value="recent">Recentes</option>
                 <option value="popular">Populares</option>
                 <option value="az">Ordem A-Z</option>
              </select>
           </div>
        </div>

        {/* Expanded Filters Panel */}
        {showFilters && (
          <div className="mb-8 p-6 bg-black/40 border border-zinc-800 rounded-3xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-in slide-in-from-top-2 duration-300">
             <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest px-1">Status</label>
                <select 
                  value={filters.status}
                  onChange={(e) => setFilters({...filters, status: e.target.value})}
                  className="w-full bg-zinc-900 border border-zinc-800 p-3 rounded-xl text-xs outline-none"
                >
                   <option value="all">Todos</option>
                   <option value={WorkStatus.PUBLISHED}>Publicados</option>
                   <option value={WorkStatus.DRAFT}>Rascunhos</option>
                   <option value={WorkStatus.ARCHIVED}>Arquivados</option>
                </select>
             </div>
             <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest px-1">Intensidade</label>
                <select 
                  value={filters.intensity}
                  onChange={(e) => setFilters({...filters, intensity: e.target.value})}
                  className="w-full bg-zinc-900 border border-zinc-800 p-3 rounded-xl text-xs outline-none"
                >
                   <option value="all">Todas</option>
                   <option value={Intensity.LEVE}>Leve</option>
                   <option value={Intensity.MEDIO}>Médio</option>
                   <option value={Intensity.PESADO}>Pesado</option>
                   <option value={Intensity.EXTREMO}>Extremo</option>
                </select>
             </div>
             <div className="flex items-end">
                <button 
                  onClick={() => setFilters({status: 'all', intensity: 'all', visibility: 'all'})}
                  className="w-full py-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-xl text-xs font-black uppercase tracking-widest transition-all"
                >
                   Limpar
                </button>
             </div>
          </div>
        )}

        {/* Mobile-Friendly Grid List (Shown on mobile) */}
        <div className="md:hidden space-y-4">
           {filteredBooks.length > 0 ? filteredBooks.map((book: Book) => (
             <div key={book.id} className="bg-black/40 border border-zinc-800 rounded-2xl p-4 flex flex-col gap-4 animate-in fade-in duration-300">
                <div className="flex items-center gap-4">
                   <div className="w-16 h-20 rounded-xl overflow-hidden shrink-0 border border-zinc-800 bg-zinc-900 shadow-lg">
                      {book.coverUrl ? <img src={book.coverUrl} className="w-full h-full object-cover" alt="" /> : <div className="flex items-center justify-center h-full"><BookIcon className="text-zinc-800" /></div>}
                   </div>
                   <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-white truncate text-base">{book.title}</h4>
                      <p className="text-xs text-zinc-500 truncate mb-2">{book.author}</p>
                      <div className="flex flex-wrap gap-2">
                         {getStatusBadge(book.status, true)}
                         <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-md bg-zinc-900 border border-zinc-800 ${getIntensityColor(book.intensity)}`}>
                           {book.intensity}
                         </span>
                      </div>
                   </div>
                </div>
                
                <div className="flex items-center justify-between pt-3 border-t border-zinc-800/50">
                   <div className="text-[9px] font-black uppercase text-zinc-600 tracking-widest">
                      {book.totalChapters} CAPS • {Math.round(book.wordCount/1000)}k PALAVRAS
                   </div>
                   <div className="flex items-center gap-2">
                      <button 
                         onClick={() => navigate(`/book/${book.id}`)}
                         className="p-3 bg-zinc-900 rounded-xl text-zinc-400 active:scale-95 transition-all"
                      >
                         <Eye size={16} />
                      </button>
                      <button 
                         onClick={() => handleEdit(book)}
                         className="p-3 bg-zinc-900 rounded-xl text-zinc-400 active:scale-95 transition-all"
                      >
                         <Edit2 size={16} />
                      </button>
                      <button 
                         onClick={() => handleDelete(book.id)}
                         className="p-3 bg-red-950/20 rounded-xl text-red-500 active:scale-95 transition-all"
                      >
                         <Trash2 size={16} />
                      </button>
                   </div>
                </div>
             </div>
           )) : (
              <div className="py-20 text-center text-zinc-600 italic text-sm">Nenhuma obra encontrada.</div>
           )}
        </div>

        {/* Desktop Table (Hidden on mobile) */}
        <div className="hidden md:block overflow-x-auto min-h-[400px]">
           <table className="w-full text-left">
              <thead className="border-b border-zinc-800">
                 <tr>
                    <th className="pb-4 text-[10px] font-black uppercase text-zinc-600 tracking-widest px-4">Obra</th>
                    <th className="pb-4 text-[10px] font-black uppercase text-zinc-600 tracking-widest px-4">Autor</th>
                    <th className="pb-4 text-[10px] font-black uppercase text-zinc-600 tracking-widest px-4">Intensidade</th>
                    <th className="pb-4 text-[10px] font-black uppercase text-zinc-600 tracking-widest px-4">Status</th>
                    <th className="pb-4 text-[10px] font-black uppercase text-zinc-600 tracking-widest px-4 text-right">Ações</th>
                 </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/50">
                 {filteredBooks.map((book: Book) => (
                   <tr key={book.id} className="group hover:bg-zinc-800/20 transition-all">
                      <td className="py-4 px-4">
                         <div className="flex items-center gap-4">
                            <div className="w-12 h-16 rounded-md overflow-hidden shrink-0 border border-zinc-800 bg-zinc-900 flex items-center justify-center">
                               {book.coverUrl ? (
                                 <img src={book.coverUrl} className="w-full h-full object-cover" alt="" />
                               ) : (
                                 <FileUp size={16} className="text-zinc-700" />
                               )}
                            </div>
                            <div>
                               <div className="font-bold text-zinc-100 group-hover:text-red-500 transition-colors leading-tight">{book.title}</div>
                               <div className="text-[10px] text-zinc-600 mt-1 uppercase tracking-tighter">
                                 {book.totalChapters} Capítulos • {book.wordCount.toLocaleString()} Palavras
                               </div>
                            </div>
                         </div>
                      </td>
                      <td className="py-4 px-4 text-sm text-zinc-400 font-medium">{book.author}</td>
                      <td className="py-4 px-4">
                         <span className={`text-[10px] font-black uppercase tracking-tight ${getIntensityColor(book.intensity)}`}>{book.intensity}</span>
                      </td>
                      <td className="py-4 px-4">
                         {getStatusBadge(book.status)}
                      </td>
                      <td className="py-4 px-4 text-right">
                         <div className="flex items-center justify-end gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                            <button 
                              onClick={() => navigate(`/book/${book.id}`)}
                              className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-white transition-colors" title="Visualizar"
                            >
                              <Eye size={16} />
                            </button>
                            <button 
                              onClick={() => handleEdit(book)}
                              className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-white transition-colors" title="Editar"
                            >
                              <Edit2 size={16} />
                            </button>
                            <button 
                              onClick={() => handleDelete(book.id)}
                              className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-red-500 transition-colors" title="Deletar"
                            >
                              <Trash2 size={16} />
                            </button>
                            <button className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-white transition-colors"><MoreVertical size={16} /></button>
                         </div>
                      </td>
                   </tr>
                 ))}
              </tbody>
           </table>
        </div>
      </div>
    </div>
  );
}
