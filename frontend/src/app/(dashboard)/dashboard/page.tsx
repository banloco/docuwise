"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { useDropzone } from "react-dropzone";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { documentsApi, creditsApi } from "@/lib/api";
import { parseApiError } from "@/lib/errors";
import { useAuthStore } from "@/store/auth";
import toast from "react-hot-toast";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";

const STATUS_CONFIG: Record<string, { label: string; dot: string; badge: string }> = {
  pending:    { label: "En attente",  dot: "bg-amber-400",   badge: "text-amber-700 bg-amber-50 border-amber-200" },
  processing: { label: "En cours",   dot: "bg-blue-400 animate-pulse", badge: "text-blue-700 bg-blue-50 border-blue-200" },
  ready:      { label: "Prêt",       dot: "bg-emerald-400", badge: "text-emerald-700 bg-emerald-50 border-emerald-200" },
  failed:     { label: "Échec",      dot: "bg-red-400",     badge: "text-red-700 bg-red-50 border-red-200" },
};

const DOC_ICON_COLOR: Record<string, string> = {
  pdf:  "#E74C3C",
  docx: "#2980B9",
  doc:  "#2980B9",
  txt:  "#7F8C8D",
  jpg:  "#8E44AD",
  jpeg: "#8E44AD",
  png:  "#8E44AD",
};

function FileIcon({ filename }: { filename: string }) {
  const ext = filename.split(".").pop()?.toLowerCase() ?? "doc";
  const color = DOC_ICON_COLOR[ext] ?? "#1B4F72";
  return (
    <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: color + "18" }}>
      <span className="text-[10px] font-bold uppercase tracking-wide" style={{ color }}>{ext}</span>
    </div>
  );
}

type Doc = {
  id: string;
  filename: string;
  status: string;
  file_size: number;
  doc_type: string;
  created_at: string;
};

export default function DashboardPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const { user } = useAuthStore();
  const [uploading, setUploading] = useState(false);

  const { data: documents, isLoading } = useQuery<Doc[]>({
    queryKey: ["documents"],
    queryFn: () => documentsApi.list().then((r) => r.data),
    refetchInterval: (query) => {
      const docs = query.state.data ?? [];
      return docs.some((d) => d.status === "pending" || d.status === "processing") ? 4000 : false;
    },
  });

  const { data: balance } = useQuery({
    queryKey: ["credits-balance"],
    queryFn: () => creditsApi.balance().then((r) => r.data),
  });

  const uploadMutation = useMutation({
    mutationFn: (file: File) => {
      const fd = new FormData();
      fd.append("file", file);
      return documentsApi.upload(fd);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["documents"] });
      toast.success("Document uploadé !");
    },
    onError: (err: unknown) => {
      toast.error(parseApiError(err, "Erreur lors de l'upload"));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => documentsApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["documents"] });
      toast.success("Document supprimé");
    },
    onError: () => toast.error("Impossible de supprimer ce document"),
  });

  const onDrop = useCallback(
    async (accepted: File[]) => {
      if (!accepted.length) return;
      setUploading(true);
      for (const file of accepted) {
        await uploadMutation.mutateAsync(file);
      }
      setUploading(false);
    },
    [uploadMutation]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
      "application/msword": [".doc"],
      "text/plain": [".txt"],
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
    },
    maxSize: 50 * 1024 * 1024,
    multiple: true,
  });

  const readyCount = documents?.filter((d) => d.status === "ready").length ?? 0;
  const totalDocs = documents?.length ?? 0;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Bonjour" : hour < 18 ? "Bon après-midi" : "Bonsoir";
  const firstName = user?.full_name?.split(" ")[0] ?? "vous";

  return (
    <div className="min-h-full bg-gray-50/50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-8 py-6">
        <div className="max-w-5xl">
          <h1 className="text-2xl font-semibold text-gray-900">
            {greeting}, {firstName} 👋
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Gérez et analysez vos documents en quelques secondes.
          </p>
        </div>
      </div>

      <div className="px-8 py-8 max-w-5xl space-y-8">
        {/* Stats row */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">Documents</span>
              <div className="w-8 h-8 bg-[#EBF5FB] rounded-lg flex items-center justify-center">
                <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                  <rect x="1.5" y="1" width="9" height="12" rx="1.5" stroke="#1B4F72" strokeWidth="1.3"/>
                  <path d="M4.5 4.5h4M4.5 7h4M4.5 9.5h2.5" stroke="#1B4F72" strokeWidth="1.1" strokeLinecap="round"/>
                </svg>
              </div>
            </div>
            <p className="text-3xl font-bold text-gray-900">{totalDocs}</p>
            <p className="text-xs text-gray-400 mt-1">{readyCount} prêt{readyCount > 1 ? "s" : ""} à analyser</p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">Crédits</span>
              <div className="w-8 h-8 bg-[#FEF3E2] rounded-lg flex items-center justify-center">
                <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                  <circle cx="7.5" cy="7.5" r="6" stroke="#F39C12" strokeWidth="1.3"/>
                  <path d="M7.5 4.5v.75m0 5v.75M5.75 7.5h2.5a.75.75 0 0 0 0-1.5H6.75a.75.75 0 0 1 0-1.5h2.5" stroke="#F39C12" strokeWidth="1.1" strokeLinecap="round"/>
                </svg>
              </div>
            </div>
            <p className="text-3xl font-bold text-gray-900">{balance?.balance ?? "—"}</p>
            <p className="text-xs text-gray-400 mt-1">crédits disponibles</p>
          </div>

          <div className="bg-gradient-to-br from-[#1B4F72] to-[#2E86C1] rounded-2xl p-5 shadow-sm text-white">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-white/60 uppercase tracking-wide">Analyses</span>
              <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center">
                <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                  <path d="M2 11L5.5 7 8.5 9.5 12 5M12 5H9M12 5V8" stroke="white" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            </div>
            <p className="text-3xl font-bold">IA ready</p>
            <p className="text-xs text-white/60 mt-1">Claude Haiku · OHADA expert</p>
          </div>
        </div>

        {/* Upload zone */}
        <div
          {...getRootProps()}
          className={`relative border-2 border-dashed rounded-2xl cursor-pointer transition-all duration-200 overflow-hidden ${
            isDragActive
              ? "border-[#1B4F72] bg-[#EBF5FB]"
              : "border-gray-200 bg-white hover:border-[#2E86C1] hover:bg-[#fafcff]"
          }`}
        >
          <input {...getInputProps()} />
          <div className="px-10 py-10 text-center">
            {uploading ? (
              <div className="flex flex-col items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#EBF5FB] flex items-center justify-center">
                  <div className="w-5 h-5 border-2 border-[#1B4F72] border-t-transparent rounded-full animate-spin" />
                </div>
                <div>
                  <p className="text-[#1B4F72] text-sm font-semibold">Upload en cours…</p>
                  <p className="text-gray-400 text-xs mt-0.5">Extraction du texte en parallèle</p>
                </div>
              </div>
            ) : isDragActive ? (
              <div className="flex flex-col items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#1B4F72] flex items-center justify-center">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M10 3v10M6 7l4-4 4 4" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M3 14v1a2 2 0 002 2h10a2 2 0 002-2v-1" stroke="white" strokeWidth="1.8" strokeLinecap="round"/>
                  </svg>
                </div>
                <p className="text-[#1B4F72] text-sm font-semibold">Relâchez pour uploader</p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#EBF5FB] to-[#D6EAF8] flex items-center justify-center shadow-sm">
                  <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
                    <path d="M11 4v11M7 8l4-4 4 4" stroke="#1B4F72" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M4 16v1a2 2 0 002 2h10a2 2 0 002-2v-1" stroke="#1B4F72" strokeWidth="1.8" strokeLinecap="round"/>
                  </svg>
                </div>
                <div>
                  <p className="text-gray-800 text-sm font-semibold">
                    Glissez-déposez vos documents ici
                  </p>
                  <p className="text-gray-400 text-xs mt-1">
                    ou <span className="text-[#1B4F72] font-medium">parcourez vos fichiers</span>
                    {" "}· PDF, DOCX, TXT, JPG, PNG · max 50 Mo
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Documents list */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-gray-800">Mes documents</h2>
            {totalDocs > 0 && (
              <span className="text-xs text-gray-400 bg-gray-100 px-2.5 py-1 rounded-full">
                {totalDocs} fichier{totalDocs > 1 ? "s" : ""}
              </span>
            )}
          </div>

          {isLoading && (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white rounded-2xl border border-gray-100 p-4 animate-pulse">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-100 rounded-xl" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3.5 bg-gray-100 rounded w-2/5" />
                      <div className="h-2.5 bg-gray-50 rounded w-1/4" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!isLoading && totalDocs === 0 && (
            <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-16 text-center">
              <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <rect x="3" y="2" width="14" height="18" rx="2" stroke="#D1D5DB" strokeWidth="1.5"/>
                  <path d="M7 7h7M7 11h7M7 15h4" stroke="#D1D5DB" strokeWidth="1.3" strokeLinecap="round"/>
                </svg>
              </div>
              <p className="text-gray-500 text-sm font-medium">Aucun document pour l&apos;instant</p>
              <p className="text-gray-400 text-xs mt-1">Uploadez votre premier fichier ci-dessus</p>
            </div>
          )}

          {!isLoading && totalDocs > 0 && (
            <div className="space-y-2.5">
              {documents!.map((doc) => {
                const status = STATUS_CONFIG[doc.status] ?? { label: doc.status, dot: "bg-gray-400", badge: "text-gray-600 bg-gray-50 border-gray-200" };
                return (
                  <div
                    key={doc.id}
                    className="group bg-white rounded-2xl border border-gray-100 px-5 py-4 flex items-center gap-4 hover:border-[#2E86C1]/40 hover:shadow-md hover:shadow-[#1B4F72]/5 transition-all duration-200 cursor-pointer"
                    onClick={() => router.push(`/documents/${doc.id}`)}
                  >
                    <FileIcon filename={doc.filename} />

                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-800 truncate group-hover:text-[#1B4F72] transition-colors">
                        {doc.filename}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-gray-400">
                          {doc.file_size ? `${(doc.file_size / 1024).toFixed(0)} Ko` : "—"}
                        </span>
                        <span className="w-1 h-1 bg-gray-300 rounded-full" />
                        <span className="text-xs text-gray-400">
                          {formatDistanceToNow(new Date(doc.created_at), { addSuffix: true, locale: fr })}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {(doc.status === "pending" || doc.status === "processing") && (
                        <div className="w-3.5 h-3.5 border-2 border-blue-300 border-t-blue-600 rounded-full animate-spin" />
                      )}
                      <div className={`flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full border ${status.badge}`}>
                        <div className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                        {status.label}
                      </div>

                      {/* Arrow */}
                      <svg className="w-4 h-4 text-gray-300 group-hover:text-[#1B4F72] transition-colors" fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth={1.8}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 4l4 4-4 4" />
                      </svg>

                      {/* Delete */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm(`Supprimer « ${doc.filename} » ?`)) deleteMutation.mutate(doc.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-500 transition-all p-1.5 rounded-lg hover:bg-red-50"
                        title="Supprimer"
                      >
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                          <path d="M2 3.5h10M5 3.5V2.5a.5.5 0 01.5-.5h3a.5.5 0 01.5.5v1M6 6.5v3M8 6.5v3M3 3.5l.667 7.5A1 1 0 004.664 12h4.672a1 1 0 00.997-.907L11 3.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
