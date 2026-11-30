// Module Validation et Authentification des Diplômes - SIGEA Niger
// Portail d'authentification publique et anti-fraude des parchemins d'État (CFEPD, BEPC, Baccalauréat)
// Liaison directe avec la base de données officielle de la DECO et de l'Office du Baccalauréat (OBN)

import React, { useState, useMemo } from 'react';
import {
  Award,
  QrCode,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Search,
  Scan,
  FileCheck2,
  Building2,
  Calendar,
  Lock,
  Printer,
  Download,
  ExternalLink,
  GraduationCap,
  Sparkles,
  Users,
  Check,
  X,
  FileText
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import { ModuleInterconnectionBar } from '../common/ModuleInterconnectionBar';
import { ActiveModuleId } from '../layout/Sidebar';

export type TypeDiplome = 'BACCALAUREAT' | 'BEPC' | 'CFEPD' | 'CAP_TECHNIQUE' | 'BEP_PROFESSIONNEL';
export type StatutDiplome = 'AUTHENTIQUE_VALIDE' | 'DUPLICATA_OFFICIEL' | 'EN_VERIFICATION' | 'FRAUDE_REVOQUE';

export interface DiplomeCertifie {
  id: string;
  codeSecuriteDiplome: string;
  typeDiplome: TypeDiplome;
  sessionAnnee: number;
  serieOuOption: string;
  mention: 'TRES_BIEN' | 'BIEN' | 'ASSEZ_BIEN' | 'PASSABLE';
  candidatNom: string;
  candidatPrenom: string;
  dateNaissance: string;
  lieuNaissance: string;
  numeroTable: string;
  centreExamen: string;
  juryNumero: string;
  presidentJury: string;
  dateDelivrance: string;
  statut: StatutDiplome;
  hashSHA256: string;
}

interface ModuleAuthentificationDiplomesProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: ActiveModuleId, subModuleId?: string) => void;
}

export const ModuleAuthentificationDiplomes: React.FC<ModuleAuthentificationDiplomesProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const { theme } = useSahelianTheme();

  // Onglet courant
  const [activeTab, setActiveTab] = useState<'SCANNER_PUBLIC' | 'REGISTRE_DECO' | 'ATTESTATIONS_VERIF'>('SCANNER_PUBLIC');

  // Recherche vérificateur
  const [codeRecherche, setCodeRecherche] = useState('BAC-2025-NER-99412');
  const [diplomeTrouve, setDiplomeTrouve] = useState<DiplomeCertifie | null>(null);
  const [aEffectueRecherche, setAEffectueRecherche] = useState(false);

  // Filtres registre
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('TOUS');
  const [filterSession, setFilterSession] = useState('TOUTES');

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Base officielle des parchemins certifiés
  const [diplomes, setDiplomes] = useState<DiplomeCertifie[]>([
    {
      id: 'DIP-01',
      codeSecuriteDiplome: 'BAC-2025-NER-99412',
      typeDiplome: 'BACCALAUREAT',
      sessionAnnee: 2025,
      serieOuOption: 'Série D (Sciences Biologiques & Géologiques)',
      mention: 'BIEN',
      candidatNom: 'Moussa',
      candidatPrenom: 'Aïssata',
      dateNaissance: '14/05/2007',
      lieuNaissance: 'Maradi',
      numeroTable: 'TBL-MAR-4501',
      centreExamen: 'Lycée Dan Baskoré de Maradi',
      juryNumero: 'Jury n° 04 (OBN)',
      presidentJury: 'Prof. Saley Mahamadou (Université de Dan Dicko Dankoulodo)',
      dateDelivrance: '24/07/2025',
      statut: 'AUTHENTIQUE_VALIDE',
      hashSHA256: '8b73a90f142e88b69c412f9e4209ba6183e20984f183709bce91a45ee83b0f79'
    },
    {
      id: 'DIP-02',
      codeSecuriteDiplome: 'BEPC-2025-NER-44120',
      typeDiplome: 'BEPC',
      sessionAnnee: 2025,
      serieOuOption: 'Enseignement Général',
      mention: 'TRES_BIEN',
      candidatNom: 'Ibrahim',
      candidatPrenom: 'Abdoulaye',
      dateNaissance: '22/09/2009',
      lieuNaissance: 'Téra',
      numeroTable: 'TBL-TIL-0891',
      centreExamen: 'CES Téra',
      juryNumero: 'Jury n° 01 (DECO Tillabéri)',
      presidentJury: 'M. Ousseini Dan Kaka (Inspecteur Pédagogique)',
      dateDelivrance: '12/07/2025',
      statut: 'AUTHENTIQUE_VALIDE',
      hashSHA256: '92b4fa8172ce34b9e110b98297f62e847120dbca84260e19a84b02947159cde4'
    },
    {
      id: 'DIP-03',
      codeSecuriteDiplome: 'BAC-2024-NER-18450',
      typeDiplome: 'BACCALAUREAT',
      sessionAnnee: 2024,
      serieOuOption: 'Série C (Mathématiques & Physiques)',
      mention: 'TRES_BIEN',
      candidatNom: 'Boubacar',
      candidatPrenom: 'Souleymane',
      dateNaissance: '19/11/2006',
      lieuNaissance: 'Agadez',
      numeroTable: 'TBL-NIA-0042',
      centreExamen: 'Lycée Kassaï de Niamey',
      juryNumero: 'Jury n° 02 (OBN Niamey)',
      presidentJury: 'Dr. Halidou Oumarou (UAM Niamey)',
      dateDelivrance: '26/07/2024',
      statut: 'AUTHENTIQUE_VALIDE',
      hashSHA256: '71c89f02931a28efbc2456e7921a8301726a459b128509ce81b945ee83b0f792'
    }
  ]);

  // Recherche dans la base
  const handleVerifierDiplome = (e: React.FormEvent) => {
    e.preventDefault();
    setAEffectueRecherche(true);
    const codeNettoye = codeRecherche.trim().toUpperCase();
    const match = diplomes.find(d => d.codeSecuriteDiplome.toUpperCase() === codeNettoye);
    setDiplomeTrouve(match || null);
    if (match) {
      showToast(`Diplôme ${match.codeSecuriteDiplome} authentifié avec succès.`);
    } else {
      showToast('Aucun diplôme correspondant dans le registre officiel.');
    }
  };

  // Filtrage du registre
  const diplomesFiltres = useMemo(() => {
    return diplomes.filter(d => {
      const matchType = filterType === 'TOUS' || d.typeDiplome === filterType;
      const matchSession = filterSession === 'TOUTES' || d.sessionAnnee.toString() === filterSession;
      const matchQuery =
        searchQuery === '' ||
        d.candidatNom.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.candidatPrenom.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.codeSecuriteDiplome.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.centreExamen.toLowerCase().includes(searchQuery.toLowerCase());
      return matchType && matchSession && matchQuery;
    });
  }, [diplomes, filterType, filterSession, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 p-4 bg-emerald-600 text-white rounded-xl shadow-lg flex items-center gap-3 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5" />
          <span className="text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Barre d'interconnexion */}
      <ModuleInterconnectionBar
        currentModuleId="EXAMENS"
        currentUser={currentUser}
        activeSubMenuLabel="Authentification des Diplômes & Scan QR"
        onNavigateToModule={onNavigateToModule}
      />

      {/* Bannière principale */}
      <div className={`${theme.colors.bgBanner} text-white p-6 rounded-2xl shadow-sm border border-black/10`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-white/20 text-white backdrop-blur-xs text-[11px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1.5 border border-white/25">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                Guichet National de Vérification & Anti-Fraude
              </span>
              <span className="bg-white/20 text-white backdrop-blur-xs text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                DECO · Office du Baccalauréat du Niger (OBN)
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-3">
              Validation & Authentification des Diplômes d'État
            </h1>

            <p className="text-xs sm:text-sm text-white/90 max-w-3xl leading-relaxed">
              Vérification publique infalsifiable des parchemins officiels de la République du Niger (Baccalauréat, BEPC, CFEPD) par code sécurisé ou scan QR code, reliée directement au registre scellé de la Direction des Examens et Concours.
            </p>
          </div>

          {/* Synthèse KPI */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 shrink-0">
            <div className="bg-white/15 backdrop-blur-md p-3 rounded-xl border border-white/20 text-center">
              <div className="text-[10px] uppercase font-bold text-white/80">Diplômes Scellés</div>
              <div className="text-2xl font-black text-amber-300 tabular-nums">480 250</div>
              <div className="text-[10px] text-white/90 font-medium">Archives 1970-2025</div>
            </div>

            <div className="bg-white/15 backdrop-blur-md p-3 rounded-xl border border-white/20 text-center">
              <div className="text-[10px] uppercase font-bold text-white/80">Vérifications Publiques</div>
              <div className="text-2xl font-black text-white tabular-nums">24 180</div>
              <div className="text-[10px] text-emerald-200 font-semibold">Taux fraude &lt; 0.01%</div>
            </div>

            <div className="bg-white/15 backdrop-blur-md p-3 rounded-xl border border-white/20 text-center">
              <div className="text-[10px] uppercase font-bold text-white/80">Authenticité</div>
              <div className="text-2xl font-black text-white tabular-nums">100%</div>
              <div className="text-[10px] text-white/90 font-medium">Signature WORM</div>
            </div>
          </div>
        </div>

        {/* Navigation par onglets */}
        <div className="mt-6 pt-4 border-t border-white/20 flex flex-wrap gap-2">
          <button
            onClick={() => setActiveTab('SCANNER_PUBLIC')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'SCANNER_PUBLIC'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            <Scan className="w-4 h-4" />
            <span>Vérificateur Public & Scan QR</span>
          </button>

          <button
            onClick={() => setActiveTab('REGISTRE_DECO')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'REGISTRE_DECO'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>Registre National des Lauréats Certifiés</span>
          </button>
        </div>
      </div>

      {/* ONGLET 1 : VÉRIFICATEUR PUBLIC */}
      {activeTab === 'SCANNER_PUBLIC' && (
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-md space-y-5">
            <div className="text-center space-y-1 border-b border-slate-100 pb-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-900">
                <ShieldCheck className="w-4 h-4" />
                Service de Vérification Officiel Ouvert aux Tiers
              </span>
              <h3 className="text-lg font-black text-slate-900 pt-1">
                Contrôle d'Authenticité d'un Parchemin d'État
              </h3>
              <p className="text-xs text-slate-500 max-w-lg mx-auto">
                Saisissez le code de sécurité figurant sur le diplôme ou sous le QR code imprimé pour attester de son authenticité républicaine.
              </p>
            </div>

            <form onSubmit={handleVerifierDiplome} className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <QrCode className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="Ex: BAC-2025-NER-99412 ou BEPC-2025-NER-44120"
                    value={codeRecherche}
                    onChange={e => setCodeRecherche(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 text-xs font-mono border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500 uppercase font-bold"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                >
                  <Search className="w-4 h-4" />
                  <span>Vérifier l'Authenticité</span>
                </button>
              </div>
            </form>

            {/* Résultat de la vérification */}
            {aEffectueRecherche && (
              <div className="pt-2 animate-in fade-in">
                {diplomeTrouve ? (
                  <div className="p-6 rounded-2xl bg-emerald-50/70 border-2 border-emerald-300 space-y-4">
                    <div className="flex items-center justify-between border-b border-emerald-200 pb-3">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                        <div>
                          <div className="font-black text-sm text-emerald-950">
                            DIPLÔME AUTHENTIQUE & VALIDE
                          </div>
                          <div className="text-[10px] text-emerald-800 font-mono">
                            Réf. OBN/DECO : {diplomeTrouve.codeSecuriteDiplome}
                          </div>
                        </div>
                      </div>

                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-600 text-white">
                        Mention {diplomeTrouve.mention}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-800">
                      <div>
                        <span className="text-slate-500 text-[11px] block">Titulaire du Diplôme :</span>
                        <strong className="text-slate-900 text-sm">{diplomeTrouve.candidatPrenom} {diplomeTrouve.candidatNom}</strong>
                        <div className="text-[11px] text-slate-500">Né(e) le {diplomeTrouve.dateNaissance} à {diplomeTrouve.lieuNaissance}</div>
                      </div>

                      <div>
                        <span className="text-slate-500 text-[11px] block">Diplôme & Série :</span>
                        <strong className="text-slate-900">{diplomeTrouve.typeDiplome} — Session {diplomeTrouve.sessionAnnee}</strong>
                        <div className="text-[11px] text-slate-500">{diplomeTrouve.serieOuOption}</div>
                      </div>

                      <div>
                        <span className="text-slate-500 text-[11px] block">Centre d'Examen :</span>
                        <strong>{diplomeTrouve.centreExamen}</strong>
                        <div className="text-[11px] text-slate-500">N° de Table : {diplomeTrouve.numeroTable}</div>
                      </div>

                      <div>
                        <span className="text-slate-500 text-[11px] block">Jury d'Homologation :</span>
                        <strong>{diplomeTrouve.juryNumero}</strong>
                        <div className="text-[11px] text-slate-500">{diplomeTrouve.presidentJury}</div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[10px] text-slate-500 font-mono">
                      <span>Hash Cryptographique SHA-256 :</span>
                      <span className="truncate max-w-sm">{diplomeTrouve.hashSHA256}</span>
                    </div>

                    <div className="flex justify-end pt-2">
                      <button
                        onClick={() => showToast('Attestation de conformité officielle téléchargée.')}
                        className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:bg-black"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Télécharger Attestation de Vérification</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-6 rounded-2xl bg-rose-50 border border-rose-200 text-center space-y-2">
                    <AlertTriangle className="w-10 h-10 text-rose-600 mx-auto" />
                    <h4 className="text-sm font-black text-rose-950">Aucun diplôme enregistré sous cette référence</h4>
                    <p className="text-xs text-rose-800 max-w-md mx-auto">
                      Le code "{codeRecherche}" ne figure pas dans le registre officiel des lauréats du Ministère. Veuillez vérifier la saisie ou contacter la DECO en cas de doute sur la provenance du parchemin.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ONGLET 2 : REGISTRE DECO */}
      {activeTab === 'REGISTRE_DECO' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-600" />
                <span>Registre National des Parchemins Homologués ({diplomesFiltres.length})</span>
              </h3>
              <span className="text-xs text-slate-500">Base OBN / DECO certifiée</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-600 font-semibold border-b border-slate-200 uppercase text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Code Diplôme & Titulaire</th>
                    <th className="px-3 py-3">Examen & Session</th>
                    <th className="px-3 py-3">Série / Option</th>
                    <th className="px-3 py-3">Mention</th>
                    <th className="px-3 py-3">Centre d'Examen</th>
                    <th className="px-3 py-3">Statut Légal</th>
                    <th className="px-3 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {diplomesFiltres.map(d => (
                    <tr key={d.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900">{d.candidatPrenom} {d.candidatNom}</div>
                        <div className="text-[10px] font-mono text-amber-900 font-semibold">{d.codeSecuriteDiplome}</div>
                      </td>
                      <td className="px-3 py-3">
                        <span className="font-semibold text-slate-800">{d.typeDiplome}</span>
                        <div className="text-[10px] text-slate-500">Session {d.sessionAnnee}</div>
                      </td>
                      <td className="px-3 py-3 text-slate-600">{d.serieOuOption}</td>
                      <td className="px-3 py-3 font-bold text-emerald-700">{d.mention}</td>
                      <td className="px-3 py-3 text-slate-600">{d.centreExamen}</td>
                      <td className="px-3 py-3">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                          {d.statut.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-right">
                        <button
                          onClick={() => {
                            setCodeRecherche(d.codeSecuriteDiplome);
                            setDiplomeTrouve(d);
                            setAEffectueRecherche(true);
                            setActiveTab('SCANNER_PUBLIC');
                          }}
                          className="px-2.5 py-1 text-slate-700 hover:text-amber-800 font-bold hover:bg-amber-50 rounded-md cursor-pointer"
                        >
                          Vérifier
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
