"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { creditsApi } from "@/lib/api";
import { useAuthStore } from "@/store/auth";

const PACKS = [
  { key: "starter",  name: "Starter",  price: "2 900 FCFA",  credits: 500,   saving: null,    popular: false },
  { key: "business", name: "Business", price: "9 900 FCFA",  credits: 2000,  saving: "−15%",  popular: true },
  { key: "pro",      name: "Pro",      price: "39 900 FCFA", credits: 10000, saving: "−30%",  popular: false },
];

export default function CreditsPage() {
  const qc = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const isAdmin = user?.role === "admin";

  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { data: balance } = useQuery({
    queryKey: ["credits-balance"],
    queryFn: () => creditsApi.balance().then((r) => r.data),
  });

  const { data: txData } = useQuery({
    queryKey: ["credits-transactions"],
    queryFn: () => creditsApi.transactions({ limit: 20 }).then((r) => r.data),
  });

  const purchaseMutation = useMutation({
    mutationFn: ({ pack, userId }: { pack: string; userId: string }) =>
      creditsApi.purchaseAsAdmin(pack, userId).then((r) => r.data),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["credits-balance"] });
      qc.invalidateQueries({ queryKey: ["credits-transactions"] });
      setSuccessMsg(data.message ?? `${data.credits_added} crédits ajoutés !`);
      setErrorMsg(null);
      setTimeout(() => setSuccessMsg(null), 5000);
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ??
        "Erreur lors de l'achat.";
      setErrorMsg(msg);
      setSuccessMsg(null);
      setTimeout(() => setErrorMsg(null), 5000);
    },
  });

  return (
    <div className="px-8 py-8 max-w-4xl">
      <h1 className="text-lg font-semibold text-gray-900 mb-6">Crédits</h1>

      {successMsg && (
        <div className="mb-4 bg-green-50 border border-green-200 text-green-800 rounded-xl px-4 py-3 text-sm">
          ✅ {successMsg}
        </div>
      )}
      {errorMsg && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
          ⚠️ {errorMsg}
        </div>
      )}

      {/* Balance */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 mb-8 flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500 mb-1">Solde actuel</p>
          <p className="text-4xl font-medium text-[#1B4F72]">
            {balance?.balance ?? "…"}{" "}
            <span className="text-xl font-normal text-gray-400">crédits</span>
          </p>
        </div>
        <div className="text-right text-sm text-gray-400">
          <p>Total acheté : {balance?.total_purchased ?? 0}</p>
          <p>Total consommé : {balance?.total_consumed ?? 0}</p>
        </div>
      </div>

      {/* Packs */}
      <h2 className="text-sm font-medium text-gray-700 mb-4">Acheter des crédits</h2>

      {!isAdmin && (
        <div className="mb-6 bg-blue-50 border border-blue-200 rounded-xl px-5 py-4 flex items-start gap-3">
          <span className="text-blue-500 mt-0.5 text-lg">🔔</span>
          <div>
            <p className="text-sm font-medium text-blue-800">Paiement en ligne bientôt disponible</p>
            <p className="text-xs text-blue-600 mt-0.5">
              {"L'intégration des paiements (Wave, MTN, Orange Money, Visa) est en cours. Contactez-nous pour obtenir des crédits : "}
              <strong>support@docuwise.com</strong>
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {PACKS.map((pack) => (
          <div
            key={pack.name}
            className={`bg-white rounded-xl p-5 text-center relative ${
              pack.popular ? "border-2 border-[#1B4F72]" : "border border-gray-200"
            } ${!isAdmin ? "opacity-60" : ""}`}
          >
            {pack.popular && (
              <div className="absolute top-[-10px] left-1/2 -translate-x-1/2 bg-[#1B4F72] text-white text-[11px] font-medium px-3 py-0.5 rounded-full whitespace-nowrap">
                Populaire
              </div>
            )}
            <div className="text-xs text-gray-400 mb-2 font-medium">{pack.name}</div>
            <div className="text-3xl font-medium mb-1">{pack.price}</div>
            <div className="text-xs text-gray-400 mb-4">
              {pack.credits.toLocaleString()} crédits{" "}
              {pack.saving && (
                <span className="text-green-600 font-medium">{pack.saving}</span>
              )}
            </div>
            {isAdmin ? (
              <button
                onClick={() =>
                  user && purchaseMutation.mutate({ pack: pack.key, userId: user.id })
                }
                disabled={purchaseMutation.isPending}
                className={`w-full py-2.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${
                  pack.popular
                    ? "bg-[#1B4F72] text-white hover:bg-[#154060]"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {purchaseMutation.isPending ? "…" : "Ajouter (admin)"}
              </button>
            ) : (
              <button
                disabled
                className="w-full py-2.5 rounded-lg text-sm font-medium bg-gray-100 text-gray-400 cursor-not-allowed"
              >
                Bientôt disponible
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="bg-[#FEF3E2] border border-[#FAC775] rounded-xl px-5 py-3.5 mb-8 text-sm text-[#854F0B]">
        {"💳 Paiement accepté : "}
        <strong>Wave · MTN · Orange Money · Visa · Mastercard</strong>
        {" — les crédits n'expirent jamais."}
      </div>

      {/* Transaction history */}
      <h2 className="text-sm font-medium text-gray-700 mb-3">Historique</h2>
      {txData && txData.length > 0 ? (
        <div className="space-y-2">
          {txData.map(
            (tx: {
              id: string;
              transaction_type: string;
              amount: number;
              balance_after: number;
              description: string;
              created_at: string;
            }) => (
              <div
                key={tx.id}
                className="bg-white border border-gray-200 rounded-xl px-4 py-3 flex items-center justify-between"
              >
                <div>
                  <p className="text-sm font-medium text-gray-800">{tx.description}</p>
                  <p className="text-xs text-gray-400">
                    {new Date(tx.created_at).toLocaleDateString("fr-FR")}
                  </p>
                </div>
                <div className="text-right">
                  <p
                    className={`text-sm font-medium ${
                      tx.amount > 0 ? "text-green-600" : "text-gray-700"
                    }`}
                  >
                    {tx.amount > 0 ? "+" : ""}
                    {tx.amount} cr
                  </p>
                  <p className="text-xs text-gray-400">Solde : {tx.balance_after}</p>
                </div>
              </div>
            )
          )}
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl p-8 text-center text-gray-400 text-sm">
          Aucune transaction pour le moment.
        </div>
      )}
    </div>
  );
}
