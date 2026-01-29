
import React, { useState } from 'react';
import { 
  Wand2, Save, Send, ChevronRight, Check, AlertCircle, 
  Sparkles, List, FileText, Languages, RefreshCw, Eye,
  Clock, PenTool, CheckCircle2
} from 'lucide-react';
import { generateBookPlot, generateChapterContent } from '../../services/gemini';
import { Intensity, WorkStatus } from '../../types';

export default function IAWriterView({ store }: any) {
  const [step, setStep] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [config, setConfig] = useState({
    subgenre: 'Dark Romance Contemporâneo',
    tropes: ['Enemies to Lovers', 'Stalker'],
    intensity: Intensity.PESADO,
    protagonists: 'Um vigilante atormentado e uma bailarina inocente com segredos fatais.',
    conflict: 'Ele precisa matá-la para salvar seu império, mas se torna obsessivo por ela.',
    chapters: 10
  });

  const [generatedPlot, setGeneratedPlot] = useState<any>(null);
  const [generatedChapters, setGeneratedChapters] = useState<any[]>([]);
  const [currentChapterIndex, setCurrentChapterIndex] = useState(0);

  const handleStartGeneration = async () => {
    setIsGenerating(true);
    try {
      const plot = await generateBookPlot(config as any);
      setGeneratedPlot(plot);
      setStep(2);
    } catch (error) {
      alert("Erro ao gerar plot. Verifique o console.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateNextChapter = async () => {
    if (!generatedPlot || currentChapterIndex >= generatedPlot.chapters.length) return;
    
    setIsGenerating(true);
    try {
      const chapterMeta = generatedPlot.chapters[currentChapterIndex];
      const prevContext = generatedChapters.length > 0 ? generatedChapters[generatedChapters.length - 1].content.slice(-500) : '';
      const content = await generateChapterContent(generatedPlot.title, chapterMeta.title, chapterMeta.summary, prevContext);
      
      setGeneratedChapters(prev => [...prev, { 
        ...chapterMeta, 
        content, 
        id: Math.random().toString(36).substr(2, 9),
        isReviewed: false 
      }]);
      setCurrentChapterIndex(prev => prev + 1);
    } catch (error) {
      alert("Erro ao gerar conteúdo do capítulo.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleFinish = () => {
    if (!generatedPlot) return;
    
    const newBook = {
      id: Math.random().toString(36).substr(2, 9),
      title: generatedPlot.title,
      subtitle: generatedPlot.subtitle,
      author: 'Nocturna AI',
      synopsis: generatedPlot.synopsis,
      coverUrl: 'https://picsum.photos/seed/ia/400/600',
      intensity: config.intensity,
      tags: config.tropes,
      status: WorkStatus.DRAFT,
      isOriginal: true,
      isNew: true,
      isPopular: false,
      totalChapters: generatedChapters.length,
      wordCount: generatedChapters.reduce((acc, c) => acc + c.content.split(' ').length, 0),
      triggerWarnings: generatedPlot.triggerWarnings || []
    };

    store.addBook(newBook);
    generatedChapters.forEach((c, idx) => {
       store.addChapter({
         ...c,
         bookId: newBook.id,
         order: idx + 1
       });
    });

    alert("Obra enviada para revisão no acervo!");
    setStep(1);
    setGeneratedPlot(null);
    setGeneratedChapters([]);
  };

  return (
    <div className="max-w-4xl mx-auto pb-40">
      <div className="mb-10 text-center">
         <div className="inline-flex items-center justify-center p-3 bg-red-950/30 text-red-500 rounded-2xl border border-red-900/50 mb-6">
            <Sparkles size={32} />
         </div>
         <h1 className="text-4xl font-black mb-2">Escritor IA Profissional</h1>
         <p className="text-zinc-500">Crie obras de Dark Romance complexas e envolventes em minutos.</p>
      </div>

      {/* Stepper */}
      <div className="flex items-center justify-center gap-10 mb-16 px-10">
         {[1, 2, 3].map((s) => (
           <div key={s} className="flex items-center gap-2">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all border-2 ${step >= s ? 'bg-red-600 border-red-600 text-white' : 'border-zinc-800 text-zinc-800'}`}>
                 {step > s ? <Check size={20} /> : s}
              </div>
              <div className={`h-1 w-12 rounded-full ${step > s ? 'bg-red-600' : 'bg-zinc-800'}`}></div>
           </div>
         ))}
      </div>

      {step === 1 && (
        <div className="bg-zinc-900/30 border border-zinc-800 rounded-3xl p-10 space-y-8 animate-in fade-in duration-500">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                 <label className="text-xs font-bold uppercase text-zinc-500 tracking-widest">Subgênero</label>
                 <select 
                   value={config.subgenre}
                   onChange={(e) => setConfig({...config, subgenre: e.target.value})}
                   className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 outline-none focus:border-red-600"
                 >
                    <option>Dark Romance Contemporâneo</option>
                    <option>Dark Romance Paranormal</option>
                    <option>Dark Romance de Máfia</option>
                    <option>Thriller Psicológico Dark</option>
                 </select>
              </div>
              <div className="space-y-4">
                 <label className="text-xs font-bold uppercase text-zinc-500 tracking-widest">Intensidade</label>
                 <select 
                   value={config.intensity}
                   onChange={(e) => setConfig({...config, intensity: e.target.value as Intensity})}
                   className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 outline-none focus:border-red-600"
                 >
                    <option>{Intensity.LEVE}</option>
                    <option>{Intensity.MEDIO}</option>
                    <option>{Intensity.PESADO}</option>
                    <option>{Intensity.EXTREMO}</option>
                 </select>
              </div>
           </div>

           <div className="space-y-4">
              <label className="text-xs font-bold uppercase text-zinc-500 tracking-widest">Protagonistas & Dinâmica</label>
              <textarea 
                value={config.protagonists}
                onChange={(e) => setConfig({...config, protagonists: e.target.value})}
                placeholder="Ex: Uma detetive e o serial killer que ela caça..."
                rows={3}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-4 outline-none focus:border-red-600 resize-none"
              />
           </div>

           <div className="space-y-4">
              <label className="text-xs font-bold uppercase text-zinc-500 tracking-widest">Conflito Central</label>
              <textarea 
                value={config.conflict}
                onChange={(e) => setConfig({...config, conflict: e.target.value})}
                placeholder="O que os impede de ficar juntos? Qual a obsessão?"
                rows={3}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-4 outline-none focus:border-red-600 resize-none"
              />
           </div>

           <button 
             onClick={handleStartGeneration}
             disabled={isGenerating}
             className="w-full py-5 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-black text-xl flex items-center justify-center gap-3 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-xl shadow-red-900/20"
           >
              {isGenerating ? <RefreshCw className="animate-spin" /> : <Wand2 />}
              {isGenerating ? 'Mentalizando Trama...' : 'Manifestar Estrutura do Livro'}
           </button>
        </div>
      )}

      {step === 2 && generatedPlot && (
        <div className="animate-in slide-in-from-right duration-500">
           <div className="bg-zinc-900/30 border border-zinc-800 rounded-3xl p-10 mb-8 space-y-6">
              <div className="flex items-start justify-between">
                 <div>
                    <span className="text-red-500 text-xs font-bold uppercase tracking-widest mb-1 block">Estrutura Sugerida</span>
                    <h2 className="text-3xl font-serif font-black">{generatedPlot.title}</h2>
                    <p className="text-zinc-500 font-medium italic">{generatedPlot.subtitle}</p>
                 </div>
                 <button onClick={() => setStep(1)} className="p-2 text-zinc-500 hover:text-white"><RefreshCw size={20} /></button>
              </div>
              <div className="h-px bg-zinc-800 w-full"></div>
              <p className="text-zinc-300 leading-relaxed text-lg">{generatedPlot.synopsis}</p>
              <div className="flex flex-wrap gap-2">
                 {generatedPlot.triggerWarnings.map((w: string) => (
                   <span key={w} className="text-[10px] bg-red-950/20 text-red-500 border border-red-900/50 px-2 py-1 rounded-full font-bold uppercase tracking-widest">{w}</span>
                 ))}
              </div>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="bg-zinc-900/30 border border-zinc-800 rounded-3xl p-8">
                 <h3 className="text-xs font-black uppercase text-zinc-500 tracking-widest mb-6 flex items-center gap-2"><List size={14} /> Cronograma de Capítulos</h3>
                 <div className="space-y-3">
                    {generatedPlot.chapters.map((ch: any, i: number) => {
                      const isGenerated = i < generatedChapters.length;
                      return (
                        <div key={i} className={`p-4 rounded-xl border flex items-center justify-between transition-all ${isGenerated ? 'bg-red-950/10 border-red-900/30' : 'bg-black/20 border-zinc-800 opacity-60'}`}>
                           <div className="flex items-center gap-3">
                              <span className="text-[10px] font-black w-5">{i + 1}.</span>
                              <span className={`text-sm font-bold ${isGenerated ? 'text-white' : 'text-zinc-500'}`}>{ch.title}</span>
                           </div>
                           {isGenerated ? <Check size={16} className="text-emerald-500" /> : <Clock size={16} className="text-zinc-700" />}
                        </div>
                      );
                    })}
                 </div>
              </div>

              <div className="space-y-6">
                 <div className="bg-gradient-to-br from-zinc-900 to-black border border-zinc-800 rounded-3xl p-10 flex flex-col items-center justify-center text-center">
                    <div className="p-5 bg-red-900/20 text-red-600 rounded-full mb-6">
                       <FileText size={40} />
                    </div>
                    <h3 className="text-xl font-bold mb-2">Escrita Etapa por Etapa</h3>
                    <p className="text-zinc-500 text-sm mb-8">Geramos um capítulo por vez para garantir coerência narrativa e qualidade editorial.</p>
                    
                    {currentChapterIndex < generatedPlot.chapters.length ? (
                      <button 
                        onClick={handleGenerateNextChapter}
                        disabled={isGenerating}
                        className="w-full py-4 bg-white text-black rounded-xl font-black flex items-center justify-center gap-3 hover:bg-zinc-200 transition-all disabled:opacity-50"
                      >
                         {isGenerating ? <RefreshCw className="animate-spin" /> : <PenTool />}
                         {isGenerating ? 'Escrevendo...' : `Escrever Capítulo ${currentChapterIndex + 1}`}
                      </button>
                    ) : (
                      <button 
                        onClick={() => setStep(3)}
                        className="w-full py-4 bg-emerald-600 text-white rounded-xl font-black flex items-center justify-center gap-3 hover:bg-emerald-700 transition-all"
                      >
                         <ChevronRight /> Revisar Manuscrito
                      </button>
                    )}
                 </div>
                 
                 {generatedChapters.length > 0 && (
                   <div className="bg-zinc-900/30 border border-zinc-800 rounded-3xl p-6">
                      <div className="flex justify-between items-center mb-4">
                         <span className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Último Gerado</span>
                         <button className="text-[10px] text-red-500 font-bold uppercase hover:underline flex items-center gap-1"><Eye size={12} /> Visualizar</button>
                      </div>
                      <h4 className="font-bold text-zinc-200 mb-1 line-clamp-1">{generatedChapters[generatedChapters.length - 1].title}</h4>
                      <p className="text-xs text-zinc-500 line-clamp-2">{generatedChapters[generatedChapters.length - 1].content}</p>
                   </div>
                 )}
              </div>
           </div>
        </div>
      )}

      {step === 3 && (
        <div className="animate-in slide-in-from-right duration-500 space-y-10">
           <div className="flex items-center justify-between">
              <h2 className="text-3xl font-serif font-black">Revisão Editorial Final</h2>
              <div className="flex items-center gap-4">
                 <button onClick={() => setStep(2)} className="text-zinc-500 font-bold hover:text-white transition-colors">Voltar</button>
                 <button 
                   onClick={handleFinish}
                   className="bg-red-600 text-white px-8 py-3 rounded-xl font-black shadow-lg shadow-red-900/20 hover:scale-105 transition-all"
                 >
                    Finalizar & Publicar no Acervo
                 </button>
              </div>
           </div>

           <div className="space-y-6">
              {generatedChapters.map((ch, i) => (
                <div key={ch.id} className="bg-zinc-900/30 border border-zinc-800 rounded-2xl overflow-hidden">
                   <div className="p-6 border-b border-zinc-800 flex items-center justify-between bg-black/20">
                      <div className="flex items-center gap-4">
                         <span className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center font-bold text-xs">0{i+1}</span>
                         <h4 className="font-bold text-lg">{ch.title}</h4>
                      </div>
                      <div className="flex items-center gap-3">
                         <button className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-white transition-colors"><RefreshCw size={18} /></button>
                         <button className="flex items-center gap-2 bg-emerald-950/20 text-emerald-500 border border-emerald-900/50 px-3 py-1.5 rounded-lg text-xs font-bold">
                            <CheckCircle2 size={14} /> Revisado
                         </button>
                      </div>
                   </div>
                   <div className="p-10 font-serif leading-relaxed text-zinc-400 h-64 overflow-y-auto hide-scrollbar text-lg italic text-justify">
                      {ch.content}
                   </div>
                </div>
              ))}
           </div>
        </div>
      )}
    </div>
  );
}
