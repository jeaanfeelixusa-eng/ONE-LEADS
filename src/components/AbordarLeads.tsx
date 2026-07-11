import React, { useState, useMemo, useEffect } from "react";
import { Lead } from "../types";
import { 
  MessageSquare, 
  Send, 
  Copy, 
  Check, 
  HelpCircle, 
  Phone, 
  Search,
  Eye,
  FileText,
  Settings,
  Cloud,
  Cpu,
  Lock,
  CheckCircle2,
  AlertCircle,
  Info,
  ExternalLink,
  Loader2,
  Sliders,
  CheckCircle,
  X
} from "lucide-react";

interface AbordarLeadsProps {
  leads: Lead[];
}

interface MessageTemplate {
  id: string;
  name: string;
  content: string;
}

interface WhatsappConfig {
  token: string;
  phoneId: string;
  wabaId: string;
  useOfficialApi: boolean;
}

export default function AbordarLeads({ leads }: AbordarLeadsProps) {
  const [selectedLeadId, setSelectedLeadId] = useState("");
  const [selectedTemplateId, setSelectedTemplateId] = useState("apresentacao");
  const [copied, setCopied] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // WhatsApp connection options state
  const [sendMode, setSendMode] = useState<"traditional" | "official_api">("traditional");
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [isSavingConfig, setIsSavingConfig] = useState(false);
  const [isSendingApi, setIsSendingApi] = useState(false);
  const [apiSendResult, setApiSendResult] = useState<{
    success: boolean;
    message: string;
    simulated?: boolean;
    details?: any;
  } | null>(null);

  // official WhatsApp Cloud API config state
  const [config, setConfig] = useState<WhatsappConfig>({
    token: "",
    phoneId: "",
    wabaId: "",
    useOfficialApi: false
  });

  const templates: MessageTemplate[] = [
    {
      id: "apresentacao",
      name: "Apresentação Comercial (Geral)",
      content: "Olá! Tudo bem?\n\nMe chamo [Seu Nome] e encontrei a *[NOME_EMPRESA]* no Google Maps como referência na categoria *[CATEGORIA]* em *[CIDADE]*.\n\nGostaria de falar com o responsável por compras ou marketing para apresentar uma proposta de parceria que pode aumentar o faturamento de vocês neste mês.\n\nQual seria o melhor dia e horário para batermos um papo rápido de 5 minutos?\n\nObrigado!"
    },
    {
      id: "parceria_reputacao",
      name: "Parabenização por Avaliação / Nota",
      content: "Olá pessoal da *[NOME_EMPRESA]*! Tudo bem?\n\nEstava navegando no Google Maps e vi que vocês têm uma excelente avaliação de *[NOTA]* estrelas com mais de *[AVALIACOES]* depoimentos na categoria *[CATEGORIA]* em *[CIDADE]*! Parabéns pelo excelente trabalho.\n\nNós ajudamos empresas de alto padrão como a sua a utilizarem essa excelente reputação online para atrair ainda mais clientes pelas redes sociais de forma automática.\n\nPodemos agendar uma breve demonstração gratuita de 10 minutos esta semana?\n\nAbraços!"
    },
    {
      id: "promocao_site",
      name: "Criação / Melhoria de Website",
      content: "Olá! Tudo bem?\n\nAnalisando o perfil da *[NOME_EMPRESA]* em *[CIDADE]* no Google Maps, notei que vocês [WEBSITE_TEXT].\n\nHoje, ter um site moderno e otimizado para celulares é o fator número #1 para transformar buscas no Maps em clientes reais no WhatsApp.\n\nDesenvolvemos sites focados em conversão de leads locais por um valor super acessível.\n\nSe tiver interesse, me avise para eu te enviar alguns exemplos de sites prontos da categoria *[CATEGORIA]*!\n\nAtenciosamente,"
    }
  ];

  // Fetch WhatsApp settings on mount
  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const res = await fetch("/api/whatsapp/config");
        if (res.ok) {
          const data = await res.json();
          setConfig(data);
          if (data.useOfficialApi) {
            setSendMode("official_api");
          }
        }
      } catch (err) {
        console.error("Erro ao carregar configurações de WhatsApp:", err);
      }
    };
    fetchConfig();
  }, []);

  // Filter leads that have a phone number for outreach
  const leadsWithPhone = useMemo(() => {
    return leads.filter(l => l.phone && l.phone.trim() !== "");
  }, [leads]);

  // Autocomplete / searchable leads
  const filteredSearchLeads = useMemo(() => {
    if (!searchTerm.trim()) return leadsWithPhone.slice(0, 5);
    return leadsWithPhone.filter(l => 
      l.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      l.category.toLowerCase().includes(searchTerm.toLowerCase())
    ).slice(0, 5);
  }, [leadsWithPhone, searchTerm]);

  // Current active lead
  const activeLead = useMemo(() => {
    return leads.find(l => l.id === selectedLeadId);
  }, [leads, selectedLeadId]);

  // Current active template
  const activeTemplate = useMemo(() => {
    return templates.find(t => t.id === selectedTemplateId) || templates[0];
  }, [selectedTemplateId]);

  // Compiled preview text with replaced tags
  const compiledMessage = useMemo(() => {
    if (!activeLead) return "Selecione um lead na lateral esquerda para visualizar a mensagem personalizada...";

    let text = activeTemplate.content;
    text = text.replace(/\[NOME_EMPRESA\]/g, activeLead.name);
    text = text.replace(/\[CATEGORIA\]/g, activeLead.category || "seu segmento");
    text = text.replace(/\[CIDADE\]/g, activeLead.city || "sua região");
    text = text.replace(/\[NOTA\]/g, activeLead.rating ? activeLead.rating.toString() : "4.5");
    text = text.replace(/\[AVALIACOES\]/g, activeLead.reviewsCount ? activeLead.reviewsCount.toString() : "10");
    
    const websiteText = activeLead.website 
      ? "já possuem um site oficial cadastrado, mas ele pode ser otimizado para gerar ainda mais conversões" 
      : "ainda não possuem um site oficial cadastrado na página do Maps";
    text = text.replace(/\[WEBSITE_TEXT\]/g, websiteText);

    return text;
  }, [activeLead, activeTemplate]);

  // Save Config in Database
  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingConfig(true);
    try {
      const res = await fetch("/api/whatsapp/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config)
      });
      if (res.ok) {
        const data = await res.json();
        setConfig(data.config);
        setIsConfigModalOpen(false);
        // Alert user
        alert("Configurações da API Oficial salvas com sucesso!");
      } else {
        alert("Erro ao salvar configurações do WhatsApp");
      }
    } catch (err) {
      console.error(err);
      alert("Erro de conexão ao salvar configurações.");
    } finally {
      setIsSavingConfig(false);
    }
  };

  // Switch official mode toggle
  const handleToggleOfficialMode = async (enabled: boolean) => {
    const updatedConfig = { ...config, useOfficialApi: enabled };
    setConfig(updatedConfig);
    try {
      await fetch("/api/whatsapp/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedConfig)
      });
    } catch (err) {
      console.error("Erro ao atualizar modo de envio:", err);
    }
  };

  // Handle WhatsApp dispatch
  const handleSendWhatsApp = async () => {
    if (!activeLead || !activeLead.phone) return;
    setApiSendResult(null);

    // MODO TRADICIONAL (WhatsApp Web link sem intermediários)
    if (sendMode === "traditional") {
      let cleanPhone = activeLead.phone.replace(/[^0-9]/g, "");
      if (cleanPhone.length >= 10 && !cleanPhone.startsWith("55")) {
        cleanPhone = "55" + cleanPhone;
      }
      const textEncoded = encodeURIComponent(compiledMessage);
      const whatsappUrl = `https://web.whatsapp.com/send?phone=${cleanPhone}&text=${textEncoded}`;
      window.open(whatsappUrl, "_blank");
      return;
    }

    // MODO API OFICIAL (Disparo via Graph API / Backend)
    setIsSendingApi(true);
    try {
      const response = await fetch("/api/whatsapp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: activeLead.phone,
          message: compiledMessage
        })
      });

      const data = await response.json();
      if (response.ok && data.success) {
        setApiSendResult({
          success: true,
          message: data.message,
          simulated: data.simulated,
          details: data.details
        });
      } else {
        setApiSendResult({
          success: false,
          message: data.error || "Ocorreu um erro no envio pela API Oficial."
        });
      }
    } catch (err: any) {
      console.error(err);
      setApiSendResult({
        success: false,
        message: "Erro de conexão ao tentar disparar via API Oficial."
      });
    } finally {
      setIsSendingApi(false);
    }
  };

  // Copy message to clipboard
  const handleCopyMessage = () => {
    navigator.clipboard.writeText(compiledMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Check if API Oficial is configured correctly
  const isApiConfigured = useMemo(() => {
    return config.token && config.phoneId;
  }, [config]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Abordar Leads</h1>
          <p className="text-slate-400 mt-1 text-sm">
            Selecione um lead, escolha uma abordagem comercial e inicie o contato via WhatsApp Web ou disparos programáticos pela API Oficial.
          </p>
        </div>

        {/* Configurations button */}
        <button
          onClick={() => setIsConfigModalOpen(true)}
          className="bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 font-semibold px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 text-sm self-start sm:self-center cursor-pointer"
        >
          <Settings className="w-4 h-4 text-orange-500" />
          <span>Configurações da API</span>
        </button>
      </div>

      {/* Connection Selection Bar */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Traditional Mode Selector */}
        <button
          onClick={() => {
            setSendMode("traditional");
            handleToggleOfficialMode(false);
          }}
          className={`p-4 rounded-xl border text-left transition-all flex items-start gap-3.5 cursor-pointer ${
            sendMode === "traditional"
              ? "bg-emerald-500/10 border-emerald-500/30 shadow-md"
              : "bg-slate-950/40 border-slate-900 hover:border-slate-800"
          }`}
        >
          <div className={`p-2.5 rounded-lg shrink-0 ${sendMode === "traditional" ? "bg-emerald-500/20 text-emerald-400" : "bg-slate-900 text-slate-500"}`}>
            <Phone className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-white">Método Tradicional</span>
              <span className="text-[9px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded font-semibold uppercase tracking-wider">Livre de Taxas</span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Disparos semi-manuais seguros pelo navegador utilizando WhatsApp Web. Não precisa de cadastro corporativo.
            </p>
          </div>
        </button>

        {/* Official API Mode Selector */}
        <button
          onClick={() => {
            setSendMode("official_api");
            handleToggleOfficialMode(true);
          }}
          className={`p-4 rounded-xl border text-left transition-all flex items-start gap-3.5 cursor-pointer ${
            sendMode === "official_api"
              ? "bg-orange-500/10 border-orange-500/30 shadow-md"
              : "bg-slate-950/40 border-slate-900 hover:border-slate-800"
          }`}
        >
          <div className={`p-2.5 rounded-lg shrink-0 ${sendMode === "official_api" ? "bg-orange-500/20 text-orange-400" : "bg-slate-900 text-slate-500"}`}>
            <Cloud className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-white">API Oficial (WhatsApp Cloud)</span>
              {isApiConfigured ? (
                <span className="text-[9px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded font-semibold uppercase tracking-wider flex items-center gap-0.5">
                  <span className="w-1 h-1 rounded-full bg-emerald-500"></span> Conectado
                </span>
              ) : (
                <span className="text-[9px] bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded font-semibold uppercase tracking-wider">Falta Configurar</span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-1 truncate md:whitespace-normal">
              Envios automáticos 100% seguros pela API da Meta (WhatsApp Cloud API). Ideal para fluxos escaláveis e profissionais.
            </p>
          </div>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Lead Selection */}
        <div className="lg:col-span-5 bg-slate-900/60 border border-slate-800 rounded-2xl p-5 backdrop-blur-sm shadow-xl space-y-5">
          <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Phone className="w-4 h-4 text-orange-500" />
              <span>1. Selecionar Lead</span>
            </h2>
            <span className="text-xs text-slate-500 font-semibold">{leadsWithPhone.length} contatos ativos</span>
          </div>

          {/* Autocomplete Search input */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
            <input
              type="text"
              placeholder="Pesquisar por nome ou categoria..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-orange-500/50 rounded-xl pl-9 pr-4 py-2 text-white text-xs focus:outline-none placeholder:text-slate-600"
            />
          </div>

          {/* Leads list */}
          <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
            {filteredSearchLeads.length > 0 ? (
              filteredSearchLeads.map((lead) => (
                <button
                  key={lead.id}
                  onClick={() => {
                    setSelectedLeadId(lead.id);
                    setApiSendResult(null); // clear old send state
                  }}
                  className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    selectedLeadId === lead.id 
                      ? "bg-orange-500/10 border-orange-500/40 shadow-md" 
                      : "bg-slate-950/40 border-slate-800 hover:border-slate-750"
                  }`}
                >
                  <div className="truncate">
                    <p className="font-bold text-white text-xs truncate">{lead.name}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5 truncate">{lead.city} • {lead.category}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className={`text-[10px] border px-2 py-0.5 rounded-full font-medium ${
                      sendMode === "traditional" 
                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                        : "bg-orange-500/10 text-orange-400 border-orange-500/20"
                    }`}>
                      {sendMode === "traditional" ? "WhatsApp Web" : "API Oficial"}
                    </span>
                    <p className="text-[10px] text-slate-500 mt-1 font-semibold">{lead.phone}</p>
                  </div>
                </button>
              ))
            ) : (
              <div className="text-center py-8 text-xs text-slate-600 border border-dashed border-slate-800 rounded-xl bg-slate-950/20">
                Nenhum lead com telefone encontrado.
              </div>
            )}
          </div>

          {/* Active Lead Details */}
          {activeLead && (
            <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-3 text-xs">
              <p className="font-bold text-slate-300 uppercase tracking-wider text-[10px] border-b border-slate-900 pb-1">
                Ficha do Lead Ativo
              </p>
              <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-slate-400">
                <div>
                  <span className="text-[10px] text-slate-500 block">Nome:</span>
                  <span className="text-slate-300 font-semibold">{activeLead.name}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Telefone:</span>
                  <span className="text-emerald-400 font-bold">{activeLead.phone}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Cidade:</span>
                  <span className="text-slate-300">{activeLead.city}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Categoria:</span>
                  <span className="text-slate-300 font-semibold">{activeLead.category}</span>
                </div>
                {activeLead.website && (
                  <div className="col-span-2 truncate">
                    <span className="text-[10px] text-slate-500 block">Website:</span>
                    <a href={activeLead.website} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">
                      {activeLead.website}
                    </a>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Template Select & Preview */}
        <div className="lg:col-span-7 bg-slate-900/60 border border-slate-800 rounded-2xl p-5 backdrop-blur-sm shadow-xl space-y-5">
          <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-orange-500" />
              <span>2. Mensagem de Abordagem</span>
            </h2>
          </div>

          {/* Template Selector */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 block">Modelo de Abordagem Comercial</label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              {templates.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setSelectedTemplateId(t.id);
                    setApiSendResult(null); // clear response
                  }}
                  className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-all text-center cursor-pointer truncate ${
                    selectedTemplateId === t.id 
                      ? "bg-orange-500/15 border-orange-500/40 text-orange-400" 
                      : "bg-slate-950/40 border-slate-800 hover:border-slate-750 text-slate-400"
                  }`}
                >
                  {t.name.split(" (")[0]}
                </button>
              ))}
            </div>
          </div>

          {/* Message Preview */}
          <div className="space-y-2 relative">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-orange-500" />
                <span>Visualização da Abordagem</span>
              </label>
              
              {activeLead && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopyMessage}
                    className="flex items-center gap-1 bg-slate-950 hover:bg-slate-850 border border-slate-800 px-2.5 py-1 rounded-lg text-[10px] text-slate-300 hover:text-white transition-all cursor-pointer font-semibold"
                  >
                    {copied ? <Check className="w-3 h-3 text-emerald-400 animate-scale-up" /> : <Copy className="w-3 h-3" />}
                    <span>{copied ? "Copiado!" : "Copiar"}</span>
                  </button>
                </div>
              )}
            </div>

            {/* Preview Box */}
            <div className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 min-h-[180px] text-slate-300 text-xs font-medium leading-relaxed whitespace-pre-wrap select-text selection:bg-orange-500/20">
              {compiledMessage}
            </div>
          </div>

          {/* Feedback Section for API Official Deliveries */}
          {apiSendResult && (
            <div className={`p-4 rounded-xl border text-xs flex items-start gap-3 animate-scale-up ${
              apiSendResult.success 
                ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-300" 
                : "bg-rose-500/10 border-rose-500/20 text-rose-400"
            }`}>
              {apiSendResult.success ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              )}
              <div>
                <p className="font-bold">{apiSendResult.success ? "Sucesso no Disparo Oficial" : "Falha no Envio"}</p>
                <p className="mt-1 leading-normal">{apiSendResult.message}</p>
                {apiSendResult.details && (
                  <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800/80 mt-2.5 font-mono text-[9px] text-slate-400 break-all">
                    ID da Mensagem: {apiSendResult.details.messageId || apiSendResult.details.messages?.[0]?.id || "Indefinido"}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Warning if Official Mode is active but not configured yet */}
          {sendMode === "official_api" && !isApiConfigured && (
            <div className="p-4 rounded-xl border bg-amber-500/10 border-amber-500/20 text-amber-300 text-xs flex items-start gap-3">
              <Info className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Modo de Simulação Ativo</p>
                <p className="mt-0.5 leading-relaxed">
                  As credenciais oficiais da Meta/WhatsApp Cloud não foram preenchidas. O sistema realizará simulações perfeitas com respostas idênticas às reais.
                </p>
                <button
                  type="button"
                  onClick={() => setIsConfigModalOpen(true)}
                  className="mt-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 px-3 py-1.5 rounded-lg font-bold text-[10px] transition-all flex items-center gap-1 cursor-pointer"
                >
                  <Settings className="w-3 h-3" />
                  <span>Configurar Credenciais Oficiais</span>
                </button>
              </div>
            </div>
          )}

          {/* Submit Actions */}
          <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-4">
            <div className="text-[10px] text-slate-500 flex items-center gap-1.5 min-w-0">
              <MessageSquare className="w-4 h-4 text-emerald-500 shrink-0" />
              <span className="truncate">
                {sendMode === "traditional" 
                  ? "Abre o WhatsApp Web para enviar de forma manual e segura." 
                  : "Disparo automático via API Oficial sem abrir novas abas."
                }
              </span>
            </div>

            <button
              onClick={handleSendWhatsApp}
              disabled={!activeLead || isSendingApi}
              className={`px-5 py-3 rounded-xl font-bold text-sm transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
                activeLead 
                  ? sendMode === "traditional"
                    ? "bg-emerald-500 hover:bg-emerald-600 active:scale-[0.98] text-slate-950 shadow-md shadow-emerald-500/10"
                    : "bg-orange-500 hover:bg-orange-600 active:scale-[0.98] text-slate-950 shadow-md shadow-orange-500/10"
                  : "bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/50"
              }`}
            >
              {isSendingApi ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                  <span>Enviando API...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 fill-current text-slate-950" />
                  <span>
                    {sendMode === "traditional" ? "Enviar via WhatsApp Web" : "Enviar via API Oficial"}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* WHATSAPP API CONFIG MODAL */}
      {isConfigModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl animate-scale-up">
            <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4 bg-slate-950/40">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Settings className="w-5 h-5 text-orange-500" />
                <span>Configurações do WhatsApp Cloud API</span>
              </h3>
              <button 
                onClick={() => setIsConfigModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-850 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveConfig} className="p-6 space-y-5">
              <div className="bg-slate-950 border border-slate-800/80 p-4 rounded-xl text-slate-400 text-xs space-y-2">
                <p className="text-slate-300 font-bold flex items-center gap-1">
                  <Info className="w-4 h-4 text-orange-500" />
                  Como conseguir as credenciais?
                </p>
                <p className="leading-relaxed">
                  Crie uma conta de desenvolvedor em <a href="https://developers.facebook.com/" target="_blank" rel="noopener noreferrer" className="text-orange-400 hover:underline inline-flex items-center gap-0.5 font-bold">Meta for Developers <ExternalLink className="w-2.5 h-2.5" /></a>, adicione o produto WhatsApp Cloud API e copie as informações geradas no seu painel.
                </p>
              </div>

              {/* Token */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300 block flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-slate-500" />
                  <span>Access Token (Token de Acesso) *</span>
                </label>
                <input
                  type="password"
                  value={config.token}
                  onChange={(e) => setConfig({ ...config, token: e.target.value })}
                  placeholder="EAAW..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white text-sm focus:outline-none focus:border-orange-500/50 placeholder:text-slate-700"
                />
              </div>

              {/* Phone ID & WABA ID */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300 block">
                    ID do Número de Telefone *
                  </label>
                  <input
                    type="text"
                    value={config.phoneId}
                    onChange={(e) => setConfig({ ...config, phoneId: e.target.value })}
                    placeholder="Ex: 1056473849182"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white text-sm focus:outline-none focus:border-orange-500/50 placeholder:text-slate-700"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300 block">
                    ID da Conta Business (WABA ID)
                  </label>
                  <input
                    type="text"
                    value={config.wabaId}
                    onChange={(e) => setConfig({ ...config, wabaId: e.target.value })}
                    placeholder="Ex: 9582738492019"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white text-sm focus:outline-none focus:border-orange-500/50 placeholder:text-slate-700"
                  />
                </div>
              </div>

              {/* Checkbox Use Official API */}
              <div className="flex items-center gap-3 bg-slate-950/40 p-3 rounded-xl border border-slate-800/80">
                <input
                  type="checkbox"
                  id="useOfficialApi"
                  checked={config.useOfficialApi}
                  onChange={(e) => setConfig({ ...config, useOfficialApi: e.target.checked })}
                  className="rounded border-slate-700 bg-slate-950 text-orange-500 focus:ring-orange-500 cursor-pointer w-4.5 h-4.5"
                />
                <label htmlFor="useOfficialApi" className="text-xs text-slate-300 font-semibold cursor-pointer select-none">
                  Ativar API Oficial como método padrão de envio
                </label>
              </div>

              {/* Submit Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsConfigModalOpen(false)}
                  className="px-4 py-2 bg-slate-850 hover:bg-slate-800 text-slate-300 font-semibold rounded-xl text-sm transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSavingConfig}
                  className="px-5 py-2 bg-orange-500 hover:bg-orange-600 text-slate-950 font-bold rounded-xl text-sm shadow-md transition-all cursor-pointer flex items-center gap-1.5"
                >
                  {isSavingConfig ? <Loader2 className="w-4 h-4 animate-spin text-slate-950" /> : null}
                  <span>Salvar Credenciais</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
