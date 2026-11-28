"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Building2,
  Users,
  FileClock,
  Home,
  KeyRound,
  Plus,
  Trash2,
  HardDrive,
  ArrowRight,
  Pencil,
  FileText,
  ChevronDown,
  Download as DownloadIcon,
  BarChart3,
  LogOut,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { SiretSearch } from "@/components/SiretSearch";
import { formatDateInput } from "@/lib/dates";
import {
  localStore,
  MAX_ENTREPRISES,
  type LocalEntreprise,
  type LocalEntrepriseItem,
  type LocalSalarie,
  type LocalBien,
  type LocalDoc,
} from "@/lib/local/store";
import { getPdf, clearAllPdfs } from "@/lib/local/pdfs";
import { isSupabaseEnabled } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/client";

const FIELD =
  "border-or/30 bg-white text-noir placeholder:text-gris/50 focus:border-or focus:ring-or/25 h-11 w-full rounded-lg border px-3.5 text-sm outline-none transition-all focus:ring-4";

/** Documents générables pour un salarié donné (préremplis via ?s=id). */
const SALARIE_DOCS = [
  { label: "Fiche de paie", href: "/fiche-de-paie" },
  { label: "Contrat de travail", href: "/contrat-travail" },
  { label: "Avenant au contrat", href: "/avenant-contrat" },
  { label: "Attestation employeur", href: "/attestation-employeur" },
  { label: "Certificat de travail", href: "/certificat-travail" },
  { label: "Solde de tout compte", href: "/solde-tout-compte" },
  { label: "Rupture conventionnelle", href: "/rupture-conventionnelle" },
  { label: "Lettre de licenciement", href: "/lettre-licenciement" },
  { label: "Note de frais", href: "/note-de-frais" },
];

const NAV = [
  { label: "Tableau de bord", icon: Home, href: "#top", active: true },
  { label: "Mes documents", icon: FileClock, href: "#fiches" },
  { label: "Mes salariés", icon: Users, href: "#salaries" },
  { label: "Mes locations", icon: KeyRound, href: "#biens" },
  { label: "Mes entreprises", icon: Building2, href: "#entreprise" },
];

export default function EspaceLocalPage() {
  const [ents, setEnts] = useState<LocalEntrepriseItem[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [salaries, setSalaries] = useState<LocalSalarie[]>([]);
  const [biens, setBiens] = useState<LocalBien[]>([]);
  const [documents, setDocuments] = useState<LocalDoc[]>([]);
  const [editingEnt, setEditingEnt] = useState<string | null>(null);
  const [addingEnt, setAddingEnt] = useState(false);
  const [editingSal, setEditingSal] = useState<string | null>(null);
  const [addingSal, setAddingSal] = useState(false);
  const [addingBien, setAddingBien] = useState(false);
  const [docMenuSal, setDocMenuSal] = useState<string | null>(null);
  // Documents dont le PDF est encore stocké sur cet appareil (re-téléchargeables).
  const [pdfDispo, setPdfDispo] = useState<Set<string>>(new Set());
  // Compte connecté (null = pas de session ; Supabase peut être désactivé).
  const [userEmail, setUserEmail] = useState<string | null>(null);
  // Compte administrateur (vérifié côté serveur) → lien vers /admin.
  const [estAdmin, setEstAdmin] = useState(false);
  const cloudOn = isSupabaseEnabled();
  const [ready, setReady] = useState(false);

  const refreshEnts = () => {
    setEnts(localStore.getEntreprises());
    setActiveId(localStore.getEntrepriseActiveId());
  };

  useEffect(() => {
    const load = () => {
      refreshEnts();
      setSalaries(localStore.getSalaries());
      setBiens(localStore.getBiens());
      const docs = localStore.getDocuments();
      setDocuments(docs);
      (async () => {
        const ids = new Set<string>();
        for (const d of docs) if (await getPdf(d.id)) ids.add(d.id);
        setPdfDispo(ids);
      })();
    };
    load();
    setReady(true);
    // Rafraîchit l'affichage quand la synchronisation cloud met à jour les données.
    window.addEventListener("so:refresh", load);

    let unsub: (() => void) | undefined;
    if (isSupabaseEnabled()) {
      const sb = createClient();
      sb.auth.getSession().then(({ data: { session } }) => setUserEmail(session?.user.email ?? null));
      const { data } = sb.auth.onAuthStateChange((_e, session) => setUserEmail(session?.user.email ?? null));
      unsub = () => data.subscription.unsubscribe();
    }
    return () => {
      window.removeEventListener("so:refresh", load);
      unsub?.();
    };
  }, []);

  useEffect(() => {
    if (!userEmail) return;
    let actif = true;
    fetch("/api/config")
      .then((r) => r.json())
      .then((c) => {
        if (actif) setEstAdmin(Boolean(c?.admin));
      })
      .catch(() => {});
    return () => {
      actif = false;
    };
  }, [userEmail]);

  async function seDeconnecter() {
    // Confidentialité : la déconnexion efface les données locales ET les PDF
    // stockés sur cet appareil (jamais synchronisés). On prévient avant.
    if (
      !window.confirm(
        "Se déconnecter ?\n\nPar confidentialité, les données locales et les PDF stockés sur cet appareil seront effacés. Vos entreprises, salariés et historique restent dans votre compte, mais les PDF ne sont pas re-téléchargeables depuis le cloud : téléchargez d'abord ceux que vous voulez garder."
      )
    )
      return;
    const sb = createClient();
    await sb.auth.signOut();
    // Confidentialité : on efface les données locales (elles restent dans le
    // compte cloud) pour qu'un autre utilisateur de l'appareil ne les voie pas.
    localStore.clearAll();
    await clearAllPdfs().catch(() => {});
    window.location.reload();
  }

  async function telechargerPdf(d: LocalDoc) {
    const blob = await getPdf(d.id);
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${[d.titre, d.libelle].filter(Boolean).join(" ").toLowerCase().replace(/[^a-z0-9à-ÿ]+/gi, "-")}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (!ready) return null;

  return (
    <div className="bg-creme min-h-dvh">
      {/* Header */}
      <header className="bg-noir">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo theme="dark" />
          <div className="flex min-w-0 items-center gap-2">
            {userEmail && estAdmin && (
              <Link
                href="/admin"
                className="bg-orange hover:bg-orange-d inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold text-white transition-colors"
              >
                <BarChart3 size={13} />
                Stats
              </Link>
            )}
            <span className="inline-flex min-w-0 max-w-[60vw] items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white/80 sm:max-w-none">
              <HardDrive size={13} className="shrink-0" />
              <span className="truncate">
                {userEmail ? `Synchronisé · ${userEmail}` : "Espace local · cet appareil"}
              </span>
            </span>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[220px_1fr]">
        {/* Sidebar */}
        <aside className="min-w-0 max-lg:sticky max-lg:top-0 max-lg:z-30 max-lg:-mx-4 max-lg:bg-creme/95 max-lg:px-4 max-lg:py-2 max-lg:backdrop-blur sm:max-lg:-mx-6 sm:max-lg:px-6 lg:sticky lg:top-8 lg:self-start">
          <nav className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:-mx-6 sm:px-6 lg:mx-0 lg:flex-col lg:px-0 lg:pb-0">
            {NAV.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className={`inline-flex shrink-0 items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                  item.active
                    ? "bg-or/15 text-or-d"
                    : "text-noir hover:bg-or/10"
                }`}
              >
                <item.icon size={17} />
                {item.label}
              </a>
            ))}
            {/* Entrée admin : visible uniquement pour les comptes EMAILS_ADMIN. */}
            {userEmail && estAdmin && (
              <Link
                href="/admin"
                className="text-orange hover:bg-orange/10 inline-flex shrink-0 items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm font-bold transition-colors"
              >
                <BarChart3 size={17} />
                Statistiques
              </Link>
            )}
          </nav>
        </aside>

        {/* Contenu */}
        <main className="min-w-0 space-y-6">
          <div id="top" className="flex flex-wrap items-center justify-between gap-3 scroll-mt-8">
            <div>
              <h1 className="font-display text-noir text-2xl font-extrabold tracking-tight">
                Bonjour 👋
              </h1>
              <p className="text-gris mt-1 text-sm">
                Votre espace, prêt à l&apos;emploi — sans inscription.
              </p>
            </div>
            <Link
              href="/#produits"
              className="bg-orange hover:bg-orange-d inline-flex w-full items-center justify-center gap-2 rounded-[10px] px-4 py-2.5 text-sm font-bold text-white transition-colors sm:w-auto"
            >
              <FileText size={15} />
              Générer un document
            </Link>
          </div>

          {/* Bandeau : local seul, ou synchronisé avec le compte */}
          <div className="border-or/30 bg-or/5 flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="bg-or/15 text-or-d grid h-9 w-9 shrink-0 place-items-center rounded-lg">
                <HardDrive size={16} />
              </div>
              {userEmail ? (
                <div>
                  <p className="text-noir text-sm font-bold">
                    Espace synchronisé avec votre compte
                  </p>
                  <p className="text-gris mt-0.5 text-xs leading-relaxed">
                    Entreprises, salariés et historique suivent votre compte{" "}
                    <strong className="text-noir">{userEmail}</strong> sur tous
                    vos appareils. Les PDF restent stockés sur chaque appareil.
                  </p>
                </div>
              ) : (
                <div>
                  <p className="text-noir text-sm font-bold">
                    Vos données sont enregistrées sur cet appareil
                  </p>
                  <p className="text-gris mt-0.5 text-xs leading-relaxed">
                    Rien n&apos;est envoyé en ligne. Entreprise, salariés et fiches
                    restent dans ce navigateur — aucune connexion nécessaire.
                  </p>
                </div>
              )}
            </div>
            {cloudOn && (
              userEmail ? (
                <button
                  onClick={seDeconnecter}
                  className="border-or/40 text-noir hover:border-or hover:bg-or/10 inline-flex shrink-0 items-center justify-center gap-2 rounded-[10px] border bg-white px-4 py-2.5 text-sm font-bold transition-colors"
                >
                  <LogOut size={15} />
                  Se déconnecter
                </button>
              ) : (
                <Link
                  href="/connexion"
                  className="bg-noir inline-flex shrink-0 items-center justify-center gap-2 rounded-[10px] px-4 py-2.5 text-sm font-bold text-white"
                >
                  Se connecter ou créer un compte
                </Link>
              )
            )}
          </div>

          {/* Entreprises */}
          <section id="entreprise" className="border-or/20 scroll-mt-8 rounded-2xl border bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Building2 size={18} className="text-or-d" />
                <h2 className="font-display text-noir text-lg font-bold">
                  Mes entreprises
                </h2>
                <span className="bg-or/10 text-or-d ml-1 rounded-full px-2 py-0.5 text-xs font-bold">
                  {ents.length}/{MAX_ENTREPRISES}
                </span>
              </div>
              {!addingEnt && ents.length < MAX_ENTREPRISES && (
                <button
                  onClick={() => { setAddingEnt(true); setEditingEnt(null); }}
                  className="bg-noir inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-white"
                >
                  <Plus size={14} />
                  Ajouter
                </button>
              )}
            </div>

            {ents.length > 1 && (
              <p className="text-gris -mt-2 mb-3 text-xs">
                L&apos;entreprise <strong className="text-noir">active</strong>{" "}
                est celle utilisée pour vos documents — cliquez sur une
                entreprise pour l&apos;activer.
              </p>
            )}

            {ents.length > 0 && (
              <ul className="divide-or/10 mb-4 divide-y">
                {ents.map((e) => (
                  <li key={e.id} className="py-3">
                    {editingEnt === e.id ? (
                      <EntrepriseForm
                        initial={e}
                        onSave={(val) => {
                          localStore.updateEntreprise(e.id, val);
                          refreshEnts();
                          setEditingEnt(null);
                        }}
                        onCancel={() => setEditingEnt(null)}
                      />
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                        <button
                          onClick={() => {
                            localStore.setEntrepriseActive(e.id);
                            refreshEnts();
                          }}
                          className="flex min-w-0 flex-1 items-center gap-3 text-left"
                        >
                          <div
                            className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                              e.id === activeId
                                ? "bg-or text-white"
                                : "bg-or/15 text-or-d"
                            }`}
                          >
                            <Building2 size={18} />
                          </div>
                          <div className="min-w-0">
                            <p className="text-noir flex items-center gap-2 truncate text-sm font-bold">
                              <span className="truncate">{e.nom}</span>
                              {e.id === activeId && (
                                <span className="bg-vert-l text-vert shrink-0 rounded-full px-2 py-0.5 text-[0.65rem] font-bold">
                                  Active
                                </span>
                              )}
                            </p>
                            <p className="text-gris truncate text-xs">
                              {[
                                e.ville && e.codePostal
                                  ? `${e.codePostal} ${e.ville}`
                                  : e.ville,
                                e.siret ? `SIRET ${e.siret}` : null,
                                e.convention,
                              ]
                                .filter(Boolean)
                                .join(" · ") || "—"}
                            </p>
                          </div>
                        </button>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => { setEditingEnt(e.id); setAddingEnt(false); }}
                            aria-label={`Modifier ${e.nom}`}
                            className="text-gris hover:bg-or/10 hover:text-or-d grid h-8 w-8 place-items-center rounded-lg transition-colors"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            onClick={() => {
                              if (!window.confirm(`Supprimer l'entreprise « ${e.nom} » ? Cette action est définitive.`)) return;
                              localStore.removeEntreprise(e.id);
                              refreshEnts();
                            }}
                            aria-label={`Supprimer ${e.nom}`}
                            className="text-gris hover:bg-red-50 hover:text-red-600 grid h-10 w-10 place-items-center rounded-lg transition-colors"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}

            {(addingEnt || ents.length === 0) && (
              <EntrepriseForm
                initial={null}
                onSave={(e) => {
                  localStore.addEntreprise(e);
                  refreshEnts();
                  setAddingEnt(false);
                }}
                onCancel={ents.length > 0 ? () => setAddingEnt(false) : undefined}
              />
            )}

            {ents.length >= MAX_ENTREPRISES && (
              <p className="text-gris mt-2 text-xs">
                Limite de {MAX_ENTREPRISES} entreprises atteinte — supprimez-en
                une pour en ajouter une nouvelle.
              </p>
            )}
          </section>

          {/* Salariés */}
          <section id="salaries" className="border-or/20 scroll-mt-8 rounded-2xl border bg-white p-6">
            <div className="mb-4 flex items-center gap-2">
              <Users size={18} className="text-or-d" />
              <h2 className="font-display text-noir text-lg font-bold">
                Mes salariés
              </h2>
              <span className="bg-or/10 text-or-d ml-1 rounded-full px-2 py-0.5 text-xs font-bold">
                {salaries.length}
              </span>
            </div>

            {salaries.length > 0 && (
              <ul className="divide-or/10 mb-4 divide-y">
                {salaries.map((s) => (
                  <li key={s.id} className="py-3">
                   {editingSal === s.id ? (
                    <SalarieForm
                      initial={s}
                      submitLabel="Enregistrer"
                      onCancel={() => setEditingSal(null)}
                      onSubmit={(patch) => {
                        localStore.updateSalarie(s.id, patch);
                        setSalaries(localStore.getSalaries());
                        setEditingSal(null);
                      }}
                    />
                   ) : (
                    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="bg-or/15 text-or-d grid h-9 w-9 shrink-0 place-items-center rounded-lg text-xs font-bold">
                        {s.nom
                          .split(" ")
                          .map((p) => p[0])
                          .join("")
                          .slice(0, 2)
                          .toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="text-noir truncate text-sm font-semibold">
                          {s.nom}
                        </p>
                        <p className="text-gris truncate text-xs">
                          {[
                            s.poste,
                            s.salaireBrut
                              ? `${s.salaireBrut.toLocaleString("fr-FR")} € brut`
                              : null,
                          ]
                            .filter(Boolean)
                            .join(" · ") || "—"}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="relative">
                        <button
                          onClick={() => setDocMenuSal(docMenuSal === s.id ? null : s.id)}
                          className="bg-orange hover:bg-orange-d inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-white"
                        >
                          <FileText size={13} />
                          Générer
                          <ChevronDown size={13} className={`transition-transform ${docMenuSal === s.id ? "rotate-180" : ""}`} />
                        </button>
                        {docMenuSal === s.id && (
                          <>
                            <div className="fixed inset-0 z-10" onClick={() => setDocMenuSal(null)} />
                            <div className="border-or/20 absolute left-0 z-20 mt-1.5 w-56 rounded-xl border bg-white py-1.5 shadow-lg sm:left-auto sm:right-0">
                              {SALARIE_DOCS.map((doc) => (
                                <Link
                                  key={doc.href}
                                  href={`${doc.href}?s=${s.id}`}
                                  className="text-noir hover:bg-or/10 block px-3.5 py-2 text-sm font-semibold"
                                >
                                  {doc.label}
                                </Link>
                              ))}
                            </div>
                          </>
                        )}
                      </div>
                      <button
                        onClick={() => setEditingSal(s.id)}
                        aria-label={`Modifier ${s.nom}`}
                        className="text-gris hover:bg-or/10 hover:text-or-d grid h-8 w-8 place-items-center rounded-lg transition-colors"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={() => {
                          if (!window.confirm(`Supprimer le salarié « ${s.nom} » ? Sa fiche (salaire, n° de sécu, dates…) sera définitivement effacée.`)) return;
                          localStore.removeSalarie(s.id);
                          setSalaries(localStore.getSalaries());
                        }}
                        aria-label={`Supprimer ${s.nom}`}
                        className="text-gris hover:bg-red-50 hover:text-red-600 grid h-10 w-10 place-items-center rounded-lg transition-colors"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                    </div>
                   )}
                  </li>
                ))}
              </ul>
            )}

            {addingSal ? (
              <SalarieForm
                onSubmit={(s) => {
                  localStore.addSalarie(s);
                  setSalaries(localStore.getSalaries());
                  setAddingSal(false);
                }}
                onCancel={() => setAddingSal(false)}
              />
            ) : (
              <button
                onClick={() => setAddingSal(true)}
                className="border-or/30 text-or-d hover:bg-or/5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-3 text-sm font-bold"
              >
                <Plus size={16} />
                Ajouter un salarié
              </button>
            )}
          </section>

          {/* Locations */}
          <section id="biens" className="border-or/20 scroll-mt-8 rounded-2xl border bg-white p-6">
            <div className="mb-4 flex items-center gap-2">
              <KeyRound size={18} className="text-or-d" />
              <h2 className="font-display text-noir text-lg font-bold">Mes locations</h2>
              <span className="bg-or/10 text-or-d ml-1 rounded-full px-2 py-0.5 text-xs font-bold">
                {biens.length}
              </span>
            </div>

            {biens.length > 0 && (
              <ul className="divide-or/10 mb-4 divide-y">
                {biens.map((b) => (
                  <li key={b.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="bg-or/15 text-or-d grid h-9 w-9 shrink-0 place-items-center rounded-lg">
                        <KeyRound size={16} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-noir truncate text-sm font-semibold">{b.locataire}</p>
                        <p className="text-gris truncate text-xs">
                          {[b.adresseBien, b.loyer ? `${b.loyer.toLocaleString("fr-FR")} €` : null]
                            .filter(Boolean)
                            .join(" · ") || "—"}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Link
                        href={`/quittance-loyer?b=${b.id}`}
                        className="bg-orange hover:bg-orange-d inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-white"
                      >
                        <FileText size={13} />
                        Quittance
                      </Link>
                      <button
                        onClick={() => {
                          if (!window.confirm(`Supprimer la location de « ${b.locataire} » ? Cette action est définitive.`)) return;
                          localStore.removeBien(b.id);
                          setBiens(localStore.getBiens());
                        }}
                        aria-label={`Supprimer ${b.locataire}`}
                        className="text-gris hover:bg-red-50 hover:text-red-600 grid h-10 w-10 place-items-center rounded-lg transition-colors"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {addingBien ? (
              <BienForm
                onAdd={(b) => {
                  localStore.addBien(b);
                  setBiens(localStore.getBiens());
                  setAddingBien(false);
                }}
                onCancel={() => setAddingBien(false)}
              />
            ) : (
              <button
                onClick={() => setAddingBien(true)}
                className="border-or/30 text-or-d hover:bg-or/5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-3 text-sm font-bold"
              >
                <Plus size={16} />
                Ajouter une location
              </button>
            )}
          </section>

          {/* Mes documents */}
          <section id="fiches" className="border-or/20 scroll-mt-8 rounded-2xl border bg-white p-6">
            <div className="mb-4 flex items-center gap-2">
              <FileClock size={18} className="text-or-d" />
              <h2 className="font-display text-noir text-lg font-bold">
                Mes documents
              </h2>
              {documents.length > 0 && (
                <span className="bg-or/10 text-or-d ml-1 rounded-full px-2 py-0.5 text-xs font-bold">
                  {documents.length}
                </span>
              )}
            </div>
            {documents.length > 0 ? (
              <ul className="divide-or/10 divide-y">
                {documents.map((d) => (
                  <li key={d.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="bg-or/15 text-or-d grid h-9 w-9 shrink-0 place-items-center rounded-lg">
                        <FileText size={16} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-noir truncate text-sm font-semibold">
                          {d.titre}
                        </p>
                        <p className="text-gris truncate text-xs">
                          {[d.libelle, d.montant ? `${Math.round(d.montant).toLocaleString("fr-FR")} €` : null]
                            .filter(Boolean)
                            .join(" · ") || "—"}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      {pdfDispo.has(d.id) && (
                        <button
                          onClick={() => telechargerPdf(d)}
                          className="bg-noir inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-white"
                        >
                          <DownloadIcon size={13} />
                          Télécharger
                        </button>
                      )}
                      {d.refaireHref ? (
                        <Link
                          href={d.refaireHref}
                          className="text-or-d hover:bg-or/10 inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold"
                        >
                          Refaire
                          <ArrowRight size={13} />
                        </Link>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="py-6 text-center">
                <p className="text-gris text-sm">
                  Vos documents générés apparaîtront ici, prêts à être
                  re-téléchargés ou refaits en un clic.
                </p>
                <Link
                  href="/#produits"
                  className="text-or-d hover:bg-or/10 mt-3 inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-bold"
                >
                  Choisir un document
                  <ArrowRight size={14} />
                </Link>
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}

function EntrepriseForm({
  initial,
  onSave,
  onCancel,
}: {
  initial: LocalEntreprise | null;
  onSave: (e: LocalEntreprise) => void;
  onCancel?: () => void;
}) {
  const [f, setF] = useState<LocalEntreprise>(
    initial ?? { nom: "", siret: "", codePostal: "", ville: "", convention: "" }
  );
  const set = (k: keyof LocalEntreprise, v: string) =>
    setF((p) => ({ ...p, [k]: v }));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (f.nom.trim()) onSave(f);
      }}
      className="space-y-3"
    >
      <p className="text-gris -mt-1 text-xs">
        Saisie une seule fois — réutilisée pour toutes vos fiches.
      </p>
      <SiretSearch
        onSelect={(r) =>
          setF((p) => ({
            ...p,
            nom: r.nom || p.nom,
            siret: r.siret || p.siret,
            adresse: r.adresse || p.adresse,
            codePostal: r.codePostal || p.codePostal,
            ville: r.ville || p.ville,
            codeNaf: r.codeNaf || p.codeNaf,
            convention: r.convention || p.convention,
            representantNom: r.representantNom || p.representantNom,
            representantQualite: r.representantQualite || p.representantQualite,
          }))
        }
      />
      <div className="my-1 flex items-center gap-3 text-xs">
        <span className="bg-or/20 h-px flex-1" />
        <span className="text-gris">ou saisissez à la main</span>
        <span className="bg-or/20 h-px flex-1" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <input
          className={FIELD}
          placeholder="Nom de l'entreprise *"
          value={f.nom}
          onChange={(e) => set("nom", e.target.value)}
        />
        <input
          className={FIELD}
          placeholder="SIRET"
          value={f.siret ?? ""}
          onChange={(e) => set("siret", e.target.value)}
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <input
          className={FIELD}
          placeholder="Code postal"
          value={f.codePostal ?? ""}
          onChange={(e) => set("codePostal", e.target.value)}
        />
        <input
          className={FIELD}
          placeholder="Ville"
          value={f.ville ?? ""}
          onChange={(e) => set("ville", e.target.value)}
        />
        <input
          className={FIELD}
          placeholder="Convention collective (optionnel)"
          value={f.convention ?? ""}
          onChange={(e) => set("convention", e.target.value)}
        />
      </div>
      <input
        className={FIELD}
        placeholder="Adresse"
        value={f.adresse ?? ""}
        onChange={(e) => set("adresse", e.target.value)}
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <input
          className={FIELD}
          placeholder="Représentant (ex. Jean Martin)"
          value={f.representantNom ?? ""}
          onChange={(e) => set("representantNom", e.target.value)}
        />
        <input
          className={FIELD}
          placeholder="Qualité (Gérant…)"
          value={f.representantQualite ?? ""}
          onChange={(e) => set("representantQualite", e.target.value)}
        />
      </div>
      <div className="flex items-center gap-2">
        <button
          type="submit"
          className="bg-orange hover:bg-orange-d inline-flex items-center gap-2 rounded-[10px] px-5 py-2.5 text-sm font-bold text-white"
        >
          <Plus size={16} />
          Enregistrer
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="text-gris hover:text-noir px-3 py-2.5 text-sm font-semibold"
          >
            Annuler
          </button>
        )}
      </div>
    </form>
  );
}

function SalarieForm({
  initial,
  submitLabel = "Ajouter le salarié",
  onSubmit,
  onCancel,
}: {
  initial?: LocalSalarie;
  submitLabel?: string;
  onSubmit: (s: Omit<LocalSalarie, "id">) => void;
  onCancel?: () => void;
}) {
  const [nom, setNom] = useState(initial?.nom ?? "");
  const [poste, setPoste] = useState(initial?.poste ?? "");
  const [salaire, setSalaire] = useState(initial?.salaireBrut ? String(initial.salaireBrut) : "");
  const [numeroSecu, setNumeroSecu] = useState(initial?.numeroSecu ?? "");
  const [dateEntree, setDateEntree] = useState(initial?.dateEntree ?? "");
  const [typeContrat, setTypeContrat] = useState(initial?.typeContrat ?? "CDI");
  const [classification, setClassification] = useState(initial?.classification ?? "");
  const [email, setEmail] = useState(initial?.email ?? "");
  const [adresse, setAdresse] = useState(initial?.adresse ?? "");

  function reset() {
    setNom(""); setPoste(""); setSalaire(""); setNumeroSecu("");
    setDateEntree(""); setTypeContrat("CDI"); setClassification(""); setEmail(""); setAdresse("");
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!nom.trim()) return;
        onSubmit({
          nom: nom.trim(),
          poste: poste.trim() || undefined,
          salaireBrut: salaire ? parseFloat(salaire.replace(",", ".")) : undefined,
          numeroSecu: numeroSecu.trim() || undefined,
          dateEntree: dateEntree.trim() || undefined,
          typeContrat,
          classification: classification.trim() || undefined,
          email: email.trim() || undefined,
          adresse: adresse.trim() || undefined,
        });
        if (!initial) reset();
      }}
      className="border-or/20 space-y-3 rounded-xl border border-dashed p-4"
    >
      {!initial && (
        <p className="text-gris text-xs">
          Saisi une fois — repris automatiquement sur chaque fiche de paie.
        </p>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <input className={FIELD} placeholder="Nom et prénom *" value={nom} onChange={(e) => setNom(e.target.value)} />
        <input className={FIELD} placeholder="Poste" value={poste} onChange={(e) => setPoste(e.target.value)} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <input className={FIELD} placeholder="Salaire brut mensuel (€)" inputMode="decimal" value={salaire} onChange={(e) => setSalaire(e.target.value)} />
        <input className={FIELD} placeholder="N° de sécurité sociale" value={numeroSecu} onChange={(e) => setNumeroSecu(e.target.value)} />
      </div>
      <input className={FIELD} placeholder="Adresse du salarié" value={adresse} onChange={(e) => setAdresse(e.target.value)} />
      <input className={FIELD} type="email" placeholder="Email du salarié (pour l'envoi de la fiche)" value={email} onChange={(e) => setEmail(e.target.value)} />
      <div className="grid gap-3 sm:grid-cols-3">
        <input className={FIELD} placeholder="Date d'entrée (jj/mm/aaaa)" value={dateEntree} onChange={(e) => setDateEntree(formatDateInput(e.target.value, dateEntree))} />
        <select className={FIELD} value={typeContrat} onChange={(e) => setTypeContrat(e.target.value)}>
          <option value="CDI">CDI</option>
          <option value="CDD">CDD</option>
        </select>
        <input className={FIELD} placeholder="Classification (optionnel)" value={classification} onChange={(e) => setClassification(e.target.value)} />
      </div>
      <div className="flex items-center gap-2">
        <button type="submit" className="bg-noir inline-flex items-center justify-center gap-2 rounded-[10px] px-5 py-2.5 text-sm font-bold text-white">
          <Plus size={16} />
          {submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="text-gris hover:text-noir px-3 py-2.5 text-sm font-semibold">
            Annuler
          </button>
        )}
      </div>
    </form>
  );
}

function BienForm({ onAdd, onCancel }: { onAdd: (b: Omit<LocalBien, "id">) => void; onCancel?: () => void }) {
  const [f, setF] = useState({ bailleurNom: "", bailleurAdresse: "", locataire: "", adresseBien: "", loyer: "", charges: "", ville: "" });
  const set = (k: keyof typeof f, v: string) => setF((p) => ({ ...p, [k]: v }));
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!f.bailleurNom.trim() || !f.locataire.trim()) return;
        onAdd({
          bailleurNom: f.bailleurNom.trim(),
          bailleurAdresse: f.bailleurAdresse.trim() || undefined,
          locataire: f.locataire.trim(),
          adresseBien: f.adresseBien.trim() || undefined,
          loyer: f.loyer ? parseFloat(f.loyer.replace(",", ".")) : undefined,
          charges: f.charges ? parseFloat(f.charges.replace(",", ".")) : undefined,
          ville: f.ville.trim() || undefined,
        });
        setF({ bailleurNom: "", bailleurAdresse: "", locataire: "", adresseBien: "", loyer: "", charges: "", ville: "" });
      }}
      className="border-or/20 space-y-3 rounded-xl border border-dashed p-4"
    >
      <p className="text-gris text-xs">Saisi une fois — réutilisé chaque mois pour la quittance.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <input className={FIELD} placeholder="Bailleur (vous) *" value={f.bailleurNom} onChange={(e) => set("bailleurNom", e.target.value)} />
        <input className={FIELD} placeholder="Locataire *" value={f.locataire} onChange={(e) => set("locataire", e.target.value)} />
      </div>
      <input className={FIELD} placeholder="Adresse du logement loué" value={f.adresseBien} onChange={(e) => set("adresseBien", e.target.value)} />
      <div className="grid gap-3 sm:grid-cols-3">
        <input className={FIELD} inputMode="decimal" placeholder="Loyer (€)" value={f.loyer} onChange={(e) => set("loyer", e.target.value)} />
        <input className={FIELD} inputMode="decimal" placeholder="Charges (€)" value={f.charges} onChange={(e) => set("charges", e.target.value)} />
        <input className={FIELD} placeholder="Ville" value={f.ville} onChange={(e) => set("ville", e.target.value)} />
      </div>
      <div className="flex items-center gap-2">
        <button type="submit" className="bg-noir inline-flex items-center justify-center gap-2 rounded-[10px] px-5 py-2.5 text-sm font-bold text-white">
          <Plus size={16} />
          Ajouter la location
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="text-gris hover:text-noir px-3 py-2.5 text-sm font-semibold">
            Annuler
          </button>
        )}
      </div>
    </form>
  );
}
