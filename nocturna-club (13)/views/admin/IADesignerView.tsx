
import React, { useState } from 'react';
import { Palette, Wand2, Download, CheckCircle2, RefreshCw, Layers } from 'lucide-react';
import { generateCoverImage } from '../../services/gemini';

export default function IADesignerView({ store }: any) {
  const [prompt, setPrompt] = useState('A mysterious woman in a dark Victorian mansion, red roses, gothic atmosphere, shadows, high contrast');
  const [isGenerating, setIsGenerating] = useState(false);
  const [variations, setVariations] = useState<string[]>([]);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      // Generate 2 variations sequentially for simplicity in this example
      const img1 = await generateCoverImage(prompt);
      setVariations([img1]);
      // Small delay for 2nd
      setTimeout(async () => {
         const img2 = await generateCoverImage(prompt + " variations, cinematic lens");
         setVariations(prev => [...prev, img2]);
      }, 500);
    } catch (error) {
      alert("Erro ao gerar imagens.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-12 pb-40">
       <div className="flex flex-col md:flex-row gap-10">
          <div className="flex-1 space-y-8">
             <div>
                <h1 className="text-3xl font-black mb-2 flex items-center gap-3"><Palette className="text-red-500" /> Designer IA Nocturna</h1>
                <p className="text-zinc-500">Crie capas imersivas e profissionais que capturam a essência dark das obras.</p>
             </div>

             <div className="bg-zinc-900/30 border border-zinc-800 rounded-3xl p-8 space-y-6">
                <div className="space-y-3">
                   <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">O que deve estar na capa?</label>
                   <textarea 
                     value={prompt}
                     onChange={(e) => setPrompt(e.target.value)}
                     className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-4 outline-none focus:border-red-600 h-40 resize-none font-medium"
                     placeholder="Descreva elementos, cores, atmosfera..."
                   />
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Estilo Visual</label>
                      <select className="w-full bg-black border border-zinc-800 p-2.5 rounded-lg text-xs font-bold outline-none">
                         <option>Cinemático & Dark</option>
                         <option>Gótico Minimalista</option>
                         <option>Pintura à Óleo</option>
                         <option>Ilustração Digital Intensa</option>
                      </select>
                   </div>
                   <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Atmosfera</label>
                      <select className="w-full bg-black border border-zinc-800 p-2.5 rounded-lg text-xs font-bold outline-none">
                         <option>Misteriosa</option>
                         <option>Obsessiva (Vermelho/Preto)</option>
                         <option>Frígida (Azul/Cinza)</option>
                         <option>Luxuosa (Dourado/Preto)</option>
                      </select>
                   </div>
                </div>

                <button 
                  onClick={handleGenerate}
                  disabled={isGenerating}
                  className="w-full py-4 bg-red-600 text-white rounded-xl font-black flex items-center justify-center gap-3 hover:bg-red-700 transition-all shadow-xl shadow-red-900/20 disabled:opacity-50"
                >
                   {isGenerating ? <RefreshCw className="animate-spin" /> : <Wand2 />}
                   {isGenerating ? 'Inspirando IA...' : 'Gerar Variações de Capa'}
                </button>
             </div>
          </div>

          <div className="w-full md:w-96">
             <div className="bg-zinc-900/30 border border-zinc-800 rounded-3xl p-8 h-full min-h-[400px]">
                <h3 className="text-[10px] font-black uppercase text-zinc-500 tracking-widest mb-6 flex items-center gap-2"><Layers size={14} /> Resultados</h3>
                
                {variations.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center opacity-30 py-20">
                     <Palette size={64} className="mb-4" />
                     <p className="text-sm font-medium">As variações geradas aparecerão aqui.</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                     <div className="grid grid-cols-2 gap-4">
                        {variations.map((v, i) => (
                           <div 
                             key={i} 
                             onClick={() => setSelectedIdx(i)}
                             className={`aspect-[2/3] rounded-xl overflow-hidden cursor-pointer transition-all border-4 relative ${selectedIdx === i ? 'border-red-600 scale-105 shadow-2xl' : 'border-transparent opacity-60 hover:opacity-100'}`}
                           >
                              <img src={v} className="w-full h-full object-cover" alt="" />
                              {selectedIdx === i && (
                                <div className="absolute top-2 right-2 p-1 bg-red-600 rounded-full text-white">
                                   <CheckCircle2 size={12} />
                                </div>
                              )}
                           </div>
                        ))}
                     </div>
                     
                     {selectedIdx !== null && (
                       <div className="space-y-3 pt-6 animate-in fade-in duration-300">
                          <button className="w-full py-3 bg-white text-black rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-zinc-200 transition-all">
                             <Download size={16} /> Exportar Alta Resolução
                          </button>
                          <button className="w-full py-3 bg-zinc-800 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-zinc-700 transition-all border border-zinc-700">
                             Vincular à Obra no Acervo
                          </button>
                       </div>
                     )}
                  </div>
                )}
             </div>
          </div>
       </div>
    </div>
  );
}
