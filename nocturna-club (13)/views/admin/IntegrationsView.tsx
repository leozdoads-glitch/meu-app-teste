
import React, { useState } from 'react';
import { 
  Zap, Send, Link as LinkIcon, ShieldCheck, Globe, Code, 
  ExternalLink, Plus, Eye, EyeOff, CheckCircle2, AlertCircle, 
  RefreshCw, Trash2, Settings, Copy, ShieldAlert, Smartphone, Mail, Database
} from 'lucide-react';

interface Webhook {
  id: string;
  url: string;
  events: string[];
  status: 'active' | 'inactive';
  lastSuccess?: string;
}

export default function IntegrationsView({ store }: any) {
  const [activeTab, setActiveTab] = useState<'tracking' | 'webhooks' | 'connectors' | 'logs'>('tracking');
  const [showSecrets, setShowSecrets] = useState<Record<string, boolean>>({});

  const toggleSecret = (id: string) => {
    setShowSecrets(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const EVENT_LIST = [
    'user.created', 'user.updated', 'user.subscription.started', 'user.subscription.renewed',
    'user.subscription.canceled', 'payment.succeeded', 'payment.failed', 'book.viewed',
    'book.started', 'chapter.opened', 'chapter.completed', 'book.completed',
    'favorite.added', 'favorite.removed', 'search.performed'
  ];

  const [webhooks, setWebhooks] = useState<Webhook[]>([
    { id: 'wh_1', url: 'https://hooks.zapier.com/123/456', events: ['user.created', 'payment.succeeded'], status: 'active', lastSuccess: 'Há 5 min' }
  ]);

  return (
    <div className="max-w-6xl mx-auto space-y-10 pb-40 animate-in fade-in duration-500">
       <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
             <h1 className="text-3xl font-black mb-1">Integrações</h1>
             <p className="text-zinc-500 text-sm">Conecte a Nocturna Club ao seu ecossistema de vendas e marketing</p>
          </div>
          <div className="flex items-center gap-3">
             <div className="flex bg-zinc-900 p-1 rounded-xl border border-zinc-800">
                <button onClick={() => setActiveTab('tracking')} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${activeTab === 'tracking' ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-white'}`}>Tracking</button>
                <button onClick={() => setActiveTab('webhooks')} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${activeTab === 'webhooks' ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-white'}`}>Webhooks</button>
                <button onClick={() => setActiveTab('connectors')} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${activeTab === 'connectors' ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-white'}`}>Conectores</button>
                <button onClick={() => setActiveTab('logs')} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${activeTab === 'logs' ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-white'}`}>Logs</button>
             </div>
          </div>
       </div>

       {/* SECTION: TRACKING & PIXELS */}
       {activeTab === 'tracking' && (
         <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
            {/* META PIXEL & CAPI */}
            <div className="bg-zinc-900/30 border border-zinc-800 rounded-3xl p-8 space-y-8">
               <div className="flex items-center justify-between border-b border-zinc-800 pb-6">
                  <div className="flex items-center gap-4">
                     <div className="w-12 h-12 bg-blue-600/10 text-blue-500 rounded-2xl flex items-center justify-center font-black text-xl">f</div>
                     <div>
                        <h3 className="font-bold text-lg">Meta Ads (Pixel & Conversions API)</h3>
                        <p className="text-zinc-500 text-xs">Mapeamento completo de eventos para escala e otimização.</p>
                     </div>
                  </div>
                  <div className="flex items-center gap-3">
                     <div className="flex items-center gap-2 px-3 py-1 bg-emerald-950/20 text-emerald-500 rounded-full border border-emerald-900/30 text-[10px] font-bold uppercase tracking-wider">
                        <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div> Ativo
                     </div>
                  </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                     <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Pixel ID</label>
                        <input type="text" defaultValue="1234567890123" className="w-full bg-black border border-zinc-800 p-3 rounded-xl text-xs outline-none focus:border-blue-500 font-mono" />
                     </div>
                     <div className="space-y-2">
                        <div className="flex justify-between items-center">
                           <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Access Token (CAPI)</label>
                           <button onClick={() => toggleSecret('meta_capi')} className="text-zinc-600 hover:text-white">{showSecrets['meta_capi'] ? <EyeOff size={14}/> : <Eye size={14}/>}</button>
                        </div>
                        <input type={showSecrets['meta_capi'] ? "text" : "password"} defaultValue="EAAGm..." className="w-full bg-black border border-zinc-800 p-3 rounded-xl text-xs outline-none focus:border-blue-500 font-mono" />
                     </div>
                  </div>
                  <div className="bg-black/40 border border-zinc-800 rounded-2xl p-6 space-y-4">
                     <h4 className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Controle de Disparo</h4>
                     <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 bg-zinc-900/50 rounded-lg border border-zinc-800">
                           <span className="text-xs font-bold">Ativar Pixel via Browser</span>
                           <div className="w-8 h-4 bg-red-600 rounded-full relative"><div className="absolute top-0.5 right-0.5 w-3 h-3 bg-white rounded-full"></div></div>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-zinc-900/50 rounded-lg border border-zinc-800">
                           <span className="text-xs font-bold">Ativar CAPI (Server-side)</span>
                           <div className="w-8 h-4 bg-red-600 rounded-full relative"><div className="absolute top-0.5 right-0.5 w-3 h-3 bg-white rounded-full"></div></div>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-zinc-900/50 rounded-lg border border-zinc-800">
                           <span className="text-xs font-bold text-zinc-400">Deduplicação Automática</span>
                           <CheckCircle2 size={16} className="text-emerald-500" />
                        </div>
                     </div>
                  </div>
               </div>
            </div>

            {/* GOOGLE ANALYTICS & GTM */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               <div className="bg-zinc-900/30 border border-zinc-800 p-8 rounded-3xl space-y-6">
                  <div className="flex items-center gap-4">
                     <div className="w-10 h-10 bg-emerald-600/10 text-emerald-500 rounded-xl flex items-center justify-center font-black">G</div>
                     <h4 className="font-bold">Google Analytics 4</h4>
                  </div>
                  <div className="space-y-4">
                     <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Measurement ID</label>
                        <input type="text" defaultValue="G-4R9LXXX" className="w-full bg-black border border-zinc-800 p-3 rounded-xl text-xs outline-none focus:border-emerald-500 font-mono" />
                     </div>
                     <div className="flex items-center gap-2 p-3 bg-zinc-900/50 rounded-xl border border-zinc-800 text-[10px] text-zinc-400">
                        <AlertCircle size={14} className="text-yellow-600" />
                        Aviso: Enhanced Measurement está ativado no container.
                     </div>
                  </div>
               </div>

               <div className="bg-zinc-900/30 border border-zinc-800 p-8 rounded-3xl space-y-6">
                  <div className="flex items-center gap-4">
                     <div className="w-10 h-10 bg-blue-500/10 text-blue-400 rounded-xl flex items-center justify-center font-black"><Code size={20}/></div>
                     <h4 className="font-bold">Google Tag Manager</h4>
                  </div>
                  <div className="space-y-4">
                     <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Container ID</label>
                        <input type="text" placeholder="GTM-XXXXXXX" className="w-full bg-black border border-zinc-800 p-3 rounded-xl text-xs outline-none focus:border-blue-500 font-mono" />
                     </div>
                     <div className="p-3 bg-red-950/10 border border-red-900/30 rounded-xl">
                        <p className="text-[10px] text-red-500 font-bold uppercase mb-1">Cuidado com Duplicidade</p>
                        <p className="text-[9px] text-zinc-500 leading-tight">Ao ativar o GTM, certifique-se de não disparar os mesmos pixels manualmente acima para evitar dados inflados.</p>
                     </div>
                  </div>
               </div>
            </div>
         </div>
       )}

       {/* SECTION: WEBHOOKS */}
       {activeTab === 'webhooks' && (
         <div className="space-y-8 animate-in slide-in-from-right-4 duration-500">
            <div className="bg-zinc-900/30 border border-zinc-800 rounded-3xl p-8 space-y-6">
               <div className="flex justify-between items-center mb-4">
                  <div>
                     <h3 className="text-lg font-bold">Webhooks de Saída</h3>
                     <p className="text-zinc-500 text-xs">Envie dados em tempo real para automações externas.</p>
                  </div>
                  <button className="bg-white text-black px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 hover:bg-zinc-200 transition-all">
                     <Plus size={16} /> Novo Webhook
                  </button>
               </div>

               <div className="space-y-4">
                  {webhooks.map(wh => (
                    <div key={wh.id} className="bg-black/40 border border-zinc-800 rounded-2xl p-6 space-y-4 group">
                       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div className="flex-1 space-y-1">
                             <div className="flex items-center gap-2">
                                <span className={`w-2 h-2 rounded-full ${wh.status === 'active' ? 'bg-emerald-500' : 'bg-zinc-700'}`}></span>
                                <h4 className="text-sm font-bold text-white truncate">{wh.url}</h4>
                             </div>
                             <div className="flex flex-wrap gap-2">
                                {wh.events.map(ev => (
                                  <span key={ev} className="text-[9px] bg-zinc-900 text-zinc-500 border border-zinc-800 px-1.5 py-0.5 rounded uppercase font-bold">{ev}</span>
                                ))}
                             </div>
                          </div>
                          <div className="flex items-center gap-4">
                             <div className="text-right">
                                <div className="text-[10px] font-black uppercase text-zinc-600">Último Sucesso</div>
                                <div className="text-xs text-emerald-500 font-bold">{wh.lastSuccess}</div>
                             </div>
                             <div className="flex items-center gap-2">
                                <button className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-500 hover:text-white"><Settings size={16}/></button>
                                <button className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-500 hover:text-red-500"><Trash2 size={16}/></button>
                             </div>
                          </div>
                       </div>
                    </div>
                  ))}
               </div>
            </div>

            {/* WEBHOOK CONFIG (MODAL-LIKE SECTION) */}
            <div className="bg-zinc-900/30 border border-zinc-800 rounded-3xl p-8 space-y-8">
               <h3 className="text-xs font-black uppercase text-red-500 tracking-widest flex items-center gap-2">⚙️ Configurar Novo Webhook</h3>
               <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                     <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">URL de Destino</label>
                        <input type="text" placeholder="https://api.seuservidor.com/webhook" className="w-full bg-black border border-zinc-800 p-3 rounded-xl text-xs outline-none focus:border-red-600 font-mono" />
                     </div>
                     <div className="space-y-2">
                        <div className="flex justify-between items-center">
                           <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Secret Key (HMAC SHA256)</label>
                           <button className="text-red-500 text-[10px] font-bold uppercase hover:underline">Regerar</button>
                        </div>
                        <div className="flex items-center gap-2 bg-black border border-zinc-800 p-3 rounded-xl">
                           <input type="password" value="noct_wh_sec_9918..." readOnly className="bg-transparent text-xs outline-none flex-1 font-mono text-zinc-500" />
                           <Copy size={14} className="text-zinc-700 cursor-pointer hover:text-white" />
                        </div>
                     </div>
                  </div>

                  <div className="space-y-4">
                     <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Eventos Disponíveis</label>
                     <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                        {EVENT_LIST.map(ev => (
                          <label key={ev} className="flex items-center gap-3 p-3 bg-black/20 border border-zinc-800 rounded-xl cursor-pointer hover:bg-zinc-900/50 transition-all group">
                             <input type="checkbox" className="w-4 h-4 accent-red-600 rounded" />
                             <span className="text-[10px] font-bold text-zinc-500 group-hover:text-zinc-200 truncate">{ev}</span>
                          </label>
                        ))}
                     </div>
                  </div>

                  <div className="flex items-center gap-6 pt-4 border-t border-zinc-800">
                     <div className="flex-1">
                        <p className="text-[10px] text-zinc-500 leading-relaxed italic">
                           * Enviamos payloads JSON via POST. Incluímos o header <span className="text-red-500 font-mono">X-Nocturna-Signature</span> para validação de integridade. Retentativa automática em caso de erro 5xx.
                        </p>
                     </div>
                     <button className="bg-red-600 text-white px-8 py-3 rounded-2xl font-black text-sm shadow-xl shadow-red-900/20 active:scale-95 transition-all">Salvar Endpoint</button>
                  </div>
               </div>
            </div>
         </div>
       )}

       {/* SECTION: CONNECTORS */}
       {activeTab === 'connectors' && (
         <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
            <h3 className="text-xs font-black uppercase text-zinc-500 tracking-widest flex items-center gap-2"><Globe size={14} /> Aplicativos Nativos & Conectores</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
               {[
                 { name: 'Zapier', desc: 'Conecte-se a +5.000 apps via Webhooks automáticos.', icon: <Zap size={24}/>, color: 'text-orange-500' },
                 { name: 'Make.com', desc: 'Automações visuais complexas e cenários personalizados.', icon: <RefreshCw size={24}/>, color: 'text-indigo-500' },
                 { name: 'HubSpot', desc: 'Sincronize perfis de leitoras e histórico de compras.', icon: <Database size={24}/>, color: 'text-orange-600' },
                 { name: 'Mailchimp', desc: 'Envie e-mails transacionais baseados em leitura.', icon: <Mail size={24}/>, color: 'text-yellow-500' }
               ].map(conn => (
                 <div key={conn.name} className="bg-zinc-900/30 border border-zinc-800 p-8 rounded-3xl space-y-6 hover:border-zinc-600 transition-all group cursor-pointer relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">{conn.icon}</div>
                    <div className={`w-12 h-12 rounded-2xl bg-black border border-zinc-800 flex items-center justify-center ${conn.color} shadow-inner`}>
                       {conn.icon}
                    </div>
                    <div className="space-y-2">
                       <h4 className="font-bold text-white">{conn.name}</h4>
                       <p className="text-[10px] text-zinc-500 leading-relaxed font-medium">{conn.desc}</p>
                    </div>
                    <button className="w-full py-2 bg-zinc-800 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-zinc-700 transition-colors">Conectar</button>
                 </div>
               ))}
            </div>

            <div className="bg-zinc-900/30 border border-zinc-800 p-8 rounded-3xl space-y-6">
               <div className="flex justify-between items-center">
                  <h3 className="text-xs font-black uppercase text-zinc-500 tracking-widest flex items-center gap-2"><Code size={16}/> Chaves de API de Leitura</h3>
                  <button className="text-red-500 text-[10px] font-black uppercase tracking-widest hover:underline">+ Gerar Nova Chave</button>
               </div>
               <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-black/40 border border-zinc-800 rounded-2xl group">
                     <div className="flex items-center gap-4">
                        <ShieldCheck className="text-emerald-500" size={18} />
                        <div>
                           <div className="text-xs font-bold text-white">Chave Produção - Main CRM</div>
                           <div className="text-[10px] text-zinc-500 font-mono">noct_live_••••••••••••••••3a9b</div>
                        </div>
                     </div>
                     <div className="flex items-center gap-3">
                        <span className="text-[9px] font-black bg-zinc-800 text-zinc-500 px-2 py-0.5 rounded uppercase">Full Access</span>
                        <button className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-500 hover:text-white"><Trash2 size={16}/></button>
                     </div>
                  </div>
               </div>
            </div>
         </div>
       )}

       {/* SECTION: LOGS & DIAGNOSTICS */}
       {activeTab === 'logs' && (
         <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
            <div className="bg-zinc-900/30 border border-zinc-800 rounded-3xl overflow-hidden">
               <div className="p-6 border-b border-zinc-800 flex justify-between items-center bg-black/20">
                  <h3 className="text-xs font-black uppercase text-zinc-500 tracking-widest">Atividade das Integrações</h3>
                  <div className="flex gap-4">
                     <select className="bg-zinc-900 border border-zinc-800 text-[10px] font-black uppercase px-3 py-1.5 rounded-xl outline-none">
                        <option>Todos os Eventos</option>
                        <option>Falhas (4xx/5xx)</option>
                     </select>
                     <button className="text-[10px] font-black uppercase text-zinc-500 hover:text-white flex items-center gap-1"><RefreshCw size={12}/> Limpar Logs</button>
                  </div>
               </div>

               <div className="divide-y divide-zinc-800/50">
                  {[
                    { event: 'payment.succeeded', source: 'Webhook (Kiwify)', time: 'Há 2 min', status: 'Success', code: 200, payload: '{ "id": "pay_9x...", "status": "approved" }' },
                    { event: 'user.created', source: 'Webhook (Zapier)', time: 'Há 15 min', status: 'Success', code: 200, payload: '{ "email": "leitora@..." }' },
                    { event: 'user.subscription.canceled', source: 'Webhook (Make)', time: 'Há 2h', status: 'Failed', code: 504, payload: '{ "id": "sub_4k..." }' },
                    { event: 'purchase', source: 'Meta CAPI', time: 'Há 4h', status: 'Success', code: 200, payload: 'event_id: 12345' },
                  ].map((log, i) => (
                    <div key={i} className="group hover:bg-zinc-800/20 transition-all">
                       <div className="flex items-center justify-between p-4">
                          <div className="flex items-center gap-4">
                             <span className={`w-2 h-2 rounded-full ${log.status === 'Success' ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
                             <div>
                                <div className="text-xs font-black text-white uppercase tracking-tight flex items-center gap-2">
                                   {log.event}
                                   <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded ${log.code === 200 ? 'bg-emerald-950/20 text-emerald-500' : 'bg-red-950/20 text-red-500'}`}>{log.code}</span>
                                </div>
                                <div className="text-[10px] text-zinc-600 font-medium">{log.source} • {log.time}</div>
                             </div>
                          </div>
                          <div className="flex items-center gap-3">
                             <button className="text-zinc-700 hover:text-white flex items-center gap-1 text-[10px] font-bold uppercase"><RefreshCw size={12}/> Reenviar</button>
                             <button className="p-2 text-zinc-700 hover:text-white transition-colors group-hover:bg-zinc-900 rounded-lg"><ExternalLink size={14} /></button>
                          </div>
                       </div>
                       <div className="px-10 pb-4 hidden group-hover:block animate-in slide-in-from-top-1 duration-200">
                          <div className="bg-black border border-zinc-800 rounded-xl p-4 font-mono text-[10px] text-zinc-500">
                             <div className="flex justify-between mb-2">
                                <span className="text-zinc-700 font-bold uppercase">Payload Enviado:</span>
                                <span className="text-[8px] text-zinc-800">UTF-8 • JSON</span>
                             </div>
                             {log.payload}
                          </div>
                       </div>
                    </div>
                  ))}
               </div>
            </div>
         </div>
       )}
    </div>
  );
}
