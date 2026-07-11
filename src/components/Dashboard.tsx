import React from "react";
import { Lead, DashboardStats } from "../types";
import { 
  Users, 
  Search, 
  Phone, 
  Star, 
  Calendar, 
  MapPin, 
  ArrowRight,
  TrendingUp,
  Award
} from "lucide-react";
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Cell,
  PieChart,
  Pie,
  Legend
} from "recharts";

interface DashboardProps {
  stats: DashboardStats;
  onNavigate: (tab: string) => void;
}

export default function Dashboard({ stats, onNavigate }: DashboardProps) {
  // Beautiful custom colors for charts
  const COLORS = ["#f97316", "#3b82f6", "#10b981", "#8b5cf6", "#ec4899", "#eab308"];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight">Painel de Controle</h1>
        <p className="text-slate-400 mt-1 text-sm">
          Visão geral das suas campanhas de prospecção e extrações do Google Maps.
        </p>
      </div>

      {/* Grid de Métricas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card 1: Total Leads */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm shadow-xl flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Leads no Banco</span>
            <h3 className="text-3xl font-extrabold text-white mt-1">{stats.totalLeads}</h3>
            <div className="flex items-center gap-1 text-emerald-500 text-xs mt-2 font-medium">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Base atualizada</span>
            </div>
          </div>
          <div className="p-4 bg-orange-500/10 rounded-2xl border border-orange-500/20 text-orange-500">
            <Users className="w-6 h-6" />
          </div>
        </div>

        {/* Card 2: Total Extractions */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm shadow-xl flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Extrações Realizadas</span>
            <h3 className="text-3xl font-extrabold text-white mt-1">{stats.totalExtractions}</h3>
            <div className="flex items-center gap-1 text-slate-400 text-xs mt-2">
              <Calendar className="w-3.5 h-3.5" />
              <span>Diferentes buscas</span>
            </div>
          </div>
          <div className="p-4 bg-blue-500/10 rounded-2xl border border-blue-500/20 text-blue-500">
            <Search className="w-6 h-6" />
          </div>
        </div>

        {/* Card 3: Leads com Telefone */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm shadow-xl flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Leads com Telefone</span>
            <h3 className="text-3xl font-extrabold text-white mt-1">{stats.leadsWithPhone}</h3>
            <div className="flex items-center gap-1 text-emerald-500 text-xs mt-2 font-medium">
              <span>{stats.totalLeads > 0 ? Math.round((stats.leadsWithPhone / stats.totalLeads) * 100) : 0}% de contato imediato</span>
            </div>
          </div>
          <div className="p-4 bg-emerald-500/10 rounded-2xl border border-emerald-500/20 text-emerald-500">
            <Phone className="w-6 h-6" />
          </div>
        </div>

        {/* Card 4: Média de Avaliação */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm shadow-xl flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Avaliação Média</span>
            <h3 className="text-3xl font-extrabold text-white mt-1">{stats.averageRating} <span className="text-lg text-slate-500 font-normal">/5</span></h3>
            <div className="flex items-center gap-1 text-amber-500 text-xs mt-2 font-medium">
              <Star className="w-3.5 h-3.5 fill-current" />
              <span>Média de reputação</span>
            </div>
          </div>
          <div className="p-4 bg-amber-500/10 rounded-2xl border border-amber-500/20 text-amber-500">
            <Award className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Gráficos e Distribuição */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Gráfico 1: Categorias de Leads */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 shadow-lg">
          <h2 className="text-lg font-bold text-white mb-4">Leads por Categoria</h2>
          {stats.categoryDistribution.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.categoryDistribution} margin={{ top: 10, right: 10, left: -20, bottom: 10 }}>
                  <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px' }}
                    labelStyle={{ color: '#fff', fontWeight: 'bold' }}
                    itemStyle={{ color: '#f97316' }}
                  />
                  <Bar dataKey="value" radius={[8, 8, 0, 0]} barSize={40}>
                    {stats.categoryDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-slate-500">
              <Users className="w-10 h-10 mb-2 opacity-30" />
              <span>Sem categorias cadastradas ainda.</span>
            </div>
          )}
        </div>

        {/* Gráfico 2: Cidades */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 shadow-lg">
          <h2 className="text-lg font-bold text-white mb-4">Principais Cidades</h2>
          {stats.cityDistribution.length > 0 ? (
            <div className="h-64 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.cityDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {stats.cityDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[(index + 2) % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Legend 
                    verticalAlign="bottom" 
                    height={36} 
                    formatter={(value) => <span className="text-slate-300 text-xs">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-slate-500">
              <MapPin className="w-10 h-10 mb-2 opacity-30" />
              <span>Sem cidades mapeadas ainda.</span>
            </div>
          )}
        </div>
      </div>

      {/* Leads Recentes */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 shadow-lg">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-white">Leads Adicionados Recentemente</h2>
          <button 
            onClick={() => onNavigate("banco")}
            className="flex items-center gap-1.5 text-orange-500 hover:text-orange-400 text-xs font-semibold bg-orange-500/5 hover:bg-orange-500/10 px-3.5 py-1.5 rounded-xl border border-orange-500/10 transition-all cursor-pointer"
          >
            <span>Ver Banco Completo</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {stats.recentLeads.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-950/40 text-xs font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-800/60">
                <tr>
                  <th className="py-3 px-4">Nome da Empresa</th>
                  <th className="py-3 px-4">Telefone</th>
                  <th className="py-3 px-4">Website</th>
                  <th className="py-3 px-4">Categoria</th>
                  <th className="py-3 px-4">Localização</th>
                  <th className="py-3 px-4">Avaliação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {stats.recentLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-slate-850/30 transition-colors">
                    <td className="py-4 px-4 font-semibold text-white">{lead.name}</td>
                    <td className="py-4 px-4">
                      {lead.phone ? (
                        <span className="flex items-center gap-1.5 text-emerald-400">
                          <Phone className="w-3.5 h-3.5" />
                          {lead.phone}
                        </span>
                      ) : (
                        <span className="text-slate-500">Sem telefone</span>
                      )}
                    </td>
                    <td className="py-4 px-4 max-w-[150px] truncate text-slate-400">
                      {lead.website ? (
                        <a href={lead.website} target="_blank" rel="noopener noreferrer" className="hover:text-blue-400 hover:underline">
                          {lead.website.replace(/^https?:\/\/(www\.)?/, '')}
                        </a>
                      ) : (
                        <span className="text-slate-600">—</span>
                      )}
                    </td>
                    <td className="py-4 px-4">
                      <span className="bg-slate-800 text-slate-300 text-xs px-2.5 py-1 rounded-full font-medium border border-slate-700/50">
                        {lead.category}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-xs font-medium text-slate-400">{lead.city}</td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 text-amber-500 fill-current" />
                        <span className="text-white font-semibold">{lead.rating || "N/A"}</span>
                        <span className="text-slate-500 text-xs">({lead.reviewsCount || 0})</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-slate-500 bg-slate-950/20 rounded-xl border border-dashed border-slate-800">
            <Users className="w-12 h-12 mb-3 opacity-20" />
            <p className="text-slate-400 font-medium">Nenhum lead encontrado no banco.</p>
            <p className="text-slate-500 text-xs mt-1">Vá para o Extrator Maps para começar a extrair!</p>
          </div>
        )}
      </div>
    </div>
  );
}
