interface AnalysisResult {
  // Summary types
  objet?: string;
  parties?: string[];
  point_critique?: string;
  contexte?: string;
  obligations?: string[];
  dates_cles?: string[];
  montants?: string[];
  resume?: string;
  // Risk detection
  score_global?: string;
  risques?: { niveau: string; description: string; clause?: string; recommandation?: string }[];
  // Entity extraction
  dates?: string[];
  clauses_speciales?: string[];
  // Chat QA
  reponse?: string;
  citations?: { page?: number; passage: string }[];
  confiance?: string;
  // Generic
  [key: string]: unknown;
}

const RISK_COLOR: Record<string, string> = {
  faible: "text-green-700 bg-green-50 border-green-200",
  moyen: "text-yellow-700 bg-yellow-50 border-yellow-200",
  élevé: "text-red-700 bg-red-50 border-red-200",
  eleve: "text-red-700 bg-red-50 border-red-200",
};

const SCORE_COLOR: Record<string, string> = {
  faible: "text-green-700 bg-green-100",
  moyen: "text-yellow-700 bg-yellow-100",
  élevé: "text-red-700 bg-red-100",
  eleve: "text-red-700 bg-red-100",
};

function StringList({ items, emptyMsg = "—" }: { items?: unknown[]; emptyMsg?: string }) {
  if (!items || items.length === 0) return <p className="text-gray-400 text-xs">{emptyMsg}</p>;
  return (
    <ul className="list-disc list-inside space-y-0.5">
      {items.map((item, i) => (
        <li key={i} className="text-xs text-gray-700 leading-relaxed">{String(item)}</li>
      ))}
    </ul>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide mb-1.5">{title}</p>
      {children}
    </div>
  );
}

export function AnalysisResultView({ analysisType, result }: { analysisType: string; result: AnalysisResult }) {
  const type = analysisType.toLowerCase();

  // Summary Flash
  if (type === "summary_flash") {
    return (
      <div className="space-y-3">
        {result.objet && (
          <Section title="Objet">
            <p className="text-sm text-gray-800 leading-relaxed">{result.objet}</p>
          </Section>
        )}
        {result.parties && (
          <Section title="Parties"><StringList items={result.parties} /></Section>
        )}
        {result.point_critique && (
          <Section title="Point critique">
            <div className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-2.5 text-xs text-amber-800 leading-relaxed">
              {result.point_critique}
            </div>
          </Section>
        )}
      </div>
    );
  }

  // Summary Standard / Detailed
  if (type === "summary_standard" || type === "summary_detailed") {
    return (
      <div className="space-y-4">
        {result.objet && (
          <Section title="Objet">
            <p className="text-sm text-gray-800 leading-relaxed">{result.objet}</p>
          </Section>
        )}
        {result.resume && (
          <Section title="Résumé">
            <p className="text-sm text-gray-700 leading-relaxed">{result.resume}</p>
          </Section>
        )}
        {result.parties && (
          <Section title="Parties"><StringList items={result.parties} /></Section>
        )}
        {result.contexte && (
          <Section title="Contexte">
            <p className="text-xs text-gray-700 leading-relaxed">{result.contexte}</p>
          </Section>
        )}
        {result.obligations && result.obligations.length > 0 && (
          <Section title="Obligations principales"><StringList items={result.obligations} /></Section>
        )}
        {result.dates_cles && result.dates_cles.length > 0 && (
          <Section title="Dates clés"><StringList items={result.dates_cles} /></Section>
        )}
        {result.montants && result.montants.length > 0 && (
          <Section title="Montants"><StringList items={result.montants} /></Section>
        )}
      </div>
    );
  }

  // Risk detection
  if (type === "risk_detection") {
    return (
      <div className="space-y-4">
        {result.score_global && (
          <div className="flex items-center gap-3">
            <p className="text-xs font-medium text-gray-600">Score de risque global :</p>
            <span className={`text-xs font-semibold px-3 py-1 rounded-full ${SCORE_COLOR[result.score_global.toLowerCase()] ?? "bg-gray-100 text-gray-700"}`}>
              {result.score_global.toUpperCase()}
            </span>
          </div>
        )}
        {result.risques && result.risques.length > 0 && (
          <div className="space-y-2.5">
            {result.risques.map((r, i) => (
              <div key={i} className={`border rounded-xl p-4 ${RISK_COLOR[r.niveau?.toLowerCase()] ?? "border-gray-200"}`}>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-semibold">{r.description}</p>
                  <span className="text-[10px] font-medium uppercase">{r.niveau}</span>
                </div>
                {r.clause && (
                  <p className="text-[11px] text-gray-500 mb-1.5">Clause : {r.clause}</p>
                )}
                {r.recommandation && (
                  <p className="text-[11px] italic">💡 {r.recommandation}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Entity extraction
  if (type === "entity_extraction") {
    return (
      <div className="space-y-4">
        {result.parties && result.parties.length > 0 && (
          <Section title="Parties"><StringList items={result.parties} /></Section>
        )}
        {result.dates && result.dates.length > 0 && (
          <Section title="Dates"><StringList items={result.dates} /></Section>
        )}
        {result.montants && result.montants.length > 0 && (
          <Section title="Montants"><StringList items={result.montants} /></Section>
        )}
        {result.obligations && result.obligations.length > 0 && (
          <Section title="Obligations"><StringList items={result.obligations} /></Section>
        )}
        {result.clauses_speciales && result.clauses_speciales.length > 0 && (
          <Section title="Clauses spéciales"><StringList items={result.clauses_speciales} /></Section>
        )}
      </div>
    );
  }

  // Fallback: render key/value pairs nicely
  const entries = Object.entries(result).filter(([, v]) => v !== null && v !== undefined);
  return (
    <div className="space-y-3">
      {entries.map(([key, value]) => (
        <Section key={key} title={key.replace(/_/g, " ")}>
          {Array.isArray(value) ? (
            <StringList items={value} />
          ) : typeof value === "object" ? (
            <pre className="text-xs text-gray-600 bg-gray-50 rounded p-2 overflow-x-auto whitespace-pre-wrap">
              {JSON.stringify(value, null, 2)}
            </pre>
          ) : (
            <p className="text-xs text-gray-700 leading-relaxed">{String(value)}</p>
          )}
        </Section>
      ))}
    </div>
  );
}
