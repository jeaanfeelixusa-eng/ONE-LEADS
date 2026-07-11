import React, { useState } from "react";
import { 
  Map, 
  Search, 
  Navigation, 
  MapPin, 
  Compass, 
  ExternalLink, 
  ArrowRight,
  Sparkles,
  Layers
} from "lucide-react";

interface VisualizarMapaProps {
  onNavigateToExtractor: (query: string) => void;
}

export default function VisualizarMapa({ onNavigateToExtractor }: VisualizarMapaProps) {
  const [searchQuery, setSearchQuery] = useState("Dourados - MS");
  const [mapType, setMapType] = useState<"m" | "k">("m"); // m = normal map, k = satellite
  const [zoom, setZoom] = useState(14);
  const [activeQuery, setActiveQuery] = useState("Dourados - MS");

  const popularCities = [
    { name: "São Paulo, SP", query: "São Paulo - SP" },
    { name: "Rio de Janeiro, RJ", query: "Rio de Janeiro - RJ" },
    { name: "Belo Horizonte, MG", query: "Belo Horizonte - MG" },
    { name: "Curitiba, PR", query: "Curitiba - PR" },
    { name: "Dourados, MS", query: "Dourados - MS" },
    { name: "Campo Grande, MS", query: "Campo Grande - MS" },
    { name: "Goiânia, GO", query: "Goiânia - GO" }
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setActiveQuery(searchQuery);
    }
  };

  const handleSelectCity = (cityQuery: string) => {
    setSearchQuery(cityQuery);
    setActiveQuery(cityQuery);
  };

  // Google Maps Free Embed URL
  const embedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(activeQuery)}&t=${mapType}&z=${zoom}&ie=UTF8&iwloc=&output=embed`;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-2.5">
          <Map className="w-8 h-8 text-orange-500" />
          <span>Google Maps Integrado</span>
        </h1>
        <p className="text-slate-400 mt-1 text-sm">
          Navegue pelo Google Maps diretamente de dentro do One Leads para prospectar novas regiões, verificar localizações e planejar suas campanhas de extração.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Control Panel */}
        <div className="lg:col-span-4 bg-slate-900/60 border border-slate-800 rounded-2xl p-5 backdrop-blur-sm shadow-xl space-y-6">
          <div className="border-b border-slate-800 pb-3">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Compass className="w-4.5 h-4.5 text-orange-500" />
              <span>Explorador de Regiões</span>
            </h2>
          </div>

          {/* Search Form */}
          <form onSubmit={handleSearchSubmit} className="space-y-3">
            <label className="text-xs font-semibold text-slate-300 block">Pesquisar endereço, cidade ou comércio:</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Ex: Av. Paulista, São Paulo..."
                className="w-full bg-slate-950 border border-slate-800 focus:border-orange-500/50 rounded-xl pl-9 pr-4 py-2.5 text-white text-xs focus:outline-none focus:ring-1 focus:ring-orange-500/20"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-300 hover:text-white py-2 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Atualizar Mapa</span>
              <Navigation className="w-3 h-3 fill-current text-orange-500" />
            </button>
          </form>

          {/* Quick Filters */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 block flex items-center gap-1">
              <Layers className="w-3.5 h-3.5" />
              <span>Ajustes de Visualização</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {/* Normal/Satellite toggle */}
              <button
                onClick={() => setMapType(mapType === "m" ? "k" : "m")}
                className={`py-1.5 px-3 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                  mapType === "k" 
                    ? "bg-orange-500/10 border-orange-500/30 text-orange-400" 
                    : "bg-slate-950 border-slate-800 text-slate-400"
                }`}
              >
                {mapType === "k" ? "Satélite Ativo" : "Mapa Normal"}
              </button>

              {/* Zoom adjustments */}
              <div className="bg-slate-950 border border-slate-800 rounded-lg flex items-center justify-between px-2.5">
                <button 
                  onClick={() => setZoom(Math.max(10, zoom - 1))}
                  className="text-slate-400 hover:text-white px-1 text-sm font-bold"
                >
                  -
                </button>
                <span className="text-[10px] text-slate-300 font-semibold">Zoom {zoom}</span>
                <button 
                  onClick={() => setZoom(Math.min(20, zoom + 1))}
                  className="text-slate-400 hover:text-white px-1 text-sm font-bold"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* Preset Brazilian Cities */}
          <div className="space-y-2.5">
            <label className="text-xs font-semibold text-slate-300 block flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-orange-500" />
              <span>Navegação Rápida (Cidades)</span>
            </label>
            <div className="flex flex-wrap gap-1.5">
              {popularCities.map((city) => (
                <button
                  key={city.name}
                  onClick={() => handleSelectCity(city.query)}
                  className={`text-[10px] font-semibold px-2.5 py-1.5 rounded-lg border transition-all cursor-pointer ${
                    activeQuery === city.query
                      ? "bg-orange-500/10 border-orange-500/40 text-orange-400"
                      : "bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-700"
                  }`}
                >
                  {city.name}
                </button>
              ))}
            </div>
          </div>

          {/* Call to action: Send this target region to the extractor */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-3.5">
            <p className="text-slate-300 font-bold text-xs flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-orange-500" />
              Sincronizar com Extrator
            </p>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Encontrou uma boa região ou quer extrair leads comerciais no local atual (<span className="text-white font-bold">{activeQuery}</span>)? Envie este termo diretamente para a tela de extração rápida.
            </p>
            <button
              onClick={() => onNavigateToExtractor(activeQuery)}
              className="w-full bg-orange-500 hover:bg-orange-600 active:scale-[0.98] text-slate-950 font-extrabold py-2 px-3.5 rounded-lg text-xs transition-all flex items-center justify-center gap-1 shadow-md shadow-orange-500/5 cursor-pointer"
            >
              <span>Extrair desta Região</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right Iframe Map Screen (Full width and high performance) */}
        <div className="lg:col-span-8 bg-slate-900/60 border border-slate-800 rounded-2xl p-4 backdrop-blur-sm shadow-xl flex flex-col h-[520px]">
          {/* Map Status indicator bar */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-800/60 text-xs text-slate-400 mb-4 px-1">
            <div className="flex items-center gap-1.5 font-semibold text-slate-300">
              <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Local Ativo: {activeQuery}</span>
            </div>
            <a 
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(activeQuery)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-orange-400 hover:underline flex items-center gap-0.5"
            >
              <span>Abrir no Maps Externo</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          {/* Embedded Google Maps Frame */}
          <div className="flex-1 rounded-xl overflow-hidden border border-slate-800/80 bg-slate-950 relative">
            <iframe
              title="Google Maps Integrado"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              loading="lazy"
              allowFullScreen
              src={embedUrl}
              className="w-full h-full"
            ></iframe>
          </div>
        </div>
      </div>
    </div>
  );
}
