"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { authApi } from "@/lib/api";
import { useAuthStore } from "@/store/auth";
import toast from "react-hot-toast";

export default function AccountPage() {
  const { user } = useAuthStore();
  const [copied, setCopied] = useState(false);

  const { data: me } = useQuery({
    queryKey: ["me"],
    queryFn: () => authApi.me().then((r) => r.data),
    initialData: user ?? undefined,
  });

  const copyReferral = () => {
    if (!me?.referral_code) return;
    navigator.clipboard.writeText(`${window.location.origin}/auth/register?ref=${me.referral_code}`);
    setCopied(true);
    toast.success("Lien copié !");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="px-8 py-8 max-w-2xl">
      <h1 className="text-lg font-semibold text-gray-900 mb-6">Mon compte</h1>

      {/* Profile card */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 mb-5">
        <div className="flex items-center gap-4 mb-5">
          <div className="w-14 h-14 bg-[#1B4F72] rounded-full flex items-center justify-center text-white text-xl font-semibold shrink-0">
            {(me?.full_name ?? me?.email ?? "U")[0].toUpperCase()}
          </div>
          <div>
            <p className="font-medium text-gray-900">{me?.full_name ?? "—"}</p>
            <p className="text-sm text-gray-500">{me?.email}</p>
            <div className="flex items-center gap-2 mt-1">
              <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${me?.role === "admin" ? "bg-purple-100 text-purple-700" : "bg-gray-100 text-gray-600"}`}>
                {me?.role === "admin" ? "Administrateur" : "Utilisateur"}
              </span>
              {me?.is_verified && (
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-green-50 text-green-700">
                  ✓ Vérifié
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Nom complet</p>
            <p className="text-gray-800">{me?.full_name ?? "—"}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Email</p>
            <p className="text-gray-800 break-all">{me?.email}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Membre depuis</p>
            <p className="text-gray-800">
              {me?.created_at ? new Date(me.created_at).toLocaleDateString("fr-FR", { year: "numeric", month: "long", day: "numeric" }) : "—"}
            </p>
          </div>
        </div>
      </div>

      {/* Referral */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 mb-5">
        <h2 className="text-sm font-semibold text-gray-800 mb-1">Programme de parrainage</h2>
        <p className="text-xs text-gray-500 mb-4">Invitez des amis et gagnez des crédits supplémentaires.</p>

        <div className="flex items-center gap-2">
          <div className="flex-1 bg-gray-50 border border-gray-200 rounded-lg px-3.5 py-2.5 text-sm text-gray-700 font-mono truncate">
            {window?.location?.origin ?? "https://docuwise.app"}/auth/register?ref={me?.referral_code ?? "…"}
          </div>
          <button
            onClick={copyReferral}
            className="shrink-0 bg-[#1B4F72] text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-[#154060] transition-colors"
          >
            {copied ? "Copié !" : "Copier"}
          </button>
        </div>

        <p className="text-xs text-gray-400 mt-2">
          Code parrain : <span className="font-medium text-gray-600">{me?.referral_code ?? "…"}</span>
        </p>
      </div>

      {/* Security */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6">
        <h2 className="text-sm font-semibold text-gray-800 mb-1">Sécurité</h2>
        <p className="text-xs text-gray-500 mb-4">Gérez votre mot de passe et la sécurité du compte.</p>
        <button
          onClick={() => toast("Fonctionnalité bientôt disponible")}
          className="text-sm text-[#1B4F72] hover:underline"
        >
          Changer le mot de passe →
        </button>
      </div>
    </div>
  );
}
