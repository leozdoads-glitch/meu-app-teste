
import React, { useState, useMemo, useEffect } from 'react';
import { 
  Search, UserPlus, Shield, Clock, Mail, MoreVertical, 
  ChevronLeft, Save, CheckCircle2, AlertCircle, Calendar, 
  ShieldCheck, User as UserIcon, Trash2, Zap, Key, 
  Layers, X, Filter, Loader2, ArrowRight, UserCheck, ShieldAlert
} from 'lucide-react';
import { User, UserRole, ReadingProgress } from '../../types';

// Componente de Erro (Boundary local) para evitar tela preta
const ErrorFallback = ({ error, reset }: { error: string, reset: () => void }) => (
  <div className="flex flex-col items-center justify-center p-12 bg-red-950/10 border border-red-900/20 rounded-[2.5rem] text-center space-y-4">
    <ShieldAlert size={48} className="text-red-500" />
    <h3 className="text-xl font-serif font-black text-white">Ops! Algo deu errado.</h3>
    <p className="text-zinc-500 text-sm max-w-md">{error}</p>
    <button onClick={reset} className="px-6 py-2 bg-red-600 text-white rounded-xl font-bold text-xs uppercase tracking-widest">Tentar Novamente</button>
  </div>
);

export default function CommunityView({ store }: any) {
  const { users = [], setUsers, readingProgress = [] } = store;
  
  // Estados de Visualização
  const [viewMode, setViewMode] = useState<'list' | 'add' | 'bulk' | 'details'>('list');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Busca e Filtros
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPlan, setFilterPlan] = useState<'all' | 'premium' | 'basic'>('all');
  const [filterAccess, setFilterAccess] = useState<'all' | 'active' | 'expired'>('all');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  // Form Individual
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'READER' as UserRole,
    duration: 30,
  });

  // Form Bulk
  const [bulkData, setBulkData] = useState({
    emails: '',
    duration: 30,
  });

  // Configuração de Funções/Cargos
  const roles: { id: UserRole; label: string; color: string; desc: string }[] = [
    { id: 'MASTER', label: 'Master', color: 'text-red-500 bg-red-950/20 border-red-900/50', desc: 'Controle Total.' },
    { id: 'ADMIN', label: 'Admin', color: 'text-orange-500 bg-orange-950/20 border-orange-900/50', desc: 'Gestão Editorial.' },
    { id: 'READER', label: 'Leitor', color: 'text-emerald-500 bg-emerald-950/20 border-emerald-900/50', desc: 'Acesso Padrão.' },
  ];

  // Helper: Cálculo de métricas por usuário
  const getUserStats = (userId: string) => {
    const userProgress = readingProgress.filter((p: ReadingProgress) => p.userId === userId);
    const completed = userProgress.filter((p: ReadingProgress) => p.percent >= 100).length;
    const readDays = new Set(userProgress.map((p: ReadingProgress) => p.lastRead.split('T')[0])).size;
    return { completed, readDays };
  };

  // Helper: Status de Expiração
  const getAccessStatus = (user: User) => {
    if (!user.expiresAt) return user.isPremium ? 'active' : 'basic';
    const isExpired = new Date(user.expiresAt) < new Date();
    return isExpired ? 'expired' : 'active';
  };

  // Lógica de Filtragem e Ordenação
  const filteredUsers = useMemo(() => {
    try {
      return users.filter((u: User) => {
        const matchesSearch = u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                             u.email.toLowerCase().includes(searchTerm.toLowerCase());
        
        const status = getAccessStatus(u);
        const matchesPlan = filterPlan === 'all' || (filterPlan === 'premium' ? u.isPremium : !u.isPremium);
        const matchesAccess = filterAccess === 'all' || filterAccess === status;

        return matchesSearch && matchesPlan && matchesAccess;
      });
    } catch (e) {
      console.error("Erro ao filtrar usuários:", e);
      return [];
    }
  }, [users, searchTerm, filterPlan, filterAccess]);

  // Ações
  const handleAddSingle = (e: React.FormEvent) => {
    e.preventDefault();
    if (users.find((u: User) => u.email.toLowerCase() === formData.email.toLowerCase())) {
      alert("Este e-mail já possui acesso.");
      return;
    }

    const expiry = new Date();
    expiry.setDate(expiry.getDate() + formData.duration);

    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      name: formData.name || 'Nova Leitora',
      email: formData.email,
      role: formData.role,
      isPremium: true,
      createdAt: new Date().toISOString(),
      expiresAt: expiry.toISOString(),
    };

    setUsers([...users, newUser]);
    setViewMode('list');
    setFormData({ name: '', email: '', role: 'READER', duration: 30 });
  };

  const handleAddBulk = (e: React.FormEvent) => {
    e.preventDefault();
    const emails = bulkData.emails.split(/[\n,]+/).map(e => e.trim()).filter(e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e));
    
    if (emails.length === 0) {
      alert("Nenhum e-mail válido encontrado.");
      return;
    }

    const expiry = new Date();
    expiry.setDate(expiry.getDate() + bulkData.duration);
    
    const newUsers: User[] = emails.map(email => ({
      id: Math.random().toString(36).substr(2, 9),
      name: 'Membro Clube',
      email,
      role: 'READER',
      isPremium: true,
      createdAt: new Date().toISOString(),
      expiresAt: expiry.toISOString(),
    }));

    setUsers([...users, ...newUsers]);
    setViewMode('list');
    setBulkData({ emails: '', duration: 30 });
  };

  const adjustAccess = (userId: string, days: number) => {
    setUsers(users.map((u: User) => {
      if (u.id === userId) {
        const current = u.expiresAt ? new Date(u.expiresAt) : new Date();
        current.setDate(current.getDate() + days);
        return { ...u, expiresAt: current.toISOString(), isPremium: true };
      }
      return u;
    }));
  };

  const resetPassword = (email: string) => {
    alert(`Link de recuperação enviado para: ${email}`);
  };

  if (error) return <ErrorFallback error={error} reset={() => setError(null)} />;

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-32">
      
      {/* HEADER DINÂMICO */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black mb-1">Gestão de Usuários</h1>
          <p className="text-zinc-500 text-sm font-medium">Controle de acesso, planos e métricas de leitura.</p>
        </div>
        
        <div className="flex gap-2">
          <button 
            onClick={() => setViewMode('bulk')}
            className="flex-1 md:flex-none px-6 py-3 bg-zinc-900 border border-zinc-800 text-zinc-400 rounded-2xl font-black text-xs uppercase tracking-widest hover:text-white transition-all flex items-center justify-center gap-2"
          >
            <Layers size={18} /> Adicionar em Lote
          </button>
          <button 
            onClick={() => setViewMode('add')}
            className="flex-1 md:flex-none px-6 py-3 bg-red-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-red-700 transition-all shadow-xl shadow-red-900/20"
          >
            <UserPlus size={18} /> Novo Membro
          </button>
        </div>
      </div>

      {/* PAINEL DE BUSCA E FILTROS */}
      <div className="bg-zinc-900/30 border border-zinc-800 rounded-[2.5rem] p-6 md:p-8 space-y-6 shadow-xl">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600" size={18} />
            <input 
              type="text" 
              placeholder="Buscar por nome ou e-mail..." 
              className="w-full bg-black border border-zinc-800 rounded-2xl py-3.5 pl-12 pr-4 text-sm focus:border-red-600 outline-none transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="flex gap-2 overflow-x-auto pb-2 lg:pb-0 hide-scrollbar">
            <div className="flex items-center gap-2 bg-black border border-zinc-800 p-1 rounded-2xl shrink-0">
               <span className="text-[9px] font-black uppercase text-zinc-600 px-3">Plano:</span>
               {['all', 'premium', 'basic'].map((p) => (
                 <button 
                   key={p} 
                   onClick={() => setFilterPlan(p as any)}
                   className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${filterPlan === p ? 'bg-zinc-800 text-white' : 'text-zinc-600 hover:text-zinc-400'}`}
                 >
                   {p === 'all' ? 'Todos' : p === 'premium' ? 'Premium' : 'Básico'}
                 </button>
               ))}
            </div>
            
            <div className="flex items-center gap-2 bg-black border border-zinc-800 p-1 rounded-2xl shrink-0">
               <span className="text-[9px] font-black uppercase text-zinc-600 px-3">Acesso:</span>
               {['all', 'active', 'expired'].map((a) => (
                 <button 
                   key={a} 
                   onClick={() => setFilterAccess(a as any)}
                   className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${filterAccess === a ? 'bg-zinc-800 text-white' : 'text-zinc-600 hover:text-zinc-400'}`}
                 >
                   {a === 'all' ? 'Todos' : a === 'active' ? 'Ativo' : 'Expirado'}
                 </button>
               ))}
            </div>
          </div>
        </div>

        {/* LISTAGEM PRINCIPAL */}
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[1000px]">
            <thead className="border-b border-zinc-800">
              <tr>
                <th className="pb-4 px-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Usuária</th>
                <th className="pb-4 px-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest text-center">Nível / Plano</th>
                <th className="pb-4 px-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest text-center">Status Acesso</th>
                <th className="pb-4 px-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest text-center">Leitura</th>
                <th className="pb-4 px-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/50">
              {filteredUsers.length > 0 ? filteredUsers.map((user: User) => {
                const stats = getUserStats(user.id);
                const status = getAccessStatus(user);
                const daysLeft = user.expiresAt ? Math.ceil((new Date(user.expiresAt).getTime() - new Date().getTime()) / (1000 * 3600 * 24)) : 0;
                
                return (
                  <tr key={user.id} className="group hover:bg-white/[0.02] transition-all">
                    <td className="py-5 px-4">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center font-black text-xs text-zinc-500 overflow-hidden">
                          {user.avatarUrl ? <img src={user.avatarUrl} className="w-full h-full object-cover" /> : user.name.charAt(0)}
                        </div>
                        <div>
                          <div className="font-bold text-white leading-tight">{user.name}</div>
                          <div className="text-[10px] text-zinc-500 flex items-center gap-1"><Mail size={10}/> {user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-5 px-4 text-center">
                      <div className="flex flex-col items-center gap-1">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${roles.find(r => r.id === user.role)?.color || 'border-zinc-800'}`}>
                          {user.role}
                        </span>
                        {user.isPremium && <span className="text-[8px] font-black text-red-500 uppercase tracking-widest">★ Premium</span>}
                      </div>
                    </td>
                    <td className="py-5 px-4 text-center">
                      <div className="flex flex-col items-center">
                        <span className={`text-[10px] font-black uppercase tracking-widest ${status === 'expired' ? 'text-red-600' : 'text-emerald-500'}`}>
                          {status === 'active' ? 'Ativo' : status === 'expired' ? 'Expirado' : 'Básico'}
                        </span>
                        {user.expiresAt && <span className="text-[9px] text-zinc-600 font-bold">{daysLeft > 0 ? `${daysLeft} dias restantes` : 'Expirou'}</span>}
                      </div>
                    </td>
                    <td className="py-5 px-4 text-center">
                      <div className="flex justify-center gap-4">
                         <div className="flex flex-col items-center">
                            <span className="text-sm font-black text-white">{stats.completed}</span>
                            <span className="text-[8px] font-bold uppercase text-zinc-600">Lidos</span>
                         </div>
                         <div className="flex flex-col items-center">
                            <span className="text-sm font-black text-white">{stats.readDays}</span>
                            <span className="text-[8px] font-bold uppercase text-zinc-600">Streak</span>
                         </div>
                      </div>
                    </td>
                    <td className="py-5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => adjustAccess(user.id, 30)} className="p-2 bg-zinc-800 text-zinc-400 hover:text-white rounded-lg transition-colors" title="+30 Dias"><Zap size={14}/></button>
                        <button onClick={() => resetPassword(user.email)} className="p-2 bg-zinc-800 text-zinc-400 hover:text-white rounded-lg transition-colors" title="Resetar Senha"><Key size={14}/></button>
                        <button onClick={() => { setSelectedUser(user); setViewMode('details'); }} className="p-2 bg-zinc-800 text-zinc-400 hover:text-white rounded-lg transition-colors"><MoreVertical size={14}/></button>
                      </div>
                    </td>
                  </tr>
                );
              }) : (
                <tr>
                  <td colSpan={5} className="py-20 text-center">
                    <div className="flex flex-col items-center gap-4 opacity-40">
                      <UserIcon size={48} className="text-zinc-700" />
                      <div className="space-y-1">
                        <p className="text-zinc-500 font-bold uppercase text-xs tracking-widest">Nenhuma leitora encontrada.</p>
                        <button onClick={() => setViewMode('add')} className="text-red-500 text-[10px] font-black uppercase hover:underline">Adicionar Membro</button>
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL: ADIÇÃO INDIVIDUAL */}
      {viewMode === 'add' && (
        <div className="fixed inset-0 z-[200] bg-black/95 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in">
          <section className="bg-zinc-900 border border-zinc-800 w-full max-w-md rounded-[2.5rem] p-10 shadow-2xl space-y-8 animate-in zoom-in-95">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-serif font-black text-white">Novo Membro</h3>
                <p className="text-[10px] text-zinc-500 font-black uppercase tracking-widest">Adicionar acesso individual</p>
              </div>
              <button onClick={() => setViewMode('list')} className="text-zinc-500 hover:bg-zinc-800 p-2 rounded-xl transition-colors"><X size={24} /></button>
            </div>
            
            <form onSubmit={handleAddSingle} className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase text-zinc-600 tracking-widest px-2">Nome Completo</label>
                <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-black border border-zinc-800 rounded-2xl p-4 text-sm text-white" placeholder="Ex: Maria Sombra" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase text-zinc-600 tracking-widest px-2">E-mail (Obrigatório)</label>
                <input type="email" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full bg-black border border-zinc-800 rounded-2xl p-4 text-sm text-white" placeholder="email@exemplo.com" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase text-zinc-600 tracking-widest px-2">Duração (Dias)</label>
                <select value={formData.duration} onChange={e => setFormData({...formData, duration: Number(e.target.value)})} className="w-full bg-black border border-zinc-800 rounded-2xl p-4 text-sm text-white">
                  {[7, 30, 90, 180, 365].map(d => <option key={d} value={d}>{d} Dias de Acesso</option>)}
                </select>
              </div>
              <div className="pt-4">
                <button type="submit" className="w-full bg-red-600 text-white py-5 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-red-900/20 active:scale-95 transition-all">Liberar Acesso</button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* MODAL: ADIÇÃO EM LOTE */}
      {viewMode === 'bulk' && (
        <div className="fixed inset-0 z-[200] bg-black/95 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in">
          <section className="bg-zinc-900 border border-zinc-800 w-full max-w-xl rounded-[2.5rem] p-10 shadow-2xl space-y-8 animate-in zoom-in-95">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-serif font-black text-white">Importar em Lote</h3>
                <p className="text-[10px] text-zinc-500 font-black uppercase tracking-widest">Adicionar múltiplas leitoras</p>
              </div>
              <button onClick={() => setViewMode('list')} className="text-zinc-500 hover:bg-zinc-800 p-2 rounded-xl transition-colors"><X size={24} /></button>
            </div>
            
            <form onSubmit={handleAddBulk} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-zinc-600 tracking-widest px-2">Lista de E-mails</label>
                <textarea 
                  rows={8} required
                  value={bulkData.emails}
                  onChange={e => setBulkData({...bulkData, emails: e.target.value})}
                  className="w-full bg-black border border-zinc-800 rounded-2xl p-4 text-sm text-white resize-none font-mono" 
                  placeholder="Cole aqui os e-mails separados por vírgula ou um por linha..."
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase text-zinc-600 tracking-widest px-2">Acesso para Todos (Dias)</label>
                <select value={bulkData.duration} onChange={e => setBulkData({...bulkData, duration: Number(e.target.value)})} className="w-full bg-black border border-zinc-800 rounded-2xl p-4 text-sm text-white">
                   {[30, 90, 180, 365].map(d => <option key={d} value={d}>{d} Dias de Acesso</option>)}
                </select>
              </div>
              <div className="pt-4">
                <button type="submit" className="w-full bg-red-600 text-white py-5 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-red-900/20 active:scale-95 transition-all">Importar Lista</button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* DRAWER: DETALHES DO USUÁRIO */}
      {viewMode === 'details' && selectedUser && (
        <div className="fixed inset-0 z-[210] flex justify-end animate-in fade-in">
           <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setViewMode('list')}></div>
           <section className="relative w-full max-w-md bg-zinc-950 border-l border-zinc-800 h-full p-8 md:p-12 shadow-2xl animate-in slide-in-from-right duration-500 flex flex-col">
              <div className="flex items-center justify-between mb-12">
                 <button onClick={() => setViewMode('list')} className="p-3 bg-zinc-900 rounded-2xl hover:bg-zinc-800 text-zinc-500"><ChevronLeft size={24} /></button>
                 <span className="text-[10px] font-black uppercase tracking-widest text-zinc-600">Ficha da Leitora</span>
              </div>

              <div className="flex-1 space-y-10 overflow-y-auto hide-scrollbar">
                 <div className="flex flex-col items-center text-center gap-4">
                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-red-600 to-purple-800 border-4 border-zinc-900 shadow-2xl overflow-hidden flex items-center justify-center font-black text-2xl">
                       {selectedUser.avatarUrl ? <img src={selectedUser.avatarUrl} className="w-full h-full object-cover" /> : selectedUser.name.charAt(0)}
                    </div>
                    <div>
                       <h2 className="text-2xl font-serif font-black">{selectedUser.name}</h2>
                       <p className="text-zinc-500 text-sm font-medium">{selectedUser.email}</p>
                    </div>
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                    <div className="bg-zinc-900/40 border border-zinc-800 p-5 rounded-3xl text-center">
                       <div className="text-2xl font-black text-white">{getUserStats(selectedUser.id).completed}</div>
                       <div className="text-[9px] font-black uppercase text-zinc-600 tracking-widest">Concluídos</div>
                    </div>
                    <div className="bg-zinc-900/40 border border-zinc-800 p-5 rounded-3xl text-center">
                       <div className="text-2xl font-black text-white">{getUserStats(selectedUser.id).readDays}</div>
                       <div className="text-[9px] font-black uppercase text-zinc-600 tracking-widest">Dias Ativa</div>
                    </div>
                 </div>

                 <div className="space-y-6">
                    <div className="space-y-2">
                       <h4 className="text-[10px] font-black uppercase text-zinc-500 tracking-widest border-b border-zinc-900 pb-2">Status do Acesso</h4>
                       <div className="flex items-center justify-between py-2">
                          <span className="text-sm font-bold text-zinc-200">Expira em:</span>
                          <span className="text-sm font-black text-red-500">{selectedUser.expiresAt ? new Date(selectedUser.expiresAt).toLocaleDateString('pt-BR') : 'Vitalício'}</span>
                       </div>
                    </div>

                    <div className="space-y-3 pt-6">
                       <button onClick={() => adjustAccess(selectedUser.id, 7)} className="w-full p-4 bg-zinc-900 hover:bg-zinc-800 rounded-2xl flex items-center justify-between transition-all group">
                          <span className="text-xs font-bold text-zinc-300">Dar +7 Dias de Bônus</span>
                          <Zap size={16} className="text-yellow-600 group-hover:scale-125 transition-all" />
                       </button>
                       <button onClick={() => adjustAccess(selectedUser.id, 30)} className="w-full p-4 bg-zinc-900 hover:bg-zinc-800 rounded-2xl flex items-center justify-between transition-all group">
                          <span className="text-xs font-bold text-zinc-300">Renovar Assinatura (+30 Dias)</span>
                          <RefreshCw size={16} className="text-red-600 group-hover:rotate-180 transition-all duration-500" />
                       </button>
                       <button onClick={() => resetPassword(selectedUser.email)} className="w-full p-4 bg-zinc-900 hover:bg-zinc-800 rounded-2xl flex items-center justify-between transition-all group">
                          <span className="text-xs font-bold text-zinc-300">Gerar Nova Senha</span>
                          <Key size={16} className="text-zinc-500" />
                       </button>
                    </div>
                 </div>
              </div>

              <div className="pt-10 border-t border-zinc-900">
                 <button onClick={() => { if(window.confirm('Excluir acesso permanentemente?')) { setUsers(users.filter((u:User) => u.id !== selectedUser.id)); setViewMode('list'); } }} className="w-full py-4 text-red-600 font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-red-950/20 rounded-2xl transition-all">
                    <Trash2 size={16} /> Excluir Usuária do Sistema
                 </button>
              </div>
           </section>
        </div>
      )}
    </div>
  );
}

// Helper icons needed for this view
const RefreshCw = ({ size, className }: any) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
    <path d="M21 3v5h-5" />
    <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
    <path d="M3 21v-5h5" />
  </svg>
);
