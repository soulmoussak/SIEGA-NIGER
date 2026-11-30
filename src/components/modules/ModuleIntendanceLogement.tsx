// Module Intendance RH, Logements de Fonction & Primes de Zone - SIGEA Niger
// Gestion des attributions de logements administratifs et indemnités de sujétion
// Calculateur de primes de pénibilité selon les indices d'isolement et de ruralité

import React, { useState, useMemo } from 'react';
import {
  Home,
  DollarSign,
  Calculator,
  Building2,
  Users,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Search,
  Filter,
  MapPin,
  Sparkles,
  Download,
  Printer,
  ChevronRight,
  ShieldCheck,
  FileText,
  Key,
  Compass,
  Zap,
  Droplets,
  PlusCircle
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import { ModuleInterconnectionBar } from '../common/ModuleInterconnectionBar';
import { ActiveModuleId } from '../layout/Sidebar';
import { MinisterialPdfSecurityService } from '../../services/ministerialPdfSecurityService';

export interface LogementFonction {
  id: string;
  codeLogement: string;
  typeLogement: 'VILLA_DIRECTION' | 'LOGEMENT_ASTREINTE_MAITRE' | 'STUDIO_CELIBATAIRE' | 'PAVILLON_INTERNAT';
  etablissement: string;
  region: string;
  departement: string;
  commune: string;
  etatGeneral: 'BON_ETAT' | 'REFECTION_MINEURE' | 'REFECTION_URGENTE';
  statut: 'OCCUPE' | 'DISPONIBLE' | 'ATTRIBUE_EN_ATTENTE' | 'TRAVAUX';
  occupantActuel?: {
    matricule: string;
    nomComplet: string;
    fonction: string;
    dateEntree: string;
  };
  loyerRetenuFcfa: number;
  eauElectricite: {
    eauCouranteOuForage: boolean;
    solaireOuNigelec: boolean;
  };
}

export interface PrimePenibiliteZone {
  region: string;
  departement: string;
  zoneType: 'SAHARIENNE_ISOLEE' | 'RURALE_ENCLAVEE' | 'ZONE_FLEUVE' | 'URBAINE';
  distanceChefLieuKm: number;
  indicePenibilite: number; // 1 à 5
  montantPrimeMensuelleFcfa: number;
}

interface ModuleIntendanceLogementProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
  onNavigateToModule?: (moduleId: ActiveModuleId, subModuleId?: string) => void;
}

export const ModuleIntendanceLogement: React.FC<ModuleIntendanceLogementProps> = ({
  currentUser,
  activeSubModule,
  onNavigateToModule
}) => {
  const { theme } = useSahelianTheme();

  const [activeTab, setActiveTab] = useState<'PARC_LOGEMENTS' | 'CALCULATEUR_PRIMES' | 'ATTRIBUTIONS' | 'BAREME_ZONES'>('PARC_LOGEMENTS');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRegion, setFilterRegion] = useState<string>('TOUTES');
  const [filterStatut, setFilterStatut] = useState<string>('TOUS');

  // Paramètres du calculateur interactif de pénibilité
  const [calcDistanceKm, setCalcDistanceKm] = useState<number>(45);
  const [calcTypeZone, setCalcTypeZone] = useState<'SAHARIENNE_ISOLEE' | 'RURALE_ENCLAVEE' | 'ZONE_FLEUVE' | 'URBAINE'>('RURALE_ENCLAVEE');
  const [calcAccesEau, setCalcAccesEau] = useState<boolean>(false);
  const [calcAccesElectricite, setCalcAccesElectricite] = useState<boolean>(false);
  const [calcIndiceCorps, setCalcIndiceCorps] = useState<number>(450); // Indice FP

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Synchronisation sous-menus
  React.useEffect(() => {
    if (activeSubModule === 'log_simulateur') setActiveTab('CALCULATEUR_PRIMES');
    else if (activeSubModule === 'log_attributions') setActiveTab('ATTRIBUTIONS');
    else if (activeSubModule === 'log_bareme') setActiveTab('BAREME_ZONES');
    else if (activeSubModule === 'log_parc') setActiveTab('PARC_LOGEMENTS');
  }, [activeSubModule]);

  // Parc de logements
  const [logements, setLogements] = useState<LogementFonction[]>([
    {
      id: 'LOG-01',
      codeLogement: 'LOG-TIL-SAK-01',
      typeLogement: 'VILLA_DIRECTION',
      etablissement: 'École Primaire Sakoïra',
      region: 'Tillabéri',
      departement: 'Tillabéri',
      commune: 'Tillabéri',
      etatGeneral: 'BON_ETAT',
      statut: 'OCCUPE',
      occupantActuel: {
        matricule: 'ENS-NER-4821',
        nomComplet: 'M. Oumarou Abdoulaye',
        fonction: 'Directeur d’École Primaire',
        dateEntree: '01/10/2023'
      },
      loyerRetenuFcfa: 0, // Logement de fonction gracieux pour direction
      eauElectricite: {
        eauCouranteOuForage: true,
        solaireOuNigelec: true
      }
    },
    {
      id: 'LOG-02',
      codeLogement: 'LOG-AGA-BIL-02',
      typeLogement: 'LOGEMENT_ASTREINTE_MAITRE',
      etablissement: 'École Primaire Dirkou Oasis',
      region: 'Agadez',
      departement: 'Bilma',
      commune: 'Dirkou',
      etatGeneral: 'REFECTION_MINEURE',
      statut: 'OCCUPE',
      occupantActuel: {
        matricule: 'ENS-NER-9104',
        nomComplet: 'M. Ibrahim Kountché',
        fonction: 'Instituteur Titulaire',
        dateEntree: '15/10/2024'
      },
      loyerRetenuFcfa: 0,
      eauElectricite: {
        eauCouranteOuForage: true,
        solaireOuNigelec: true
      }
    },
    {
      id: 'LOG-03',
      codeLogement: 'LOG-MAR-MAD-03',
      typeLogement: 'LOGEMENT_ASTREINTE_MAITRE',
      etablissement: 'CEG Dan Issa',
      region: 'Maradi',
      departement: 'Madarounfa',
      commune: 'Madarounfa',
      etatGeneral: 'BON_ETAT',
      statut: 'DISPONIBLE',
      loyerRetenuFcfa: 15000,
      eauElectricite: {
        eauCouranteOuForage: true,
        solaireOuNigelec: false
      }
    }
  ]);

  // Calculateur de prime de zone & pénibilité
  const primeCalculee = useMemo(() => {
    let indiceBase = 1;
    let primeBaseFcfa = 25000;

    if (calcTypeZone === 'SAHARIENNE_ISOLEE') {
      indiceBase = 5;
      primeBaseFcfa = 65000;
    } else if (calcTypeZone === 'RURALE_ENCLAVEE') {
      indiceBase = 3;
      primeBaseFcfa = 45000;
    } else if (calcTypeZone === 'ZONE_FLEUVE') {
      indiceBase = 2;
      primeBaseFcfa = 35000;
    } else {
      indiceBase = 1;
      primeBaseFcfa = 15000;
    }

    // Majoration distance (> 30 km : +10 000 FCFA, > 60 km : +20 000 FCFA)
    const majorationKm = calcDistanceKm > 60 ? 20000 : calcDistanceKm > 30 ? 10000 : 0;
    // Majoration absence de commodités essentielles
    const majorationEau = !calcAccesEau ? 8000 : 0;
    const majorationElec = !calcAccesElectricite ? 7000 : 0;

    const primeTotaleMensuelle = primeBaseFcfa + majorationKm + majorationEau + majorationElec;

    return {
      indiceBase,
      primeBaseFcfa,
      majorationKm,
      majorationEau,
      majorationElec,
      primeTotaleMensuelle
    };
  }, [calcDistanceKm, calcTypeZone, calcAccesEau, calcAccesElectricite]);

  // Export décision d'attribution logement
  const handleExportDecisionAttribution = async (log: LogementFonction) => {
    await MinisterialPdfSecurityService.generateSecurePdf({
      titre: 'DÉCISION D’ATTRIBUTION DE LOGEMENT ADMINISTRATIF DE FONCTION',
      referenceActe: `DEC-LOG-${log.codeLogement}-${new Date().getFullYear()}`,
      signataireNom: currentUser.prenom + ' ' + currentUser.nom,
      signataireTitre: `${currentUser.roleLibelle} · Ministère de l'Éducation Nationale`,
      dateEmission: new Date().toISOString().split('T')[0],
      classificationNiveau: 'OFFICIEL_CABINET',
      entiteEmettrice: 'Direction des Ressources Financières et du Matériel (DRFM) / Intendance',
      resumeContenu: `Attribution officielle du logement ${log.codeLogement} (${log.typeLogement}) à l'agent ${log.occupantActuel?.nomComplet || 'Bénéficiaire désigné'}, affecté à ${log.etablissement} (${log.region}). État des lieux républicain annexé.`,
      donneesTableau: {
        colonnes: ['Code Logement', 'Établissement', 'Commune', 'Occupant', 'Statut Loyer'],
        lignes: [
          [log.codeLogement, log.etablissement, log.commune, log.occupantActuel?.nomComplet || 'En cours', log.loyerRetenuFcfa === 0 ? 'Gracieux (Fonction)' : `${log.loyerRetenuFcfa} FCFA`]
        ]
      }
    });
    showToast(`Décision d'attribution du logement ${log.codeLogement} générée !`);
  };

  return (
    <div className="space-y-6">
      {/* Barre d'interconnexion */}
      <ModuleInterconnectionBar
        currentModuleId="LOGISTIQUE"
        currentUser={currentUser}
        onNavigateToModule={onNavigateToModule}
        activeSubMenuLabel="Intendance RH, Logements de Fonction & Primes de Pénibilité"
      />

      {/* En-tête */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-amber-100 text-amber-800 font-mono">
                DRFM / DGRH · GOUVERNANCE DU PATRIMOINE & INDEMNITÉS
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-800">
                ATTRACTIVITÉ DU MILIEU RURAL & ENCLAVÉ
              </span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2.5">
              <Home className="w-7 h-7 text-amber-600" />
              Intendance RH, Logement & Primes de Zone
            </h1>
            <p className="text-xs text-slate-600 mt-1 max-w-3xl">
              Gestion du parc immobilier administratif de l'éducation (logements d'astreinte maîtres et villas directoriales) et calcul automatique des indemnités de sujétion pour les enseignants servant en zones isolées.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={() => setActiveTab('CALCULATEUR_PRIMES')}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-white shadow-sm flex items-center gap-2 cursor-pointer transition-all hover:opacity-90"
              style={{ backgroundColor: theme.colors.accentPrimary }}
            >
              <Calculator className="w-4 h-4" />
              <span>Calculateur de Primes de Pénibilité</span>
            </button>
          </div>
        </div>

        {/* Chiffres clés */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-100">
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
            <span className="text-[11px] font-medium text-amber-800 block">Logements Recensés</span>
            <div className="text-xl font-black text-amber-900 mt-0.5">{logements.length} Unités</div>
            <span className="text-[10px] text-amber-700">Parc ministériel national</span>
          </div>

          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
            <span className="text-[11px] font-medium text-emerald-800 block">Taux d'Occupation</span>
            <div className="text-xl font-black text-emerald-900 mt-0.5">
              {Math.round((logements.filter(l => l.statut === 'OCCUPE').length / logements.length) * 100)}%
            </div>
            <span className="text-[10px] text-emerald-700">Affectés aux enseignants</span>
          </div>

          <div className="p-3 rounded-xl bg-blue-50 border border-blue-200">
            <span className="text-[11px] font-medium text-blue-800 block">Prime Moyenne Zone</span>
            <div className="text-xl font-black text-blue-900 mt-0.5">52 000 FCFA/mois</div>
            <span className="text-[10px] text-blue-700">Sujétion d'isolement</span>
          </div>

          <div className="p-3 rounded-xl bg-purple-50 border border-purple-200">
            <span className="text-[11px] font-medium text-purple-800 block">Disponibles Rentrée</span>
            <div className="text-xl font-black text-purple-900 mt-0.5">
              {logements.filter(l => l.statut === 'DISPONIBLE').length} Logements
            </div>
            <span className="text-[10px] text-purple-700">Prêts pour attribution</span>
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
          onClick={() => setActiveTab('PARC_LOGEMENTS')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'PARC_LOGEMENTS'
              ? 'border-amber-600 text-amber-700 bg-amber-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Home className="w-4 h-4" />
          <span>1. Parc des Logements ({logements.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('CALCULATEUR_PRIMES')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'CALCULATEUR_PRIMES'
              ? 'border-amber-600 text-amber-700 bg-amber-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Calculator className="w-4 h-4 text-amber-700" />
          <span>2. Calculateur d'Indemnités de Zone</span>
        </button>

        <button
          onClick={() => setActiveTab('ATTRIBUTIONS')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'ATTRIBUTIONS'
              ? 'border-amber-600 text-amber-700 bg-amber-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Key className="w-4 h-4 text-emerald-700" />
          <span>3. Demandes & Attributions Officielles</span>
        </button>

        <button
          onClick={() => setActiveTab('BAREME_ZONES')}
          className={`px-4 py-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'BAREME_ZONES'
              ? 'border-amber-600 text-amber-700 bg-amber-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Compass className="w-4 h-4" />
          <span>4. Barème Réglementaire des Zones FP</span>
        </button>
      </div>

      {/* --- ONGLET 1: PARC DES LOGEMENTS --- */}
      {activeTab === 'PARC_LOGEMENTS' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {logements.map((log) => (
              <div
                key={log.id}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:border-amber-400 transition-all flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-slate-500">{log.codeLogement}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      log.statut === 'OCCUPE' ? 'bg-emerald-100 text-emerald-800' :
                      log.statut === 'DISPONIBLE' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {log.statut}
                    </span>
                  </div>

                  <h3 className="text-xs font-bold text-slate-900 leading-tight">
                    {log.typeLogement.replace(/_/g, ' ')}
                  </h3>

                  <div className="text-[11px] text-slate-600 space-y-0.5">
                    <div>Établissement : <strong className="text-slate-800">{log.etablissement}</strong></div>
                    <div>Localisation : {log.commune} ({log.region})</div>
                    <div>État : <span className="font-semibold text-emerald-700">{log.etatGeneral.replace(/_/g, ' ')}</span></div>
                  </div>

                  {log.occupantActuel ? (
                    <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px]">
                      <span className="font-bold text-slate-800 block">Occupant actuel :</span>
                      <div>{log.occupantActuel.nomComplet} ({log.occupantActuel.matricule})</div>
                      <div className="text-[10px] text-slate-500">{log.occupantActuel.fonction} · Depuis le {log.occupantActuel.dateEntree}</div>
                    </div>
                  ) : (
                    <div className="p-2.5 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 text-[11px] font-medium">
                      Logement vacant disponible pour la rentrée.
                    </div>
                  )}

                  <div className="flex items-center gap-3 text-[11px] text-slate-600 pt-1">
                    <span className="flex items-center gap-1">
                      <Droplets className="w-3.5 h-3.5 text-blue-600" />
                      {log.eauElectricite.eauCouranteOuForage ? 'Point d\'eau OK' : 'Pas d\'eau'}
                    </span>
                    <span className="flex items-center gap-1">
                      <Zap className="w-3.5 h-3.5 text-amber-600" />
                      {log.eauElectricite.solaireOuNigelec ? 'Électrifié' : 'Non raccordé'}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <button
                    onClick={() => handleExportDecisionAttribution(log)}
                    className="text-amber-800 font-bold hover:text-amber-900 flex items-center gap-1 cursor-pointer"
                  >
                    <span>Fiche Attribution</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- ONGLET 2: CALCULATEUR D'INDEMNITÉS DE ZONE --- */}
      {activeTab === 'CALCULATEUR_PRIMES' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Calculator className="w-4 h-4 text-amber-700" />
              Calculateur Officiel d'Indemnités de Sujétion et Zone Éloignée
            </h3>
            <p className="text-xs text-slate-600">
              Barème officiel du statut général de la fonction publique pour valoriser les affectations en zones d'accès restreint.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Typologie de la Zone d'Affectation</label>
                <select
                  value={calcTypeZone}
                  onChange={(e) => setCalcTypeZone(e.target.value as any)}
                  className="w-full p-2 border border-slate-200 rounded-lg font-bold"
                >
                  <option value="SAHARIENNE_ISOLEE">Zone Saharienne Isolée (Bilma, Dirkou, Ingall, Arlit)</option>
                  <option value="RURALE_ENCLAVEE">Zone Rurale Enclavée (Tillabéri nord, Maradi rural, Diffa)</option>
                  <option value="ZONE_FLEUVE">Zone du Fleuve & Îles (Ayorou, Say, Gaya)</option>
                  <option value="URBAINE">Zone Urbaine / Chef-Lieu Régional</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Éloignement du Chef-Lieu : <strong>{calcDistanceKm} km</strong>
                </label>
                <input
                  type="range"
                  min="5"
                  max="150"
                  step="5"
                  value={calcDistanceKm}
                  onChange={(e) => setCalcDistanceKm(Number(e.target.value))}
                  className="w-full accent-amber-600"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="accesEauCheck"
                  checked={calcAccesEau}
                  onChange={(e) => setCalcAccesEau(e.target.checked)}
                  className="w-4 h-4 text-amber-600 rounded"
                />
                <label htmlFor="accesEauCheck" className="font-bold text-slate-800 cursor-pointer">
                  Accès à l'Eau Potable sur le Poste (sinon majoration +8 000 F)
                </label>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="accesElecCheck"
                  checked={calcAccesElectricite}
                  onChange={(e) => setCalcAccesElectricite(e.target.checked)}
                  className="w-4 h-4 text-amber-600 rounded"
                />
                <label htmlFor="accesElecCheck" className="font-bold text-slate-800 cursor-pointer">
                  Accès au Réseau Électrique / Solaire (sinon majoration +7 000 F)
                </label>
              </div>
            </div>
          </div>

          {/* Résultat calcul prime */}
          <div className="bg-gradient-to-br from-amber-950 via-slate-900 to-amber-900 rounded-xl p-6 text-white border border-amber-800 shadow-md flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-400/30">
                Indemnité Mensuelle Totale Calculée
              </span>
              <div className="text-3xl font-black text-white mt-1">
                {primeCalculee.primeTotaleMensuelle.toLocaleString()} <span className="text-sm font-normal text-amber-300">FCFA / mois</span>
              </div>
              <p className="text-xs text-amber-100/80">
                Indice de pénibilité attribué : <strong className="text-amber-300">Niveau {primeCalculee.indiceBase} / 5</strong>
              </p>
            </div>

            <div className="space-y-2 pt-3 border-t border-white/10 text-xs">
              <div className="flex justify-between">
                <span className="text-amber-200/70">Prime de Base Zone :</span>
                <strong className="text-white">{primeCalculee.primeBaseFcfa.toLocaleString()} FCFA</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-amber-200/70">Majoration Éloignement ({calcDistanceKm} km) :</span>
                <strong className="text-white">+{primeCalculee.majorationKm.toLocaleString()} FCFA</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-amber-200/70">Sujétion Eau & Énergie :</span>
                <strong className="text-white">+{(primeCalculee.majorationEau + primeCalculee.majorationElec).toLocaleString()} FCFA</strong>
              </div>
            </div>

            <button
              onClick={() => showToast('Indemnité de sujétion rattachée à la fiche de poste de l’agent.')}
              className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-xs transition cursor-pointer"
            >
              Imputer au Bulletin de Solde
            </button>
          </div>
        </div>
      )}

      {/* --- ONGLET 3: DEMANDES & ATTRIBUTIONS --- */}
      {activeTab === 'ATTRIBUTIONS' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Key className="w-4 h-4 text-emerald-700" />
                Registre des Attributions Officielles de Logements de Fonction
              </h3>
              <p className="text-xs text-slate-500">Validation par la commission régionale d'intendance (DREN)</p>
            </div>
          </div>

          <div className="space-y-3">
            {logements.map((l) => (
              <div key={l.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between text-xs">
                <div>
                  <span className="font-mono font-bold text-slate-500">{l.codeLogement}</span>
                  <h4 className="font-bold text-slate-900">{l.typeLogement.replace(/_/g, ' ')}</h4>
                  <div className="text-slate-600">{l.etablissement} ({l.commune})</div>
                  <div className="text-emerald-800 font-semibold mt-0.5">
                    Occupant : {l.occupantActuel?.nomComplet || 'En attente d’attribution'}
                  </div>
                </div>

                <button
                  onClick={() => handleExportDecisionAttribution(l)}
                  className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs cursor-pointer"
                >
                  Télécharger Arrêté
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- ONGLET 4: BARÈME DES ZONES FP --- */}
      {activeTab === 'BAREME_ZONES' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Compass className="w-4 h-4 text-amber-700" />
            Classification Officielle des Zones d'Affectation au Niger
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-1">
              <span className="font-bold text-amber-900 block text-sm">Zone 1 : Saharienne Isolée</span>
              <p className="text-amber-800">
                Bilma, Dirkou, Fachi, Séguédine, Ingall. Prime maximale de 65 000 FCFA + prise en charge du fret de déménagement.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 space-y-1">
              <span className="font-bold text-blue-900 block text-sm">Zone 2 : Rurale Enclavée</span>
              <p className="text-blue-800">
                Zones distantes de plus de 40 km d'une route bitumée à Tillabéri, Tahoua, Maradi et Zinder. Prime de 45 000 FCFA.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1">
              <span className="font-bold text-emerald-900 block text-sm">Zone 3 : Zone du Fleuve</span>
              <p className="text-emerald-800">
                Communes insulaires du fleuve Niger (Ayorou, Say, Gaya). Indemnité de pirogue et vigilance inondation.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
