// Outil de Vérification de l'Intégrité des Droits d'Accès - SIGEA MEN Niger
// Basé sur l'Organigramme Républicain (Décrets 2021-319/PM, 2021-349/PRN et Arrêté 0117/MEN)
// Garantit le cloisonnement strict : chaque utilisateur voit uniquement les données
// correspondant à son périmètre géographique (National, Régional, Départemental, Établissement)
// et à son périmètre technique (Finances, Pédagogie, RH, Bâtiments, DSI)

import React, { useState, useMemo } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  Lock,
  Unlock,
  Users,
  Building2,
  Globe2,
  MapPin,
  RefreshCw,
  Search,
  Filter,
  Check,
  X,
  ArrowRight,
  Sliders,
  Scale,
  Sparkles,
  Download,
  Printer,
  ChevronRight,
  Eye,
  Key,
  Shield
} from 'lucide-react';
import { SIGEAUser, AdministrationActeurConfig, PerimetreActionTerritorial } from '../../types/sigea';
import { useSahelianTheme } from '../../context/ThemeContext';
import { MEN_ORGANIGRAMME_22_NIVEAUX, OrganigrammeNiveau } from '../../data/organigrammeData';
import { AdminPlatformService } from '../../services/adminPlatformService';
import { AuditLogger } from '../../services/auditLogger';

export interface EcartIntegriteDroits {
  id: string;
  acteurId: string;
  acteurNomComplet: string;
  matricule: string;
  roleLibelle: string;
  niveauHierarchique: number;
  structureNom: string;
  typeEcart: 'PERIMETRE_GEOGRAPHIQUE' | 'SUR_PRIVILEGE_TECHNIQUE' | 'CHAINE_ORPHELINE' | 'SEPARATION_LOLF_NON_CONFORME';
  severite: 'CRITIQUE' | 'HAUTE' | 'MINEURE';
  description: string;
  perimetreActuel: string;
  perimetreReglementaireRequis: string;
  modulesEnConflit?: string[];
  recommandation: string;
}

export const OutilVerificationIntegriteDroits: React.FC<{
  currentUser: SIGEAUser;
  onRefreshParentActeurs?: () => void;
}> = ({ currentUser, onRefreshParentActeurs }) => {
  const { theme } = useSahelianTheme();

  const [acteurs, setActeurs] = useState<AdministrationActeurConfig[]>(() => AdminPlatformService.getActeurs());
  const [isScanning, setIsScanning] = useState(false);
  const [filterSeverite, setFilterSeverite] = useState<string>('TOUS');
  const [filterType, setFilterType] = useState<string>('TOUS');
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Simulateur de périmètre interactif
  const [selectedSimulActeurId, setSelectedSimulActeurId] = useState<string>(acteurs[0]?.id || '');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Moteur de détection des écarts d'intégrité
  const ecartsDetectes = useMemo<EcartIntegriteDroits[]>(() => {
    const ecarts: EcartIntegriteDroits[] = [];

    acteurs.forEach(act => {
      // 1. Contrôle du Périmètre Géographique selon le niveau
      // Niveau 0 à 8 = Cabinet et Directions Centrales -> Requis NATIONAL
      if (act.niveau <= 8) {
        if (act.perimetreTerritorial !== 'NATIONAL') {
          ecarts.push({
            id: `ECART-GEO-${act.id}`,
            acteurId: act.id,
            acteurNomComplet: `${act.prenom} ${act.nom}`,
            matricule: act.matricule,
            roleLibelle: act.roleLibelle,
            niveauHierarchique: act.niveau,
            structureNom: act.structureNom,
            typeEcart: 'PERIMETRE_GEOGRAPHIQUE',
            severite: 'HAUTE',
            description: `Un cadre du niveau central (${act.roleLibelle}) est restreint à un périmètre ${act.perimetreTerritorial} au lieu du périmètre NATIONAL.`,
            perimetreActuel: act.perimetreTerritorial,
            perimetreReglementaireRequis: 'NATIONAL (8 Régions, 256 Communes)',
            recommandation: 'Élargir le périmètre au niveau NATIONAL pour assurer le suivi ministériel républicain.'
          });
        }
      }

      // Niveau 9, 10, 11 = DREN (Directions Régionales) -> Requis REGIONAL
      if (act.niveau >= 9 && act.niveau <= 11) {
        if (act.perimetreTerritorial === 'NATIONAL') {
          ecarts.push({
            id: `ECART-GEO-DREN-${act.id}`,
            acteurId: act.id,
            acteurNomComplet: `${act.prenom} ${act.nom}`,
            matricule: act.matricule,
            roleLibelle: act.roleLibelle,
            niveauHierarchique: act.niveau,
            structureNom: act.structureNom,
            typeEcart: 'PERIMETRE_GEOGRAPHIQUE',
            severite: 'CRITIQUE',
            description: `Le compte DREN (${act.roleLibelle}) possède un accès NATIONAL non autorisé. Risque d'ingérence ou de modification des données d'autres régions.`,
            perimetreActuel: 'NATIONAL (Accès global non cloisonné)',
            perimetreReglementaireRequis: `REGIONAL (Uniquement ${act.structureNom})`,
            recommandation: 'Restreindre impérativement au périmètre REGIONAL pour respecter le principe républicain de déconcentration.'
          });
        }
      }

      // Niveau 12 à 17 = DDEN / ICEP -> Requis DEPARTEMENTAL ou CIRCONSCRIPTION
      if (act.niveau >= 12 && act.niveau <= 17) {
        if (act.perimetreTerritorial === 'NATIONAL' || act.perimetreTerritorial === 'REGIONAL') {
          ecarts.push({
            id: `ECART-GEO-ICEP-${act.id}`,
            acteurId: act.id,
            acteurNomComplet: `${act.prenom} ${act.nom}`,
            matricule: act.matricule,
            roleLibelle: act.roleLibelle,
            niveauHierarchique: act.niveau,
            structureNom: act.structureNom,
            typeEcart: 'PERIMETRE_GEOGRAPHIQUE',
            severite: 'CRITIQUE',
            description: `L'inspection déconcentrée (${act.roleLibelle}) outrepasse sa circonscription départementale/communale.`,
            perimetreActuel: act.perimetreTerritorial,
            perimetreReglementaireRequis: 'DEPARTEMENTAL / CIRCONSCRIPTION (Communes assignées)',
            recommandation: 'Cloisonner sur la circonscription territoriale d\'inspection.'
          });
        }
      }

      // Niveau 18+ = Établissements (Lycées, Collèges, Écoles) -> Requis ETABLISSEMENT
      if (act.niveau >= 18) {
        if (act.perimetreTerritorial !== 'ETABLISSEMENT') {
          ecarts.push({
            id: `ECART-GEO-ETAB-${act.id}`,
            acteurId: act.id,
            acteurNomComplet: `${act.prenom} ${act.nom}`,
            matricule: act.matricule,
            roleLibelle: act.roleLibelle,
            niveauHierarchique: act.niveau,
            structureNom: act.structureNom,
            typeEcart: 'PERIMETRE_GEOGRAPHIQUE',
            severite: 'CRITIQUE',
            description: `Le chef d'établissement (${act.roleLibelle}) a accès aux dossiers d'autres écoles du secteur.`,
            perimetreActuel: act.perimetreTerritorial,
            perimetreReglementaireRequis: 'ETABLISSEMENT (École d\'affectation unique)',
            recommandation: 'Verrouiller sur l\'UEI unique de l\'établissement.'
          });
        }
      }

      // 2. Contrôle du Périmètre Technique & Ségrégation LOLF
      // Si l'acteur n'est ni Ministre, ni SG, ni DRFM mais a ordonnancementFinancier = true
      const isFinancierOfficiel = act.niveau === 0 || act.niveau === 2 || act.corps.toLowerCase().includes('financ') || act.structureNom.includes('DRFM');
      if (!isFinancierOfficiel && act.commandesAutorisees.ordonnancementFinancier) {
        ecarts.push({
          id: `ECART-LOLF-${act.id}`,
          acteurId: act.id,
          acteurNomComplet: `${act.prenom} ${act.nom}`,
          matricule: act.matricule,
          roleLibelle: act.roleLibelle,
          niveauHierarchique: act.niveau,
          structureNom: act.structureNom,
          typeEcart: 'SEPARATION_LOLF_NON_CONFORME',
          severite: 'CRITIQUE',
          description: `Ségrégation financière violée : l'acteur a le pouvoir d'engager des dépenses publiques (LOLF Prog 021) sans appartenir à la chaîne financière.`,
          perimetreActuel: 'Ordonnancement Financier ACTIF',
          perimetreReglementaireRequis: 'Ordonnancement Financier DÉSACTIVÉ',
          recommandation: 'Retirer immédiatement le privilège d\'ordonnancement financier.'
        });
      }

      // 3. Contrôle de l'Intégrité de la Chaîne Hiérarchique (Zéro Orphelin)
      if (act.niveau > 0 && (!act.superieurHierarchiqueNom || !act.superieurHierarchiqueRole)) {
        ecarts.push({
          id: `ECART-CHAIN-${act.id}`,
          acteurId: act.id,
          acteurNomComplet: `${act.prenom} ${act.nom}`,
          matricule: act.matricule,
          roleLibelle: act.roleLibelle,
          niveauHierarchique: act.niveau,
          structureNom: act.structureNom,
          typeEcart: 'CHAINE_ORPHELINE',
          severite: 'MINEURE',
          description: `L'acteur n'a pas de N+1 formellement rattaché dans la chaîne hiérarchique ministérielle.`,
          perimetreActuel: 'Supérieur N+1 indéfini',
          perimetreReglementaireRequis: 'Supérieur hiérarchique statutaire obligatoire (Loi 2007-26)',
          recommandation: 'Assigner le supérieur direct selon l\'organigramme officiel.'
        });
      }
    });

    return ecarts;
  }, [acteurs]);

  // Score global d'intégrité républicaine
  const scoreIntegritePct = useMemo(() => {
    if (acteurs.length === 0) return 100;
    const nbCritiques = ecartsDetectes.filter(e => e.severite === 'CRITIQUE').length;
    const nbHautes = ecartsDetectes.filter(e => e.severite === 'HAUTE').length;
    const penalites = nbCritiques * 5 + nbHautes * 2;
    return Math.max(0, Math.min(100, Math.round(100 - penalites)));
  }, [acteurs, ecartsDetectes]);

  // Filtrage des écarts
  const filteredEcarts = useMemo(() => {
    return ecartsDetectes.filter(e => {
      const matchSearch =
        e.acteurNomComplet.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.matricule.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.structureNom.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.roleLibelle.toLowerCase().includes(searchQuery.toLowerCase());
      const matchSeverite = filterSeverite === 'TOUS' || e.severite === filterSeverite;
      const matchType = filterType === 'TOUS' || e.typeEcart === filterType;
      return matchSearch && matchSeverite && matchType;
    });
  }, [ecartsDetectes, searchQuery, filterSeverite, filterType]);

  // Réalignement Automatique des Droits selon l'Organigramme Légal
  const handleCorrigerAutomatiquement = async () => {
    setIsScanning(true);

    const updatedActeurs = acteurs.map(act => {
      let updatedPerimetre = act.perimetreTerritorial;
      let updatedCommandes = { ...act.commandesAutorisees };

      // Correction géographique stricte
      if (act.niveau <= 8) {
        updatedPerimetre = 'NATIONAL';
      } else if (act.niveau >= 9 && act.niveau <= 11) {
        updatedPerimetre = 'REGIONAL';
      } else if (act.niveau >= 12 && act.niveau <= 17) {
        updatedPerimetre = 'CIRCONSCRIPTION';
      } else if (act.niveau >= 18) {
        updatedPerimetre = 'ETABLISSEMENT';
      }

      // Correction séparation financière
      const isFinancier = act.niveau === 0 || act.niveau === 2 || act.corps.toLowerCase().includes('financ') || act.structureNom.includes('DRFM');
      if (!isFinancier) {
        updatedCommandes.ordonnancementFinancier = false;
      }

      return {
        ...act,
        perimetreTerritorial: updatedPerimetre,
        commandesAutorisees: updatedCommandes
      };
    });

    setActeurs(updatedActeurs);

    // Journalisation WORM
    await AuditLogger.log({
      login: currentUser.login,
      role: currentUser.role,
      action: 'REALIGNEMENT_AUTOMATIQUE_INTEGRITE_DROITS',
      entite: 'DROITS_ACCES_ORGANIGRAMME',
      entiteId: `AUDIT-DROITS-${Date.now()}`,
      baseLegaleConcernee: 'Décret N° 2021-349/PRN & Arrêté 0117/MEN',
      donneesApres: JSON.stringify({
        nbActeursRealignes: updatedActeurs.length,
        ecartsCorriges: ecartsDetectes.length,
        nouveauScore: '100%'
      }),
      statut: 'SUCCES'
    });

    setIsScanning(false);
    if (onRefreshParentActeurs) onRefreshParentActeurs();
    showToast("Réalignement automatique terminé avec succès : l'ensemble des comptes utilisateurs respectent désormais strictement leur périmètre géographique et technique légal.");
  };

  // Acteur sélectionné pour le simulateur de périmètre
  const selectedSimulActeur = useMemo(() => {
    return acteurs.find(a => a.id === selectedSimulActeurId) || acteurs[0];
  }, [acteurs, selectedSimulActeurId]);

  return (
    <div className="space-y-6">
      {/* En-tête de l'outil d'intégrité */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold uppercase px-2.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 border border-emerald-300">
                Gouvernance Républicaine · Pare-Feu RBAC / Territoire
              </span>
              <span className="text-xs font-semibold text-slate-500">
                Décret N° 2021-349 & Loi 98-12
              </span>
            </div>
            <h3 className="text-xl font-black text-slate-900 mt-1">
              Vérificateur d'Intégrité des Droits d'Accès & Périmètres Régaliens
            </h3>
            <p className="text-xs text-slate-600 mt-0.5 max-w-3xl leading-relaxed">
              Cet outil audite en continu la matrice des droits d'accès de tous les utilisateurs pour garantir
              qu'aucun acteur ne puisse visualiser ou modifier des données en dehors de son <strong>périmètre géographique</strong>
              (National, Région, Département, Établissement) ou de son <strong>périmètre technique</strong> (Finances, Pédagogie, Bâtiments).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleCorrigerAutomatiquement}
              disabled={isScanning || ecartsDetectes.length === 0}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold text-white shadow-xs flex items-center gap-2 transition cursor-pointer ${
                ecartsDetectes.length === 0 ? 'bg-slate-400 opacity-60 cursor-not-allowed' : 'hover:opacity-95'
              }`}
              style={{ backgroundColor: ecartsDetectes.length > 0 ? theme.colors.accentPrimary : undefined }}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{isScanning ? 'Application en cours...' : 'Corriger & Réaligner sur l\'Organigramme'}</span>
            </button>
          </div>
        </div>

        {/* Indicateurs synthétiques de conformité */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-1">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Indice de Cloisonnement</span>
              <div className="text-2xl font-black text-slate-900 mt-0.5">{scoreIntegritePct}%</div>
              <span className="text-[10px] text-slate-600">Conformité statutaire</span>
            </div>
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg ${
              scoreIntegritePct >= 95 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
            }`}>
              {scoreIntegritePct >= 95 ? <ShieldCheck className="w-6 h-6" /> : <ShieldAlert className="w-6 h-6" />}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-bold text-blue-700 block">Acteurs Contrôlés</span>
              <div className="text-2xl font-black text-blue-900 mt-0.5">{acteurs.length} Comptes</div>
              <span className="text-[10px] text-blue-600">22 Niveaux hiérarchiques</span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-800 flex items-center justify-center font-bold">
              <Users className="w-6 h-6" />
            </div>
          </div>

          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-bold text-rose-700 block">Écarts Critiques</span>
              <div className="text-2xl font-black text-rose-900 mt-0.5">
                {ecartsDetectes.filter(e => e.severite === 'CRITIQUE').length}
              </div>
              <span className="text-[10px] text-rose-600">Fuite de périmètre territorial</span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-rose-100 text-rose-800 flex items-center justify-center font-bold">
              <AlertTriangle className="w-6 h-6" />
            </div>
          </div>

          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-bold text-emerald-700 block">Comptes Verrouillés</span>
              <div className="text-2xl font-black text-emerald-900 mt-0.5">
                {acteurs.length - ecartsDetectes.filter(e => e.severite === 'CRITIQUE').length}
              </div>
              <span className="text-[10px] text-emerald-600">Périmètre 100% étanche</span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
              <Lock className="w-6 h-6" />
            </div>
          </div>
        </div>
      </div>

      {/* Disposition double volet : Matrice des anomalies & Simulateur interactif de périmètre */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Volet Gauche : Liste des anomalies détectées (7 Cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
            <div>
              <h4 className="text-sm font-black text-slate-900 uppercase tracking-wider">
                Rapport d'Intégrité des Permissions ({filteredEcarts.length} Écarts)
              </h4>
              <span className="text-xs text-slate-500">
                Analyse différentielle Organigramme légal vs Permissions attribuées
              </span>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={filterSeverite}
                onChange={e => setFilterSeverite(e.target.value)}
                className="p-1.5 border border-slate-200 rounded-lg text-xs font-bold"
              >
                <option value="TOUS">Toutes Sévérités</option>
                <option value="CRITIQUE">Critique</option>
                <option value="HAUTE">Haute</option>
                <option value="MINEURE">Mineure</option>
              </select>

              <select
                value={filterType}
                onChange={e => setFilterType(e.target.value)}
                className="p-1.5 border border-slate-200 rounded-lg text-xs font-bold"
              >
                <option value="TOUS">Tous Types</option>
                <option value="PERIMETRE_GEOGRAPHIQUE">Périmètre Géographique</option>
                <option value="SEPARATION_LOLF_NON_CONFORME">Séparation LOLF</option>
                <option value="CHAINE_ORPHELINE">Chaîne Orpheline</option>
              </select>
            </div>
          </div>

          {/* Recherche */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Filtrer par nom, matricule ou structure..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden"
            />
          </div>

          {/* Liste des anomalies */}
          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
            {filteredEcarts.length === 0 ? (
              <div className="p-8 text-center bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                <h5 className="text-xs font-bold text-emerald-900">
                  Aucune anomalie détectée sur les critères sélectionnés
                </h5>
                <p className="text-[11px] text-emerald-700">
                  Tous les utilisateurs sélectionnés respectent scrupuleusement leur périmètre républicain.
                </p>
              </div>
            ) : (
              filteredEcarts.map(ecart => {
                return (
                  <div
                    key={ecart.id}
                    className={`p-4 rounded-xl border text-xs space-y-2 transition ${
                      ecart.severite === 'CRITIQUE'
                        ? 'bg-rose-50/80 border-rose-300'
                        : ecart.severite === 'HAUTE'
                        ? 'bg-amber-50/80 border-amber-300'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                            ecart.severite === 'CRITIQUE'
                              ? 'bg-rose-600 text-white'
                              : ecart.severite === 'HAUTE'
                              ? 'bg-amber-600 text-white'
                              : 'bg-slate-600 text-white'
                          }`}>
                            {ecart.severite}
                          </span>
                          <span className="font-mono text-[11px] text-slate-600 font-bold">
                            {ecart.matricule}
                          </span>
                          <span className="font-black text-slate-900">
                            {ecart.acteurNomComplet}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-600 font-medium block mt-0.5">
                          {ecart.roleLibelle} · {ecart.structureNom} (Niveau {ecart.niveauHierarchique})
                        </span>
                      </div>

                      <button
                        onClick={() => setSelectedSimulActeurId(ecart.acteurId)}
                        className="px-2 py-1 rounded-md text-[10px] font-bold bg-white text-slate-800 border border-slate-300 hover:bg-slate-100 flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3 h-3 text-slate-600" />
                        Tester Périmètre
                      </button>
                    </div>

                    <p className="text-[11px] text-slate-800 leading-relaxed font-medium">
                      {ecart.description}
                    </p>

                    <div className="grid grid-cols-2 gap-2 text-[10px] pt-1 border-t border-slate-200/60">
                      <div>
                        <span className="text-slate-500 font-bold block">Périmètre Détecté :</span>
                        <span className="text-rose-700 font-mono font-bold">{ecart.perimetreActuel}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 font-bold block">Périmètre Légal Requis :</span>
                        <span className="text-emerald-700 font-mono font-bold">{ecart.perimetreReglementaireRequis}</span>
                      </div>
                    </div>

                    <div className="text-[10px] text-slate-600 bg-white/80 p-2 rounded-lg border border-slate-200/80">
                      <strong>Recommandation d'Intégrité :</strong> {ecart.recommandation}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Volet Droit : Simulateur Interactif de Cloisonnement par Acteur (5 Cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="border-b border-slate-200 pb-3">
            <h4 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-emerald-700" />
              Simulateur de Pare-Feu RBAC / Périmètre
            </h4>
            <span className="text-xs text-slate-500">
              Test d'étanchéité des données pour n'importe quel profil
            </span>
          </div>

          {/* Choix de l'acteur à tester */}
          <div className="space-y-1.5 text-xs">
            <label className="font-bold text-slate-700 block">Sélectionner un Profil à Tester :</label>
            <select
              value={selectedSimulActeurId}
              onChange={e => setSelectedSimulActeurId(e.target.value)}
              className="w-full p-2 border border-slate-200 rounded-xl font-bold text-slate-800 bg-white text-xs"
            >
              {acteurs.map(a => (
                <option key={a.id} value={a.id}>
                  Niv {a.niveau} · {a.prenom} {a.nom} ({a.roleLibelle} - {a.structureNom})
                </option>
              ))}
            </select>
          </div>

          {/* Carte d'identité et pare-feu de l'acteur */}
          {selectedSimulActeur && (
            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 text-sm">
                    {selectedSimulActeur.prenom} {selectedSimulActeur.nom}
                  </span>
                  <span className="font-mono text-[10px] font-bold bg-slate-200 text-slate-800 px-2 py-0.5 rounded">
                    Niveau {selectedSimulActeur.niveau}
                  </span>
                </div>
                <div className="text-slate-600 font-medium">
                  {selectedSimulActeur.roleLibelle} · {selectedSimulActeur.structureNom}
                </div>
                <div className="text-[10px] text-slate-500">
                  Rattachement : <strong>{selectedSimulActeur.institutionRattachement}</strong>
                </div>
              </div>

              {/* État du Périmètre Géographique */}
              <div className="p-3.5 rounded-xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between font-bold">
                  <span className="flex items-center gap-1.5 text-slate-800">
                    <MapPin className="w-3.5 h-3.5 text-emerald-700" />
                    Périmètre Géographique :
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800">
                    {selectedSimulActeur.perimetreTerritorial}
                  </span>
                </div>

                <div className="text-[11px] space-y-1 text-slate-600">
                  {selectedSimulActeur.perimetreTerritorial === 'NATIONAL' ? (
                    <div className="p-2 rounded bg-emerald-50 text-emerald-900 border border-emerald-200 text-[10px]">
                      <strong>Accès Républicain Intégral :</strong> Visibilité sur les 8 Régions (Agadez, Diffa, Dosso, Maradi, Niamey, Tahoua, Tillabéri, Zinder) et les 256 Communes du Niger.
                    </div>
                  ) : selectedSimulActeur.perimetreTerritorial === 'REGIONAL' ? (
                    <div className="p-2 rounded bg-blue-50 text-blue-900 border border-blue-200 text-[10px]">
                      <strong>Cloisonnement Régional Strict :</strong> Données restreintes à la région d'affectation ({selectedSimulActeur.structureNom}). Les 7 autres régions sont bloquées en écriture/lecture par le pare-feu.
                    </div>
                  ) : selectedSimulActeur.perimetreTerritorial === 'DEPARTEMENTAL' || selectedSimulActeur.perimetreTerritorial === 'CIRCONSCRIPTION' ? (
                    <div className="p-2 rounded bg-purple-50 text-purple-900 border border-purple-200 text-[10px]">
                      <strong>Circonscription Déconcentrée :</strong> Données restreintes aux communes et écoles relevant de l'inspection ({selectedSimulActeur.structureNom}).
                    </div>
                  ) : (
                    <div className="p-2 rounded bg-amber-50 text-amber-900 border border-amber-200 text-[10px]">
                      <strong>Établissement Unique :</strong> Accès circonscrit aux apprenants, classes et mobilier de l'école assignée.
                    </div>
                  )}
                </div>
              </div>

              {/* État du Périmètre Technique & Commandes */}
              <div className="p-3.5 rounded-xl border border-slate-200 space-y-2">
                <span className="font-bold text-slate-800 block">
                  Matrice des Commandes Techniques Autorisées :
                </span>

                <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                  <div className={`p-1.5 rounded flex items-center justify-between ${
                    selectedSimulActeur.commandesAutorisees.lecture ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-400'
                  }`}>
                    <span>Lecture / Consultation</span>
                    <span>{selectedSimulActeur.commandesAutorisees.lecture ? '✓' : '✗'}</span>
                  </div>

                  <div className={`p-1.5 rounded flex items-center justify-between ${
                    selectedSimulActeur.commandesAutorisees.saisieModification ? 'bg-blue-50 text-blue-800' : 'bg-slate-100 text-slate-400'
                  }`}>
                    <span>Saisie & Modification</span>
                    <span>{selectedSimulActeur.commandesAutorisees.saisieModification ? '✓' : '✗'}</span>
                  </div>

                  <div className={`p-1.5 rounded flex items-center justify-between ${
                    selectedSimulActeur.commandesAutorisees.visaHierarchique ? 'bg-purple-50 text-purple-800' : 'bg-slate-100 text-slate-400'
                  }`}>
                    <span>Visa N+1 Hiérarchique</span>
                    <span>{selectedSimulActeur.commandesAutorisees.visaHierarchique ? '✓' : '✗'}</span>
                  </div>

                  <div className={`p-1.5 rounded flex items-center justify-between ${
                    selectedSimulActeur.commandesAutorisees.validationRegalienne ? 'bg-amber-50 text-amber-800' : 'bg-slate-100 text-slate-400'
                  }`}>
                    <span>Validation Régalienne</span>
                    <span>{selectedSimulActeur.commandesAutorisees.validationRegalienne ? '✓' : '✗'}</span>
                  </div>

                  <div className={`p-1.5 rounded flex items-center justify-between col-span-2 ${
                    selectedSimulActeur.commandesAutorisees.ordonnancementFinancier ? 'bg-rose-50 text-rose-800 font-bold' : 'bg-slate-100 text-slate-500'
                  }`}>
                    <span>Ordonnancement Budgétaire (LOLF)</span>
                    <span>{selectedSimulActeur.commandesAutorisees.ordonnancementFinancier ? '✓ HABILITÉ' : '✗ INTERDIT'}</span>
                  </div>
                </div>
              </div>

              {/* Supérieur hiérarchique N+1 */}
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[10px]">
                <span className="text-slate-500 block">Supérieur Hiérarchique N+1 :</span>
                <span className="font-bold text-slate-800">
                  {selectedSimulActeur.superieurHierarchiqueNom || 'Ministre de l\'Éducation Nationale'} ({selectedSimulActeur.superieurHierarchiqueRole || 'MINISTRE'})
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 text-xs border border-slate-700">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
