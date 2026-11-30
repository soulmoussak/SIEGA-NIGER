// Section d'Alertes Prioritaires DREN : Suivi et Conformité des Visites de Classe Pédagogiques
// Signalement automatique des enseignants dont la visite de classe pédagogique est expirée ou requise selon le calendrier académique
// Conforme au Décret d'Inspection Pédagogique et aux prérogatives des Directeurs Régionaux (DREN) & Inspecteurs (ICEP / IPR)

import React, { useState, useMemo } from 'react';
import {
  AlertTriangle,
  Clock,
  Calendar,
  CheckCircle2,
  Users,
  Building,
  GraduationCap,
  ShieldCheck,
  Send,
  FileText,
  Search,
  Filter,
  Download,
  Check,
  MapPin,
  Sparkles,
  ClipboardCheck,
  ArrowRight,
  AlertCircle,
  Eye,
  UserCheck
} from 'lucide-react';
import { SIGEAUser } from '../../../types/sigea';

export interface AlerteVisitePedagogique {
  id: string;
  matricule: string;
  enseignantNom: string;
  corps: 'INSTITUTEUR' | 'PROFESSEUR_CEG' | 'PROFESSEUR_LYCEE' | 'INSTITUTEUR_ADJOINT';
  disciplineOuNiveau: string;
  etablissement: string;
  commune: string;
  region: string;
  statutVisite: 'EXPIREE' | 'REQUISE_CALENDRIER' | 'PROGRAMMEE';
  motifExigence: string;
  dateDerniereVisite: string | null;
  delaiDepassementJours?: number;
  echeanceCalendrier: string;
  inspecteurReferent: string;
  urgence: 'CRITIQUE' | 'HAUTE' | 'NORMALE';
  impactCarriere: string;
}

export const ALERTES_ENSEIGNANTS_DREN_MOCK: AlerteVisitePedagogique[] = [
  {
    id: 'ALT-VIS-001',
    matricule: 'ENS-NIA-08421',
    enseignantNom: 'Moussa Abdoulaye Harouna',
    corps: 'INSTITUTEUR',
    disciplineOuNiveau: 'Maître Titulaire (CM2)',
    etablissement: 'École Primaire Goudel 1',
    commune: 'Niamey I',
    region: 'Niamey',
    statutVisite: 'EXPIREE',
    motifExigence: 'Délai réglementaire de 24 mois dépassé sans inspection',
    dateDerniereVisite: '14/10/2024',
    delaiDepassementJours: 145,
    echeanceCalendrier: '30/11/2026',
    inspecteurReferent: 'Inspecteur ICEP Niamey 1 (M. Dan Mallam)',
    urgence: 'CRITIQUE',
    impactCarriere: 'Blocage avancement échelon 6 ➔ 7'
  },
  {
    id: 'ALT-VIS-002',
    matricule: 'ENS-NIA-11045',
    enseignantNom: 'Mme Fatouma Saley Djibo',
    corps: 'PROFESSEUR_CEG',
    disciplineOuNiveau: 'Mathématiques & Sciences Physiques (4ème/3ème)',
    etablissement: 'CEG Boukoki 2',
    commune: 'Niamey II',
    region: 'Niamey',
    statutVisite: 'EXPIREE',
    motifExigence: 'Dernière note pédagogique caduque (> 3 ans)',
    dateDerniereVisite: '05/03/2023',
    delaiDepassementJours: 260,
    echeanceCalendrier: '15/12/2026',
    inspecteurReferent: 'Inspecteur IPR Sciences Niamey (Dr. Seydou)',
    urgence: 'CRITIQUE',
    impactCarriere: 'Suspension bonification de zone urbaine'
  },
  {
    id: 'ALT-VIS-003',
    matricule: 'ENS-MAR-04291',
    enseignantNom: 'Ibrahim Oumarou Tassiou',
    corps: 'INSTITUTEUR_ADJOINT',
    disciplineOuNiveau: 'CE1 Bilingue Franco-Arabe',
    etablissement: 'École Primaire Centre Madarounfa',
    commune: 'Madarounfa',
    region: 'Maradi',
    statutVisite: 'REQUISE_CALENDRIER',
    motifExigence: 'Titularisation obligatoire au CAP (Stagiaire An 1)',
    dateDerniereVisite: null,
    echeanceCalendrier: '20/12/2026',
    inspecteurReferent: 'Inspecteur ICEP Madarounfa 1',
    urgence: 'HAUTE',
    impactCarriere: 'Titularisation Fonction Publique d\'État'
  },
  {
    id: 'ALT-VIS-004',
    matricule: 'ENS-ZIN-09512',
    enseignantNom: 'Mahamadou Rabiou Sani',
    corps: 'PROFESSEUR_LYCEE',
    disciplineOuNiveau: 'Français & Philosophie (Terminale A4)',
    etablissement: 'Lycée Amadou Kouran Daga',
    commune: 'Zinder I',
    region: 'Zinder',
    statutVisite: 'EXPIREE',
    motifExigence: 'Cycle de visite triennal de classe examen dépassé',
    dateDerniereVisite: '18/11/2023',
    delaiDepassementJours: 112,
    echeanceCalendrier: '10/01/2027',
    inspecteurReferent: 'Inspecteur IPR Lettres Zinder',
    urgence: 'HAUTE',
    impactCarriere: 'Habilitation correcteur officiel Baccalauréat'
  },
  {
    id: 'ALT-VIS-005',
    matricule: 'ENS-TAH-03184',
    enseignantNom: 'Mme Zeinabou Boubacar',
    corps: 'INSTITUTEUR',
    disciplineOuNiveau: 'Cours Moyen 1 (CM1)',
    etablissement: 'École Primaire Illéla Centre',
    commune: 'Illéla',
    region: 'Tahoua',
    statutVisite: 'REQUISE_CALENDRIER',
    motifExigence: 'Visite de confirmation suite à mutation inter-régionale',
    dateDerniereVisite: '12/05/2025',
    echeanceCalendrier: '15/01/2027',
    inspecteurReferent: 'Inspecteur ICEP Illéla',
    urgence: 'NORMALE',
    impactCarriere: 'Validation définitive poste budgétaire DREN'
  },
  {
    id: 'ALT-VIS-006',
    matricule: 'ENS-TIL-07730',
    enseignantNom: 'Souleymane Hamidou Kountché',
    corps: 'PROFESSEUR_CEG',
    disciplineOuNiveau: 'Histoire-Géographie & ECM',
    etablissement: 'CEG Say Rive',
    commune: 'Say',
    region: 'Tillabéri',
    statutVisite: 'REQUISE_CALENDRIER',
    motifExigence: 'Candidature à l\'avancement au choix classe exceptionnelle',
    dateDerniereVisite: '22/01/2024',
    echeanceCalendrier: '28/01/2027',
    inspecteurReferent: 'Inspecteur ICEP Say',
    urgence: 'HAUTE',
    impactCarriere: 'Inscription au tableau d\'avancement annuel'
  },
  {
    id: 'ALT-VIS-007',
    matricule: 'ENS-DOS-01994',
    enseignantNom: 'Aliyu Mamane Bello',
    corps: 'INSTITUTEUR',
    disciplineOuNiveau: 'Section Initiation / CI',
    etablissement: 'École Primaire Dogondoutchi 2',
    commune: 'Dogondoutchi',
    region: 'Dosso',
    statutVisite: 'EXPIREE',
    motifExigence: 'Visite d\'accompagnement didactique requise en zone prioritaire',
    dateDerniereVisite: '09/01/2024',
    delaiDepassementJours: 95,
    echeanceCalendrier: '05/02/2027',
    inspecteurReferent: 'Conseiller Pédagogique ICEP Doutchi',
    urgence: 'HAUTE',
    impactCarriere: 'Notation administrative annuelle'
  },
  {
    id: 'ALT-VIS-008',
    matricule: 'ENS-DIF-00871',
    enseignantNom: 'Mme Hadiza Lawali',
    corps: 'INSTITUTEUR',
    disciplineOuNiveau: 'CP Bilingue Kanuri/Français',
    etablissement: 'École Primaire Kouboué Diffa',
    commune: 'Diffa',
    region: 'Diffa',
    statutVisite: 'REQUISE_CALENDRIER',
    motifExigence: 'Visite d\'évaluation d\'urgence (Espaces Temporaires EiE)',
    dateDerniereVisite: null,
    echeanceCalendrier: '10/02/2027',
    inspecteurReferent: 'Inspecteur ICEP Diffa Centre',
    urgence: 'CRITIQUE',
    impactCarriere: 'Attestation de service effectif en zone de crise'
  }
];

interface SectionAlertesPrioritairesDRENProps {
  currentUser: SIGEAUser;
  onNavigateToModule?: (moduleId: any, subMenuId?: string) => void;
}

export const SectionAlertesPrioritairesDREN: React.FC<SectionAlertesPrioritairesDRENProps> = ({
  currentUser,
  onNavigateToModule
}) => {
  const [filterType, setFilterType] = useState<'TOUTES' | 'EXPIREE' | 'REQUISE_CALENDRIER'>('TOUTES');
  const [selectedRegion, setSelectedRegion] = useState<string>(() => {
    return currentUser.region && currentUser.region !== 'National' ? currentUser.region : 'TOUTES';
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [programmedVisits, setProgrammedVisits] = useState<string[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Filtrage des alertes
  const alertesFiltrees = useMemo(() => {
    return ALERTES_ENSEIGNANTS_DREN_MOCK.filter(a => {
      const matchType = filterType === 'TOUTES' || a.statutVisite === filterType;
      const matchRegion = selectedRegion === 'TOUTES' || a.region === selectedRegion;
      const q = searchQuery.toLowerCase();
      const matchSearch =
        !q ||
        a.enseignantNom.toLowerCase().includes(q) ||
        a.matricule.toLowerCase().includes(q) ||
        a.etablissement.toLowerCase().includes(q) ||
        a.commune.toLowerCase().includes(q) ||
        a.inspecteurReferent.toLowerCase().includes(q);

      return matchType && matchRegion && matchSearch;
    });
  }, [filterType, selectedRegion, searchQuery]);

  // Statistiques
  const stats = useMemo(() => {
    const total = ALERTES_ENSEIGNANTS_DREN_MOCK.length;
    const expirees = ALERTES_ENSEIGNANTS_DREN_MOCK.filter(a => a.statutVisite === 'EXPIREE').length;
    const requises = ALERTES_ENSEIGNANTS_DREN_MOCK.filter(a => a.statutVisite === 'REQUISE_CALENDRIER').length;
    const critiques = ALERTES_ENSEIGNANTS_DREN_MOCK.filter(a => a.urgence === 'CRITIQUE').length;
    return { total, expirees, requises, critiques };
  }, []);

  const handleProgrammerVisite = (alerte: AlerteVisitePedagogique) => {
    if (programmedVisits.includes(alerte.id)) return;
    setProgrammedVisits(prev => [...prev, alerte.id]);
    showToast(
      `Ordre de mission DREN généré : Visite pédagogique programmée pour ${alerte.enseignantNom} (${alerte.matricule}). Inspecteur ${alerte.inspecteurReferent} notifié.`
    );
  };

  return (
    <div className="bg-white rounded-2xl border-2 border-rose-200 p-5 shadow-xs space-y-4">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="p-3 bg-emerald-800 text-white text-xs font-bold rounded-xl flex items-center justify-between shadow-lg animate-in fade-in duration-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
            <span>{toastMessage}</span>
          </div>
          <button onClick={() => setToastMessage(null)} className="text-emerald-200 hover:text-white cursor-pointer font-bold">
            ✕
          </button>
        </div>
      )}

      {/* En-tête Prioritaire de l'Alerte DREN */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-rose-100 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] font-mono font-bold uppercase px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-300 flex items-center gap-1.5 animate-pulse">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
              Priorité DREN · Alertes Inspection Pédagogique
            </span>
            <span className="text-xs font-semibold text-slate-500">
              Calendrier Académique & Titre IV Arrêté 0117
            </span>
            <span className="text-xs font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
              Tutelle : Direction Régionale {currentUser.region ? `de ${currentUser.region}` : 'Nationale'}
            </span>
          </div>

          <h3 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            Signalement Automatique des Visites de Classe Expirées & Requises
          </h3>

          <p className="text-xs text-slate-600 max-w-3xl leading-relaxed">
            Conformément aux normes d'encadrement didactique du MEN, chaque enseignant doit bénéficier d'une visite
            de classe périodique (au moins tous les 24 mois pour l'avancement, et obligatoire pour la titularisation CAP).
            Ci-dessous les dossiers sous tension nécessitant une intervention immédiate des corps d'inspection ICEP/IPR.
          </p>
        </div>

        {/* Chiffres d'Urgence */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-center min-w-[100px]">
            <span className="text-[9px] uppercase font-bold text-rose-700 block">Visites Expirées</span>
            <div className="text-2xl font-black text-rose-950 mt-0.5">{stats.expirees}</div>
            <span className="text-[9px] text-rose-600 font-semibold">Retards &gt; 24 mois</span>
          </div>

          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-center min-w-[100px]">
            <span className="text-[9px] uppercase font-bold text-amber-700 block">Requises Calendrier</span>
            <div className="text-2xl font-black text-amber-950 mt-0.5">{stats.requises}</div>
            <span className="text-[9px] text-amber-600 font-semibold">Titularisations & T2</span>
          </div>
        </div>
      </div>

      {/* Barre de Filtres Interactifs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Rechercher enseignant, matricule, école..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl font-medium focus:outline-hidden focus:border-rose-500"
          />
        </div>

        <div className="flex bg-slate-100 p-1 rounded-xl font-bold text-slate-700">
          <button
            onClick={() => setFilterType('TOUTES')}
            className={`flex-1 py-1.5 rounded-lg transition-all text-center cursor-pointer ${
              filterType === 'TOUTES' ? 'bg-white text-slate-900 shadow-2xs font-black' : 'hover:text-slate-900'
            }`}
          >
            Toutes ({stats.total})
          </button>
          <button
            onClick={() => setFilterType('EXPIREE')}
            className={`flex-1 py-1.5 rounded-lg transition-all text-center cursor-pointer ${
              filterType === 'EXPIREE' ? 'bg-rose-600 text-white shadow-2xs font-black' : 'hover:text-rose-700'
            }`}
          >
            Expirées ({stats.expirees})
          </button>
          <button
            onClick={() => setFilterType('REQUISE_CALENDRIER')}
            className={`flex-1 py-1.5 rounded-lg transition-all text-center cursor-pointer ${
              filterType === 'REQUISE_CALENDRIER' ? 'bg-amber-600 text-white shadow-2xs font-black' : 'hover:text-amber-700'
            }`}
          >
            Requises ({stats.requises})
          </button>
        </div>

        <div>
          <select
            value={selectedRegion}
            onChange={e => setSelectedRegion(e.target.value)}
            className="w-full p-2 border border-slate-200 rounded-xl font-bold text-slate-800 bg-white"
          >
            <option value="TOUTES">Toutes les Régions DREN</option>
            <option value="Niamey">DREN Niamey</option>
            <option value="Maradi">DREN Maradi</option>
            <option value="Zinder">DREN Zinder</option>
            <option value="Tahoua">DREN Tahoua</option>
            <option value="Tillabéri">DREN Tillabéri</option>
            <option value="Dosso">DREN Dosso</option>
            <option value="Diffa">DREN Diffa</option>
            <option value="Agadez">DREN Agadez</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          {onNavigateToModule && (
            <button
              onClick={() => onNavigateToModule('INSPECTION', 'ins_calendrier')}
              className="w-full px-3 py-2 rounded-xl text-xs font-bold bg-slate-900 text-white flex items-center justify-center gap-1.5 transition cursor-pointer hover:bg-slate-800"
            >
              <Calendar className="w-3.5 h-3.5 text-amber-300" />
              <span>Ouvrir Calendrier ICEP</span>
            </button>
          )}
        </div>
      </div>

      {/* Liste des Enseignants en Alerte Prioritaire */}
      <div className="space-y-3">
        {alertesFiltrees.length === 0 ? (
          <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
            <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
            <h4 className="text-sm font-bold text-slate-800">Aucune alerte d'inspection dans ce périmètre</h4>
            <p className="text-xs text-slate-500 mt-1">
              Toutes les visites pédagogiques des enseignants sélectionnés sont conformes ou en cours de validité.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {alertesFiltrees.map(alerte => {
              const isProgrammed = programmedVisits.includes(alerte.id);
              const isExpiree = alerte.statutVisite === 'EXPIREE';

              return (
                <div
                  key={alerte.id}
                  className={`p-4 rounded-xl border transition-all space-y-3 ${
                    isProgrammed
                      ? 'bg-emerald-50/70 border-emerald-300'
                      : isExpiree
                      ? 'bg-rose-50/40 border-rose-200 hover:border-rose-400'
                      : 'bg-amber-50/40 border-amber-200 hover:border-amber-400'
                  }`}
                >
                  {/* Badge d'état et niveau d'urgence */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-[10px] font-bold bg-slate-200 text-slate-800 px-1.5 py-0.2 rounded">
                          {alerte.matricule}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                            isProgrammed
                              ? 'bg-emerald-200 text-emerald-900'
                              : isExpiree
                              ? 'bg-rose-100 text-rose-900 border border-rose-300'
                              : 'bg-amber-100 text-amber-900 border border-amber-300'
                          }`}
                        >
                          {isProgrammed
                            ? 'VISITE DREN PROGRAMMÉE'
                            : isExpiree
                            ? `VISITE EXPIRÉE (+${alerte.delaiDepassementJours} j)`
                            : 'VISITE REQUISE (CALENDRIER)'}
                        </span>
                        <span className="text-[10px] font-bold bg-white text-slate-600 px-1.5 py-0.2 rounded border border-slate-200">
                          Région {alerte.region}
                        </span>
                      </div>
                      <h4 className="text-sm font-black text-slate-900 leading-tight">
                        {alerte.enseignantNom}
                      </h4>
                      <span className="text-xs text-slate-600 block">
                        {alerte.disciplineOuNiveau} · <strong>{alerte.corps}</strong>
                      </span>
                    </div>

                    <div className="text-right shrink-0">
                      <span
                        className={`text-[9px] font-bold px-2 py-0.5 rounded-full inline-block ${
                          alerte.urgence === 'CRITIQUE'
                            ? 'bg-rose-600 text-white animate-pulse'
                            : alerte.urgence === 'HAUTE'
                            ? 'bg-amber-600 text-white'
                            : 'bg-blue-600 text-white'
                        }`}
                      >
                        Urgence {alerte.urgence}
                      </span>
                    </div>
                  </div>

                  {/* Rattachement scolaire & motifs d'alerte */}
                  <div className="p-2.5 rounded-lg bg-white border border-slate-200 text-xs space-y-1.5">
                    <div className="flex items-center justify-between text-slate-700">
                      <span className="flex items-center gap-1 font-semibold text-slate-900">
                        <Building className="w-3.5 h-3.5 text-slate-500" />
                        {alerte.etablissement} ({alerte.commune})
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">
                        Échéance : {alerte.echeanceCalendrier}
                      </span>
                    </div>

                    <div className="text-[11px] text-slate-600 border-t border-slate-100 pt-1 space-y-0.5">
                      <div>
                        <strong>Motif officiel :</strong> {alerte.motifExigence}
                      </div>
                      <div>
                        <strong>Impact RH / Carrière :</strong>{' '}
                        <span className="text-rose-700 font-semibold">{alerte.impactCarriere}</span>
                      </div>
                      <div>
                        <strong>Inspecteur / Tuteur :</strong> {alerte.inspecteurReferent}
                      </div>
                      {alerte.dateDerniereVisite && (
                        <div className="text-slate-400 text-[10px]">
                          Dernière inspection enregistrée : {alerte.dateDerniereVisite}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Boutons d'Action Directe DREN */}
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[10px] text-slate-500">
                      Prérogative : <strong>DREN / ICEP</strong>
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleProgrammerVisite(alerte)}
                        disabled={isProgrammed}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shadow-xs ${
                          isProgrammed
                            ? 'bg-emerald-700 text-white opacity-85'
                            : 'bg-rose-700 hover:bg-rose-800 text-white'
                        }`}
                      >
                        {isProgrammed ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Ordre de Mission Émis</span>
                          </>
                        ) : (
                          <>
                            <ClipboardCheck className="w-3.5 h-3.5" />
                            <span>Programmer Visite Pédagogique</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
