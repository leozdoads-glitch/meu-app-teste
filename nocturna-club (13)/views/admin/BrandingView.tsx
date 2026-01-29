
import React, { useState, useRef, useMemo, useEffect } from 'react';
import { 
  Save, Plus, Trash2, ArrowUp, ArrowDown, Image as ImageIcon, 
  Layout, Book as BookIcon, Sparkles, ToggleLeft, ToggleRight, 
  Edit3, Check, X, ChevronDown, ChevronUp, Layers, FileUp, Zap, Clock, Tag, Search,
  Maximize, Minimize, RotateCcw, Scissors, Info
} from 'lucide-react';
import { HomeBanner, HomeSectionConfig, Book, EmotionTheme, ContentSource } from '../../types';

// --- COMPONENTE DE CROPPER PREMIUM ---
interface CropperProps {
  image: string;
  aspectRatio: number;
  label: string;
  onSave: (croppedImage: string) => void;
  onCancel: () => void;
}

const ImageCropper = ({ image, aspectRatio, label, onSave, onCancel }: CropperProps) => {
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  // Fix: Initialized dragStart with default values {x: 0, y: 0} as 'e' is not available during component state initialization.
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - offset.x, y: e.clientY - offset.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setOffset({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    });
  };

  const handleMouseUp = () => setIsDragging(false);

  const handleSave = () => {
    if (!imgRef.current || !containerRef.current) return;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const outputWidth = aspectRatio > 1.5 ? 1920 : 1080;
    const outputHeight = outputWidth / aspectRatio;

    canvas.width = outputWidth;
    canvas.height = outputHeight;

    const img = imgRef.current;
    const container = containerRef.current;
    
    const rect = container.getBoundingClientRect();
    
    // Cálculo preciso de projeção para o canvas final
    const containerWidth = rect.width;
    const containerHeight = rect.height;
    
    const displayedImgWidth = img.width * zoom;
    const displayedImgHeight = img.height * zoom;

    const sx = ( (displayedImgWidth / 2 - containerWidth / 2) - offset.x ) * (img.naturalWidth / displayedImgWidth);
    const sy = ( (displayedImgHeight / 2 - containerHeight / 2) - offset.y ) * (img.naturalHeight / displayedImgHeight);
    const sWidth = containerWidth * (img.naturalWidth / displayedImgWidth);
    const sHeight = containerHeight * (img.naturalHeight / displayedImgHeight);

    ctx.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, outputWidth, outputHeight);
    onSave(canvas.toDataURL('image/jpeg', 0.9));
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black/95 backdrop-blur-md flex items-center justify-center p-4 md:p-10 animate-in fade-in duration-300">
      <div className="w-full max-w-5xl bg-zinc-900 border border-zinc-800 rounded-[2.5rem] overflow-hidden flex flex-col shadow-2xl">
        <div className="p-6 border-b border-zinc-800 flex items-center justify-between bg-black/20">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-600/10 text-red-600 rounded-lg">
              <Scissors size={20} />
            </div>
            <div>
              <h3 className="text-lg font-black uppercase tracking-tight">Editor de Recorte</h3>
              <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Ajuste o enquadramento ({label})</p>
            </div>
          </div>
          <button onClick={onCancel} className="p-2 hover:bg-zinc-800 rounded-full text-zinc-500 transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 bg-black relative overflow-hidden flex items-center justify-center p-8 md:p-12 min-h-[400px]">
          {/* Overlay de Guia de Formato */}
          <div 
            ref={containerRef}
            className="relative shadow-[0_0_0_9999px_rgba(0,0,0,0.85)] z-10 overflow-hidden border-2 border-white/20 rounded-lg"
            style={{ 
              width: '100%', 
              maxWidth: aspectRatio === 1 ? '500px' : '800px',
              aspectRatio: aspectRatio,
              cursor: isDragging ? 'grabbing' : 'grab'
            }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            <img 
              ref={imgRef}
              src={image} 
              alt="Crop preview" 
              className="absolute pointer-events-none max-w-none transition-transform duration-75"
              style={{
                transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px)) scale(${zoom})`,
                top: '50%',
                left: '50%',
                width: '100%',
                height: 'auto'
              }}
            />
            {/* Linhas de Guia Semiautomáticas */}
            <div className="absolute inset-0 border border-white/10 pointer-events-none">
               <div className="absolute top-1/2 left-0 w-full h-px bg-white/5"></div>
               <div className="absolute left-1/2 top-0 w-px h-full bg-white/5"></div>
            </div>
          </div>
          <div className="absolute inset-0 pointer-events-none border border-white/5"></div>
        </div>

        <div className="p-8 border-t border-zinc-800 bg-black/20 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-6 w-full md:w-auto">
            <div className="flex items-center gap-3 flex-1 md:flex-none">
              <Minimize size={16} className="text-zinc-600" />
              <input 
                type="range" 
                min="1" max="5" step="0.01" 
                value={zoom} 
                onChange={(e) => setZoom(parseFloat(e.target.value))}
                className="w-full md:w-48 h-1.5 bg-zinc-800 rounded-full appearance-none accent-red-600 cursor-pointer"
              />
              <Maximize size={16} className="text-zinc-600" />
            </div>
            <button 
              onClick={() => { setZoom(1); setOffset({x:0, y:0}); }}
              className="p-2 text-zinc-500 hover:text-white transition-colors"
              title="Resetar Posição"
            >
              <RotateCcw size={18} />
            </button>
          </div>

          <div className="flex items-center gap-4 w-full md:w-auto">
            <button onClick={onCancel} className="flex-1 md:flex-none px-8 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest text-zinc-500 hover:text-white transition-colors">Cancelar</button>
            <button 
              onClick={handleSave}
              className="flex-1 md:flex-none bg-red-600 text-white px-10 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-xl shadow-red-900/20 hover:bg-red-700 transition-all active:scale-95"
            >
              <Check size={18} /> Aplicar Recorte
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- VIEW PRINCIPAL ---
export default function BrandingView({ store }: any) {
  const { 
    homeBanners, setHomeBanners, 
    homeSections, setHomeSections,
    emotionThemes, setEmotionThemes,
    books,
    carouselTransitionTime, setCarouselTransitionTime
  } = store;

  const [editingBanner, setEditingBanner] = useState<number | null>(null);
  const [editingSection, setEditingSection] = useState<number | null>(null);
  const [editingEmotion, setEditingEmotion] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<'hero' | 'sessions' | 'emotions'>('hero');
  const [bookSearch, setBookSearch] = useState('');

  // ESTADO DO CROPPER
  const [cropper, setCropper] = useState<{
    isOpen: boolean;
    image: string;
    aspectRatio: number;
    label: string;
    onSave: (cropped: string) => void;
  }>({
    isOpen: false,
    image: '',
    aspectRatio: 1,
    label: '',
    onSave: () => {}
  });

  const bannerUploadRef = useRef<HTMLInputElement>(null);
  const emotionUploadRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, aspectRatio: number, label: string, callback: (base64: string) => void) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCropper({
          isOpen: true,
          image: reader.result as string,
          aspectRatio,
          label,
          onSave: (cropped) => {
            callback(cropped);
            setCropper(prev => ({ ...prev, isOpen: false }));
            e.target.value = '';
          }
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const allAvailableTags = Array.from(new Set(books.flatMap((b: Book) => b.tags)));

  const TagSelector = ({ selectedTags, onChange }: { selectedTags: string[], onChange: (tags: string[]) => void }) => (
    <div className="flex flex-wrap gap-2 p-3 bg-black/40 border border-zinc-800 rounded-xl min-h-12">
      {(allAvailableTags as string[]).map((tag: string) => (
        <button 
          key={tag}
          onClick={() => {
            if(selectedTags.includes(tag)) onChange(selectedTags.filter(t => t !== tag));
            else onChange([...selectedTags, tag]);
          }}
          className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all ${selectedTags.includes(tag) ? 'bg-red-600 border-red-500 text-white' : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:text-zinc-300'}`}
        >
          {tag}
        </button>
      ))}
    </div>
  );

  const BookSelector = ({ selectedIds, onChange }: { selectedIds: string[], onChange: (ids: string[]) => void }) => {
    const filteredBooks = useMemo(() => {
      if (!bookSearch) return books;
      return books.filter((b: Book) => b.title.toLowerCase().includes(bookSearch.toLowerCase()) || b.author.toLowerCase().includes(bookSearch.toLowerCase()));
    }, [bookSearch]);

    return (
      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={16} />
          <input 
            type="text" 
            placeholder="Buscar por título ou autor..." 
            className="w-full bg-black border border-zinc-800 rounded-xl py-3 pl-10 pr-4 text-xs text-white focus:border-red-600 outline-none transition-all"
            value={bookSearch}
            onChange={(e) => setBookSearch(e.target.value)}
          />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 max-h-60 overflow-y-auto p-4 bg-black/40 border border-zinc-800 rounded-2xl custom-scrollbar">
          {filteredBooks.map((book: Book) => (
            <label key={book.id} className={`flex items-center gap-3 p-2 rounded-xl border transition-all cursor-pointer ${selectedIds.includes(book.id) ? 'bg-red-600/10 border-red-600' : 'bg-zinc-900 border-zinc-800 hover:border-zinc-700'}`}>
              <input 
                type="checkbox" 
                className="hidden" 
                checked={selectedIds.includes(book.id)}
                onChange={() => {
                  if(selectedIds.includes(book.id)) onChange(selectedIds.filter(id => id !== book.id));
                  else onChange([...selectedIds, book.id]);
                }}
              />
              <img src={book.coverUrl} className="w-6 h-9 object-cover rounded shadow" />
              <div className="flex-1 min-w-0">
                <div className="text-[9px] font-black uppercase truncate text-white">{book.title}</div>
              </div>
            </label>
          ))}
          {filteredBooks.length === 0 && <p className="col-span-4 text-center py-4 text-zinc-600 text-[10px] uppercase font-black">Nenhuma obra encontrada.</p>}
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-6xl mx-auto space-y-10 pb-40 animate-in fade-in duration-500 px-2 md:px-0">
      
      {/* MODAL DE RECORTE AUTOMÁTICO */}
      {cropper.isOpen && (
        <ImageCropper 
          image={cropper.image} 
          aspectRatio={cropper.aspectRatio} 
          label={cropper.label} 
          onSave={cropper.onSave} 
          onCancel={() => setCropper(prev => ({ ...prev, isOpen: false }))} 
        />
      )}

      {/* HEADER CMS */}
      <div className="bg-zinc-900/50 p-8 rounded-[2.5rem] border border-zinc-800 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black mb-1">Branding & UX</h1>
          <p className="text-zinc-500 text-sm font-medium">Gestão Editorial de Banners, Curadoria e Interface.</p>
        </div>
        <button onClick={() => alert('As alterações foram publicadas com sucesso!')} className="bg-red-600 text-white px-8 py-3.5 rounded-2xl font-black text-sm uppercase tracking-widest flex items-center gap-2 shadow-xl shadow-red-900/20 hover:bg-red-700 transition-all active:scale-95">
          <Save size={18} /> Publicar Alterações
        </button>
      </div>

      {/* TABS */}
      <div className="flex gap-2 p-1.5 bg-zinc-950 border border-zinc-800 rounded-2xl w-fit">
        <button onClick={() => setActiveTab('hero')} className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'hero' ? 'bg-zinc-800 text-white shadow-lg' : 'text-zinc-500 hover:text-white'}`}>1. Hero Banners</button>
        <button onClick={() => setActiveTab('sessions')} className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'sessions' ? 'bg-zinc-800 text-white shadow-lg' : 'text-zinc-500 hover:text-white'}`}>2. Gestor de Sessões</button>
        <button onClick={() => setActiveTab('emotions')} className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'emotions' ? 'bg-zinc-800 text-white shadow-lg' : 'text-zinc-500 hover:text-white'}`}>3. Curadoria de Emoções</button>
      </div>

      {/* 1. HERO BANNERS */}
      {activeTab === 'hero' && (
        <section className="bg-zinc-900/30 border border-zinc-800 rounded-[2.5rem] overflow-hidden animate-in slide-in-from-bottom-4">
          <div className="p-8 border-b border-zinc-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Layers className="text-red-500" />
              <div className="flex flex-col">
                <h2 className="text-lg font-black uppercase tracking-widest">Banners do Topo (Hero)</h2>
                <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Formato: 1920x800px (2.4:1)</span>
              </div>
            </div>
            <div className="flex items-center gap-4">
               <div className="flex items-center gap-2 bg-black border border-zinc-800 px-3 py-1.5 rounded-xl">
                  <Clock size={14} className="text-zinc-600"/>
                  <span className="text-[10px] font-black text-zinc-400">Tempo:</span>
                  <select value={carouselTransitionTime} onChange={e => setCarouselTransitionTime(Number(e.target.value))} className="bg-transparent text-[10px] font-black text-white outline-none">
                     <option value={3}>3s</option>
                     <option value={5}>5s</option>
                     <option value={7}>7s</option>
                  </select>
               </div>
               <button 
                onClick={() => setHomeBanners([...homeBanners, { id: Date.now().toString(), title: 'Novo Banner', subtitle: 'Legenda curta', ctaText: 'Ler agora', visualTag: 'Novidade', imageUrl: '', isActive: true, actionType: 'book', order: homeBanners.length }])}
                className="bg-white text-black px-5 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-zinc-200 transition-all"
               >
                + Adicionar Hero
               </button>
            </div>
          </div>

          <div className="p-8 space-y-4">
            {homeBanners.map((banner: HomeBanner, idx: number) => (
              <div key={banner.id} className={`border rounded-3xl overflow-hidden transition-all ${editingBanner === idx ? 'border-red-600 bg-black/40' : 'border-zinc-800 bg-zinc-900/20'}`}>
                <div className="p-5 flex items-center justify-between cursor-pointer" onClick={() => setEditingBanner(editingBanner === idx ? null : idx)}>
                  <div className="flex items-center gap-6">
                    <div className="w-24 h-12 bg-black rounded-xl overflow-hidden border border-zinc-800 shrink-0 relative">
                      {banner.imageUrl && <img src={banner.imageUrl} className="w-full h-full object-cover" />}
                    </div>
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                         <span className="font-black text-sm uppercase tracking-tighter text-white">{banner.title}</span>
                         {banner.visualTag && <span className="text-[8px] bg-red-600 text-white px-1.5 py-0.5 rounded-sm font-black uppercase tracking-widest">{banner.visualTag}</span>}
                      </div>
                      <span className={`text-[9px] font-bold uppercase tracking-widest ${banner.isActive ? 'text-emerald-500' : 'text-zinc-600'}`}>
                        {banner.isActive ? 'Ativo' : 'Inativo'}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                     <button onClick={e => { e.stopPropagation(); const b = [...homeBanners]; if(idx > 0) [b[idx], b[idx-1]] = [b[idx-1], b[idx]]; setHomeBanners(b); }} className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-600"><ArrowUp size={16}/></button>
                     <button onClick={e => { e.stopPropagation(); const b = [...homeBanners]; if(idx < b.length-1) [b[idx], b[idx+1]] = [b[idx+1], b[idx]]; setHomeBanners(b); }} className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-600"><ArrowDown size={16}/></button>
                     {editingBanner === idx ? <ChevronUp size={20} className="text-zinc-500"/> : <ChevronDown size={20} className="text-zinc-500"/>}
                  </div>
                </div>
                
                {editingBanner === idx && (
                  <div className="p-8 pt-2 grid grid-cols-1 md:grid-cols-2 gap-8 animate-in slide-in-from-top-2">
                     <div className="space-y-5">
                        <div className="space-y-2">
                           <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Banner Hero (Upload)</label>
                           <div 
                              onClick={() => bannerUploadRef.current?.click()}
                              className="aspect-[19/8] rounded-2xl bg-black border-2 border-dashed border-zinc-800 flex flex-col items-center justify-center cursor-pointer hover:border-red-600 transition-all overflow-hidden relative group"
                           >
                              {banner.imageUrl ? (
                                <img src={banner.imageUrl} className="w-full h-full object-cover group-hover:opacity-40" />
                              ) : (
                                <div className="flex flex-col items-center gap-2 text-zinc-700 text-center p-4">
                                  <FileUp size={32}/> 
                                  <div className="space-y-1">
                                    <span className="text-[10px] font-black uppercase">Fazer Upload</span>
                                    <span className="text-[8px] block text-zinc-500 font-bold uppercase tracking-widest">1920x800px (2.4:1)</span>
                                  </div>
                                </div>
                              )}
                              <input 
                                type="file" 
                                className="hidden" 
                                ref={bannerUploadRef} 
                                onChange={e => handleImageUpload(e, 1920/800, '1920x800px', base64 => { 
                                  const b = [...homeBanners]; 
                                  b[idx].imageUrl = base64; 
                                  setHomeBanners(b); 
                                })} 
                              />
                           </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                           <div className="space-y-2">
                              <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Tag Visual (Opcional)</label>
                              <input type="text" placeholder="Ex: Original Nocturna" className="w-full bg-black border border-zinc-800 p-3 rounded-xl text-xs text-white" value={banner.visualTag || ''} onChange={e => { const b = [...homeBanners]; b[idx].visualTag = e.target.value; setHomeBanners(b); }} />
                           </div>
                           <div className="space-y-2">
                              <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Texto CTA</label>
                              <input type="text" className="w-full bg-black border border-zinc-800 p-3 rounded-xl text-xs text-white" value={banner.ctaText} onChange={e => { const b = [...homeBanners]; b[idx].ctaText = e.target.value; setHomeBanners(b); }} />
                           </div>
                        </div>
                     </div>
                     <div className="space-y-5">
                        <div className="space-y-2">
                           <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Título Principal</label>
                           <input type="text" className="w-full bg-black border border-zinc-800 p-3 rounded-xl text-sm font-black text-white" value={banner.title} onChange={e => { const b = [...homeBanners]; b[idx].title = e.target.value; setHomeBanners(b); }} />
                        </div>
                        <div className="space-y-2">
                           <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Legenda / Sinopse</label>
                           <textarea rows={3} className="w-full bg-black border border-zinc-800 p-3 rounded-xl text-xs text-zinc-400 resize-none font-medium" value={banner.subtitle} onChange={e => { const b = [...homeBanners]; b[idx].subtitle = e.target.value; setHomeBanners(b); }} />
                        </div>
                        <div className="space-y-2">
                           <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Ação</label>
                           <div className="flex gap-2 mb-2">
                              <button onClick={() => { const b = [...homeBanners]; b[idx].actionType = 'book'; setHomeBanners(b); }} className={`flex-1 py-2 rounded-xl text-[9px] font-black uppercase border transition-all ${banner.actionType === 'book' ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-black border-zinc-800 text-zinc-600'}`}>Livro</button>
                              <button onClick={() => { const b = [...homeBanners]; b[idx].actionType = 'link'; setHomeBanners(b); }} className={`flex-1 py-2 rounded-xl text-[9px] font-black uppercase border transition-all ${banner.actionType === 'link' ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-black border-zinc-800 text-zinc-600'}`}>Link</button>
                           </div>
                           {banner.actionType === 'book' ? (
                              <select className="w-full bg-black border border-zinc-800 p-3 rounded-xl text-xs text-white outline-none" value={banner.bookId} onChange={e => { const b = [...homeBanners]; b[idx].bookId = e.target.value; setHomeBanners(b); }}>
                                 <option value="">Vincular obra...</option>
                                 {books.map((b: Book) => <option key={b.id} value={b.id}>{b.title}</option>)}
                              </select>
                           ) : (
                              <input type="text" className="w-full bg-black border border-zinc-800 p-3 rounded-xl text-xs text-white" value={banner.externalLink || ''} onChange={e => { const b = [...homeBanners]; b[idx].externalLink = e.target.value; setHomeBanners(b); }} placeholder="https://..." />
                           )}
                        </div>
                        <div className="flex items-center justify-between pt-4">
                           <button onClick={() => { const b = [...homeBanners]; b[idx].isActive = !b[idx].isActive; setHomeBanners(b); }} className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-zinc-400">
                              {banner.isActive ? <ToggleRight className="text-red-600"/> : <ToggleLeft />} {banner.isActive ? 'Visível' : 'Oculto'}
                           </button>
                           <button onClick={() => setHomeBanners(homeBanners.filter((_:any, i:any) => i !== idx))} className="text-red-600 text-[10px] font-black uppercase tracking-widest flex items-center gap-1 hover:underline"><Trash2 size={12}/> Remover</button>
                        </div>
                     </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 2. GESTOR DE SESSÕES */}
      {activeTab === 'sessions' && (
        <section className="bg-zinc-900/30 border border-zinc-800 rounded-[2.5rem] overflow-hidden animate-in slide-in-from-bottom-4">
          <div className="p-8 border-b border-zinc-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Layout className="text-purple-500" />
              <div className="flex flex-col">
                <h2 className="text-lg font-black uppercase tracking-widest">Sessões da Home</h2>
                <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Personalize a organização dos carrosséis.</span>
              </div>
            </div>
            <button 
              onClick={() => setHomeSections([...homeSections, { id: Date.now().toString(), title: 'Nova Sessão', subtitle: '', isActive: true, order: homeSections.length, type: 'horizontal', source: 'auto', bookIds: [], tags: [] }])}
              className="bg-white text-black px-5 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest"
            >
              + Criar Sessão
            </button>
          </div>

          <div className="p-8 space-y-4">
            {homeSections.map((section: HomeSectionConfig, idx: number) => (
              <div key={section.id} className={`border rounded-3xl overflow-hidden transition-all ${editingSection === idx ? 'border-purple-600 bg-black/40' : 'border-zinc-800 bg-zinc-900/20'}`}>
                <div className="p-5 flex items-center justify-between cursor-pointer" onClick={() => setEditingSection(editingSection === idx ? null : idx)}>
                  <div className="flex items-center gap-4">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${section.isActive ? 'bg-emerald-500/10 text-emerald-500' : 'bg-zinc-800 text-zinc-700'}`}>
                      {section.isActive ? <Check size={18}/> : <X size={18}/>}
                    </div>
                    <div className="flex flex-col">
                      <span className="font-black text-sm uppercase text-white">{section.title}</span>
                      <span className="text-[9px] text-zinc-600 font-bold uppercase tracking-widest">{section.type} • {section.source}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                     <button onClick={e => { e.stopPropagation(); const s = [...homeSections]; if(idx > 0) [s[idx], s[idx-1]] = [s[idx-1], s[idx]]; setHomeSections(s); }} className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-600"><ArrowUp size={16}/></button>
                     <button onClick={e => { e.stopPropagation(); const s = [...homeSections]; if(idx < s.length-1) [s[idx], s[idx+1]] = [s[idx+1], s[idx]]; setHomeSections(s); }} className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-600"><ArrowDown size={16}/></button>
                     {editingSection === idx ? <ChevronUp size={20} className="text-zinc-500"/> : <ChevronDown size={20} className="text-zinc-500"/>}
                  </div>
                </div>

                {editingSection === idx && (
                  <div className="p-8 pt-0 space-y-6 animate-in slide-in-from-top-2">
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="space-y-4">
                           <div className="space-y-1.5">
                              <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Título Visível</label>
                              <input type="text" className="w-full bg-black border border-zinc-800 p-3 rounded-xl text-xs text-white" value={section.title} onChange={e => { const s = [...homeSections]; s[idx].title = e.target.value; setHomeSections(s); }} />
                           </div>
                           <div className="space-y-1.5">
                              <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Subtítulo da Sessão (Opcional)</label>
                              <input type="text" placeholder="Ex: Favoritos do Clube" className="w-full bg-black border border-zinc-800 p-3 rounded-xl text-xs text-white" value={section.subtitle || ''} onChange={e => { const s = [...homeSections]; s[idx].subtitle = e.target.value; setHomeSections(s); }} />
                           </div>
                           <div className="space-y-1.5">
                              <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Tipo de Layout</label>
                              <select className="w-full bg-black border border-zinc-800 p-3 rounded-xl text-xs text-white outline-none" value={section.type} onChange={e => { const s = [...homeSections]; s[idx].type = e.target.value as any; setHomeSections(s); }}>
                                 <option value="horizontal">Carrossel Horizontal</option>
                                 <option value="trending">Top 10 (Ranking)</option>
                                 <option value="grid">Grid Vitrine</option>
                                 <option value="emotions">Descoberta por Emoção</option>
                              </select>
                           </div>
                        </div>
                        <div className="md:col-span-2 space-y-4">
                           <div className="space-y-1.5">
                              <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Fonte do Conteúdo</label>
                              <div className="flex gap-2">
                                 {(['manual', 'auto', 'mixed'] as ContentSource[]).map(src => (
                                    <button 
                                       key={src}
                                       onClick={() => { const s = [...homeSections]; s[idx].source = src; setHomeSections(s); }}
                                       className={`flex-1 py-2.5 rounded-xl text-[10px] font-black uppercase border transition-all ${section.source === src ? 'bg-red-600 border-red-500 text-white shadow-lg' : 'bg-zinc-900 border-zinc-800 text-zinc-500'}`}
                                    >
                                       {src === 'auto' ? 'Automático' : src === 'manual' ? 'Manual' : 'Misto'}
                                    </button>
                                 ))}
                              </div>
                           </div>

                           {section.source !== 'manual' && (
                              <div className="space-y-1.5">
                                 <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest flex items-center gap-2">
                                    <Tag size={12}/> Tags Filtro
                                 </label>
                                 <TagSelector selectedTags={section.tags} onChange={newTags => { const s = [...homeSections]; s[idx].tags = newTags; setHomeSections(s); }} />
                              </div>
                           )}

                           {section.source !== 'auto' && (
                              <div className="space-y-1.5">
                                 <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest flex items-center gap-2">
                                    <BookIcon size={12}/> Seleção Manual
                                 </label>
                                 <BookSelector selectedIds={section.bookIds} onChange={newIds => { const s = [...homeSections]; s[idx].bookIds = newIds; setHomeSections(s); }} />
                              </div>
                           )}
                        </div>
                     </div>

                     <div className="flex items-center justify-between border-t border-zinc-900 pt-4">
                        <button onClick={() => { const s = [...homeSections]; s[idx].isActive = !s[idx].isActive; setHomeSections(s); }} className="flex items-center gap-2 text-[10px] font-black uppercase text-zinc-400">
                           {section.isActive ? <ToggleRight className="text-emerald-500"/> : <ToggleLeft />} {section.isActive ? 'Sessão Ativa' : 'Sessão Oculta'}
                        </button>
                        <button onClick={() => setHomeSections(homeSections.filter((_:any, i:any) => i !== idx))} className="text-red-600 text-[10px] font-black uppercase tracking-widest hover:underline">Remover Sessão</button>
                     </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 3. CURADORIA DE EMOÇÕES */}
      {activeTab === 'emotions' && (
        <section className="bg-zinc-900/30 border border-zinc-800 rounded-[2.5rem] overflow-hidden animate-in slide-in-from-bottom-4">
          <div className="p-8 border-b border-zinc-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Sparkles className="text-yellow-500" />
              <div className="flex flex-col">
                <h2 className="text-lg font-black uppercase tracking-widest">Curadoria Visual de Emoções</h2>
                <div className="flex items-center gap-2 mt-1">
                  <Info size={12} className="text-yellow-600" />
                  <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest">Formato Ideal: 1080x1080px (1:1) • Área Segura Central</span>
                </div>
              </div>
            </div>
            <button 
              onClick={() => setEmotionThemes([...emotionThemes, { id: Date.now().toString(), label: 'Nova Emoção', isActive: true, order: emotionThemes.length, bookIds: [], tags: [], color: 'bg-zinc-800' }])}
              className="bg-white text-black px-5 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg"
            >
              + Criar Curadoria
            </button>
          </div>

          <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
            {emotionThemes.map((emotion: EmotionTheme, idx: number) => (
              <div key={emotion.id} className={`border rounded-[2rem] overflow-hidden transition-all bg-black/20 ${editingEmotion === idx ? 'border-yellow-600 ring-4 ring-yellow-600/10' : 'border-zinc-800'}`}>
                <div className="p-5 flex items-center justify-between cursor-pointer" onClick={() => setEditingEmotion(editingEmotion === idx ? null : idx)}>
                   <div className="flex items-center gap-4">
                      <div className={`w-14 h-14 rounded-2xl overflow-hidden border border-zinc-800 shrink-0 ${emotion.color} relative shadow-inner`}>
                         {emotion.bannerUrl ? <img src={emotion.bannerUrl} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-zinc-700"><ImageIcon size={24}/></div>}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-black text-sm uppercase tracking-tight text-white">{emotion.label}</span>
                        <span className="text-[8px] text-zinc-600 font-bold uppercase tracking-widest">{emotion.tags.length} Tags Dinâmicas</span>
                      </div>
                   </div>
                   <div className={`p-2 rounded-lg transition-colors ${editingEmotion === idx ? 'bg-yellow-600 text-black' : 'text-zinc-600'}`}>
                      <Edit3 size={16} />
                   </div>
                </div>

                {editingEmotion === idx && (
                  <div className="p-8 pt-0 space-y-8 animate-in slide-in-from-top-2 duration-300">
                     <div className="space-y-4">
                        <div className="flex items-center justify-between border-b border-zinc-900 pb-2">
                           <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Capa da Curadoria</label>
                           <div className="flex items-center gap-2 text-[8px] font-black uppercase text-yellow-600">
                              <span>1080x1080 px</span>
                              <span className="w-1 h-1 rounded-full bg-zinc-800"></span>
                              <span>Proporção 1:1</span>
                           </div>
                        </div>
                        
                        <div 
                           onClick={() => emotionUploadRef.current?.click()}
                           className="aspect-square rounded-3xl bg-black border-2 border-dashed border-zinc-800 flex flex-col items-center justify-center cursor-pointer hover:border-yellow-600 transition-all overflow-hidden relative group max-w-[280px] mx-auto shadow-2xl"
                        >
                           {emotion.bannerUrl ? (
                              <div className="relative w-full h-full">
                                <img src={emotion.bannerUrl} className="w-full h-full object-cover group-hover:opacity-30 transition-opacity" />
                                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                   <div className="bg-white text-black px-4 py-2 rounded-xl text-[10px] font-black uppercase">Alterar Recorte</div>
                                </div>
                              </div>
                           ) : (
                              <div className="flex flex-col items-center gap-3 text-zinc-700 text-center p-6">
                                 <div className="p-4 bg-zinc-900/50 rounded-full group-hover:bg-yellow-600/10 group-hover:text-yellow-600 transition-colors">
                                    <FileUp size={32}/>
                                 </div>
                                 <div className="space-y-1">
                                    <span className="text-[10px] font-black uppercase block text-white">Subir Imagem Quadrada</span>
                                    <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-zinc-600">Área segura centralizada</span>
                                 </div>
                              </div>
                           )}
                           <input 
                              type="file" 
                              className="hidden" 
                              ref={emotionUploadRef} 
                              onChange={e => handleImageUpload(e, 1/1, '1080x1080px (Quadrado)', base64 => { 
                                const et = [...emotionThemes]; 
                                et[idx].bannerUrl = base64; 
                                setEmotionThemes(et); 
                              })} 
                            />
                        </div>
                     </div>

                     <div className="grid grid-cols-1 gap-6">
                        <div className="space-y-2">
                           <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Nome do Bloco</label>
                           <input type="text" className="w-full bg-black border border-zinc-800 p-4 rounded-2xl text-xs text-white focus:border-yellow-600 outline-none transition-all" value={emotion.label} onChange={e => { const et = [...emotionThemes]; et[idx].label = e.target.value; setEmotionThemes(et); }} />
                        </div>
                        
                        <div className="space-y-2">
                           <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Tags de Descoberta</label>
                           <TagSelector selectedTags={emotion.tags} onChange={newTags => { const et = [...emotionThemes]; et[idx].tags = newTags; setEmotionThemes(et); }} />
                        </div>

                        <div className="space-y-2">
                           <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Livros em Destaque (Fixo)</label>
                           <BookSelector selectedIds={emotion.bookIds} onChange={newIds => { const et = [...emotionThemes]; et[idx].bookIds = newIds; setEmotionThemes(et); }} />
                        </div>
                     </div>

                     <div className="flex items-center justify-between border-t border-zinc-900 pt-6">
                        <button onClick={() => { const et = [...emotionThemes]; et[idx].isActive = !et[idx].isActive; setEmotionThemes(et); }} className="flex items-center gap-3 text-[10px] font-black uppercase text-zinc-500 hover:text-white transition-colors">
                           {emotion.isActive ? <ToggleRight className="text-yellow-600" size={24}/> : <ToggleLeft size={24}/>} 
                           <span>{emotion.isActive ? 'Curadoria Publicada' : 'Em Rascunho'}</span>
                        </button>
                        <button onClick={() => setEmotionThemes(emotionThemes.filter((_:any, i:any) => i !== idx))} className="text-red-600 text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-red-600/10 px-3 py-1.5 rounded-lg transition-all">
                           <Trash2 size={14}/> Remover
                        </button>
                     </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
