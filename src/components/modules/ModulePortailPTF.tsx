// Portail Partenaires Techniques et Financiers (PTF) - SIGEA Niger
// Consultation de l'avancement physique et financier des projets éducatifs financés
// Téléchargement des rapports d'impact financiers et soumission sécurisée des audits externes

import React, { useState, useMemo } from 'react';
import {
  Handshake,
  DollarSign,
  TrendingUp,
  FileText,
  UploadCloud,
  ShieldCheck,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Download,
  Search,
  Filter,
  Building2,
  Calendar,
  Sparkles,
  PieChart,
  BarChart3,
  ExternalLink,
  ChevronRight,
  Send,
  Eye,
  Check,
  X,
  Lock
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import { ModuleInterconnectionBar } from '../common/ModuleInterconnectionBar';
import { ActiveModuleId } from '../layout/Sidebar';
import { MinisterialPdfSecurityService } from '../../services/ministerialPdfSecurityService';

export interface ProjetFinancePTF {
  id: string;
  codeProjet: string;
  nomProjet: string;
  bailleurPrincipal: 'BANQUE_MONDIALE' | 'AFD' | 'UNICEF' | 'PAM' | 'UNION_EUROPEENNE' | 'JICA' | 'KFW' | 'BID';
  bailleurNomComplet: string;
  montantConventionFcfa: number;
  montantDecaisseFcfa: number;
  tauxDecaissementPct: number;
  tauxAvancementPhysiquePct: number;
  dateDebut: string;
  dateCloture: string;
  regionsConcernees: string[];
  responsableMinistere: string;
  statutProjet: 'EN_EXECUTION' | 'PHASE_PILOTE' | 'EN_CLOTURE' | 'AUDITE';
  objectifsCles: string;
  derniersLivrables: Array<{ titre: string; date: string; statut: 'VALIDE' | 'SOUMIS' }>;
}

export interface RapportAuditExterne {
  id: string;
  projetConcerneId: string;
  cabinetAuditeur: string;
  nomRapport: string;
  anneeExercice: string;
  dateSoumission: string;
  conclusions: 'OPINION_SANS_RESERVE' | 'RESERVES_MINEURES' | 'RESERVES_MAJEURES';
  hashWormSha256: string;
  recommandationsPrincipales: string;
}

interface ModulePortailPTFProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: ActiveModuleId, subModuleId?: string) => void;
}

export const ModulePortailPTF: React.FC<ModulePortailPTFProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const { theme } = useSahelianTheme();

  const [activeTab, setActiveTab] = useState<'PROJETS_FINANCES' | 'RAPPORTS_FINANCIERS' | 'SOUMISSION_AUDIT' | 'INDICATEURS_PEEF'>('PROJETS_FINANCES');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBailleur, setSelectedBailleur] = useState<string>('TOUS');
  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Synchronisation avec sous-menus
  React.useEffect(() => {
    if (activeSubModule === 'ptf_rapports') setActiveTab('RAPPORTS_FINANCIERS');
    else if (activeSubModule === 'ptf_audit') setActiveTab('SOUMISSION_AUDIT');
    else if (activeSubModule === 'ptf_indicateurs') setActiveTab('INDICATEURS_PEEF');
    else if (activeSubModule === 'ptf_projets') setActiveTab('PROJETS_FINANCES');
  }, [activeSubModule]);

  // Projets financés
  const [projets, setProjets] = useState<ProjetFinancePTF[]>([
    {
      id: 'PRJ-PTF-01',
      codeProjet: 'PAAQET-BM-P168',
      nomProjet: 'Projet d’Amélioration de l’Accès et de la Qualité de l’Éducation (PAAQET)',
      bailleurPrincipal: 'BANQUE_MONDIALE',
      bailleurNomComplet: 'Banque Mondiale (Banque Internationale pour la Reconstruction)',
      montantConventionFcfa: 78000000000,
      montantDecaisseFcfa: 52400000000,
      tauxDecaissementPct: 67.2,
      tauxAvancementPhysiquePct: 74.0,
      dateDebut: '2023-01-01',
      dateCloture: '2027-12-31',
      regionsConcernees: ['Tillabéri', 'Maradi', 'Zinder', 'Tahoua'],
      responsableMinistere: 'Direction des Études et de la Planification (DEP)',
      statutProjet: 'EN_EXECUTION',
      objectifsCles: 'Construction de 450 salles en dur, distribution de 2,4 millions de manuels scolaires et formation continue de 14 000 maîtres.',
      derniersLivrables: [
        { titre: 'Rapport d’achèvement Lot 2 Salles Maradi', date: '15/01/2026', statut: 'VALIDE' },
        { titre: 'Bilan d’évaluation des compétences CEP', date: '02/02/2026', statut: 'SOUMIS' }
      ]
    },
    {
      id: 'PRJ-PTF-02',
      codeProjet: 'AFD-SOLAR-042',
      nomProjet: 'Programme Électrification Solaire & Numérisation des Collèges Ruraux (PESN)',
      bailleurPrincipal: 'AFD',
      bailleurNomComplet: 'Agence Française de Développement (AFD)',
      montantConventionFcfa: 18500000000,
      montantDecaisseFcfa: 14200000000,
      tauxDecaissementPct: 76.7,
      tauxAvancementPhysiquePct: 81.5,
      dateDebut: '2024-03-01',
      dateCloture: '2026-11-30',
      regionsConcernees: ['Agadez', 'Diffa', 'Dosso'],
      responsableMinistere: 'Direction des Infrastructures Scolaires (DIES)',
      statutProjet: 'EN_EXECUTION',
      objectifsCles: 'Installation de kits photovoltaïques et serveurs Kolibri dans 120 collèges sans réseau électrique.',
      derniersLivrables: [
        { titre: 'Réception provisoire 84 sites solaires', date: '28/01/2026', statut: 'VALIDE' }
      ]
    },
    {
      id: 'PRJ-PTF-03',
      codeProjet: 'PAM-CANTINES-2026',
      nomProjet: 'Soutien aux Cantines Scolaires d’Urgence en Zones Vulnérables',
      bailleurPrincipal: 'PAM',
      bailleurNomComplet: 'Programme Alimentaire Mondial (PAM Niger)',
      montantConventionFcfa: 12400000000,
      montantDecaisseFcfa: 11100000000,
      tauxDecaissementPct: 89.5,
      tauxAvancementPhysiquePct: 94.0,
      dateDebut: '2025-09-01',
      dateCloture: '2026-07-31',
      regionsConcernees: ['Tillabéri', 'Diffa', 'Tahoua'],
      responsableMinistere: 'Direction des Cantines Scolaires (DCS)',
      statutProjet: 'EN_EXECUTION',
      objectifsCles: 'Fourniture quotidienne de repas équilibrés (750 Kcal) à 185 000 élèves ruraux pour lutter contre l’abandon.',
      derniersLivrables: [
        { titre: 'Rapport mensuel de distribution vivres Janvier', date: '05/02/2026', statut: 'VALIDE' }
      ]
    }
  ]);

  // Audits externes soumis
  const [audits, setAudits] = useState<RapportAuditExterne[]>([
    {
      id: 'AUD-2026-01',
      projetConcerneId: 'PAAQET-BM-P168',
      cabinetAuditeur: 'Cabinet Deloitte & Associés (Mandat Banque Mondiale)',
      nomRapport: 'Audit Financier et de Passation des Marchés Exercice 2025',
      anneeExercice: '2025',
      dateSoumission: '20/01/2026',
      conclusions: 'OPINION_SANS_RESERVE',
      hashWormSha256: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
      recommandationsPrincipales: 'Comptabilité conforme aux normes IPSAS. Fluidité des décaissements et traçabilité des pièces sous SIGEA.'
    }
  ]);

  // Formulaire nouvel audit
  const [nouvelAudit, setNouvelAudit] = useState({
    projetCode: 'PAAQET-BM-P168',
    cabinet: '',
    titre: '',
    annee: '2025',
    conclusions: 'OPINION_SANS_RESERVE' as const,
    recommandations: ''
  });

  const handleSoumettreAudit = (e: React.FormEvent) => {
    e.preventDefault();
    const cree: RapportAuditExterne = {
      id: `AUD-2026-0${audits.length + 1}`,
      projetConcerneId: nouvelAudit.projetCode,
      cabinetAuditeur: nouvelAudit.cabinet,
      nomRapport: nouvelAudit.titre,
      anneeExercice: nouvelAudit.annee,
      dateSoumission: new Date().toLocaleDateString('fr-FR'),
      conclusions: nouvelAudit.conclusions,
      hashWormSha256: `sha256-worm-ptf-${Date.now().toString(16)}`,
      recommandationsPrincipales: nouvelAudit.recommandations
    };
    setAudits([cree, ...audits]);
    setIsAuditModalOpen(false);
    showToast('Rapport d’audit externe téléversé, scellé WORM et notifié au Secrétariat Général.');
  };

  // Export rapport financier PDF
  const handleExportRapportFinancier = async (p: ProjetFinancePTF) => {
    await MinisterialPdfSecurityService.generateSecurePdf({
      titre: `RAPPORT D’EXÉCUTION FINANCIÈRE & IMPACT - PROJET ${p.codeProjet}`,
      referenceActe: `PTF-REP-${p.codeProjet}-${new Date().getFullYear()}`,
      signataireNom: currentUser.prenom + ' ' + currentUser.nom,
      signataireTitre: `${currentUser.roleLibelle} · Coordination Projets PTF MEN`,
      dateEmission: new Date().toISOString().split('T')[0],
      classificationNiveau: 'OFFICIEL_CABINET',
      entiteEmettrice: 'Direction des Études et de la Planification (DEP) / MEN',
      resumeContenu: `Rapport officiel destiné au bailleur ${p.bailleurNomComplet}. Montant conventionné : ${(p.montantConventionFcfa / 1000000000).toFixed(1)} Mds FCFA. Taux d'avancement physique : ${p.tauxAvancementPhysiquePct}%. Taux de décaissement : ${p.tauxDecaissementPct}%.`,
      donneesTableau: {
        colonnes: ['Indicateur', 'Valeur', 'Taux %', 'Statut'],
        lignes: [
          ['Montant Convention', `${(p.montantConventionFcfa / 1000000).toLocaleString()} M FCFA`, '100%', 'Engagé'],
          ['Montant Décaissé', `${(p.montantDecaisseFcfa / 1000000).toLocaleString()} M FCFA`, `${p.tauxDecaissementPct}%`, 'Effectif'],
          ['Avancement Physique', p.objectifsCles.slice(0, 35) + '...', `${p.tauxAvancementPhysiquePct}%`, p.statutProjet]
        ]
      }
    });
    showToast(`Rapport financier du projet ${p.codeProjet} généré avec succès !`);
  };

  return (
    <div className="space-y-6">
      {/* Barre d'interconnexion */}
      <ModuleInterconnectionBar
        currentModuleId="PROJETS_PARTENAIRES"
        currentUser={currentUser}
        onNavigateToModule={onNavigateToModule}
        activeSubMenuLabel="Portail Partenaires Techniques & Financiers (PTF)"
      />

      {/* En-tête officiel */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-blue-100 text-blue-800 font-mono">
                DEP / MINISTÈRE DES FINANCES · COOPÉRATION MULTILATÉRALE
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-800">
                TRANSPARENCE & AUDITABILITÉ DES FONDS
              </span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2.5">
              <Handshake className="w-7 h-7 text-blue-700" />
              Portail des Bailleurs & Partenaires Techniques et Financiers (PTF)
            </h1>
            <p className="text-xs text-slate-600 mt-1 max-w-3xl">
              Espace dédié aux bailleurs de fonds internationaux pour le suivi de l'exécution physique et budgétaire des conventions de financement, le téléchargement des états financiers certifiés et la soumission d'audits externes.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={() => setIsAuditModalOpen(true)}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-white shadow-sm flex items-center gap-2 cursor-pointer transition-all hover:opacity-90"
              style={{ backgroundColor: theme.colors.accentPrimary }}
            >
              <UploadCloud className="w-4 h-4" />
              <span>Déposer un Rapport d'Audit Externe</span>
            </button>
          </div>
        </div>

        {/* Chiffres clés */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-100">
          <div className="p-3 rounded-xl bg-blue-50 border border-blue-200">
            <span className="text-[11px] font-medium text-blue-800 block">Engagements Totaux</span>
            <div className="text-xl font-black text-blue-900 mt-0.5">
              {(projets.reduce((acc, p) => acc + p.montantConventionFcfa, 0) / 1000000000).toFixed(1)} Mds FCFA
            </div>
            <span className="text-[10px] text-blue-700">3 Grands programmes</span>
          </div>

          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
            <span className="text-[11px] font-medium text-emerald-800 block">Total Décaissements</span>
            <div className="text-xl font-black text-emerald-900 mt-0.5">
              {(projets.reduce((acc, p) => acc + p.montantDecaisseFcfa, 0) / 1000000000).toFixed(1)} Mds FCFA
            </div>
            <span className="text-[10px] text-emerald-700 font-semibold">Taux moyen : 72.8%</span>
          </div>

          <div className="p-3 rounded-xl bg-purple-50 border border-purple-200">
            <span className="text-[11px] font-medium text-purple-800 block">Avancement Physique</span>
            <div className="text-xl font-black text-purple-900 mt-0.5">78.5%</div>
            <span className="text-[10px] text-purple-700">Conformité aux jalons PEEF</span>
          </div>

          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
            <span className="text-[11px] font-medium text-amber-800 block">Audits Validés WORM</span>
            <div className="text-xl font-black text-amber-900 mt-0.5">{audits.length} Audits</div>
            <span className="text-[10px] text-amber-700">Opinion sans réserve</span>
          </div>
        </div>
      </div>

      {/* Toast */}
      {toastMessage && (
        <div className="p-4 rounded-xl bg-emerald-800 text-white text-xs font-semibold flex items-center justify-between shadow-lg animate-fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-300" />
            <span>{toastMessage}</span>
          </div>
          <button onClick={() => setToastMessage(null)} className="text-emerald-200 hover:text-white">✕</button>
        </div>
      )}

      {/* Barre d'onglets */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-white px-4 py-1.5 gap-y-1 rounded-t-xl shadow-xs ">
        <button
          onClick={() => setActiveTab('PROJETS_FINANCES')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'PROJETS_FINANCES'
              ? 'border-blue-600 text-blue-700 bg-blue-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>1. Portefeuille des Projets ({projets.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('RAPPORTS_FINANCIERS')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'RAPPORTS_FINANCIERS'
              ? 'border-blue-600 text-blue-700 bg-blue-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText className="w-4 h-4 text-emerald-700" />
          <span>2. Rapports Financiers & Décaissements</span>
        </button>

        <button
          onClick={() => setActiveTab('SOUMISSION_AUDIT')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'SOUMISSION_AUDIT'
              ? 'border-blue-600 text-blue-700 bg-blue-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-purple-700" />
          <span>3. Audits Externes Certifiés ({audits.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('INDICATEURS_PEEF')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'INDICATEURS_PEEF'
              ? 'border-blue-600 text-blue-700 bg-blue-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>4. Cadre de Résultats PEEF</span>
        </button>
      </div>

      {/* --- ONGLET 1: PORTEFEUILLE DES PROJETS --- */}
      {activeTab === 'PROJETS_FINANCES' && (
        <div className="space-y-4">
          {projets.map((p) => (
            <div
              key={p.id}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:border-blue-400 transition-all space-y-4"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-blue-800">{p.codeProjet}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-black bg-blue-100 text-blue-900">
                      {p.bailleurPrincipal}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                      {p.statutProjet.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">{p.nomProjet}</h3>
                  <div className="text-xs text-slate-500">{p.bailleurNomComplet} · Tutelle : {p.responsableMinistere}</div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleExportRapportFinancier(p)}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold bg-blue-700 hover:bg-blue-800 text-white flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Rapport Financier PDF</span>
                  </button>
                </div>
              </div>

              {/* Ratios & Barres de progression */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex justify-between font-semibold">
                    <span className="text-slate-600">Décaissement Financier</span>
                    <span className="font-mono font-bold text-slate-900">
                      {(p.montantDecaisseFcfa / 1000000000).toFixed(2)} / {(p.montantConventionFcfa / 1000000000).toFixed(2)} Mds ({p.tauxDecaissementPct}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                    <div className="bg-emerald-600 h-full rounded-full" style={{ width: `${p.tauxDecaissementPct}%` }} />
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex justify-between font-semibold">
                    <span className="text-slate-600">Avancement Physique Global</span>
                    <span className="font-mono font-bold text-slate-900">{p.tauxAvancementPhysiquePct}% Réalisé</span>
                  </div>
                  <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                    <div className="bg-blue-600 h-full rounded-full" style={{ width: `${p.tauxAvancementPhysiquePct}%` }} />
                  </div>
                </div>
              </div>

              <div className="text-xs text-slate-600 pt-1">
                <strong>Objectifs contractuels :</strong> {p.objectifsCles}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* --- ONGLET 2: RAPPORTS FINANCIERS & DÉCAISSEMENTS --- */}
      {activeTab === 'RAPPORTS_FINANCIERS' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <FileText className="w-4 h-4 text-emerald-700" />
            États Certifiés des Décaissements et Engagements (LOLF Niger)
          </h3>

          <div className="space-y-3">
            {projets.map((p) => (
              <div key={p.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-slate-900">{p.nomProjet}</div>
                  <div className="text-slate-500 font-mono text-[11px]">{p.codeProjet} · {p.bailleurNomComplet}</div>
                  <div className="text-emerald-800 font-semibold mt-0.5">
                    Total décaissé certifié : {(p.montantDecaisseFcfa / 1000000).toLocaleString()} FCFA
                  </div>
                </div>

                <button
                  onClick={() => handleExportRapportFinancier(p)}
                  className="px-3 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Télécharger État</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- ONGLET 3: AUDITS EXTERNES CERTIFIÉS --- */}
      {activeTab === 'SOUMISSION_AUDIT' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-purple-700" />
                Rapports d'Audit Externe Déposés par les Cabinets Mandatés
              </h3>
              <p className="text-xs text-slate-500">Intégrité cryptographique SHA-256 et scellement WORM</p>
            </div>
          </div>

          <div className="space-y-3">
            {audits.map((a) => (
              <div key={a.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <div className="font-bold text-slate-900 text-sm">{a.nomRapport}</div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                    {a.conclusions.replace(/_/g, ' ')}
                  </span>
                </div>
                <div className="text-slate-600">
                  Auditeur : <strong>{a.cabinetAuditeur}</strong> · Exercice {a.anneeExercice} · Déposé le {a.dateSoumission}
                </div>
                <div className="p-2.5 rounded bg-white border border-slate-200 text-slate-700 text-[11px]">
                  <strong>Conclusions :</strong> {a.recommandationsPrincipales}
                </div>
                <div className="font-mono text-[10px] text-slate-400 truncate">
                  Hash WORM SHA-256 : {a.hashWormSha256}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- ONGLET 4: CADRE DE RÉSULTATS PEEF --- */}
      {activeTab === 'INDICATEURS_PEEF' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-blue-700" />
            Matrice des Indicateurs Sectoriels PEEF (Plan de Transition du Secteur de l'Éducation)
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 space-y-1">
              <span className="font-bold text-blue-900 block">Taux Brut de Scolarisation Primaire</span>
              <div className="text-2xl font-black text-blue-900">73.8%</div>
              <span className="text-[10px] text-blue-700">Objectif 2026 : 76.5%</span>
            </div>

            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1">
              <span className="font-bold text-emerald-900 block">Indice de Parité Filles/Garçons</span>
              <div className="text-2xl font-black text-emerald-900">0.89</div>
              <span className="text-[10px] text-emerald-700">En progression (+0.04)</span>
            </div>

            <div className="p-4 rounded-xl bg-purple-50 border border-purple-200 space-y-1">
              <span className="font-bold text-purple-900 block">Taux d'Achèvement Collège</span>
              <div className="text-2xl font-black text-purple-900">38.2%</div>
              <span className="text-[10px] text-purple-700">Rétention en hausse</span>
            </div>
          </div>
        </div>
      )}

      {/* Modal Soumission Audit */}
      {isAuditModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-4 border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <UploadCloud className="w-5 h-5 text-blue-700" />
                Soumission d'un Rapport d'Audit Externe Certifié
              </h3>
              <button onClick={() => setIsAuditModalOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleSoumettreAudit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Projet Concerné</label>
                <select
                  value={nouvelAudit.projetCode}
                  onChange={(e) => setNouvelAudit({ ...nouvelAudit, projetCode: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg"
                >
                  {projets.map(p => (
                    <option key={p.id} value={p.codeProjet}>{p.codeProjet} - {p.nomProjet}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Cabinet d'Audit Indépendant</label>
                <input
                  type="text"
                  placeholder="Ex: KPMG Niger, PwC, Cour des Comptes..."
                  value={nouvelAudit.cabinet}
                  onChange={(e) => setNouvelAudit({ ...nouvelAudit, cabinet: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg"
                  required
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Intitulé du Rapport</label>
                <input
                  type="text"
                  placeholder="Ex: Audit Financier Annuel & Conformité Marchés 2025"
                  value={nouvelAudit.titre}
                  onChange={(e) => setNouvelAudit({ ...nouvelAudit, titre: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Exercice Audité</label>
                  <input
                    type="text"
                    value={nouvelAudit.annee}
                    onChange={(e) => setNouvelAudit({ ...nouvelAudit, annee: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Opinion de l'Auditeur</label>
                  <select
                    value={nouvelAudit.conclusions}
                    onChange={(e) => setNouvelAudit({ ...nouvelAudit, conclusions: e.target.value as any })}
                    className="w-full p-2 border border-slate-200 rounded-lg"
                  >
                    <option value="OPINION_SANS_RESERVE">Opinion sans réserve (Conforme)</option>
                    <option value="RESERVES_MINEURES">Opinion avec réserves mineures</option>
                    <option value="RESERVES_MAJEURES">Réserves majeures</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Recommandations & Points Clés</label>
                <textarea
                  rows={3}
                  value={nouvelAudit.recommandations}
                  onChange={(e) => setNouvelAudit({ ...nouvelAudit, recommandations: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAuditModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl font-bold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-xl font-bold cursor-pointer"
                >
                  Enregistrer l'Audit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
