// Module Gestion de Carrière et Promotion - SIGEA Niger
// Automatisation du suivi des avancements d'échelon des enseignants
// Calculateur de points de carrière (ancienneté + bonifications + notations)
// Notifications proactives pour les promotions éligibles (Loi 98-12 / Statut Général Fonction Publique)

import React, { useState, useMemo } from 'react';
import {
  TrendingUp,
  Award,
  Users,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Search,
  Filter,
  DollarSign,
  Calculator,
  Bell,
  Sparkles,
  Download,
  Printer,
  ChevronRight,
  ShieldCheck,
  FileText,
  UserCheck,
  Zap,
  Star
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import { ModuleInterconnectionBar } from '../common/ModuleInterconnectionBar';
import { ActiveModuleId } from '../layout/Sidebar';
import { MinisterialPdfSecurityService } from '../../services/ministerialPdfSecurityService';
import {
  CarrierePromotionStorageService,
  EnseignantCarriere
} from '../../services/carriereMobiliteForecastService';

export type { EnseignantCarriere };

interface ModuleCarrierePromotionProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: ActiveModuleId, subModuleId?: string) => void;
}

export const ModuleCarrierePromotion: React.FC<ModuleCarrierePromotionProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const { theme } = useSahelianTheme();

  const [activeTab, setActiveTab] = useState<'TABLEAU_AVANCEMENTS' | 'SIMULATEUR' | 'PROMOTIONS_ELIGIBLES' | 'BAREME_FP'>('TABLEAU_AVANCEMENTS');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCorps, setSelectedCorps] = useState<string>('TOUS');
  const [filterRegion, setFilterRegion] = useState<string>('TOUTES');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Simulateur interactif
  const [simulCorps, setSimulCorps] = useState<'INSTITUTEUR_ADJOINT' | 'INSTITUTEUR' | 'PROFESSEUR_CEG' | 'PROFESSEUR_LYCEE'>('INSTITUTEUR');
  const [simulEchelon, setSimulEchelon] = useState<number>(4);
  const [simulAnneesEchelon, setSimulAnneesEchelon] = useState<number>(2.5);
  const [simulNoteAdmin, setSimulNoteAdmin] = useState<number>(18);
  const [simulNotePedag, setSimulNotePedag] = useState<number>(17);
  const [simulZoneEnclavee, setSimulZoneEnclavee] = useState<boolean>(true);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Synchronisation avec les sous-menus
  React.useEffect(() => {
    if (activeSubModule === 'carr_simulateur') setActiveTab('SIMULATEUR');
    else if (activeSubModule === 'carr_promotions') setActiveTab('PROMOTIONS_ELIGIBLES');
    else if (activeSubModule === 'carr_bareme') setActiveTab('BAREME_FP');
    else if (activeSubModule === 'carr_tableau') setActiveTab('TABLEAU_AVANCEMENTS');
  }, [activeSubModule]);

  // Base d'enseignants synchronisée avec le service transversal DRH / Mobilité
  const [enseignants, setEnseignants] = useState<EnseignantCarriere[]>(() =>
    CarrierePromotionStorageService.getEnseignants()
  );

  React.useEffect(() => {
    return CarrierePromotionStorageService.subscribe(() => {
      setEnseignants(CarrierePromotionStorageService.getEnseignants());
    });
  }, []);

  // Filtrage
  const enseignantsFiltres = useMemo(() => {
    return enseignants.filter(e => {
      const matchSearch = `${e.nom} ${e.prenom} ${e.matricule} ${e.etablissement}`.toLowerCase().includes(searchQuery.toLowerCase());
      const matchCorps = selectedCorps === 'TOUS' || e.corps === selectedCorps;
      const matchRegion = filterRegion === 'TOUTES' || e.region === filterRegion;
      return matchSearch && matchCorps && matchRegion;
    });
  }, [enseignants, searchQuery, selectedCorps, filterRegion]);

  // Calculateur de points pour le simulateur
  const calculSimulation = useMemo(() => {
    // Barème officiel FP Niger :
    // Points = (Ancienneté échelon * 10) + (Note Admin * 1.5) + (Note Pédagogique * 2) + (Bonif zone difficile: +6 points)
    const ptsAnciennete = simulAnneesEchelon * 10;
    const ptsAdmin = simulNoteAdmin * 1.5;
    const ptsPedag = simulNotePedag * 2.0;
    const ptsBonif = simulZoneEnclavee ? 6 : 0;
    const totalPts = Math.round((ptsAnciennete + ptsAdmin + ptsPedag + ptsBonif) * 10) / 10;

    let rythme: 'GRAND_CHOIX' | 'CHOIX' | 'ANCIENNETE' = 'ANCIENNETE';
    let delaiRequisAnnees = 3.5;
    let gainIndice = 35;

    if (totalPts >= 80) {
      rythme = 'GRAND_CHOIX';
      delaiRequisAnnees = 2.0;
      gainIndice = 45;
    } else if (totalPts >= 70) {
      rythme = 'CHOIX';
      delaiRequisAnnees = 2.5;
      gainIndice = 40;
    }

    const estEligible = simulAnneesEchelon >= delaiRequisAnnees;
    const prochainEchelon = Math.min(12, simulEchelon + 1);
    const gainMensuelEstimeFcfa = gainIndice * 1250; // Valeur du point indiciaire FP

    return {
      ptsAnciennete,
      ptsAdmin,
      ptsPedag,
      ptsBonif,
      totalPts,
      rythme,
      delaiRequisAnnees,
      estEligible,
      prochainEchelon,
      gainIndice,
      gainMensuelEstimeFcfa
    };
  }, [simulAnneesEchelon, simulNoteAdmin, simulNotePedag, simulZoneEnclavee, simulEchelon]);

  // Génération de l'Arrêté d'Avancement d'Échelon
  const handleGenererArretePromotion = async (ens: EnseignantCarriere) => {
    await MinisterialPdfSecurityService.generateSecurePdf({
      titre: 'ARRÊTÉ D’AVANCEMENT D’ÉCHELON AU CHOIX (CADRE DE L’ENSEIGNEMENT)',
      referenceActe: `ARR-AVANC-DGRH-${new Date().getFullYear()}-${ens.matricule.slice(-4)}`,
      signataireNom: currentUser.prenom + ' ' + currentUser.nom,
      signataireTitre: `${currentUser.roleLibelle} · Ministère de l'Éducation Nationale`,
      dateEmission: new Date().toISOString().split('T')[0],
      classificationNiveau: 'OFFICIEL_CABINET',
      entiteEmettrice: 'Direction Générale des Ressources Humaines (DGRH)',
      resumeContenu: `Attribution de l'échelon supérieur (${ens.echelonActuel + 1}) avec effet financier rétroactif à ${ens.prenom} ${ens.nom} (${ens.matricule}), corps ${ens.corps}, en poste à ${ens.etablissement} (${ens.region}). Barème : ${ens.pointsTotal} points (${ens.rythmeAvancement}).`,
      donneesTableau: {
        colonnes: ['Matricule', 'Corps', 'Ancien Échelon / Indice', 'Nouvel Échelon / Indice', 'Rythme'],
        lignes: [
          [ens.matricule, ens.corps, `Échelon ${ens.echelonActuel} (Ind. ${ens.indiceActuel})`, `Échelon ${ens.echelonActuel + 1} (Ind. ${ens.indiceActuel + 40})`, ens.rythmeAvancement]
        ]
      }
    });
    const updated = CarrierePromotionStorageService.validerPromotionAgent(
      ens.id,
      `${currentUser.prenom} ${currentUser.nom}`
    );
    setEnseignants(updated);
    showToast(`Arrêté d'avancement généré pour ${ens.nom} ${ens.prenom} et synchronisé avec la prospective DRH !`);
  };

  return (
    <div className="space-y-6">
      {/* Barre d'interconnexion */}
      <ModuleInterconnectionBar
        currentModuleId="STAFF_ETABLISSEMENT"
        currentUser={currentUser}
        onNavigateToModule={onNavigateToModule}
        activeSubMenuLabel="Gestion de Carrière, Avancements d'Échelon & Promotions"
      />

      {/* En-tête officiel */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-emerald-100 text-emerald-800 font-mono">
                DGRH · STATUT DE LA FONCTION PUBLIQUE DU NIGER
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-100 text-blue-800">
                PROMOTIONS AU GRAND CHOIX / CHOIX / ANCIENNETÉ
              </span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2.5">
              <TrendingUp className="w-7 h-7 text-emerald-700" />
              Gestion de Carrière & Avancement d'Échelon
            </h1>
            <p className="text-xs text-slate-600 mt-1 max-w-3xl">
              Automatisation du suivi des avancements d'échelon (1 à 12), barème combinant ancienneté, notations annuelles et bonifications de zones isolées, avec alertes proactives pour les commissions administratives paritaires (CAP).
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={() => setActiveTab('SIMULATEUR')}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-white shadow-sm flex items-center gap-2 cursor-pointer transition-all hover:opacity-90"
              style={{ backgroundColor: theme.colors.accentPrimary }}
            >
              <Calculator className="w-4 h-4" />
              <span>Simulateur de Points</span>
            </button>
          </div>
        </div>

        {/* Chiffres clés */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-100">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[11px] font-medium text-slate-600 block">Enseignants Suivis</span>
            <div className="text-xl font-black text-slate-900 mt-0.5">{enseignants.length} Enseignants</div>
            <span className="text-[10px] text-slate-500">8 Régions & déconcentrés</span>
          </div>

          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
            <span className="text-[11px] font-medium text-emerald-800 block">Promotions Éligibles</span>
            <div className="text-xl font-black text-emerald-900 mt-0.5">
              {enseignants.filter(e => e.estEligiblePromotion).length} Candidats
            </div>
            <span className="text-[10px] text-emerald-700 font-semibold">Inscrits au tableau 2026</span>
          </div>

          <div className="p-3 rounded-xl bg-blue-50 border border-blue-200">
            <span className="text-[11px] font-medium text-blue-800 block">Au Grand Choix</span>
            <div className="text-xl font-black text-blue-900 mt-0.5">
              {enseignants.filter(e => e.rythmeAvancement === 'GRAND_CHOIX').length} Dossiers
            </div>
            <span className="text-[10px] text-blue-700">Délai accéléré 2 ans</span>
          </div>

          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
            <span className="text-[11px] font-medium text-amber-800 block">Bonifications Zones Réf.</span>
            <div className="text-xl font-black text-amber-900 mt-0.5">
              {enseignants.filter(e => e.zoneDifficile).length} Bénéficiaires
            </div>
            <span className="text-[10px] text-amber-700">+6 pts prime d'isolement</span>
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
          onClick={() => setActiveTab('TABLEAU_AVANCEMENTS')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'TABLEAU_AVANCEMENTS'
              ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>1. Tableau des Avancements ({enseignantsFiltres.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('SIMULATEUR')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'SIMULATEUR'
              ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Calculator className="w-4 h-4 text-emerald-700" />
          <span>2. Simulateur de Points & Échelon</span>
        </button>

        <button
          onClick={() => setActiveTab('PROMOTIONS_ELIGIBLES')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'PROMOTIONS_ELIGIBLES'
              ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Bell className="w-4 h-4 text-amber-600" />
          <span>3. Alertes & Promotions Éligibles</span>
          <span className="px-1.5 py-0.2 rounded text-[10px] bg-amber-100 text-amber-800 font-bold">
            {enseignants.filter(e => e.estEligiblePromotion).length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('BAREME_FP')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'BAREME_FP'
              ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>4. Barème Officiel Fonction Publique</span>
        </button>
      </div>

      {/* --- ONGLET 1: TABLEAU DES AVANCEMENTS --- */}
      {activeTab === 'TABLEAU_AVANCEMENTS' && (
        <div className="space-y-4">
          {/* Filtres */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Rechercher par nom, matricule ou école..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden"
              />
            </div>

            <div>
              <select
                value={selectedCorps}
                onChange={(e) => setSelectedCorps(e.target.value)}
                className="w-full p-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden"
              >
                <option value="TOUS">Tous les Corps</option>
                <option value="INSTITUTEUR_ADJOINT">Instituteurs Adjoints</option>
                <option value="INSTITUTEUR">Instituteurs Titulaires</option>
                <option value="PROFESSEUR_CEG">Professeurs de CEG</option>
                <option value="PROFESSEUR_LYCEE">Professeurs de Lycée</option>
              </select>
            </div>

            <div>
              <select
                value={filterRegion}
                onChange={(e) => setFilterRegion(e.target.value)}
                className="w-full p-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden"
              >
                <option value="TOUTES">Toutes les Régions</option>
                <option value="Niamey">Niamey</option>
                <option value="Tillabéri">Tillabéri</option>
                <option value="Tahoua">Tahoua</option>
                <option value="Maradi">Maradi</option>
                <option value="Zinder">Zinder</option>
                <option value="Diffa">Diffa</option>
                <option value="Agadez">Agadez</option>
                <option value="Dosso">Dosso</option>
              </select>
            </div>
          </div>

          {/* Grille */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="p-3">Agent</th>
                    <th className="p-3">Corps & Poste</th>
                    <th className="p-3">Échelon Actuel</th>
                    <th className="p-3">Ancienneté</th>
                    <th className="p-3">Notes (Adm / Péd)</th>
                    <th className="p-3">Points Barème</th>
                    <th className="p-3">Statut Éligibilité</th>
                    <th className="p-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {enseignantsFiltres.map((ens) => (
                    <tr key={ens.id} className="hover:bg-slate-50">
                      <td className="p-3">
                        <div className="font-bold text-slate-900">{ens.nom} {ens.prenom}</div>
                        <span className="font-mono text-[10px] text-slate-500">{ens.matricule}</span>
                      </td>
                      <td className="p-3">
                        <div className="font-semibold text-slate-800">{ens.corps.replace(/_/g, ' ')}</div>
                        <span className="text-[11px] text-slate-500">{ens.etablissement} ({ens.region})</span>
                      </td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded-md font-bold bg-slate-100 text-slate-800">
                          Échelon {ens.echelonActuel} (Ind. {ens.indiceActuel})
                        </span>
                        <div className="text-[10px] text-slate-500 mt-0.5">{ens.salaireBaseFcfa.toLocaleString()} FCFA</div>
                      </td>
                      <td className="p-3 font-semibold text-slate-700">
                        {ens.ancienneteEchelonAnnees} ans
                        {ens.zoneDifficile && (
                          <span className="ml-1 text-[10px] text-amber-700 font-bold bg-amber-50 px-1 rounded">Zone Réf.</span>
                        )}
                      </td>
                      <td className="p-3 text-slate-700">
                        <div>Adm : <strong>{ens.noteAdministrative}/20</strong></div>
                        <div>Péd : <strong>{ens.notePedagogique}/20</strong></div>
                      </td>
                      <td className="p-3">
                        <div className="font-black text-emerald-800">{ens.pointsTotal} pts</div>
                        <span className="text-[10px] text-slate-500">{ens.rythmeAvancement}</span>
                      </td>
                      <td className="p-3">
                        {ens.estEligiblePromotion ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            Éligible (Éch. {ens.echelonActuel + 1})
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
                            <Clock className="w-3 h-3 text-slate-400" />
                            En attente de délai
                          </span>
                        )}
                      </td>
                      <td className="p-3 text-right">
                        {ens.estEligiblePromotion && (
                          <button
                            onClick={() => handleGenererArretePromotion(ens)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] cursor-pointer"
                          >
                            Arrêté d'Avancement
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* --- ONGLET 2: SIMULATEUR DE POINTS & ÉCHELON --- */}
      {activeTab === 'SIMULATEUR' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Calculator className="w-4 h-4 text-emerald-700" />
              Simulateur Officiel de Points de Carrière (DGRH Niger)
            </h3>
            <p className="text-xs text-slate-600">
              Ajustez les paramètres pour calculer le total de points et simuler la date de passage d'échelon.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Corps de Rattachement</label>
                <select
                  value={simulCorps}
                  onChange={(e) => setSimulCorps(e.target.value as any)}
                  className="w-full p-2 border border-slate-200 rounded-lg"
                >
                  <option value="INSTITUTEUR_ADJOINT">Instituteur Adjoint (Cadre C)</option>
                  <option value="INSTITUTEUR">Instituteur Titulaire (Cadre B)</option>
                  <option value="PROFESSEUR_CEG">Professeur de CEG (Cadre A2)</option>
                  <option value="PROFESSEUR_LYCEE">Professeur de Lycée (Cadre A1)</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Échelon Actuel</label>
                <select
                  value={simulEchelon}
                  onChange={(e) => setSimulEchelon(Number(e.target.value))}
                  className="w-full p-2 border border-slate-200 rounded-lg"
                >
                  {[1,2,3,4,5,6,7,8,9,10,11].map(n => (
                    <option key={n} value={n}>Échelon {n}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Ancienneté dans l'échelon : <strong>{simulAnneesEchelon} ans</strong>
                </label>
                <input
                  type="range"
                  min="0.5"
                  max="5.0"
                  step="0.1"
                  value={simulAnneesEchelon}
                  onChange={(e) => setSimulAnneesEchelon(Number(e.target.value))}
                  className="w-full accent-emerald-600"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Note Administrative Annuelle : <strong>{simulNoteAdmin}/20</strong>
                </label>
                <input
                  type="range"
                  min="10"
                  max="20"
                  step="0.5"
                  value={simulNoteAdmin}
                  onChange={(e) => setSimulNoteAdmin(Number(e.target.value))}
                  className="w-full accent-emerald-600"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Note Pédagogique d'Inspection : <strong>{simulNotePedag}/20</strong>
                </label>
                <input
                  type="range"
                  min="10"
                  max="20"
                  step="0.5"
                  value={simulNotePedag}
                  onChange={(e) => setSimulNotePedag(Number(e.target.value))}
                  className="w-full accent-emerald-600"
                />
              </div>

              <div className="flex items-center gap-2 pt-5">
                <input
                  type="checkbox"
                  id="zoneEnclaveeCheck"
                  checked={simulZoneEnclavee}
                  onChange={(e) => setSimulZoneEnclavee(e.target.checked)}
                  className="w-4 h-4 text-emerald-600 rounded"
                />
                <label htmlFor="zoneEnclaveeCheck" className="font-bold text-slate-800 cursor-pointer">
                  Affectation en Zone Rurale / Enclavée (+6 pts bonification)
                </label>
              </div>
            </div>
          </div>

          {/* Résultat simulation */}
          <div className="bg-gradient-to-br from-emerald-950 via-slate-900 to-emerald-900 rounded-xl p-6 text-white border border-emerald-800 shadow-md flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                Résultat Prévisionnel de la Simulation
              </span>
              <div className="text-3xl font-black text-white mt-1">
                {calculSimulation.totalPts} <span className="text-sm font-normal text-emerald-300">points</span>
              </div>
              <p className="text-xs text-emerald-100/80">
                Rythme d'avancement : <strong className="text-emerald-300">{calculSimulation.rythme}</strong> (délai de {calculSimulation.delaiRequisAnnees} ans requis).
              </p>
            </div>

            <div className="space-y-2 pt-3 border-t border-white/10 text-xs">
              <div className="flex justify-between">
                <span className="text-emerald-200/70">Échelon Visié :</span>
                <strong className="text-white">Échelon {calculSimulation.prochainEchelon}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-emerald-200/70">Gain Indiciaire :</span>
                <strong className="text-emerald-300">+{calculSimulation.gainIndice} points d'indice</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-emerald-200/70">Gain Brut Mensuel :</span>
                <strong className="text-white">+{calculSimulation.gainMensuelEstimeFcfa.toLocaleString()} FCFA</strong>
              </div>
              <div className="flex justify-between pt-1">
                <span className="text-emerald-200/70">Statut d'inscription :</span>
                <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                  calculSimulation.estEligible ? 'bg-emerald-500/30 text-emerald-300' : 'bg-amber-500/30 text-amber-300'
                }`}>
                  {calculSimulation.estEligible ? 'Éligible Immédiat' : 'En cours d\'ancienneté'}
                </span>
              </div>
            </div>

            <button
              onClick={() => showToast('Simulation enregistrée dans le dossier individuel de l\'agent.')}
              className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-xl text-xs transition cursor-pointer"
            >
              Sauvegarder la Simulation
            </button>
          </div>
        </div>
      )}

      {/* --- ONGLET 3: PROMOTIONS ÉLIGIBLES & ALERTES --- */}
      {activeTab === 'PROMOTIONS_ELIGIBLES' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Bell className="w-4 h-4 text-amber-600" />
                Liste Proactive des Agents Éligibles pour la Commission Paritaire 2026
              </h3>
              <p className="text-xs text-slate-500">Génération automatique des avis préalables d'avancement</p>
            </div>
            <button
              onClick={() => showToast('Notifications SMS envoyées aux directeurs d\'écoles concernés.')}
              className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs cursor-pointer"
            >
              Notifier les Établissements
            </button>
          </div>

          <div className="space-y-3">
            {enseignants.filter(e => e.estEligiblePromotion).map((e) => (
              <div key={e.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-slate-900">{e.nom} {e.prenom} ({e.matricule})</div>
                  <div className="text-slate-600">{e.corps.replace(/_/g, ' ')} · {e.etablissement} ({e.region})</div>
                  <div className="text-emerald-800 font-semibold mt-0.5">
                    Échelon actuel {e.echelonActuel} ➔ Passage à l'Échelon {e.echelonActuel + 1} ({e.rythmeAvancement})
                  </div>
                </div>

                <button
                  onClick={() => handleGenererArretePromotion(e)}
                  className="px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs cursor-pointer shadow-xs"
                >
                  Valider la Promotion
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- ONGLET 4: BARÈME OFFICIEL FP NIGER --- */}
      {activeTab === 'BAREME_FP' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Award className="w-4 h-4 text-emerald-700" />
            Règles Réglementaires d'Avancement d'Échelon (Décret N° 2021-349/PRN)
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2">
              <span className="font-bold text-emerald-900 block text-sm">1. Grand Choix (≥ 80 pts)</span>
              <p className="text-emerald-800">
                Réservé aux 20% des enseignants les mieux notés avec assiduité exemplaire. Délai réduit à <strong>2 ans</strong> par échelon.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 space-y-2">
              <span className="font-bold text-blue-900 block text-sm">2. Choix (70 à 79 pts)</span>
              <p className="text-blue-800">
                Attribué aux enseignants ayant de bonnes notations et une participation active aux cellules pédagogiques. Délai de <strong>2,5 ans</strong>.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="font-bold text-slate-900 block text-sm">3. Ancienneté (&lt; 70 pts)</span>
              <p className="text-slate-700">
                Avancement automatique par la durée maximale de service sans condition de note exceptionnelle. Délai de <strong>3,5 ans</strong>.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
