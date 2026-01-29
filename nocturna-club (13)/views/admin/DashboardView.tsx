
import React, { useState } from 'react';
import { 
  Users, BookOpen, CreditCard, TrendingUp, Clock, 
  BarChart3, PieChart as PieIcon, ArrowUpRight, ArrowDownRight 
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';

const data = [
  { name: '01/02', users: 400, reads: 2400 },
  { name: '05/02', users: 300, reads: 1398 },
  { name: '10/02', users: 900, reads: 9800 },
  { name: '15/02', users: 1500, reads: 12000 },
  { name: '20/02', users: 2100, reads: 18000 },
  { name: '25/02', users: 2400, reads: 22000 },
  { name: '28/02', users: 2700, reads: 25000 },
];

const MetricCard = ({ title, value, trend, icon: Icon, description }: any) => (
  <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-2xl hover:border-red-900/30 transition-all group">
    <div className="flex items-center justify-between mb-4">
      <div className="p-2.5 bg-zinc-800 rounded-xl group-hover:bg-red-900/20 group-hover:text-red-500 transition-colors">
        <Icon size={20} />
      </div>
      {trend && (
        <span className={`text-xs font-bold flex items-center gap-0.5 ${trend > 0 ? 'text-emerald-500' : 'text-red-500'}`}>
          {trend > 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
          {Math.abs(trend)}%
        </span>
      )}
    </div>
    <div className="space-y-1">
      <h3 className="text-zinc-500 text-xs font-bold uppercase tracking-widest">{title}</h3>
      <div className="text-2xl font-black text-white">{value}</div>
      <p className="text-[10px] text-zinc-600 font-medium">{description || 'Total no período selecionado'}</p>
    </div>
  </div>
);

export default function DashboardView({ store }: any) {
  const [period, setPeriod] = useState('30d');

  return (
    <div className="space-y-10">
      {/* Header with period filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black mb-1">Visão Geral</h1>
          <p className="text-zinc-500 text-sm">Acompanhe o crescimento da Nocturna Club</p>
        </div>
        
        <div className="flex items-center bg-zinc-900 p-1 rounded-xl border border-zinc-800">
          <button 
            onClick={() => setPeriod('7d')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${period === '7d' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-white'}`}
          >
            7 dias
          </button>
          <button 
            onClick={() => setPeriod('30d')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${period === '30d' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-white'}`}
          >
            30 dias
          </button>
          <button 
            onClick={() => setPeriod('90d')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${period === '90d' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-white'}`}
          >
            90 dias
          </button>
        </div>
      </div>

      {/* Main Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard title="Usuárias Ativas" value="2.482" trend={12.5} icon={Users} description="Leitoras que abriram o app" />
        <MetricCard title="Leituras Totais" value="48.910" trend={24.2} icon={BookOpen} description="Capítulos consumidos" />
        <MetricCard title="Novas Assinantes" value="142" trend={8.1} icon={CreditCard} description="Novas conversões premium" />
        <MetricCard title="Tempo Médio" value="22min" trend={-2.4} icon={Clock} description="Permanência por sessão" />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-zinc-900/30 border border-zinc-800 p-8 rounded-2xl">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-bold flex items-center gap-2"><TrendingUp size={18} className="text-red-500" /> Engajamento de Leitura</h3>
            <div className="flex gap-4">
              <div className="flex items-center gap-2 text-[10px] uppercase font-bold text-zinc-500">
                <div className="w-2 h-2 rounded-full bg-red-600"></div> Leituras
              </div>
              <div className="flex items-center gap-2 text-[10px] uppercase font-bold text-zinc-500">
                <div className="w-2 h-2 rounded-full bg-zinc-700"></div> Visitantes
              </div>
            </div>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorReads" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#dc2626" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#dc2626" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#18181b" vertical={false} />
                <XAxis dataKey="name" stroke="#52525b" fontSize={10} axisLine={false} tickLine={false} />
                <YAxis stroke="#52525b" fontSize={10} axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#09090b', border: '1px solid #27272a', borderRadius: '12px' }}
                  itemStyle={{ fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="reads" stroke="#dc2626" fillOpacity={1} fill="url(#colorReads)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-zinc-900/30 border border-zinc-800 p-8 rounded-2xl">
           <h3 className="text-lg font-bold mb-8 flex items-center gap-2"><BarChart3 size={18} className="text-purple-500" /> Top Livros (Consumo)</h3>
           <div className="space-y-6">
              {[
                { title: "Sombras da Obsessão", pct: 85, color: "bg-red-600" },
                { title: "O Preço do Pecado", pct: 62, color: "bg-zinc-600" },
                { title: "Toque de Vidro", pct: 45, color: "bg-zinc-700" },
                { title: "Herdeiro do Caos", pct: 30, color: "bg-zinc-800" },
              ].map((book, i) => (
                <div key={i} className="space-y-2">
                   <div className="flex justify-between text-xs font-bold uppercase tracking-tighter">
                      <span className="text-zinc-200">{book.title}</span>
                      <span className="text-zinc-500">{book.pct}%</span>
                   </div>
                   <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                      <div className={`h-full ${book.color} transition-all duration-1000`} style={{ width: `${book.pct}%` }}></div>
                   </div>
                </div>
              ))}
           </div>
        </div>
      </div>

      {/* Funnel Section */}
      <div className="bg-zinc-900/30 border border-zinc-800 p-8 rounded-2xl">
         <h3 className="text-lg font-bold mb-8">Funil de Conversão</h3>
         <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            {[
              { label: "Sessões", val: "12.400" },
              { label: "Home / Explorar", val: "8.200" },
              { label: "Página Livro", val: "4.500" },
              { label: "Leitura Iniciada", val: "3.100" },
              { label: "Clique Checkout", val: "680" },
              { label: "Premium Ativado", val: "142" },
            ].map((step, i, arr) => (
              <React.Fragment key={i}>
                <div className="flex-1 text-center p-4 rounded-xl bg-zinc-900/50 border border-zinc-800 relative z-10 w-full md:w-auto">
                   <div className="text-[10px] font-bold uppercase text-zinc-500 mb-1">{step.label}</div>
                   <div className="text-xl font-black text-white">{step.val}</div>
                </div>
                {i < arr.length - 1 && (
                  <div className="text-zinc-700 md:rotate-0 rotate-90 py-2">
                     <ArrowUpRight size={16} />
                  </div>
                )}
              </React.Fragment>
            ))}
         </div>
      </div>
    </div>
  );
}
