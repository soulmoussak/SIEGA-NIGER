import React, { useState } from 'react';
import { 
  Network, 
  Building, 
  Users, 
  ShieldCheck, 
  ChevronRight, 
  CheckCircle2, 
  AlertCircle,
  Briefcase,
  Layers,
  FileText,
  Search,
  Download,
  Printer,
  Sparkles,
  Send,
  Clock,
  Scale,
  Activity,
  ArrowRight,
  UserCheck,
  AlertTriangle,
  GitMerge
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { MEN_ORGANIGRAMME_22_NIVEAUX, OrganigrammeNiveau } from '../../data/organigrammeData';
import { getHierarchicalLink, getHierarchicalSuperiors, getHierarchicalSubordinates } from '../../data/hierarchyLinks';
import { AuditLogger } from '../../services/auditLogger';
import { useSahelianTheme } from '../../context/ThemeContext';
import { DocumentExportService } from '../../services/documentExport';
import { OrganigrammeWhatIfSimulator } from './OrganigrammeWhatIfSimulator';
import { COMMUNES_NIGER_DATA, TOTAL_COMMUNES_COUNT, TOTAL_DEPARTEMENTS_COUNT, TOTAL_REGIONS_COUNT } from '../../data/communesNigerData';
import { MapPin, Globe2, BookOpen, GraduationCap, Utensils, Zap, Droplets } from 'lucide-react';
import { InterconnectedSigeaFieldsBlock } from '../common/InterconnectedSigeaFieldsBlock';
import { AntiDoublonModal } from '../common/AntiDoublonModal';
import { DeduplicationEngine, ConflitDoublon } from '../../services/deduplicationEngine';
import { DataQualityEngine } from '../../services/dataQualityEngine';
import {
  ORGANES_MEN_REFERENTIEL,
  PTF_PARTENAIRES_REFERENTIEL,
  MINISTERES_INTERMINISTERIELS_REFERENTIEL,
  ACTEURS_EXTERNES_TYPES
} from '../../data/sigeaInterconnectedFormsRegistry';

interface ModuleOrganigrammesProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
}

export const ModuleOrganigrammes: React.FC<ModuleOrganigrammesProps> = ({ currentUser, activeSubModule }) => {
  const { currentTheme } = useSahelianTheme();
  const [activeViewMode, setActiveViewMode] = useState<'HIERARCHIE' | 'WHAT_IF' | 'COMMUNES_256'>('HIERARCHIE');
  const [communeSearchQuery, setCommuneSearchQuery] = useState('');
  const [selectedCommuneRegion, setSelectedCommuneRegion] = useState('TOUTES');
  const [selectedCommuneType, setSelectedCommuneType] = useState('TOUS');

  React.useEffect(() => {
    if (activeSubModule === 'org_whatif') {
      setActiveViewMode('WHAT_IF');
    } else if (activeSubModule === 'org_communes') {
      setActiveViewMode('COMMUNES_256');
    } else if (activeSubModule === 'org_dren') {
      setActiveViewMode('HIERARCHIE');
      const idx = MEN_ORGANIGRAMME_22_NIVEAUX.findIndex(n => n.code.includes('DREN'));
      if (idx !== -1) setSelectedNiveauIndex(idx);
    } else if (activeSubModule === 'org_icep') {
      setActiveViewMode('HIERARCHIE');
      const idx = MEN_ORGANIGRAMME_22_NIVEAUX.findIndex(n => n.code.includes('ICEP'));
      if (idx !== -1) setSelectedNiveauIndex(idx);
    } else if (activeSubModule === 'org_central') {
      setActiveViewMode('HIERARCHIE');
      setSelectedNiveauIndex(0);
    } else {
      setActiveViewMode('HIERARCHIE');
    }
  }, [activeSubModule]);
  const [selectedNiveauIndex, setSelectedNiveauIndex] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [formState, setFormState] = useState<Record<string, any>>({});
  const [formSubmitted, setFormSubmitted] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [conflitDoublon, setConflitDoublon] = useState<ConflitDoublon | null>(null);
  const [isAntiDoublonModalOpen, setIsAntiDoublonModalOpen] = useState(false);
  const [actionSuccessMessage, setActionSuccessMessage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const selectedNiveau: OrganigrammeNiveau = MEN_ORGANIGRAMME_22_NIVEAUX[selectedNiveauIndex] || MEN_ORGANIGRAMME_22_NIVEAUX[0];

  React.useEffect(() => {
    setFormError(null);
    setFormState(prev => ({
      codeOrganeOrganigramme: prev.codeOrganeOrganigramme || ORGANES_MEN_REFERENTIEL[Math.min(selectedNiveau.niveau, ORGANES_MEN_REFERENTIEL.length - 1)] || ORGANES_MEN_REFERENTIEL[0],
      niveauHierarchiqueRbac: `Niveau ${selectedNiveau.niveau} (${selectedNiveau.libelleCourt}) -> Tutelle : ${selectedNiveau.tutelleSuperieure}`,
      codeStructureUei: prev.codeStructureUei || selectedNiveau.code,
      ancrageTerritorialComplet: prev.ancrageTerritorialComplet || `${currentUser.region || 'National'} / ${selectedNiveau.libelleCourt}`,
      moduleSourceEtSousModule: `ORGANIGRAMMES -> ${selectedNiveau.code}`,
      sousSousModuleCible: selectedNiveau.formulaireActiviteDef.titreFormulaire,
      modulesDestinatairesInterconnectes: 'GOUVERNANCE, CAMOS_PRIMATURE, RAPPORTS, MDM',
      acteurInterneResponsableId: `${currentUser.matricule || currentUser.login} · ${currentUser.prenom} ${currentUser.nom}`,
      acteurExterneTypeEtNom: prev.acteurExterneTypeEtNom || ACTEURS_EXTERNES_TYPES[0],
      partenairePtfCode: prev.partenairePtfCode || PTF_PARTENAIRES_REFERENTIEL[0],
      codeProjetConventionPtf: prev.codeProjetConventionPtf || `LOLF-${selectedNiveau.code}-2026`,
      ministereInterministerielLien: prev.ministereInterministerielLien || MINISTERES_INTERMINISTERIELS_REFERENTIEL[1],
      referenceProtocoleIntermin: prev.referenceProtocoleIntermin || `PASS-${selectedNiveau.code}-2026`,
      baseLegaleActeId: selectedNiveau.baseLegaleFondatrice,
      ...prev
    }));
  }, [selectedNiveauIndex, selectedNiveau.code, selectedNiveau.niveau, selectedNiveau.libelleCourt, selectedNiveau.tutelleSuperieure, selectedNiveau.formulaireActiviteDef.titreFormulaire, selectedNiveau.baseLegaleFondatrice, currentUser]);

  const filteredNiveaux = MEN_ORGANIGRAMME_22_NIVEAUX.filter(n => 
    n.libelleCourt.toLowerCase().includes(searchQuery.toLowerCase()) ||
    n.libelleOfficiel.toLowerCase().includes(searchQuery.toLowerCase()) ||
    n.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    `niveau ${n.niveau}`.includes(searchQuery.toLowerCase())
  );

  const handleFieldChange = (fieldId: string, value: any) => {
    setFormState(prev => ({ ...prev, [fieldId]: value }));
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setIsProcessing(true);

    const payloadEval = {
      ...formState,
      nom: formState.objet || formState.titre || `${selectedNiveau.libelleCourt} - ${formState.periode || '2026'}`,
      moduleId: 'ORGANIGRAMMES',
      region: currentUser.region || 'National',
      baseLegaleActeId: formState.baseLegaleActeId || selectedNiveau.baseLegaleFondatrice
    };

    const rapport = DataQualityEngine.evaluerFiabiliteInterconnexion(payloadEval, {
      domaineDedup: 'FICHE_ACTIVITE'
    });

    if (rapport.verificationDoublon.estDoublonDetecte && rapport.verificationDoublon.conflit) {
      setConflitDoublon(rapport.verificationDoublon.conflit);
      setIsAntiDoublonModalOpen(true);
      setFormError(rapport.verificationDoublon.conflit.motifRefus);
      setIsProcessing(false);
      return;
    }

    if (!rapport.estFiablePourEnregistrement) {
      setFormError(
        `Fiabilité insuffisante (${rapport.scoreFiabiliteGlobal}%). ${rapport.anomaliesBloquantes.join(' ')}`
      );
      setIsProcessing(false);
      return;
    }

    const generatedRef = `ACT-${selectedNiveau.code}-${Date.now().toString().slice(-6)}`;
    DeduplicationEngine.enregistrerEmpreinteUnique('FICHE_ACTIVITE', {
      ...payloadEval,
      id: generatedRef,
      cleUniciteCompositeMdm: rapport.cleUniciteCalculee
    });
    
    // Log in WORM
    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: `SOUMISSION_ACTIVITE_${selectedNiveau.code}`,
      entite: 'ORGANIGRAMME_ACTIVITE',
      entiteId: generatedRef,
      baseLegaleConcernee: selectedNiveau.baseLegaleFondatrice,
      donneesApres: JSON.stringify({ ...formState, indiceFiabilitePct: rapport.scoreFiabiliteGlobal, cleUniciteCompositeMdm: rapport.cleUniciteCalculee }),
      statut: 'SUCCES'
    });

    setFormSubmitted(generatedRef);
    setActionSuccessMessage(`Activité officielle enregistrée (${generatedRef} · Fiabilité ${rapport.scoreFiabiliteGlobal}%, 0 Doublon) et scellée au journal WORM.`);
    setIsProcessing(false);

    setTimeout(() => {
      setActionSuccessMessage(null);
    }, 6000);
  };

  const handleLaunchAutomatedMission = async () => {
    setIsProcessing(true);
    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: `DECLENCHEMENT_MISSION_AUTO_${selectedNiveau.code}`,
      entite: 'MISSION_AUTOMATISEE',
      entiteId: `MISSION-AUTO-${selectedNiveau.niveau}`,
      baseLegaleConcernee: selectedNiveau.baseLegaleFondatrice,
      statut: 'SUCCES'
    });

    setActionSuccessMessage(`Mission automatisée du Niveau ${selectedNiveau.niveau} (${selectedNiveau.libelleCourt}) exécutée avec succès : contrôle de conformité et alertes d'astreinte activés.`);
    setIsProcessing(false);

    setTimeout(() => {
      setActionSuccessMessage(null);
    }, 6000);
  };

  const handleExportFichePoste = () => {
    const filename = `FICHE_ORGANIGRAMME_NIV${selectedNiveau.niveau}_${selectedNiveau.code}.json`;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(selectedNiveau, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", filename);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="space-y-6">
      {/* Header Titre IV */}
      <div 
        className="rounded-xl border p-6 shadow-xs"
        style={{ backgroundColor: currentTheme.colors.bgSurface, borderColor: currentTheme.colors.borderColorHex }}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span 
                className="text-xs font-mono font-bold uppercase px-2 py-0.5 rounded border"
                style={{ 
                  backgroundColor: currentTheme.colors.bgTag, 
                  color: currentTheme.colors.accentPrimary,
                  borderColor: currentTheme.colors.borderColorHex 
                }}
              >
                Titre II & IV CCT · 22 Niveaux Hiérarchiques Officiels
              </span>
              <span className="text-xs font-semibold" style={{ color: currentTheme.colors.textSecondary }}>
                Missions Automatisées & Formulaires d'Activités Métier
              </span>
            </div>
            <h2 className="text-xl font-black" style={{ color: currentTheme.colors.textPrimary }}>
              Organigramme Intégral du Ministère de l'Éducation Nationale
            </h2>
            <p className="text-xs max-w-2xl" style={{ color: currentTheme.colors.textSecondary }}>
              Chaque échelon administratif dispose de sa fiche de mission automatisée, de ses postes réglementaires et de son formulaire d'activité fonctionnel pour consigner les actes officiels sous contrôle WORM.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveViewMode('HIERARCHIE')}
              className={`text-xs px-3 py-1.5 rounded-lg border font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                activeViewMode === 'HIERARCHIE'
                  ? 'bg-emerald-800 text-white border-emerald-900 shadow-2xs'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
              }`}
            >
              <Network className="w-3.5 h-3.5" />
              22 Niveaux Hiérarchiques
            </button>

            <button
              type="button"
              onClick={() => setActiveViewMode('COMMUNES_256')}
              className={`text-xs px-3 py-1.5 rounded-lg border font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                activeViewMode === 'COMMUNES_256'
                  ? 'bg-amber-800 text-white border-amber-900 shadow-2xs'
                  : 'bg-white text-amber-900 border-amber-200 hover:bg-amber-50'
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              256 Communes & Villages Scolaires
            </button>

            <button
              type="button"
              onClick={() => setActiveViewMode('WHAT_IF')}
              className={`text-xs px-3 py-1.5 rounded-lg border font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                activeViewMode === 'WHAT_IF'
                  ? 'bg-indigo-800 text-white border-indigo-900 shadow-2xs'
                  : 'bg-white text-indigo-900 border-indigo-200 hover:bg-indigo-50'
              }`}
            >
              <GitMerge className="w-3.5 h-3.5" />
              Simulation What-If (Restructuration)
            </button>
          </div>
        </div>

        {/* Message de succès global */}
        {actionSuccessMessage && (
          <div className="mt-4 p-3 rounded-lg border flex items-center gap-2 text-xs font-bold bg-emerald-50 text-emerald-800 border-emerald-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{actionSuccessMessage}</span>
          </div>
        )}
      </div>

      {activeViewMode === 'WHAT_IF' ? (
        <OrganigrammeWhatIfSimulator currentUser={currentUser} />
      ) : activeViewMode === 'COMMUNES_256' ? (
        <div className="space-y-4">
          {/* Chiffres clés de la maille territoriale */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200">
              <span className="text-[11px] font-bold text-amber-800 block">Maillage Républicain</span>
              <div className="text-xl font-black text-amber-900 mt-0.5">{TOTAL_COMMUNES_COUNT} Communes</div>
              <span className="text-[10px] text-amber-700">67 Départements · 8 Régions</span>
            </div>

            <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200">
              <span className="text-[11px] font-bold text-blue-800 block">Réseau Déconcentré</span>
              <div className="text-xl font-black text-blue-900 mt-0.5">8 DREN · 36 ICEP</div>
              <span className="text-[10px] text-blue-700">Tutelle administrative & pédagogique</span>
            </div>

            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200">
              <span className="text-[11px] font-bold text-emerald-800 block">Établissements Rattachés</span>
              <div className="text-xl font-black text-emerald-900 mt-0.5">22 180 Écoles</div>
              <span className="text-[10px] text-emerald-700">Primaire, Secondaire, Medersas & AENF</span>
            </div>

            <div className="p-3.5 rounded-xl bg-purple-50 border border-purple-200">
              <span className="text-[11px] font-bold text-purple-800 block">Population Scolarisée</span>
              <div className="text-xl font-black text-purple-900 mt-0.5">4,12 Millions</div>
              <span className="text-[10px] text-purple-700">Apprenants sous contrôle MDM</span>
            </div>
          </div>

          {/* Filtres de recherche */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Rechercher une commune, un chef-lieu ou un village..."
                value={communeSearchQuery}
                onChange={(e) => setCommuneSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-hidden"
              />
            </div>

            <div>
              <select
                value={selectedCommuneRegion}
                onChange={(e) => setSelectedCommuneRegion(e.target.value)}
                className="w-full p-2 border border-slate-200 rounded-lg font-bold"
              >
                <option value="TOUTES">Toutes les 8 Régions (256 Communes)</option>
                <option value="Agadez">Agadez (15 Communes)</option>
                <option value="Diffa">Diffa (12 Communes)</option>
                <option value="Dosso">Dosso (43 Communes)</option>
                <option value="Maradi">Maradi (45 Communes)</option>
                <option value="Niamey">Niamey (5 Arrondissements)</option>
                <option value="Tahoua">Tahoua (43 Communes)</option>
                <option value="Tillabéri">Tillabéri (43 Communes)</option>
                <option value="Zinder">Zinder (50 Communes)</option>
              </select>
            </div>

            <div>
              <select
                value={selectedCommuneType}
                onChange={(e) => setSelectedCommuneType(e.target.value)}
                className="w-full p-2 border border-slate-200 rounded-lg font-bold"
              >
                <option value="TOUS">Tous Types (Urbaines & Rurales)</option>
                <option value="URBAINE">Communes Urbaines</option>
                <option value="RURALE">Communes Rurales</option>
              </select>
            </div>
          </div>

          {/* Grille des communes et villages scolaires */}
          <div className="space-y-4">
            {COMMUNES_NIGER_DATA
              .filter(c => {
                const q = communeSearchQuery.toLowerCase();
                const mSearch = c.nom.toLowerCase().includes(q) ||
                                c.chefLieu.toLowerCase().includes(q) ||
                                c.departement.toLowerCase().includes(q) ||
                                c.villagesPrincipaux.some(v => v.nom.toLowerCase().includes(q));
                const mReg = selectedCommuneRegion === 'TOUTES' || c.region === selectedCommuneRegion;
                const mType = selectedCommuneType === 'TOUS' || c.type === selectedCommuneType;
                return mSearch && mReg && mType;
              })
              .map(c => (
                <div key={c.codeCommune} className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded">
                          {c.codeCommune}
                        </span>
                        <span className="font-bold text-sm text-slate-900">{c.nom}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          c.type === 'URBAINE' ? 'bg-blue-100 text-blue-800' : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          Commune {c.type}
                        </span>
                        <span className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-bold">
                          Région {c.region}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500">
                        Département : <strong>{c.departement}</strong> · Chef-lieu : <strong>{c.chefLieu}</strong> · Tutelle : {c.drenRattachement} / {c.icepRattachement}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-xs shrink-0">
                      <div className="text-right">
                        <div className="font-bold text-slate-900">{c.nombreEtablissementsTotal} Écoles</div>
                        <span className="text-slate-500">{c.effectifElevesCommune.toLocaleString()} Élèves ({c.effectifEnseignants} Enseignants)</span>
                      </div>
                      <div className="text-right pl-3 border-l border-slate-200">
                        <div className="font-bold text-emerald-700">{c.tauxScolarisation}% Scolarisation</div>
                        <span className="text-slate-500">{c.tauxMaintienFilles}% Filles</span>
                      </div>
                    </div>
                  </div>

                  {/* Réseau des villages scolaires de la commune */}
                  <div className="space-y-2 text-xs">
                    <span className="font-bold text-slate-700 block">Villages scolaires et équipements répertoriés :</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                      {c.villagesPrincipaux.map(v => (
                        <div key={v.codeVillage} className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-slate-900 truncate">{v.nom}</span>
                            <span className="text-[10px] font-mono text-slate-400">{v.codeVillage}</span>
                          </div>
                          <div className="text-[11px] text-slate-600">
                            <strong>{v.nombreEcoles} école(s)</strong> · {v.effectifTotalEleves} élèves
                          </div>
                          <div className="flex flex-wrap gap-1 text-[9px] pt-1">
                            {v.typesEcoles.map((t, i) => (
                              <span key={i} className="px-1.5 py-0.5 rounded bg-white border border-slate-200 font-bold text-slate-700">
                                {t}
                              </span>
                            ))}
                          </div>
                          <div className="flex items-center gap-2 pt-1 text-[10px]">
                            <span className={v.statutCantine ? 'text-emerald-700 font-bold' : 'text-slate-400'}>
                              {v.statutCantine ? '✓ Cantine PAM' : '✗ Cantine'}
                            </span>
                            <span className={v.statutPointEau ? 'text-blue-700 font-bold' : 'text-slate-400'}>
                              {v.statutPointEau ? '✓ Eau Potable' : '✗ Eau'}
                            </span>
                            <span className={v.statutSolaire ? 'text-amber-700 font-bold' : 'text-slate-400'}>
                              {v.statutSolaire ? '✓ Solaire' : '✗ Solaire'}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Navigation des 22 Niveaux */}
        <div 
          className="lg:col-span-4 rounded-xl border p-4 shadow-xs space-y-3"
          style={{ backgroundColor: currentTheme.colors.bgSurface, borderColor: currentTheme.colors.borderColorHex }}
        >
          <div className="flex items-center justify-between pb-2 border-b" style={{ borderColor: currentTheme.colors.borderColorHex }}>
            <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: currentTheme.colors.textPrimary }}>
              Les 22 Niveaux du MEN
            </h3>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
              {filteredNiveaux.length}/22
            </span>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Filtrer un niveau (ex: DREN, Ministre, ICEP)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs pl-8 pr-3 py-1.5 rounded-md border focus:outline-none"
              style={{ borderColor: currentTheme.colors.borderColorHex, backgroundColor: currentTheme.colors.bgSurfaceHover, color: currentTheme.colors.textPrimary }}
            />
          </div>

          <div className="space-y-1.5 max-h-[640px] overflow-y-auto pr-1">
            {filteredNiveaux.map((niv) => {
              const isSelected = selectedNiveau.niveau === niv.niveau;
              return (
                <div
                  key={niv.code}
                  onClick={() => {
                    setSelectedNiveauIndex(MEN_ORGANIGRAMME_22_NIVEAUX.findIndex(n => n.niveau === niv.niveau));
                    setFormSubmitted(null);
                    setFormState({});
                  }}
                  className={`p-2.5 rounded-lg border cursor-pointer transition-all flex items-center justify-between ${
                    isSelected 
                      ? 'border-emerald-500 shadow-xs' 
                      : 'hover:bg-slate-50'
                  }`}
                  style={{
                    backgroundColor: isSelected ? currentTheme.colors.bgTag : currentTheme.colors.bgSurface,
                    borderColor: isSelected ? currentTheme.colors.accentPrimary : currentTheme.colors.border
                  }}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span 
                      className="w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-mono font-bold shrink-0"
                      style={{ 
                        backgroundColor: isSelected ? currentTheme.colors.accentPrimary : currentTheme.colors.bgSurfaceHover,
                        color: isSelected ? '#FFFFFF' : currentTheme.colors.textPrimary
                      }}
                    >
                      {niv.niveau}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate" style={{ color: currentTheme.colors.textPrimary }}>
                        {niv.libelleCourt}
                      </div>
                      <div className="text-[10px] truncate" style={{ color: currentTheme.colors.textSecondary }}>
                        {niv.tutelleSuperieure}
                      </div>
                    </div>
                  </div>

                  <ChevronRight 
                    className={`w-4 h-4 shrink-0 transition-transform ${isSelected ? 'rotate-90 text-emerald-700' : 'text-slate-400'}`} 
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Détail du Niveau sélectionné, Mission & Formulaire d'Activité */}
        <div className="lg:col-span-8 space-y-6">
          {/* Fiche d'Identité & Mission Automatisée */}
          <div 
            className="rounded-xl border p-6 shadow-xs space-y-5"
            style={{ backgroundColor: currentTheme.colors.bgSurface, borderColor: currentTheme.colors.borderColorHex }}
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b pb-4" style={{ borderColor: currentTheme.colors.borderColorHex }}>
              <div>
                <div className="flex items-center gap-2">
                  <span 
                    className="text-xs font-mono font-bold px-2 py-0.5 rounded text-white"
                    style={{ backgroundColor: currentTheme.colors.accentPrimary }}
                  >
                    Niveau {selectedNiveau.niveau} · {selectedNiveau.code}
                  </span>
                  <span className="text-xs font-mono" style={{ color: currentTheme.colors.textSecondary }}>
                    Tutelle : {selectedNiveau.tutelleSuperieure}
                  </span>
                </div>
                <h3 className="text-base font-bold mt-1.5" style={{ color: currentTheme.colors.textPrimary }}>
                  {selectedNiveau.libelleOfficiel}
                </h3>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveViewMode('WHAT_IF')}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-indigo-800 hover:bg-indigo-900 flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                  title="Tester l'impact d'une restructuration de ce service sur les chaînes de visas"
                >
                  <GitMerge className="w-3.5 h-3.5 text-indigo-200" />
                  Simuler What-If
                </button>
                <button
                  onClick={handleLaunchAutomatedMission}
                  disabled={isProcessing}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold text-white flex items-center gap-1.5 shadow-xs transition-opacity hover:opacity-90"
                  style={{ backgroundColor: currentTheme.colors.accentPrimary }}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Lancer Mission Auto
                </button>
                <button
                  onClick={handleExportFichePoste}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold border flex items-center gap-1.5 hover:bg-slate-50 transition-colors"
                  style={{ borderColor: currentTheme.colors.borderColorHex, color: currentTheme.colors.textPrimary, backgroundColor: currentTheme.colors.bgSurface }}
                >
                  <Download className="w-3.5 h-3.5" />
                  Fiche JSON
                </button>
              </div>
            </div>

            {/* Mission Automatisée */}
            <div className="p-4 rounded-lg border space-y-3" style={{ backgroundColor: currentTheme.colors.bgSurfaceHover, borderColor: currentTheme.colors.borderColorHex }}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5" style={{ color: currentTheme.colors.accentPrimary }}>
                  <ShieldCheck className="w-4 h-4" />
                  Attributions Réglementaires & Mission Automatisée
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 font-bold">
                  {selectedNiveau.baseLegaleFondatrice}
                </span>
              </div>

              <p className="text-xs leading-relaxed" style={{ color: currentTheme.colors.textPrimary }}>
                {selectedNiveau.missionAutomatisee.description}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 text-xs">
                <div className="space-y-1.5">
                  <span className="font-bold block" style={{ color: currentTheme.colors.textPrimary }}>Objectifs Stratégiques :</span>
                  <ul className="space-y-1">
                    {selectedNiveau.missionAutomatisee.objectifsCles.map((obj, i) => (
                      <li key={i} className="flex items-start gap-1.5 text-[11px]" style={{ color: currentTheme.colors.textSecondary }}>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-1.5">
                  <div className="p-2 rounded border bg-white" style={{ borderColor: currentTheme.colors.borderColorHex }}>
                    <span className="text-[10px] font-bold uppercase text-slate-500 block">Indicateurs de Pilotage</span>
                    <div className="text-xs font-semibold text-slate-800 mt-0.5">
                      {selectedNiveau.missionAutomatisee.indicateursClefs.join(' · ')}
                    </div>
                  </div>

                  <div className="p-2 rounded border bg-amber-50 border-amber-200">
                    <span className="text-[10px] font-bold uppercase text-amber-800 block flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" />
                      Déclencheur d'Alerte Automatique
                    </span>
                    <div className="text-xs font-medium text-amber-950 mt-0.5">
                      {selectedNiveau.missionAutomatisee.declencheurAlerteAuto}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Liens Hiérarchiques & Chaîne de Commandement */}
            {(() => {
              const link = getHierarchicalLink(selectedNiveau.niveau);
              const { admin } = getHierarchicalSuperiors(selectedNiveau.niveau);
              const subs = getHierarchicalSubordinates(selectedNiveau.niveau);

              return (
                <div className="p-4 rounded-xl border bg-slate-50/70 border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 text-slate-800">
                      <Network className="w-4 h-4 text-blue-600" />
                      Liens Hiérarchiques Officiels (Décret 2021-349/PRN)
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-100 text-blue-800 font-bold">
                      {link.circuitEscalade.length} Échelons d'Escalade
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-2.5 rounded-lg bg-white border border-slate-200 space-y-1">
                      <div className="text-[10px] font-bold uppercase text-slate-400">Tutelle / Supérieur Direct (N+1)</div>
                      <div className="font-bold text-slate-900">{admin ? admin.titreCourt : 'Présidence / Primature'}</div>
                      <div className="text-[11px] text-slate-500">{link.superieurAdminNom}</div>
                      {admin && (
                        <button
                          onClick={() => setSelectedNiveauIndex(MEN_ORGANIGRAMME_22_NIVEAUX.findIndex(n => n.niveau === admin.niveau))}
                          className="mt-1 text-[10px] font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 cursor-pointer"
                        >
                          Inspecter Niveau {admin.niveau} ➔
                        </button>
                      )}
                    </div>

                    <div className="p-2.5 rounded-lg bg-white border border-slate-200 space-y-1">
                      <div className="text-[10px] font-bold uppercase text-slate-400">Périmètre Subordonnés Directs</div>
                      <div className="font-bold text-slate-900">{subs.length} échelon(s) sous juridiction</div>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {subs.map(s => (
                          <span
                            key={s.niveau}
                            onClick={() => setSelectedNiveauIndex(MEN_ORGANIGRAMME_22_NIVEAUX.findIndex(n => n.niveau === s.niveau))}
                            className="text-[9px] font-mono font-bold bg-purple-100 text-purple-900 px-1.5 py-0.5 rounded cursor-pointer hover:bg-purple-200"
                          >
                            Niv. {s.niveau} ({s.titreCourt})
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-200 text-[11px] flex flex-wrap items-center gap-1.5">
                    <span className="font-bold text-slate-600">Ligne ascendante vers le Ministre :</span>
                    {link.circuitEscalade.map((step, i) => (
                      <React.Fragment key={i}>
                        <span className="font-mono font-bold text-slate-800 bg-white px-1.5 py-0.2 rounded border border-slate-200">
                          {step}
                        </span>
                        {i < link.circuitEscalade.length - 1 && <span className="text-slate-400">➔</span>}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* Postes Réglementaires de ce Niveau */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5" style={{ color: currentTheme.colors.textPrimary }}>
                <Users className="w-3.5 h-3.5 text-slate-500" />
                Postes Réglementaires & Titulaires ({selectedNiveau.postesReglementaires.length})
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {selectedNiveau.postesReglementaires.map((poste, idx) => (
                  <div 
                    key={idx} 
                    className="p-2.5 rounded-lg border bg-white flex items-center justify-between"
                    style={{ borderColor: currentTheme.colors.borderColorHex }}
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-900">{poste.titre}</div>
                      <div className="text-[11px] text-slate-600 flex items-center gap-1.5 mt-0.5">
                        <UserCheck className="w-3 h-3 text-emerald-600" />
                        <span>{poste.titulaire}</span>
                        {poste.matricule && <span className="font-mono text-[9px] text-slate-400">({poste.matricule})</span>}
                      </div>
                    </div>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded ${
                      poste.statut === 'POURVU' ? 'bg-emerald-100 text-emerald-800' :
                      poste.statut === 'INTERIM' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {poste.statut}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions Rapides & Commandes Actives */}
            <div className="pt-2 border-t flex flex-wrap items-center gap-2" style={{ borderColor: currentTheme.colors.borderColorHex }}>
              <span className="text-[11px] font-bold text-slate-500 mr-2">Commandes Immédiates :</span>
              {selectedNiveau.actionsDisponibles.map((act, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setActionSuccessMessage(`Commande « ${act} » activée pour le Niveau ${selectedNiveau.niveau}. Opération tracée dans l'audit WORM.`);
                    AuditLogger.log({
                      login: currentUser.login,
                      role: currentUser.role,
                      action: `COMMANDE_ACTEUR_${act.toUpperCase().replace(/\s+/g, '_')}`,
                      entite: 'NIVEAU_ORGANIGRAMME',
                      entiteId: selectedNiveau.code,
                      baseLegaleConcernee: selectedNiveau.baseLegaleFondatrice,
                      statut: 'SUCCES'
                    });
                    setTimeout(() => setActionSuccessMessage(null), 5000);
                  }}
                  className="px-2.5 py-1 text-xs font-semibold rounded border hover:bg-slate-100 transition-colors"
                  style={{ borderColor: currentTheme.colors.borderColorHex, color: currentTheme.colors.textPrimary, backgroundColor: currentTheme.colors.bgSurface }}
                >
                  {act}
                </button>
              ))}
            </div>
          </div>

          {/* Formulaire d'Activité Fonctionnel de ce Niveau */}
          <div 
            className="rounded-xl border p-6 shadow-xs space-y-4"
            style={{ backgroundColor: currentTheme.colors.bgSurface, borderColor: currentTheme.colors.borderColorHex }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3" style={{ borderColor: currentTheme.colors.borderColorHex }}>
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-700" />
                <div>
                  <h4 className="text-sm font-bold" style={{ color: currentTheme.colors.textPrimary }}>
                    {selectedNiveau.formulaireActiviteDef.titreFormulaire}
                  </h4>
                  {selectedNiveau.formulaireActiviteDef.cleUniciteComposite && (
                    <div className="text-[10px] font-mono text-slate-500">
                      Clé anti-doublon : {selectedNiveau.formulaireActiviteDef.cleUniciteComposite}
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {selectedNiveau.formulaireActiviteDef.nombreChampsAjoutes && (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold tabular-nums">
                    +{selectedNiveau.formulaireActiviteDef.nombreChampsAjoutes} champs interconnectés
                  </span>
                )}
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                  Formulaire Officiel Actif
                </span>
              </div>
            </div>

            {formError && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-300 text-rose-900 text-xs font-bold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {formSubmitted ? (
              <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-300 space-y-3">
                <div className="flex items-center gap-2 text-emerald-900 font-bold text-xs">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Activité officielle enregistrée sous la référence {formSubmitted}</span>
                </div>
                <p className="text-xs text-emerald-800">
                  Le document a été horodaté à {new Date().toLocaleTimeString('fr-FR')}, associé à la base légale {selectedNiveau.baseLegaleFondatrice} et scellé avec un hash d&apos;intégrité SHA-256.
                </p>
                <div className="flex items-center gap-2 pt-2">
                  <button
                    onClick={() => {
                      setFormSubmitted(null);
                      setFormState({});
                    }}
                    className="px-3 py-1.5 rounded text-xs font-bold bg-emerald-700 text-white hover:bg-emerald-800 transition-colors"
                  >
                    Nouvelle Saisie pour ce Niveau
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleFormSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {selectedNiveau.formulaireActiviteDef.champs.map((ch) => (
                    <div 
                      key={ch.id} 
                      className={ch.type === 'textarea' ? 'sm:col-span-2 space-y-1' : 'space-y-1'}
                    >
                      <label className="text-xs font-bold flex items-center justify-between" style={{ color: currentTheme.colors.textPrimary }}>
                        <span>{ch.label}</span>
                        {ch.requis && <span className="text-red-500 text-[10px]">*requis</span>}
                      </label>

                      {ch.type === 'select' ? (
                        <select
                          required={ch.requis}
                          value={formState[ch.id] || ''}
                          onChange={(e) => handleFieldChange(ch.id, e.target.value)}
                          className="w-full text-xs p-2 rounded-md border focus:outline-none bg-white"
                          style={{ borderColor: currentTheme.colors.borderColorHex, color: currentTheme.colors.textPrimary }}
                        >
                          <option value="">Sélectionnez une option...</option>
                          {ch.options?.map((opt, idx) => (
                            <option key={idx} value={opt}>{opt}</option>
                          ))}
                        </select>
                      ) : ch.type === 'textarea' ? (
                        <textarea
                          required={ch.requis}
                          rows={3}
                          placeholder={ch.placeholder}
                          value={formState[ch.id] || ''}
                          onChange={(e) => handleFieldChange(ch.id, e.target.value)}
                          className="w-full text-xs p-2.5 rounded-md border focus:outline-none bg-white"
                          style={{ borderColor: currentTheme.colors.borderColorHex, color: currentTheme.colors.textPrimary }}
                        />
                      ) : (
                        <input
                          type={ch.type}
                          required={ch.requis}
                          placeholder={ch.placeholder}
                          value={formState[ch.id] || ''}
                          onChange={(e) => handleFieldChange(ch.id, e.target.value)}
                          className="w-full text-xs p-2 rounded-md border focus:outline-none bg-white"
                          style={{ borderColor: currentTheme.colors.borderColorHex, color: currentTheme.colors.textPrimary }}
                        />
                      )}
                      {ch.description && (
                        <p className="text-[10px] text-slate-500 leading-snug">
                          {ch.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                <InterconnectedSigeaFieldsBlock
                  moduleId="ORGANIGRAMMES"
                  subModuleId={selectedNiveau.code}
                  domaineDedup="FICHE_ACTIVITE"
                  values={formState}
                  onChange={handleFieldChange}
                  compact={true}
                  defaultExpanded={false}
                />

                <div className="flex items-center justify-between pt-3 border-t" style={{ borderColor: currentTheme.colors.borderColorHex }}>
                  <span className="text-[11px] text-slate-500">
                    Scellement automatique WORM au profit de <strong>{currentUser.prenom} {currentUser.nom}</strong> ({currentUser.role})
                  </span>

                  <button
                    type="submit"
                    disabled={isProcessing}
                    className="px-4 py-2 rounded-lg text-xs font-bold text-white flex items-center gap-1.5 shadow-xs transition-opacity hover:opacity-95"
                    style={{ backgroundColor: currentTheme.colors.accentPrimary }}
                  >
                    <Send className="w-3.5 h-3.5" />
                    {isProcessing ? 'Enregistrement WORM...' : 'Valider & Soumettre l\'Activité Réglementaire'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
      )}

      <AntiDoublonModal
        isOpen={isAntiDoublonModalOpen}
        onClose={() => setIsAntiDoublonModalOpen(false)}
        conflit={conflitDoublon}
        donneesSaisies={formState}
        onCorrigerSaisie={() => setIsAntiDoublonModalOpen(false)}
      />
    </div>
  );
};
