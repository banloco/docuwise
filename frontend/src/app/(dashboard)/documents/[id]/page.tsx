"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { documentsApi, chatApi } from "@/lib/api";
import { parseApiError } from "@/lib/errors";
import { AnalysisResultView } from "@/components/analysis-result";
import toast from "react-hot-toast";

const ANALYSIS_TYPES = [
  { value: "summary_flash", label: "Résumé Flash", credits: 5, desc: "Résumé rapide en quelques lignes" },
  { value: "summary_standard", label: "Résumé Standard", credits: 15, desc: "Résumé structuré avec sections clés" },
  { value: "summary_detailed", label: "Résumé Détaillé", credits: 30, desc: "Analyse complète avec contexte juridique" },
  { value: "risk_detection", label: "Détection de risques", credits: 25, desc: "Score de risque + clauses problématiques" },
  { value: "entity_extraction", label: "Extraction d'entités", credits: 30, desc: "Parties, dates, montants, obligations" },
];

export default function DocumentPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const qc = useQueryClient();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [activeTab, setActiveTab] = useState<"analyse" | "chat">("analyse");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState("");

  const { data: doc, isLoading } = useQuery({
    queryKey: ["document", id],
    queryFn: () => documentsApi.get(id).then((r) => r.data),
    enabled: !!id,
    refetchInterval: (query) => {
      const d = query.state.data;
      if (!d) return false;
      const hasProcessingAnalysis = d.analyses?.some((a: { status: string }) => a.status === "processing");
      return (d.status === "pending" || d.status === "processing" || hasProcessingAnalysis) ? 4000 : false;
    },
  });

  const { data: messages = [] } = useQuery({
    queryKey: ["chat-messages", sessionId],
    queryFn: () => chatApi.getMessages(sessionId!).then((r) => r.data),
    enabled: !!sessionId,
    refetchInterval: false,
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const analyzeMutation = useMutation({
    mutationFn: (analysis_type: string) => documentsApi.analyze(id, analysis_type),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["document", id] });
      qc.invalidateQueries({ queryKey: ["credits-balance"] });
      toast.success("Analyse lancée !");
    },
    onError: (err: unknown) => {
      toast.error(parseApiError(err, "Erreur lors de l'analyse"));
    },
  });

  const createSessionMutation = useMutation({
    mutationFn: () => chatApi.createSession(id),
    onSuccess: (res) => {
      setSessionId(res.data.id);
      setActiveTab("chat");
    },
    onError: () => toast.error("Impossible de créer la session de chat"),
  });

  const sendMessageMutation = useMutation({
    mutationFn: (question: string) => chatApi.sendMessage(sessionId!, question),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["chat-messages", sessionId] });
      qc.invalidateQueries({ queryKey: ["credits-balance"] });
      setChatInput("");
    },
    onError: (err: unknown) => {
      toast.error(parseApiError(err, "Erreur lors de l'envoi du message"));
    },
  });

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !sessionId) return;
    sendMessageMutation.mutate(chatInput.trim());
  };

  if (isLoading) return <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">Chargement…</div>;
  if (!doc) return <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">Document introuvable</div>;

  return (
    <div className="flex flex-col flex-1 overflow-hidden h-screen">
      {/* Breadcrumb */}
      <div className="px-6 py-3 border-b border-gray-200 bg-white flex items-center gap-2 text-sm">
        <button onClick={() => router.push("/dashboard")} className="text-gray-400 hover:text-gray-700 transition-colors">
          Mes documents
        </button>
        <span className="text-gray-300">/</span>
        <span className="text-gray-800 font-medium truncate max-w-xs">{doc.filename}</span>
        <span className={`ml-2 text-[11px] font-medium px-2 py-0.5 rounded-full ${doc.status === "ready" ? "text-green-700 bg-green-50" : doc.status === "processing" ? "text-blue-700 bg-blue-50" : "text-yellow-700 bg-yellow-50"}`}>
          {doc.status}
        </span>
      </div>

      <div className="flex flex-1 overflow-hidden">
      {/* Left panel: document info + analysis */}
      <div className="w-64 shrink-0 border-r border-gray-200 bg-white overflow-y-auto p-4 space-y-4">
          <div>
            <p className="text-xs text-gray-400 mb-1">Fichier</p>
            <p className="text-sm font-medium text-gray-800 break-all">{doc.filename}</p>
            <p className="text-xs text-gray-400 mt-1">{doc.file_size ? `${(doc.file_size / 1024).toFixed(0)} Ko · ` : ""}{doc.doc_type}</p>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-4">
            <p className="text-xs font-medium text-gray-700 mb-3">Lancer une analyse</p>
            <div className="space-y-2">
              {ANALYSIS_TYPES.map((at) => (
                <button
                  key={at.value}
                  onClick={() => analyzeMutation.mutate(at.value)}
                  disabled={analyzeMutation.isPending}
                  className="w-full text-left bg-gray-50 hover:bg-[#E6F1FB] border border-gray-200 hover:border-[#2E86C1] rounded-lg px-3 py-2.5 transition-colors disabled:opacity-60"
                >
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-xs font-medium text-gray-800">{at.label}</span>
                    <span className="text-xs text-[#F39C12] font-medium">{at.credits} cr</span>
                  </div>
                  <span className="text-[11px] text-gray-400">{at.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {!sessionId && (
            <button
              onClick={() => createSessionMutation.mutate()}
              disabled={createSessionMutation.isPending}
              className="w-full bg-[#1B4F72] text-white rounded-xl py-2.5 text-sm font-medium hover:bg-[#154060] transition-colors disabled:opacity-60"
            >
              {createSessionMutation.isPending ? "Création\u2026" : "Ouvrir le chat IA"}
            </button>
          )}
        </div>

        {/* Right panel: analyses results / chat */}
        <div className="flex-1 flex flex-col overflow-hidden bg-gray-50">
          {/* Tabs */}
          <div className="flex border-b border-gray-200 px-4">
            {(["analyse", "chat"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab ? "border-[#1B4F72] text-[#1B4F72]" : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                {tab === "analyse" ? "Analyses" : "Chat IA"}
              </button>
            ))}
          </div>

          {/* Content */}
          {activeTab === "analyse" && (
            <div className="flex-1 p-5 overflow-y-auto">
              {doc.analyses && doc.analyses.length > 0 ? (
                <div className="space-y-4">
                  {doc.analyses.map((a: { id: string; analysis_type: string; status: string; result: Record<string, unknown>; credits_charged: number; created_at: string }) => (
                    <div key={a.id} className="bg-white border border-gray-200 rounded-xl p-5">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <span className="text-sm font-semibold text-gray-900">
                            {ANALYSIS_TYPES.find((t) => t.value === a.analysis_type)?.label ?? a.analysis_type}
                          </span>
                          <span className={`ml-2 text-[11px] font-medium px-2 py-0.5 rounded-full ${
                            a.status === "ready" ? "text-green-700 bg-green-50" :
                            a.status === "processing" ? "text-blue-700 bg-blue-50" :
                            a.status === "failed" ? "text-red-700 bg-red-50" : "text-gray-600 bg-gray-100"
                          }`}>
                            {a.status === "processing" ? "En cours…" : a.status === "ready" ? "Terminé" : a.status === "failed" ? "Échec" : a.status}
                          </span>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-gray-400">{new Date(a.created_at).toLocaleDateString("fr-FR")}</p>
                          <p className="text-[11px] text-[#F39C12]">{a.credits_charged} cr</p>
                        </div>
                      </div>
                      {a.status === "processing" && (
                        <div className="flex items-center gap-2 text-blue-600 text-xs py-2">
                          <div className="w-3.5 h-3.5 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
                          Analyse en cours…
                        </div>
                      )}
                      {a.status === "ready" && a.result && (
                        <AnalysisResultView analysisType={a.analysis_type} result={a.result} />
                      )}
                      {a.status === "failed" && (
                        <p className="text-xs text-red-500">L'analyse a échoué. Vos crédits ont été remboursés.</p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16 text-gray-400">
                  <p className="text-sm">Aucune analyse pour ce document.</p>
                  <p className="text-xs mt-1">Choisissez un type d'analyse dans le panneau de gauche.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === "chat" && (
            <div className="flex flex-col flex-1">
              <div className="flex-1 p-5 overflow-y-auto space-y-3">
                {!sessionId && (
                  <div className="text-center py-16 text-gray-400">
                    <p className="text-sm">Créez une session de chat pour interroger votre document.</p>
                  </div>
                )}
                {messages.map((msg: { id: string; role: string; content: string }) => (
                  <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[75%] rounded-xl px-4 py-2.5 text-sm leading-relaxed ${
                      msg.role === "user"
                        ? "bg-[#1B4F72] text-white"
                        : "bg-gray-100 text-gray-800"
                    }`}>
                      {msg.content}
                    </div>
                  </div>
                ))}
                {sendMessageMutation.isPending && (
                  <div className="flex justify-start">
                    <div className="bg-gray-100 rounded-xl px-4 py-2.5 text-sm text-gray-500 italic">
                      L'IA réfléchit…
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {sessionId && (
                <form onSubmit={handleSendMessage} className="border-t border-gray-200 p-4 flex gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Posez votre question sur ce document…"
                    className="flex-1 border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4F72]"
                    disabled={sendMessageMutation.isPending}
                  />
                  <button
                    type="submit"
                    disabled={!chatInput.trim() || sendMessageMutation.isPending}
                    className="bg-[#1B4F72] text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-[#154060] transition-colors disabled:opacity-60"
                  >
                    Envoyer
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
