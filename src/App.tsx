import React, { useState, useEffect } from "react";
import { Lead, DashboardStats } from "./types";
import Dashboard from "./components/Dashboard";
import ExtratorMaps from "./components/ExtratorMaps";
import BancoLeads from "./components/BancoLeads";
import AbordarLeads from "./components/AbordarLeads";
import VisualizarMapa from "./components/VisualizarMapa";
import { 
  TrendingUp, 
  Search, 
  Database, 
  MessageSquare, 
  Loader2, 
  AlertCircle,
  Menu,
  X,
  User,
  ExternalLink,
  ShieldAlert,
  Map
} from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [leads, setLeads] = useState<Lead[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [mapSyncQuery, setMapSyncQuery] = useState("");

  // Fetch all leads & stats
  const fetchData = async () => {
    try {
      const [leadsRes, statsRes] = await Promise.all([
        fetch("/api/leads"),
        fetch("/api/stats")
      ]);

      if (!leadsRes.ok || !statsRes.ok) {
        throw new Error("Erro ao carregar dados do servidor");
      }

      const leadsData = await leadsRes.json();
      const statsData = await statsRes.json();

      setLeads(leadsData);
      setStats(statsData);
      setError(null);
    } catch (err: any) {
      console.error(err);
      setError("Erro de conexão com a API do servidor. Certifique-se de que o backend está ativo.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Action helpers
  const handleRefresh = async () => {
    await fetchData();
  };

  const handleAddLead = async (newLead: Omit<Lead, "id" | "extractedAt" | "searchTerm">): Promise<boolean> => {
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newLead)
      });
      if (response.ok) {
        await fetchData();
        return true;
      }
      return false;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const handleDeleteLead = async (id: string): Promise<boolean> => {
    try {
      const response = await fetch(`/api/leads/${id}`, {
        method: "DELETE"
      });
      if (response.ok) {
        await fetchData();
        return true;
      }
      return false;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const handleBatchDeleteLeads = async (ids: string[]): Promise<boolean> => {
    try {
      const response = await fetch("/api/leads/batch-delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids })
      });
      if (response.ok) {
        await fetchData();
        return true;
      }
      return false;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  // Nav items configuration
  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: TrendingUp },
    { id: "extrator", label: "Extrator Maps", icon: Search },
    { id: "mapa", label: "Visualizar Mapa", icon: Map },
    { id: "banco", label: "Banco de Leads", icon: Database },
    { id: "abordar", label: "Abordar Leads", icon: MessageSquare }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row antialiased">
      
      {/* MOBILE HEADER */}
      <header className="md:hidden bg-slate-900 border-b border-slate-800 px-6 py-4 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center font-display font-black text-slate-950 text-sm tracking-tighter">
            OL
          </div>
          <span className="font-display font-extrabold text-white text-lg tracking-tight">One Leads</span>
        </div>
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="text-slate-400 hover:text-white p-2 hover:bg-slate-800 rounded-lg cursor-pointer transition-colors"
        >
          {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* SIDEBAR NAVIGATION (Desktop and Mobile) */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-slate-900/95 border-r border-slate-800/80 md:relative md:translate-x-0 transform transition-transform duration-300 flex flex-col justify-between p-6 h-screen overflow-y-auto shrink-0
        ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"}
      `}>
        <div className="space-y-8">
          {/* Logo / Brand */}
          <div className="flex items-center gap-3 border-b border-slate-800 pb-5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center font-display font-black text-slate-950 text-base tracking-tighter shadow-md shadow-orange-500/10 shrink-0">
              OL
            </div>
            <div>
              <h1 className="font-display font-extrabold text-white text-lg tracking-tight">One Leads</h1>
              <p className="text-[10px] font-semibold text-orange-500 uppercase tracking-widest mt-0.5">Google Maps Extractor</p>
            </div>
          </div>

          {/* Navigation Links (Matches screenshot look & feel) */}
          <nav className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`
                    w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer text-left group
                    ${isActive 
                      ? "bg-orange-500/10 border border-orange-500/30 text-orange-400 shadow-sm" 
                      : "border border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-850"
                    }
                  `}
                >
                  <Icon className={`w-4.5 h-4.5 shrink-0 transition-transform group-hover:scale-105 ${isActive ? "text-orange-500" : "text-slate-500 group-hover:text-slate-400"}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Card footer */}
        <div className="mt-auto border-t border-slate-800/80 pt-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700/80 flex items-center justify-center text-slate-300">
              <User className="w-4 h-4" />
            </div>
            <div className="truncate">
              <p className="text-xs font-bold text-white truncate">Premium User</p>
              <p className="text-[10px] text-slate-500 truncate">jeaanfeelixusa@gmail.com</p>
            </div>
          </div>
          <div className="bg-slate-950/40 border border-slate-800 p-3 rounded-xl flex items-center justify-between text-[10px] text-slate-500 font-semibold">
            <span>Servidor Cloud Run</span>
            <span className="flex items-center gap-1 text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Ativo
            </span>
          </div>
        </div>
      </aside>

      {/* MAIN CONTAINER */}
      <main className="flex-1 min-w-0 bg-slate-950 md:h-screen md:overflow-y-auto px-6 py-8 md:px-10">
        
        {/* Error Notification Alert */}
        {error && (
          <div className="bg-rose-500/10 border border-rose-500/20 rounded-2xl p-4 flex items-start gap-3 text-rose-400 text-sm mb-6 animate-scale-up">
            <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Instabilidade do Servidor</p>
              <p className="mt-0.5 text-xs text-rose-400/80">{error}</p>
              <button 
                onClick={handleRefresh}
                className="mt-3 text-xs bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 px-3 py-1 rounded-lg font-semibold transition-all cursor-pointer"
              >
                Tentar reconectar
              </button>
            </div>
          </div>
        )}

        {/* Loading Spinner Screen */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-full min-h-[400px]">
            <Loader2 className="w-10 h-10 text-orange-500 animate-spin" />
            <p className="text-slate-400 text-sm font-semibold mt-4">Carregando painel do One Leads...</p>
          </div>
        ) : (
          <div className="max-w-7xl mx-auto h-full">
            {/* Nav Active Component Router */}
            {activeTab === "dashboard" && stats && (
              <Dashboard stats={stats} onNavigate={setActiveTab} />
            )}

            {activeTab === "extrator" && (
              <ExtratorMaps onLeadsExtracted={handleRefresh} initialQuery={mapSyncQuery} />
            )}

            {activeTab === "mapa" && (
              <VisualizarMapa 
                onNavigateToExtractor={(queryToSync) => {
                  setMapSyncQuery(queryToSync);
                  setActiveTab("extrator");
                }}
              />
            )}

            {activeTab === "banco" && (
              <BancoLeads 
                leads={leads}
                onRefresh={handleRefresh}
                onAddLead={handleAddLead}
                onDeleteLead={handleDeleteLead}
                onBatchDeleteLeads={handleBatchDeleteLeads}
              />
            )}

            {activeTab === "abordar" && (
              <AbordarLeads leads={leads} />
            )}
          </div>
        )}
      </main>

      {/* MOBILE NAV OVERLAY BACKGROUND */}
      {isMobileMenuOpen && (
        <div 
          onClick={() => setIsMobileMenuOpen(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 md:hidden"
        ></div>
      )}
    </div>
  );
}
