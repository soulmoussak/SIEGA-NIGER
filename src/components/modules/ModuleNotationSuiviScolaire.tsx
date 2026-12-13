// Module Notation et Suivi Scolaire - SIGEA Niger
// Saisie des notes en temps réel par les enseignants, calcul automatique des moyennes,
// graphiques de progression par élève et notifications automatiques aux parents

import React, { useState, useMemo } from 'react';
import {
  GraduationCap,
  Calculator,
  TrendingUp,
  Bell,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Send,
  Download,
  Printer,
  ChevronRight,
  BookOpen,
  Award,
  Users,
  Building2,
  BarChart3,
  Sparkles,
  FileText,
  Save,
  Check,
  UserCheck
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import { ModuleInterconnectionBar } from '../common/ModuleInterconnectionBar';
import { ActiveModuleId } from '../layout/Sidebar';
import { MinisterialPdfSecurityService } from '../../services/ministerialPdfSecurityService';
import { TableauBordPerformancesEleves } from './notation/TableauBordPerformancesEleves';
import { GraphiqueProgressionTrimestresClasses } from './notation/GraphiqueProgressionTrimestresClasses';
import {
  InstitutionalHeaderBanner,
  InstitutionalTrackingHeader,
  INSTITUTIONAL_BUTTON_STYLES
} from '../common/InstitutionalHeaderBanner';

export interface NoteEleve {
  eleveId: string;
  matriculeNIM: string;
  nom: string;
  prenom: string;
  genre: 'M' | 'F';
  interrogation1: number; // /20
  devoirSurveille: number; // /20
  composition: number; // /20
  moyenneTrimestre: number;
  rang: number;
  appreciation: string;
  progressionTrimestres: [number, number, number]; // T1, T2, T3
  telephoneParent: string;
  notificationEnvoyee: boolean;
}

interface ModuleNotationSuiviScolaireProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: ActiveModuleId, subModuleId?: string) => void;
}

export const ModuleNotationSuiviScolaire: React.FC<ModuleNotationSuiviScolaireProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const { theme } = useSahelianTheme();

  const [activeTab, setActiveTab] = useState<'SAISIE_NOTES' | 'CLASSEMENT_CLASSE' | 'PROGRESSION_ELEVE' | 'NOTIFICATIONS_PARENTS' | 'PERFORMANCES_DASHBOARD' | 'COMPARATIF_TRIMESTRES'>('SAISIE_NOTES');
  const [selectedClasse, setSelectedClasse] = useState('3ème A');
  const [selectedMatiere, setSelectedMatiere] = useState('Mathématiques');
  const [selectedTrimestre, setSelectedTrimestre] = useState('Trimestre 2');
  const [selectedEleveId, setSelectedEleveId] = useState<string>('ELV-01');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Synchronisation avec sous-menus
  React.useEffect(() => {
    if (activeSubModule === 'notes_classement') setActiveTab('CLASSEMENT_CLASSE');
    else if (activeSubModule === 'notes_progression') setActiveTab('PROGRESSION_ELEVE');
    else if (activeSubModule === 'notes_notifications') setActiveTab('NOTIFICATIONS_PARENTS');
    else if (activeSubModule === 'notes_saisie') setActiveTab('SAISIE_NOTES');
    else if (activeSubModule === 'notes_comparatif' || activeSubModule === 'notes_progression_trimestres') {
      setActiveTab('COMPARATIF_TRIMESTRES');
    } else if (activeSubModule === 'notes_performances' || activeSubModule === 'notes_performances_eleves') {
      setActiveTab('PERFORMANCES_DASHBOARD');
    }
  }, [activeSubModule]);

  // Base de données des élèves et notes
  const [elevesNotes, setElevesNotes] = useState<NoteEleve[]>([
    {
      eleveId: 'ELV-01',
      matriculeNIM: 'NIM-2026-081',
      nom: 'Moussa',
      prenom: 'Aïssata',
      genre: 'F',
      interrogation1: 16.5,
      devoirSurveille: 17.0,
      composition: 18.0,
      moyenneTrimestre: 17.4,
      rang: 1,
      appreciation: 'Excellent travail, rigueur remarquable.',
      progressionTrimestres: [15.2, 17.4, 18.0],
      telephoneParent: '+227 96 44 55 66',
      notificationEnvoyee: true
    },
    {
      eleveId: 'ELV-02',
      matriculeNIM: 'NIM-2026-082',
      nom: 'Ibrahim',
      prenom: 'Souleymane',
      genre: 'M',
      interrogation1: 14.0,
      devoirSurveille: 15.5,
      composition: 16.0,
      moyenneTrimestre: 15.4,
      rang: 2,
      appreciation: 'Très bon trimestre, participation active.',
      progressionTrimestres: [13.8, 15.4, 16.2],
      telephoneParent: '+227 90 22 33 44',
      notificationEnvoyee: true
    },
    {
      eleveId: 'ELV-03',
      matriculeNIM: 'NIM-2026-083',
      nom: 'Abdoulaye',
      prenom: 'Fati',
      genre: 'F',
      interrogation1: 11.5,
      devoirSurveille: 12.0,
      composition: 13.5,
      moyenneTrimestre: 12.6,
      rang: 3,
      appreciation: 'Résultats satisfaisants, peut encore progresser.',
      progressionTrimestres: [11.0, 12.6, 13.0],
      telephoneParent: '+227 91 77 88 99',
      notificationEnvoyee: false
    },
    {
      eleveId: 'ELV-04',
      matriculeNIM: 'NIM-2026-084',
      nom: 'Harouna',
      prenom: 'Boubacar',
      genre: 'M',
      interrogation1: 9.0,
      devoirSurveille: 8.5,
      composition: 10.0,
      moyenneTrimestre: 9.2,
      rang: 4,
      appreciation: 'Efforts à intensifier en géométrie.',
      progressionTrimestres: [8.5, 9.2, 10.0],
      telephoneParent: '+227 94 12 34 56',
      notificationEnvoyee: false
    }
  ]);

  // Recalcul des moyennes en direct lors de la saisie
  const handleUpdateNote = (eleveId: string, champ: 'interrogation1' | 'devoirSurveille' | 'composition', valeur: number) => {
    const valNumerique = Math.max(0, Math.min(20, Number(valeur) || 0));
    setElevesNotes(prev => {
      const updated = prev.map(e => {
        if (e.eleveId === eleveId) {
          const nv = { ...e, [champ]: valNumerique };
          // Formule officielle Niger : Moyenne = (Interro*1 + Devoir*2 + Compo*3) / 6
          const moy = Math.round(((nv.interrogation1 * 1 + nv.devoirSurveille * 2 + nv.composition * 3) / 6) * 10) / 10;
          return { ...nv, moyenneTrimestre: moy };
        }
        return e;
      });

      // Recalcul des rangs
      const tries = [...updated].sort((a, b) => b.moyenneTrimestre - a.moyenneTrimestre);
      return updated.map(e => {
        const rang = tries.findIndex(t => t.eleveId === e.eleveId) + 1;
        return { ...e, rang };
      });
    });
  };

  // Envoi automatique de notification SMS au parent
  const handleEnvoyerNotificationParent = (e: NoteEleve) => {
    setElevesNotes(prev => prev.map(elv => elv.eleveId === e.eleveId ? { ...elv, notificationEnvoyee: true } : elv));
    showToast(`Notification SMS transmise au tuteur de ${e.prenom} ${e.nom} (${e.telephoneParent}).`);
  };

  // Notifier tous les parents
  const handleNotifierTousLesParents = () => {
    setElevesNotes(prev => prev.map(elv => ({ ...elv, notificationEnvoyee: true })));
    showToast(`Bulletins numériques et alertes SMS envoyés aux tuteurs des ${elevesNotes.length} élèves.`);
  };

  // Élève sélectionné pour la vue progression
  const eleveActif = useMemo(() => {
    return elevesNotes.find(e => e.eleveId === selectedEleveId) || elevesNotes[0];
  }, [elevesNotes, selectedEleveId]);

  // Moyenne générale de la classe
  const moyenneClasse = useMemo(() => {
    if (elevesNotes.length === 0) return 0;
    const somme = elevesNotes.reduce((acc, e) => acc + e.moyenneTrimestre, 0);
    return Math.round((somme / elevesNotes.length) * 10) / 10;
  }, [elevesNotes]);

  // Export Bulletin PDF
  const handleExportBulletinEleve = async (e: NoteEleve) => {
    await MinisterialPdfSecurityService.generateSecurePdf({
      titre: `BULLETIN DE NOTES TRIMESTRIEL - ${selectedTrimestre.toUpperCase()}`,
      referenceActe: `BULL-${e.matriculeNIM}-${new Date().getFullYear()}`,
      signataireNom: currentUser.prenom + ' ' + currentUser.nom,
      signataireTitre: `Enseignant Principal · ${selectedClasse}`,
      dateEmission: new Date().toISOString().split('T')[0],
      classificationNiveau: 'OFFICIEL_CABINET',
      entiteEmettrice: 'Ministère de l\'Éducation Nationale / Direction des Établissements',
      resumeContenu: `Bulletin officiel de ${e.prenom} ${e.nom} (NIM: ${e.matriculeNIM}), classe de ${selectedClasse}. Moyenne trimestrielle : ${e.moyenneTrimestre}/20 (Rang: ${e.rang}e sur ${elevesNotes.length}). Mention: ${e.appreciation}`,
      donneesTableau: {
        colonnes: ['Discipline', 'Interro', 'Devoir', 'Compo', 'Moyenne', 'Rang'],
        lignes: [
          [selectedMatiere, `${e.interrogation1}/20`, `${e.devoirSurveille}/20`, `${e.composition}/20`, `${e.moyenneTrimestre}/20`, `${e.rang}e`]
        ]
      }
    });
    showToast(`Bulletin certifié de ${e.prenom} ${e.nom} généré avec succès !`);
  };

  return (
    <div className="space-y-6">
      {/* Barre d'interconnexion */}
      <ModuleInterconnectionBar
        currentModuleId="EXAMENS"
        currentUser={currentUser}
        onNavigateToModule={onNavigateToModule}
        activeSubMenuLabel="Notation en Temps Réel, Suivi des Moyennes & Alertes Parents"
      />

      {/* En-tête officiel */}
      <InstitutionalHeaderBanner
        icon={GraduationCap}
        kickerSegments={[
          'DGE / Inspection Académique',
          'Évaluation Continue'
        ]}
        kickerHighlight="Notification SMS & Espace Parents"
        title="Notation et Suivi Scolaire en Temps Réel"
        description="Saisie directe des notes d'interrogations, devoirs et compositions, calcul automatisé des moyennes officielles, courbes de progression par élève et diffusion instantanée aux familles."
        actions={
          <button
            type="button"
            onClick={handleNotifierTousLesParents}
            className={INSTITUTIONAL_BUTTON_STYLES.heroHighlight}
          >
            <Send className="w-4 h-4" />
            <span>Diffuser Notes aux Parents (SMS)</span>
          </button>
        }
      >
        {/* Chiffres clés */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="p-3 rounded-xl bg-white/10 border border-white/15">
            <span className="text-[11px] font-medium text-emerald-100 block">Moyenne de Classe</span>
            <div className="text-lg font-black text-white mt-0.5 tabular-nums">{moyenneClasse} / 20</div>
            <span className="text-[10px] text-emerald-200">Matière : {selectedMatiere}</span>
          </div>

          <div className="p-3 rounded-xl bg-white/10 border border-white/15">
            <span className="text-[11px] font-medium text-emerald-100 block">Taux de Réussite (≥ 10)</span>
            <div className="text-lg font-black text-white mt-0.5 tabular-nums">
              {Math.round((elevesNotes.filter(e => e.moyenneTrimestre >= 10).length / elevesNotes.length) * 100)}%
            </div>
            <span className="text-[10px] text-emerald-200">Élèves au-dessus du seuil</span>
          </div>

          <div className="p-3 rounded-xl bg-white/10 border border-white/15">
            <span className="text-[11px] font-medium text-emerald-100 block">Meilleure Moyenne</span>
            <div className="text-lg font-black text-white mt-0.5 tabular-nums">{elevesNotes[0]?.moyenneTrimestre} / 20</div>
            <span className="text-[10px] text-emerald-200">{elevesNotes[0]?.prenom} {elevesNotes[0]?.nom}</span>
          </div>

          <div className="p-3 rounded-xl bg-white/10 border border-white/15">
            <span className="text-[11px] font-medium text-emerald-100 block">Alertes Parents Notifiées</span>
            <div className="text-lg font-black text-white mt-0.5 tabular-nums">
              {elevesNotes.filter(e => e.notificationEnvoyee).length} / {elevesNotes.length}
            </div>
            <span className="text-[10px] text-emerald-200">Traçabilité SMS confirmée</span>
          </div>
        </div>
      </InstitutionalHeaderBanner>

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
          onClick={() => setActiveTab('SAISIE_NOTES')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'SAISIE_NOTES'
              ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Calculator className="w-4 h-4" />
          <span>1. Saisie des Notes en Temps Réel ({elevesNotes.length} élèves)</span>
        </button>

        <button
          onClick={() => setActiveTab('CLASSEMENT_CLASSE')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'CLASSEMENT_CLASSE'
              ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Award className="w-4 h-4 text-amber-600" />
          <span>2. Moyennes & Classement de Classe</span>
        </button>

        <button
          onClick={() => setActiveTab('PROGRESSION_ELEVE')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'PROGRESSION_ELEVE'
              ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <TrendingUp className="w-4 h-4 text-blue-700" />
          <span>3. Graphiques de Progression Individuelle</span>
        </button>

        <button
          onClick={() => setActiveTab('NOTIFICATIONS_PARENTS')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'NOTIFICATIONS_PARENTS'
              ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Bell className="w-4 h-4 text-purple-700" />
          <span>4. Envoi Notifications SMS aux Parents</span>
        </button>

        <button
          onClick={() => setActiveTab('COMPARATIF_TRIMESTRES')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'COMPARATIF_TRIMESTRES'
              ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <TrendingUp className="w-4 h-4 text-emerald-600" />
          <span>5. Comparatif Progression par Trimestre (Recharts)</span>
          <span className="px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-emerald-100 text-emerald-800">
            Classes
          </span>
        </button>

        <button
          onClick={() => setActiveTab('PERFORMANCES_DASHBOARD')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'PERFORMANCES_DASHBOARD'
              ? 'border-[#064E3B] text-[#064E3B] bg-emerald-50/70'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <BarChart3 className="w-4 h-4 text-[#15803D]" />
          <span>6. Tableau de Bord Global des Performances (8 Régions)</span>
        </button>
      </div>

      {/* --- ONGLET 1: SAISIE DES NOTES EN TEMPS RÉEL --- */}
      {activeTab === 'SAISIE_NOTES' && (
        <div className="space-y-4">
          {/* Sélecteurs classe / matière / trimestre */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Classe</label>
              <select
                value={selectedClasse}
                onChange={(e) => setSelectedClasse(e.target.value)}
                className="w-full p-2 border border-slate-200 rounded-lg font-bold"
              >
                <option value="6ème A">6ème A</option>
                <option value="5ème B">5ème B</option>
                <option value="4ème A">4ème A</option>
                <option value="3ème A">3ème A</option>
                <option value="2nde C">2nde C</option>
                <option value="Tle D">Terminale D</option>
              </select>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Matière / Discipline</label>
              <select
                value={selectedMatiere}
                onChange={(e) => setSelectedMatiere(e.target.value)}
                className="w-full p-2 border border-slate-200 rounded-lg font-bold"
              >
                <option value="Mathématiques">Mathématiques (Coef 4)</option>
                <option value="Français">Français (Coef 4)</option>
                <option value="Sciences Physiques">Sciences Physiques (Coef 3)</option>
                <option value="SVT">SVT (Coef 2)</option>
                <option value="Histoire-Géo">Histoire-Géographie (Coef 2)</option>
                <option value="Anglais">Anglais (Coef 2)</option>
              </select>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Période d'Évaluation</label>
              <select
                value={selectedTrimestre}
                onChange={(e) => setSelectedTrimestre(e.target.value)}
                className="w-full p-2 border border-slate-200 rounded-lg font-bold"
              >
                <option value="Trimestre 1">Trimestre 1</option>
                <option value="Trimestre 2">Trimestre 2</option>
                <option value="Trimestre 3">Trimestre 3</option>
              </select>
            </div>
          </div>

          {/* Grille de saisie en temps réel */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="p-3">Élève</th>
                    <th className="p-3">Interro (Coef 1)</th>
                    <th className="p-3">Devoir (Coef 2)</th>
                    <th className="p-3">Compo (Coef 3)</th>
                    <th className="p-3">Moyenne Calculée</th>
                    <th className="p-3">Rang</th>
                    <th className="p-3 text-right">Bulletin PDF</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {elevesNotes.map((e) => (
                    <tr key={e.eleveId} className="hover:bg-slate-50">
                      <td className="p-3">
                        <div className="font-bold text-slate-900">{e.nom} {e.prenom}</div>
                        <span className="font-mono text-[10px] text-slate-500">{e.matriculeNIM}</span>
                      </td>

                      <td className="p-3">
                        <input
                          type="number"
                          step="0.5"
                          min="0"
                          max="20"
                          value={e.interrogation1}
                          onChange={(evt) => handleUpdateNote(e.eleveId, 'interrogation1', Number(evt.target.value))}
                          className="w-18 p-1.5 border border-slate-200 rounded-lg text-center font-bold"
                        />
                      </td>

                      <td className="p-3">
                        <input
                          type="number"
                          step="0.5"
                          min="0"
                          max="20"
                          value={e.devoirSurveille}
                          onChange={(evt) => handleUpdateNote(e.eleveId, 'devoirSurveille', Number(evt.target.value))}
                          className="w-18 p-1.5 border border-slate-200 rounded-lg text-center font-bold"
                        />
                      </td>

                      <td className="p-3">
                        <input
                          type="number"
                          step="0.5"
                          min="0"
                          max="20"
                          value={e.composition}
                          onChange={(evt) => handleUpdateNote(e.eleveId, 'composition', Number(evt.target.value))}
                          className="w-18 p-1.5 border border-slate-200 rounded-lg text-center font-bold"
                        />
                      </td>

                      <td className="p-3">
                        <span className={`px-2 py-1 rounded-md font-mono font-bold text-xs ${
                          e.moyenneTrimestre >= 14 ? 'bg-emerald-100 text-emerald-800' :
                          e.moyenneTrimestre >= 10 ? 'bg-blue-100 text-blue-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {e.moyenneTrimestre} / 20
                        </span>
                      </td>

                      <td className="p-3">
                        <span className="font-bold text-slate-800">{e.rang}e</span>
                      </td>

                      <td className="p-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleExportBulletinEleve(e)}
                          className={INSTITUTIONAL_BUTTON_STYLES.surfaceOutline}
                        >
                          <span>Générer PDF</span>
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

      {/* --- ONGLET 2: MOYENNES & CLASSEMENT --- */}
      {activeTab === 'CLASSEMENT_CLASSE' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <InstitutionalTrackingHeader
            variant="subtle"
            icon={Award}
            kickerSegments={['Palmarès Scolaire', selectedClasse]}
            kickerHighlight={`Moyenne : ${moyenneClasse} / 20`}
            title={`Tableau d'Honneur et Palmarès : ${selectedClasse} (${selectedMatiere})`}
            description="Classement officiel calculé selon la pondération réglementaire (Interrogation ×1, Devoir ×2, Composition ×3)."
          />

          <div className="space-y-3">
            {elevesNotes.map((e) => (
              <div
                key={e.eleveId}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-3">
                  <span className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-xs ${
                    e.rang === 1 ? 'bg-amber-400 text-slate-950 font-bold' :
                    e.rang === 2 ? 'bg-slate-300 text-slate-900' :
                    e.rang === 3 ? 'bg-amber-700 text-white' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {e.rang}
                  </span>
                  <div>
                    <h4 className="font-bold text-slate-900">{e.prenom} {e.nom}</h4>
                    <span className="text-[11px] text-slate-500">{e.matriculeNIM} · {e.appreciation}</span>
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-mono text-base font-black text-emerald-800">{e.moyenneTrimestre} / 20</div>
                  <span className="text-[10px] text-slate-400">Interro {e.interrogation1} · Dev {e.devoirSurveille} · Compo {e.composition}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- ONGLET 3: PROGRESSION INDIVIDUELLE --- */}
      {activeTab === 'PROGRESSION_ELEVE' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3">
            <h3 className="text-xs font-bold text-slate-900 uppercase">Sélectionner un Élève</h3>
            <div className="space-y-1.5">
              {elevesNotes.map((e) => (
                <button
                  key={e.eleveId}
                  onClick={() => setSelectedEleveId(e.eleveId)}
                  className={`w-full p-2.5 rounded-lg text-left text-xs transition cursor-pointer flex items-center justify-between ${
                    selectedEleveId === e.eleveId
                      ? 'bg-emerald-800 text-white font-bold'
                      : 'hover:bg-slate-100 text-slate-700'
                  }`}
                >
                  <span>{e.prenom} {e.nom}</span>
                  <span className="font-mono font-bold">{e.moyenneTrimestre}/20</span>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
            <InstitutionalTrackingHeader
              variant="subtle"
              icon={TrendingUp}
              kickerSegments={['Dossier Élève', eleveActif.matriculeNIM]}
              kickerHighlight={`Rang ${eleveActif.rang}e`}
              title={`${eleveActif.prenom} ${eleveActif.nom}`}
              description={`Classe : ${selectedClasse} · Discipline : ${selectedMatiere}`}
              actions={
                <button
                  type="button"
                  onClick={() => handleExportBulletinEleve(eleveActif)}
                  className={INSTITUTIONAL_BUTTON_STYLES.surfacePrimary}
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Bulletin Officiel</span>
                </button>
              }
            />

            <div className="space-y-4">
              <span className="font-bold text-slate-800 text-xs block">Courbe d'évolution trimestrielle :</span>
              <div className="grid grid-cols-3 gap-3">
                {['Trimestre 1', 'Trimestre 2', 'Trimestre 3'].map((trim, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-1">
                    <span className="text-[11px] font-bold text-slate-500 block">{trim}</span>
                    <div className="text-2xl font-black text-emerald-800 font-mono">
                      {eleveActif.progressionTrimestres[idx]} / 20
                    </div>
                    <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden mt-2">
                      <div
                        className="bg-emerald-600 h-full rounded-full"
                        style={{ width: `${(eleveActif.progressionTrimestres[idx] / 20) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs space-y-1">
                <span className="font-bold text-emerald-900 block">Appréciation pédagogique de l'enseignant :</span>
                <p className="text-emerald-800 italic">{eleveActif.appreciation}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- ONGLET 4: NOTIFICATIONS PARENTS --- */}
      {activeTab === 'NOTIFICATIONS_PARENTS' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <InstitutionalTrackingHeader
            variant="subtle"
            icon={Bell}
            kickerSegments={['Relation Familles', 'SMS & Espace Parents']}
            title="Passerelle de Notification Multi-Canaux aux Parents"
            description="Diffusion des relevés de notes par SMS et publication synchronisée sur l'Espace Parents."
            actions={
              <button
                type="button"
                onClick={handleNotifierTousLesParents}
                className={INSTITUTIONAL_BUTTON_STYLES.surfacePrimary}
              >
                <Send className="w-3.5 h-3.5" />
                <span>Notifier Tous ({elevesNotes.length})</span>
              </button>
            }
          />

          <div className="space-y-3">
            {elevesNotes.map((e) => (
              <div key={e.eleveId} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-slate-900">{e.prenom} {e.nom}</div>
                  <div className="text-slate-600">Contact parent : <strong>{e.telephoneParent}</strong></div>
                  <div className="text-emerald-800 font-semibold mt-0.5 tabular-nums">
                    Moyenne : {e.moyenneTrimestre}/20 ({e.rang}e de la classe)
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {e.notificationEnvoyee ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      SMS Envoyé
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleEnvoyerNotificationParent(e)}
                      className={INSTITUTIONAL_BUTTON_STYLES.surfaceSecondary}
                    >
                      <Send className="w-3 h-3" />
                      <span>Envoyer SMS</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- ONGLET 5: COMPARATIF PROGRESSION PAR TRIMESTRE RECHARTS --- */}
      {activeTab === 'COMPARATIF_TRIMESTRES' && (
        <GraphiqueProgressionTrimestresClasses />
      )}

      {/* --- ONGLET 6: TABLEAU DE BORD DES PERFORMANCES ÉLÈVES --- */}
      {activeTab === 'PERFORMANCES_DASHBOARD' && (
        <TableauBordPerformancesEleves
          currentUser={currentUser}
          onNavigateToModule={onNavigateToModule}
        />
      )}
    </div>
  );
};
