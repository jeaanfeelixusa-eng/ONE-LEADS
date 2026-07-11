import React, { useState, useMemo } from "react";
import { Lead } from "../types";
import { 
  Search, 
  Trash2, 
  Download, 
  Plus, 
  Filter, 
  Phone, 
  Globe, 
  MapPin, 
  Star, 
  X, 
  CheckCircle,
  FolderOpen,
  RefreshCw,
  Loader2
} from "lucide-react";
import * as XLSX from "xlsx";

interface BancoLeadsProps {
  leads: Lead[];
  onRefresh: () => void;
  onAddLead: (lead: Omit<Lead, "id" | "extractedAt" | "searchTerm">) => Promise<boolean>;
  onDeleteLead: (id: string) => Promise<boolean>;
  onBatchDeleteLeads: (ids: string[]) => Promise<boolean>;
}

export default function BancoLeads({ 
  leads, 
  onRefresh, 
  onAddLead, 
  onDeleteLead, 
  onBatchDeleteLeads 
}: BancoLeadsProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedCity, setSelectedCity] = useState("all");
  const [selectedLeads, setSelectedLeads] = useState<string[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // New lead form state
  const [newLead, setNewLead] = useState({
    name: "",
    phone: "",
    address: "",
    website: "",
    category: "",
    city: "",
    rating: 4.5,
    reviewsCount: 10
  });

  // Get unique categories and cities for filters
  const categories = useMemo(() => {
    const list = leads.map(l => l.category || "Não Definida");
    return ["all", ...Array.from(new Set(list))];
  }, [leads]);

  const cities = useMemo(() => {
    const list = leads.map(l => l.city || "Não Definida");
    return ["all", ...Array.from(new Set(list))];
  }, [leads]);

  // Filtered Leads
  const filteredLeads = useMemo(() => {
    return leads.filter(lead => {
      const matchesSearch = 
        lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.phone.includes(searchTerm) ||
        (lead.address || "").toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCategory = 
        selectedCategory === "all" || 
        lead.category === selectedCategory;

      const matchesCity = 
        selectedCity === "all" || 
        lead.city === selectedCity;

      return matchesSearch && matchesCategory && matchesCity;
    });
  }, [leads, searchTerm, selectedCategory, selectedCity]);

  // Handle individual select
  const handleSelectLead = (id: string) => {
    if (selectedLeads.includes(id)) {
      setSelectedLeads(selectedLeads.filter(item => item !== id));
    } else {
      setSelectedLeads([...selectedLeads, id]);
    }
  };

  // Handle select all
  const handleSelectAll = () => {
    if (selectedLeads.length === filteredLeads.length) {
      setSelectedLeads([]);
    } else {
      setSelectedLeads(filteredLeads.map(l => l.id));
    }
  };

  // Refresh data wrapper
  const handleRefresh = async () => {
    setIsRefreshing(true);
    await onRefresh();
    setIsRefreshing(false);
  };

  // Delete single lead
  const handleDeleteSingle = async (id: string) => {
    if (window.confirm("Deseja realmente remover este lead do banco?")) {
      const success = await onDeleteLead(id);
      if (success) {
        setSelectedLeads(selectedLeads.filter(item => item !== id));
      }
    }
  };

  // Bulk Delete
  const handleBulkDelete = async () => {
    if (selectedLeads.length === 0) return;
    if (window.confirm(`Deseja realmente remover os ${selectedLeads.length} leads selecionados?`)) {
      const success = await onBatchDeleteLeads(selectedLeads);
      if (success) {
        setSelectedLeads([]);
      }
    }
  };

  // Export to Excel (Organized by Category sheet!)
  const handleExportExcel = () => {
    if (filteredLeads.length === 0) {
      alert("Nenhum lead disponível para exportação com os filtros atuais.");
      return;
    }

    // Create a new workbook
    const wb = XLSX.utils.book_new();

    // Sheet 1: Master List
    const masterData = filteredLeads.map(l => ({
      "Nome da Empresa": l.name,
      "Telefone / Contato": l.phone || "Não informado",
      "Endereço Completo": l.address || "Não informado",
      "Website": l.website || "Não informado",
      "Nota / Rating": l.rating || "N/A",
      "Total Avaliações": l.reviewsCount || 0,
      "Categoria": l.category || "Não informada",
      "Cidade / UF": l.city || "Não informada",
      "Data de Extração": new Date(l.extractedAt).toLocaleString("pt-BR")
    }));
    const wsMaster = XLSX.utils.json_to_sheet(masterData);
    XLSX.utils.book_append_sheet(wb, wsMaster, "Todos os Leads");

    // Group leads by Category
    const categoryGroup: { [key: string]: Lead[] } = {};
    filteredLeads.forEach(lead => {
      const cat = lead.category || "Outros";
      if (!categoryGroup[cat]) {
        categoryGroup[cat] = [];
      }
      categoryGroup[cat].push(lead);
    });

    // Create a separate Sheet/Tab for each Category
    Object.keys(categoryGroup).forEach(cat => {
      const catLeads = categoryGroup[cat];
      const catSheetData = catLeads.map(l => ({
        "Nome da Empresa": l.name,
        "Telefone / Contato": l.phone || "Não informado",
        "Endereço Completo": l.address || "Não informado",
        "Website": l.website || "Não informado",
        "Nota / Rating": l.rating || "N/A",
        "Total Avaliações": l.reviewsCount || 0,
        "Cidade / UF": l.city || "Não informada",
        "Data de Extração": new Date(l.extractedAt).toLocaleString("pt-BR")
      }));
      
      const wsCat = XLSX.utils.json_to_sheet(catSheetData);
      
      // Sheet tab names must be <= 31 characters
      const sanitizedSheetName = cat.replace(/[\\\/\?\*\[\]]/g, "").substring(0, 30);
      XLSX.utils.book_append_sheet(wb, wsCat, sanitizedSheetName || "Categoria");
    });

    // Save/Download Excel File
    XLSX.writeFile(wb, `leads_extraidos_categoria_${new Date().toISOString().slice(0,10)}.xlsx`);
  };

  // Add custom manual lead
  const handleAddManualLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLead.name) return;

    const success = await onAddLead(newLead);
    if (success) {
      setIsAddModalOpen(false);
      setNewLead({
        name: "",
        phone: "",
        address: "",
        website: "",
        category: "",
        city: "",
        rating: 4.5,
        reviewsCount: 10
      });
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Banco de Leads</h1>
          <p className="text-slate-400 mt-1 text-sm">
            Gerencie, filtre e exporte os contatos extraídos em planilhas Excel organizadas por abas de categoria.
          </p>
        </div>

        {/* Top actions */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="p-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-slate-300 transition-colors cursor-pointer flex items-center justify-center gap-1.5"
            title="Atualizar lista"
          >
            {isRefreshing ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
          </button>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="bg-orange-500 hover:bg-orange-600 active:scale-[0.98] text-slate-950 font-semibold px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 text-sm shadow-md shadow-orange-500/5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Cadastrar Lead</span>
          </button>

          <button
            onClick={handleExportExcel}
            className="bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 font-semibold px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 text-sm cursor-pointer"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span>Exportar Excel</span>
          </button>
        </div>
      </div>

      {/* Filtros e Barra de Pesquisa */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        {/* Search */}
        <div className="md:col-span-6 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-4.5 h-4.5" />
          <input
            type="text"
            placeholder="Pesquisar por nome, telefone ou endereço..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 focus:border-orange-500/50 rounded-xl pl-10 pr-4 py-2.5 text-white text-sm focus:outline-none transition-all placeholder:text-slate-600"
          />
        </div>

        {/* Category Filter */}
        <div className="md:col-span-3 relative">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-300 text-sm focus:outline-none cursor-pointer"
          >
            <option value="all">Todas as Categorias</option>
            {categories.filter(c => c !== "all").map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        {/* City Filter */}
        <div className="md:col-span-3 relative">
          <select
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-300 text-sm focus:outline-none cursor-pointer"
          >
            <option value="all">Todas as Cidades</option>
            {cities.filter(c => c !== "all").map(city => (
              <option key={city} value={city}>{city}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Bulk actions panel (floating if selected leads exists) */}
      {selectedLeads.length > 0 && (
        <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-4 flex items-center justify-between animate-fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-orange-500" />
            <span className="text-sm text-slate-300 font-semibold">
              {selectedLeads.length} {selectedLeads.length === 1 ? "lead selecionado" : "leads selecionados"}
            </span>
          </div>
          <button
            onClick={handleBulkDelete}
            className="flex items-center gap-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Excluir Selecionados</span>
          </button>
        </div>
      )}

      {/* Tabela de Leads */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
        {filteredLeads.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300 table-fixed">
              <thead className="bg-slate-950/40 text-xs font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-800/60">
                <tr>
                  <th className="py-3.5 px-4 w-12 text-center">
                    <input
                      type="checkbox"
                      checked={filteredLeads.length > 0 && selectedLeads.length === filteredLeads.length}
                      onChange={handleSelectAll}
                      className="rounded border-slate-700 bg-slate-950 text-orange-500 focus:ring-orange-500 cursor-pointer w-4 h-4"
                    />
                  </th>
                  <th className="py-3.5 px-4 w-[250px]">Nome da Empresa</th>
                  <th className="py-3.5 px-4 w-[180px]">Telefone</th>
                  <th className="py-3.5 px-4 w-[200px]">Endereço</th>
                  <th className="py-3.5 px-4 w-[150px]">Website</th>
                  <th className="py-3.5 px-4 w-[130px]">Categoria</th>
                  <th className="py-3.5 px-4 w-[120px]">Cidade</th>
                  <th className="py-3.5 px-4 w-[100px]">Avaliação</th>
                  <th className="py-3.5 px-4 w-12 text-center">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {filteredLeads.map((lead) => (
                  <tr 
                    key={lead.id} 
                    className={`hover:bg-slate-850/20 transition-colors ${selectedLeads.includes(lead.id) ? "bg-orange-500/5" : ""}`}
                  >
                    <td className="py-3 px-4 text-center">
                      <input
                        type="checkbox"
                        checked={selectedLeads.includes(lead.id)}
                        onChange={() => handleSelectLead(lead.id)}
                        className="rounded border-slate-700 bg-slate-950 text-orange-500 focus:ring-orange-500 cursor-pointer w-4 h-4"
                      />
                    </td>
                    <td className="py-3 px-4 font-bold text-white truncate" title={lead.name}>
                      {lead.name}
                    </td>
                    <td className="py-3 px-4 text-sm truncate">
                      {lead.phone ? (
                        <a 
                          href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, "")}`} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 text-emerald-400 hover:underline font-medium"
                        >
                          <Phone className="w-3.5 h-3.5 shrink-0" />
                          {lead.phone}
                        </a>
                      ) : (
                        <span className="text-slate-600">—</span>
                      )}
                    </td>
                    <td className="py-3 px-4 truncate text-xs text-slate-400" title={lead.address}>
                      {lead.address || <span className="text-slate-600">—</span>}
                    </td>
                    <td className="py-3 px-4 truncate text-xs">
                      {lead.website ? (
                        <a 
                          href={lead.website} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="flex items-center gap-1 text-blue-400 hover:underline"
                        >
                          <Globe className="w-3 h-3 shrink-0" />
                          <span className="truncate">{lead.website.replace(/^https?:\/\/(www\.)?/, "")}</span>
                        </a>
                      ) : (
                        <span className="text-slate-600">—</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-xs">
                      <span className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full border border-slate-700/50 font-semibold truncate block max-w-full text-center">
                        {lead.category}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs font-medium text-slate-400 truncate" title={lead.city}>
                      {lead.city}
                    </td>
                    <td className="py-3 px-4 text-xs">
                      <div className="flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 text-amber-500 fill-current" />
                        <span className="text-white font-bold">{lead.rating || "N/A"}</span>
                        <span className="text-slate-500">({lead.reviewsCount || 0})</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => handleDeleteSingle(lead.id)}
                        className="text-slate-500 hover:text-rose-500 p-1 rounded hover:bg-rose-500/10 transition-all cursor-pointer"
                        title="Excluir Lead"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-slate-500">
            <FolderOpen className="w-14 h-14 mb-3 opacity-20" />
            <p className="text-slate-400 font-bold">Nenhum lead corresponde aos filtros</p>
            <p className="text-slate-600 text-xs mt-1">Experimente limpar os filtros ou realizar uma nova busca.</p>
          </div>
        )}
      </div>

      {/* Cadastrar Lead Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl animate-scale-up">
            <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4 bg-slate-950/40">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Plus className="w-5 h-5 text-orange-500" />
                <span>Cadastrar Novo Lead Manualmente</span>
              </h3>
              <button 
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-850 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddManualLeadSubmit} className="p-6 space-y-4">
              {/* Name */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 block">Nome da Empresa *</label>
                <input
                  type="text"
                  required
                  value={newLead.name}
                  onChange={(e) => setNewLead({ ...newLead, name: e.target.value })}
                  placeholder="Ex: Auto Mecânica Silva"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-white text-sm focus:outline-none focus:border-orange-500/50"
                />
              </div>

              {/* Category & City row */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400 block">Categoria *</label>
                  <input
                    type="text"
                    required
                    value={newLead.category}
                    onChange={(e) => setNewLead({ ...newLead, category: e.target.value })}
                    placeholder="Ex: Oficina Mecânica"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-white text-sm focus:outline-none focus:border-orange-500/50"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400 block">Cidade e Estado *</label>
                  <input
                    type="text"
                    required
                    value={newLead.city}
                    onChange={(e) => setNewLead({ ...newLead, city: e.target.value })}
                    placeholder="Ex: Dourados - MS"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-white text-sm focus:outline-none focus:border-orange-500/50"
                  />
                </div>
              </div>

              {/* Phone & Website row */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400 block">Telefone</label>
                  <input
                    type="text"
                    value={newLead.phone}
                    onChange={(e) => setNewLead({ ...newLead, phone: e.target.value })}
                    placeholder="Ex: +55 67 99999-1234"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-white text-sm focus:outline-none focus:border-orange-500/50"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400 block">Website</label>
                  <input
                    type="text"
                    value={newLead.website}
                    onChange={(e) => setNewLead({ ...newLead, website: e.target.value })}
                    placeholder="Ex: https://www.silva.com"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-white text-sm focus:outline-none focus:border-orange-500/50"
                  />
                </div>
              </div>

              {/* Address */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 block">Endereço Completo</label>
                <input
                  type="text"
                  value={newLead.address}
                  onChange={(e) => setNewLead({ ...newLead, address: e.target.value })}
                  placeholder="Ex: Av. Marcelino Pires, 1200 - Centro"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-white text-sm focus:outline-none focus:border-orange-500/50"
                />
              </div>

              {/* Rating & Reviews row */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400 block">Nota (Avaliação)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="1"
                    max="5"
                    value={newLead.rating}
                    onChange={(e) => setNewLead({ ...newLead, rating: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-white text-sm focus:outline-none focus:border-orange-500/50"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400 block">Qtd. Avaliações</label>
                  <input
                    type="number"
                    min="0"
                    value={newLead.reviewsCount}
                    onChange={(e) => setNewLead({ ...newLead, reviewsCount: parseInt(e.target.value) || 0 })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-white text-sm focus:outline-none focus:border-orange-500/50"
                  />
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 bg-slate-850 hover:bg-slate-800 text-slate-300 font-semibold rounded-xl text-sm transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-orange-500 hover:bg-orange-600 text-slate-950 font-bold rounded-xl text-sm shadow-md transition-all cursor-pointer"
                >
                  Confirmar Cadastro
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
