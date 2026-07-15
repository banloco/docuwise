import Link from "next/link";

const features = [
  {
    icon: "⚡",
    title: "Résumé Flash",
    desc: "Un résumé exécutif en 5 secondes. L'essentiel du document sans le bruit.",
    credit: "5 crédits",
  },
  {
    icon: "🔍",
    title: "Détection de risques",
    desc: "Clauses abusives, délais critiques, pénalités cachées — identifiés automatiquement.",
    credit: "25 crédits",
  },
  {
    icon: "🏷️",
    title: "Extraction d'entités",
    desc: "Toutes les parties, montants, dates et obligations extraits en un tableau clair.",
    credit: "30 crédits",
  },
  {
    icon: "📋",
    title: "Analyse détaillée",
    desc: "Analyse complète avec contexte, obligations, dates clés et recommandations.",
    credit: "30 crédits",
  },
];

const useCases = [
  {
    icon: "📄",
    title: "Contrats & baux",
    desc: "Contrats de travail, baux commerciaux, accords de partenariat — comprenez chaque clause avant de signer.",
  },
  {
    icon: "📣",
    title: "Appels d'offres",
    desc: "Dossiers d'appels d'offres publics et privés analysés en profondeur pour maximiser vos chances.",
  },
  {
    icon: "🏛️",
    title: "Documents administratifs",
    desc: "Permis, décisions administratives, courriers officiels — décryptés en langage simple.",
  },
  {
    icon: "⚖️",
    title: "Documents juridiques",
    desc: "Jugements, actes notariés, conventions — les points essentiels mis en évidence.",
  },
];

const credits = [
  {
    name: "Starter",
    price: "Gratuit",
    sub: "100 crédits offerts",
    highlight: false,
    items: ["100 crédits à l'inscription", "Tous les types d'analyse", "Formats PDF, DOCX, TXT", "Tableau de bord complet"],
  },
  {
    name: "Pro",
    price: "5 000 FCFA",
    sub: "500 crédits",
    highlight: true,
    items: ["500 crédits", "Priorité de traitement", "Historique illimité", "Support prioritaire"],
  },
  {
    name: "Business",
    price: "15 000 FCFA",
    sub: "2 000 crédits",
    highlight: false,
    items: ["2 000 crédits", "API access", "Usage en équipe", "Facturation personnalisée"],
  },
];

const testimonials = [
  {
    name: "Aminata K.",
    role: "Directrice juridique, Dakar",
    text: "DocuWise m'a fait gagner des heures sur l'analyse des appels d'offres. Je vois immédiatement les risques sans tout lire.",
    avatar: "AK",
  },
  {
    name: "Kofi A.",
    role: "Entrepreneur, Abidjan",
    text: "J'ai soumis un contrat de bail et l'IA m'a signalé trois clauses dangereuses que mon notaire avait manquées.",
    avatar: "KA",
  },
  {
    name: "Mariame D.",
    role: "Consultante RH, Bamako",
    text: "Simple, rapide, en français. Exactement ce qu'il me faut pour traiter des contrats de travail chaque jour.",
    avatar: "MD",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-white font-sans">
      {/* NAVBAR */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-[#1B4F72] rounded-lg flex items-center justify-center">
              <span className="text-white text-xs font-bold">D</span>
            </div>
            <span className="text-[#1B4F72] font-semibold text-base tracking-tight">DocuWise</span>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-gray-500 text-sm hover:text-gray-900 transition-colors">Fonctionnalités</a>
            <a href="#usecases" className="text-gray-500 text-sm hover:text-gray-900 transition-colors">Cas d&apos;usage</a>
            <a href="#pricing" className="text-gray-500 text-sm hover:text-gray-900 transition-colors">Tarifs</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/auth/login" className="text-gray-600 text-sm hover:text-gray-900 transition-colors">
              Connexion
            </Link>
            <Link
              href="/auth/register"
              className="bg-[#1B4F72] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#154060] transition-colors"
            >
              Commencer
            </Link>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#0D2137] via-[#1B4F72] to-[#1a6fa8]">
        {/* Background grid */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        {/* Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-[#F39C12]/10 rounded-full blur-3xl" />

        <div className="relative max-w-4xl mx-auto px-6 pt-24 pb-28 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur border border-white/20 text-white/90 text-xs font-medium px-4 py-1.5 rounded-full mb-8">
            <span className="w-1.5 h-1.5 bg-[#F39C12] rounded-full" />
            Conçu pour l&apos;Afrique francophone · Powered by Claude AI
          </div>

          <h1 className="text-white text-5xl sm:text-6xl font-bold leading-[1.12] tracking-tight mb-6">
            Vos documents<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#F39C12] to-[#F5B942]">
              compris en secondes
            </span>
          </h1>

          <p className="text-white/70 text-lg leading-relaxed max-w-[540px] mx-auto mb-10">
            Analysez, résumez et détectez les risques dans vos contrats, appels d&apos;offres et documents juridiques — sans abonnement.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
            <Link
              href="/auth/register"
              className="inline-flex items-center gap-2 bg-[#F39C12] hover:bg-[#d4870f] text-white px-8 py-4 rounded-xl text-sm font-semibold transition-all hover:shadow-lg hover:shadow-[#F39C12]/30 hover:-translate-y-0.5"
            >
              Essayer gratuitement
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
              </svg>
            </Link>
            <span className="text-white/50 text-xs">100 crédits offerts · Aucune carte requise</span>
          </div>

          {/* Stats bar */}
          <div className="mt-16 flex flex-wrap justify-center gap-8 border-t border-white/10 pt-10">
            {[
              { val: "100", label: "crédits gratuits" },
              { val: "5s", label: "par analyse" },
              { val: "4", label: "types d'analyse" },
              { val: "PDF · DOCX · TXT", label: "formats supportés" },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-white font-bold text-xl">{s.val}</div>
                <div className="text-white/50 text-xs mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TRUST BAND */}
      <div className="bg-gray-50 border-y border-gray-100 py-5">
        <div className="max-w-4xl mx-auto px-6 flex flex-wrap justify-center items-center gap-6 text-gray-400 text-xs font-medium uppercase tracking-wider">
          <span>Sécurisé & Confidentiel</span>
          <span className="w-1 h-1 bg-gray-300 rounded-full" />
          <span>Données hébergées en Europe</span>
          <span className="w-1 h-1 bg-gray-300 rounded-full" />
          <span>Aucun partage de données</span>
          <span className="w-1 h-1 bg-gray-300 rounded-full" />
          <span>Claude AI · Anthropic</span>
        </div>
      </div>

      {/* FEATURES */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-block bg-[#EBF5FB] text-[#1B4F72] text-xs font-semibold px-3 py-1 rounded-full mb-4 uppercase tracking-wide">
              Fonctionnalités
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Tout ce dont vous avez besoin
            </h2>
            <p className="text-gray-500 text-base max-w-md mx-auto">
              Quatre analyses puissantes pour comprendre vos documents en profondeur — payez uniquement ce que vous utilisez.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {features.map((f) => (
              <div
                key={f.title}
                className="group bg-white border border-gray-200 rounded-2xl p-6 hover:border-[#1B4F72]/30 hover:shadow-lg hover:shadow-[#1B4F72]/5 transition-all"
              >
                <div className="w-10 h-10 bg-[#EBF5FB] rounded-xl flex items-center justify-center text-xl mb-4">
                  {f.icon}
                </div>
                <h3 className="text-gray-900 font-semibold text-sm mb-2">{f.title}</h3>
                <p className="text-gray-500 text-xs leading-relaxed mb-4">{f.desc}</p>
                <div className="inline-flex items-center gap-1 bg-[#FEF3E2] text-[#854F0B] text-xs font-medium px-2.5 py-1 rounded-full">
                  <span className="w-1.5 h-1.5 bg-[#F39C12] rounded-full" />
                  {f.credit}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-24 px-6 bg-[#0D2137]">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-block bg-white/10 text-white/70 text-xs font-semibold px-3 py-1 rounded-full mb-4 uppercase tracking-wide">
              Comment ça marche
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Trois étapes, zéro friction
            </h2>
          </div>

          <div className="grid sm:grid-cols-3 gap-8 relative">
            {/* Connector */}
            <div className="hidden sm:block absolute top-8 left-1/4 right-1/4 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

            {[
              { step: "01", title: "Déposez votre document", desc: "PDF, DOCX ou TXT jusqu'à 10 Mo. Vos documents restent privés." },
              { step: "02", title: "Choisissez l'analyse", desc: "Résumé, risques, entités — sélectionnez selon vos besoins." },
              { step: "03", title: "Recevez les résultats", desc: "Résultats structurés, clairs, en français — en quelques secondes." },
            ].map((s) => (
              <div key={s.step} className="text-center">
                <div className="w-14 h-14 bg-white/10 border border-white/20 rounded-2xl flex items-center justify-center mx-auto mb-5">
                  <span className="text-[#F39C12] font-bold text-base">{s.step}</span>
                </div>
                <h3 className="text-white font-semibold text-base mb-2">{s.title}</h3>
                <p className="text-white/50 text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* USE CASES */}
      <section id="usecases" className="py-24 px-6 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-block bg-[#EBF5FB] text-[#1B4F72] text-xs font-semibold px-3 py-1 rounded-full mb-4 uppercase tracking-wide">
              Cas d&apos;usage
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Pour tous vos documents
            </h2>
            <p className="text-gray-500 text-base max-w-md mx-auto">
              DocuWise s&apos;adapte à tous les types de documents professionnels et administratifs.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            {useCases.map((u) => (
              <div key={u.title} className="bg-white border border-gray-200 rounded-2xl p-7 flex gap-5 hover:border-[#1B4F72]/20 hover:shadow-md transition-all">
                <div className="text-3xl flex-shrink-0">{u.icon}</div>
                <div>
                  <h3 className="text-gray-900 font-semibold text-base mb-1.5">{u.title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">{u.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-block bg-[#EBF5FB] text-[#1B4F72] text-xs font-semibold px-3 py-1 rounded-full mb-4 uppercase tracking-wide">
              Témoignages
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">
              Ils nous font confiance
            </h2>
          </div>

          <div className="grid sm:grid-cols-3 gap-5">
            {testimonials.map((t) => (
              <div key={t.name} className="bg-white border border-gray-200 rounded-2xl p-7 flex flex-col gap-5">
                {/* Stars */}
                <div className="flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <svg key={i} className="w-4 h-4 text-[#F39C12]" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <p className="text-gray-600 text-sm leading-relaxed flex-1">&ldquo;{t.text}&rdquo;</p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-[#1B4F72] rounded-full flex items-center justify-center text-white text-xs font-bold">
                    {t.avatar}
                  </div>
                  <div>
                    <div className="text-gray-900 text-sm font-semibold">{t.name}</div>
                    <div className="text-gray-400 text-xs">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="py-24 px-6 bg-gray-50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-block bg-[#EBF5FB] text-[#1B4F72] text-xs font-semibold px-3 py-1 rounded-full mb-4 uppercase tracking-wide">
              Tarifs
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Payez à l&apos;usage, sans surprise
            </h2>
            <p className="text-gray-500 text-base max-w-md mx-auto">
              Pas d&apos;abonnement mensuel. Achetez des crédits quand vous en avez besoin.
            </p>
          </div>

          <div className="grid sm:grid-cols-3 gap-5 items-start">
            {credits.map((p) => (
              <div
                key={p.name}
                className={`rounded-2xl p-7 ${
                  p.highlight
                    ? "bg-[#1B4F72] border-2 border-[#1B4F72] text-white shadow-xl shadow-[#1B4F72]/20 sm:-mt-3"
                    : "bg-white border border-gray-200"
                }`}
              >
                {p.highlight && (
                  <div className="inline-block bg-[#F39C12] text-white text-xs font-semibold px-3 py-1 rounded-full mb-4">
                    Populaire
                  </div>
                )}
                <div className={`text-sm font-semibold mb-1 ${p.highlight ? "text-white/70" : "text-gray-500"}`}>
                  {p.name}
                </div>
                <div className={`text-3xl font-bold mb-0.5 ${p.highlight ? "text-white" : "text-gray-900"}`}>
                  {p.price}
                </div>
                <div className={`text-sm mb-6 ${p.highlight ? "text-white/60" : "text-gray-400"}`}>
                  {p.sub}
                </div>
                <ul className="space-y-3 mb-8">
                  {p.items.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <svg
                        className={`w-4 h-4 flex-shrink-0 ${p.highlight ? "text-[#F39C12]" : "text-[#1B4F72]"}`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2.5}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                      </svg>
                      <span className={`text-sm ${p.highlight ? "text-white/80" : "text-gray-600"}`}>{item}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href="/auth/register"
                  className={`block text-center py-3 rounded-xl text-sm font-semibold transition-all ${
                    p.highlight
                      ? "bg-[#F39C12] text-white hover:bg-[#d4870f]"
                      : "bg-gray-100 text-gray-800 hover:bg-gray-200"
                  }`}
                >
                  {p.name === "Starter" ? "Commencer gratuitement" : "Acheter des crédits"}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="py-24 px-6 bg-gradient-to-br from-[#0D2137] to-[#1B4F72] relative overflow-hidden">
        <div className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)",
            backgroundSize: "30px 30px",
          }}
        />
        <div className="relative max-w-2xl mx-auto text-center">
          <h2 className="text-white text-4xl font-bold mb-4">
            Prêt à gagner du temps ?
          </h2>
          <p className="text-white/60 text-base mb-10">
            100 crédits offerts dès l&apos;inscription. Analysez votre premier document en moins d&apos;une minute.
          </p>
          <Link
            href="/auth/register"
            className="inline-flex items-center gap-2 bg-[#F39C12] hover:bg-[#d4870f] text-white px-10 py-4 rounded-xl text-base font-semibold transition-all hover:shadow-lg hover:shadow-[#F39C12]/30 hover:-translate-y-0.5"
          >
            Créer mon compte gratuitement
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
            </svg>
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#0D2137] border-t border-white/5 px-6 py-10">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-[#1B4F72] rounded-md flex items-center justify-center">
              <span className="text-white text-xs font-bold">D</span>
            </div>
            <span className="text-white font-semibold text-sm">DocuWise</span>
          </div>
          <div className="flex gap-6">
            <a href="#features" className="text-white/40 text-xs hover:text-white/70 transition-colors">Fonctionnalités</a>
            <a href="#pricing" className="text-white/40 text-xs hover:text-white/70 transition-colors">Tarifs</a>
            <Link href="/auth/login" className="text-white/40 text-xs hover:text-white/70 transition-colors">Connexion</Link>
            <Link href="/auth/register" className="text-white/40 text-xs hover:text-white/70 transition-colors">S&apos;inscrire</Link>
          </div>
          <div className="text-white/30 text-xs">
            © 2026 DocuWise · Tous droits réservés
          </div>
        </div>
      </footer>
    </main>
  );
}
