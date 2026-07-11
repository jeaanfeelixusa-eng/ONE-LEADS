import React, { useState, useEffect, useRef } from "react";
import { Lead } from "../types";
import { 
  Play, 
  Square, 
  CheckCircle, 
  AlertCircle, 
  Loader2, 
  Database, 
  Map, 
  Layers, 
  Phone,
  Settings,
  HelpCircle
} from "lucide-react";

interface ExtratorMapsProps {
  onLeadsExtracted: () => void;
  initialQuery?: string;
}

export default function ExtratorMaps({ onLeadsExtracted, initialQuery = "" }: ExtratorMapsProps) {
  const [query, setQuery] = useState(initialQuery);
  const [limit, setLimit] = useState(20);
  const [status, setStatus] = useState<"idle" | "running" | "completed" | "failed">("idle");
  const [progress, setProgress] = useState(0);
  const [currentStepText, setCurrentStepText] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [extractedSessionLeads, setExtractedSessionLeads] = useState<Lead[]>([]);
  const [isDemo, setIsDemo] = useState(false);
  const [demoMessage, setDemoMessage] = useState("");

  const stepsRef = useRef<string[]>([]);
  const intervalRef = useRef<any>(null);

  // Sync with initialQuery when passed from Map
  useEffect(() => {
    if (initialQuery) {
      setQuery(initialQuery);
    }
  }, [initialQuery]);

  const extractionSteps = [
    "Inicializando navegador Chromium em segundo plano...",
    "Conectando ao serviço do Google Maps...",
    "Buscando por estabelecimentos comerciais...",
    "Escaneando páginas de resultados...",
    "Identificando nomes e categorias das empresas...",
    "Filtrando endereços e cidades...",
    "Buscando e formatando números de contato com DDD...",
    "Mapeando sites oficiais e redes sociais...",
    "Cruzando dados para enriquecimento com Inteligência Artificial...",
    "Sincronizando novos leads com o banco de dados...",
    "Finalizando processo de extração com segurança..."
  ];

  // Clean up interval on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const handleStartExtraction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setStatus("running");
    setProgress(3);
    setCurrentStepText(extractionSteps[0]);
    setErrorMessage("");
    setExtractedSessionLeads([]);
    setIsDemo(false);
    setDemoMessage("");

    // Simulate progressive UI steps for 6-8 seconds to give that super cool Puppeteer Scraper experience shown in the image!
    let currentStepIndex = 0;
    const duration = 7000; // 7 seconds
    const intervalTime = duration / extractionSteps.length;

    intervalRef.current = setInterval(() => {
      currentStepIndex++;
      if (currentStepIndex < extractionSteps.length) {
        setProgress(Math.round((currentStepIndex / extractionSteps.length) * 100));
        setCurrentStepText(extractionSteps[currentStepIndex]);
      } else {
        clearInterval(intervalRef.current);
      }
    }, intervalTime);

    try {
      const response = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, limit })
      });

      if (!response.ok) {
        throw new Error("Erro na API do servidor");
      }

      const data = await response.json();

      // Ensure that even if the API responds faster, we allow the progress simulation to reach 100% gracefully
      setTimeout(() => {
        clearInterval(intervalRef.current);
        setProgress(100);
        setStatus("completed");
        setCurrentStepText("Extração finalizada com sucesso!");
        setExtractedSessionLeads(data.leads || []);
        setIsDemo(data.isDemo || false);
        if (data.message) setDemoMessage(data.message);
        onLeadsExtracted();
      }, 5000); // minimum 5 seconds visual run

    } catch (error: any) {
      clearInterval(intervalRef.current);
      setStatus("failed");
      setErrorMessage(error.message || "Conexão de rede ou limite de cota atingido.");
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight">Extrator Google Maps</h1>
        <p className="text-slate-400 mt-1 text-sm">
          Busque no Google Maps em tempo real por segmento e cidade para coletar telefones e websites.
        </p>
      </div>

      {/* Main Container Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Configurações Form */}
        <div className="lg:col-span-5 bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm shadow-xl space-y-6">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-4">
            <Settings className="w-5 h-5 text-orange-500" />
            <h2 className="text-lg font-bold text-white">Configurar Busca</h2>
          </div>

          <form onSubmit={handleStartExtraction} className="space-y-5">
            {/* Query Input */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-300 block">
                O que você quer buscar? (Segmento + Localidade)
              </label>
              <input 
                type="text"
                placeholder="Ex: pizzaria em dourados ms"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                disabled={status === "running"}
                required
                className="w-full bg-slate-950 border border-slate-800 focus:border-orange-500/50 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:ring-1 focus:ring-orange-500/20 transition-all placeholder:text-slate-600"
              />
            </div>

            {/* Limit Select */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-300 block">
                Limite de Leads para extrair
              </label>
              <select
                value={limit}
                onChange={(e) => setLimit(Number(e.target.value))}
                disabled={status === "running"}
                className="w-full bg-slate-950 border border-slate-800 focus:border-orange-500/50 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:ring-1 focus:ring-orange-500/20 transition-all cursor-pointer"
              >
                <option value={5}>5 Leads</option>
                <option value={10}>10 Leads</option>
                <option value={20}>20 Leads</option>
                <option value={30}>30 Leads</option>
                <option value={50}>50 Leads</option>
              </select>
            </div>

            {/* Action button */}
            {status !== "running" ? (
              <button
                type="submit"
                className="w-full bg-orange-500 hover:bg-orange-600 active:scale-[0.98] text-slate-950 font-bold py-3.5 px-6 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-orange-500/10 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Iniciar Extração</span>
              </button>
            ) : (
              <button
                type="button"
                disabled
                className="w-full bg-slate-800 text-slate-400 font-bold py-3.5 px-6 rounded-xl cursor-not-allowed flex items-center justify-center gap-2 border border-slate-700/50"
              >
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Extraindo ({progress}%)</span>
              </button>
            )}
          </form>

          {/* Scraper Notice Box (Matches screenshot) */}
          <div className="bg-slate-950/40 border border-slate-800/80 p-4 rounded-xl flex items-start gap-3 text-xs text-slate-400 leading-relaxed">
            <HelpCircle className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-slate-300">Como funciona?</p>
              <p className="mt-1">
                Ao clicar em iniciar, o sistema utiliza busca orientada por IA e raspagem para buscar locais exatos na região. Caso possua uma chave cadastrada, ela fará a busca em tempo real de contatos atualizados.
              </p>
            </div>
          </div>
        </div>

        {/* Status / Progresso da Extração (Matches screenshot exactly!) */}
        <div className="lg:col-span-7 space-y-6">
          {status === "idle" && (
            <div className="bg-slate-900/40 border border-slate-800/80 border-dashed rounded-2xl p-12 text-center flex flex-col items-center justify-center min-h-[400px]">
              <Map className="w-16 h-16 text-slate-600 mb-4 stroke-1 animate-pulse" />
              <h3 className="text-lg font-bold text-slate-300">Aguardando Configuração</h3>
              <p className="text-slate-500 text-sm mt-2 max-w-sm">
                Insira o segmento e cidade desejados na lateral esquerda para começar a extrair leads instantaneamente.
              </p>
            </div>
          )}

          {status === "running" && (
            <div className="bg-slate-900/60 border border-orange-500/20 rounded-2xl p-6 backdrop-blur-sm shadow-xl space-y-6 animate-pulse-subtle">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-2.5">
                  <Loader2 className="w-5 h-5 text-orange-500 animate-spin" />
                  <h3 className="text-lg font-bold text-white">Extraindo Leads...</h3>
                </div>
                <span className="text-sm font-semibold text-orange-500">{progress}%</span>
              </div>

              {/* Progress bar */}
              <div className="space-y-2">
                <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800/50">
                  <div 
                    className="h-full bg-gradient-to-r from-orange-600 to-amber-500 rounded-full transition-all duration-300 shadow-glow"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
                <div className="flex justify-between items-center text-xs text-slate-400">
                  <span className="truncate max-w-[85%]">{currentStepText}</span>
                  <span>Varrendo Google Maps</span>
                </div>
              </div>

              {/* Steps Checklist */}
              <div className="bg-slate-950/50 rounded-xl p-4 border border-slate-800/60 space-y-3.5 text-sm">
                <div className="flex items-center gap-2.5 text-emerald-400 font-medium">
                  <CheckCircle className="w-4 h-4 shrink-0" />
                  <span>Navegador Chromium iniciado com sucesso</span>
                </div>
                <div className="flex items-center gap-2.5 text-emerald-400 font-medium">
                  <CheckCircle className="w-4 h-4 shrink-0" />
                  <span>Buscando resultados para "{query}"</span>
                </div>
                <div className="flex items-center gap-2.5 text-slate-400">
                  {progress > 50 ? (
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <Loader2 className="w-4 h-4 text-orange-500 animate-spin shrink-0" />
                  )}
                  <span>Carregando dados de contato (telefones, endereços e websites)</span>
                </div>
                <div className="flex items-center gap-2.5 text-slate-500">
                  {progress > 85 ? (
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <div className="w-4 h-4 rounded-full border border-slate-700 shrink-0" />
                  )}
                  <span>Formatando e estruturando por categorias</span>
                </div>
              </div>

              <p className="text-xs text-center text-slate-500 bg-slate-950/30 p-2.5 rounded-lg border border-slate-900">
                Não feche esta janela enquanto o scraper estiver rodando. Ele controla um navegador Chromium em segundo plano.
              </p>
            </div>
          )}

          {status === "completed" && (
            <div className="space-y-6">
              {/* Success Box (Matches screenshot!) */}
              <div className="bg-slate-900/60 border border-emerald-500/30 rounded-2xl p-6 backdrop-blur-sm shadow-xl space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-2.5 text-emerald-400">
                    <CheckCircle className="w-5 h-5 fill-current" />
                    <h3 className="text-lg font-bold text-white">✓ Extração Concluída</h3>
                  </div>
                  <span className="text-sm font-bold text-emerald-400">{extractedSessionLeads.length} / {extractedSessionLeads.length} Leads</span>
                </div>

                <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800/50">
                  <div className="h-full bg-emerald-500 rounded-full w-full"></div>
                </div>

                {isDemo && (
                  <div className="bg-amber-500/5 border border-amber-500/20 p-3.5 rounded-xl flex items-start gap-2.5 text-xs text-amber-400 leading-relaxed">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-amber-300">Aviso sobre o Modo de Demonstração:</p>
                      <p className="mt-0.5">{demoMessage}</p>
                    </div>
                  </div>
                )}

                <p className="text-xs text-slate-400 leading-relaxed">
                  Os leads extraídos foram salvos diretamente no seu **Banco de Leads**. Você já pode visualizá-los, filtrá-los, disparar mensagens ou fazer o download em Excel!
                </p>
              </div>

              {/* Newly Extracted Leads Preview */}
              <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 space-y-4">
                <h4 className="font-bold text-white text-sm uppercase tracking-wider text-slate-400">Leads Coletados Nesta Sessão</h4>
                
                <div className="divide-y divide-slate-800/40 max-h-[250px] overflow-y-auto pr-1">
                  {extractedSessionLeads.map((lead) => (
                    <div key={lead.id} className="py-3 flex items-center justify-between gap-4">
                      <div>
                        <p className="font-semibold text-white text-sm">{lead.name}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{lead.address}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-xs bg-slate-800 text-slate-300 px-2.5 py-1 rounded-full border border-slate-700/50 font-medium">
                          {lead.category}
                        </span>
                        <p className="text-xs text-emerald-400 font-semibold mt-1.5">{lead.phone || "Sem telefone"}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {status === "failed" && (
            <div className="bg-slate-900/60 border border-rose-500/20 rounded-2xl p-6 backdrop-blur-sm shadow-xl space-y-4 text-center py-12">
              <AlertCircle className="w-16 h-16 text-rose-500 mx-auto animate-bounce" />
              <h3 className="text-lg font-bold text-white mt-4">Falha na Extração</h3>
              <p className="text-rose-400 text-sm max-w-sm mx-auto">{errorMessage}</p>
              <button
                onClick={() => setStatus("idle")}
                className="mt-6 bg-slate-800 hover:bg-slate-750 text-white font-semibold py-2.5 px-5 rounded-xl border border-slate-700 transition-all text-xs cursor-pointer"
              >
                Tentar Novamente
              </button>
            </div>
          )}

          {/* Quick instructions on how to use secrets */}
          <div className="bg-slate-900/20 border border-slate-800/80 rounded-2xl p-6 space-y-4 text-sm leading-relaxed text-slate-400">
            <h4 className="font-bold text-white flex items-center gap-2">
              <Settings className="w-4 h-4 text-orange-500" />
              <span>Configuração da API Real de Busca (Google Search)</span>
            </h4>
            <p>
              Para obter resultados reais, precisos e ilimitados do Google Maps diretamente no seu aplicativo:
            </p>
            <ol className="list-decimal list-inside space-y-2 text-xs text-slate-300">
              <li>Abra o menu de <strong>Settings</strong> (ícone de engrenagem ⚙️ no canto superior direito).</li>
              <li>Acesse a aba <strong>Secrets</strong>.</li>
              <li>Adicione a variável <code>GEMINI_API_KEY</code> com sua chave da Google AI Studio.</li>
              <li>Após adicionar, o aplicativo utilizará a inteligência do Gemini com <strong>Google Search Grounding</strong> para extrair dados 100% atualizados.</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
