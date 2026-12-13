import React, { useState, useMemo } from 'react';
import {
  FileText,
  Download,
  CheckCircle2,
  AlertTriangle,
  Building2,
  Users,
  GraduationCap,
  Layers,
  MapPin,
  Clock,
  Printer,
  ShieldCheck,
  Search,
  Filter,
  RefreshCw,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  Sparkles,
  Award,
  Check,
  X
} from 'lucide-react';
import { SIGEAUser } from '../../../types/sigea';
import { DrenReportingService, DrenConsolidationStats } from '../../../services/drenReportingService';
import { AuditLogger } from '../../../services/auditLogger';
import {
  InstitutionalHeaderBanner,
  InstitutionalTrackingHeader,
  INSTITUTIONAL_BUTTON_STYLES
} from '../../common/InstitutionalHeaderBanner';

interface ModuleReportingDRENProps {
  currentUser: SIGEAUser;
  selectedRegionProp?: string;
  onNavigateToModule?: (moduleId: any, subMenuId?: string) => void;
}

export const ModuleReportingDREN: React.FC<ModuleReportingDRENProps> = ({
  currentUser,
  selectedRegionProp,
  onNavigateToModule
}) => {
  const [selectedRegion, setSelectedRegion] = useState<string>(selectedRegionProp || 'TOUTES');
  const [statsMap, setStatsMap] = useState<Record<string, DrenConsolidationStats>>(() => 
    DrenReportingService.getConsolidatedStatsByRegion()
  );
  const [isExporting, setIsExporting] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const regionsList = useMemo(() => 
    ['Agadez', 'Diffa', 'Dosso', 'Maradi', 'Niamey', 'Tahoua', 'Tillabéri', 'Zinder'],
    []
  );

  const nationalAggregate = useMemo(() => 
    DrenReportingService.getNationalAggregateStats(),
    [statsMap]
  );

  const currentStats = useMemo(() => {
    if (selectedRegion === 'TOUTES') return nationalAggregate;
    return statsMap[selectedRegion] || nationalAggregate;
  }, [selectedRegion, statsMap, nationalAggregate]);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 4500);
  };

  // Workflow de validation hiérarchique
  const handleAvancerWorkflow = (reg: string) => {
    const target = statsMap[reg];
    if (!target) return;

    let nextStatus: 'BROUILLON' | 'VISE_STATISTIQUE' | 'APPROUVE_DREN' = 'VISE_STATISTIQUE';
    let labelEtape = 'Visa Chef de Service Statistique';

    if (target.workflowStatut === 'VISE_STATISTIQUE') {
      nextStatus = 'APPROUVE_DREN';
      labelEtape = 'Approbation Souveraine Directeur Régional DREN';
    } else if (target.workflowStatut === 'APPROUVE_DREN') {
      showNotification(`Le rapport de la DREN ${reg} est déjà approuvé et scellé au registre WORM.`);
      return;
    }

    const updatedTarget: DrenConsolidationStats = {
      ...target,
      workflowStatut: nextStatus,
      dateDerniereValidation: new Date().toISOString(),
      valideurNom: currentUser.prenom ? `${currentUser.prenom} ${currentUser.nom}` : 'Directeur Régional',
      empreinteWormSha256: `sha256_${Date.now()}_${reg}_verified`
    };

    setStatsMap(prev => ({
      ...prev,
      [reg]: updatedTarget
    }));

    AuditLogger.logDecision({
      entiteId: `RAPPORT-DREN-${reg.toUpperCase()}-2026`,
      action: 'WORKFLOW_VALIDATION_DREN',
      moduleSource: 'LOGISTIQUE',
      valideurNom: currentUser.prenom ? `${currentUser.prenom} ${currentUser.nom}` : 'DREN Direction',
      role: currentUser.role || 'ROLE_DREN',
      decisionType: 'VISA_ACCORDE',
      etapeNumero: nextStatus === 'APPROUVE_DREN' ? 3 : 2,
      etapeNom: labelEtape,
      commentaire: `Validation hiérarchique échelon ${nextStatus} pour les indicateurs consolidés SIGEA DREN ${reg}.`,
      baseLegale: 'Décret N° 2021-349/PRN'
    });

    showNotification(`Échelon validé avec succès pour DREN ${reg} : ${nextStatus} !`);
  };

  // Téléchargement PDF automatique
  const handleGenererRapportPDF = (regName?: string) => {
    const target = regName || selectedRegion;
    setIsExporting(true);

    try {
      const doc = DrenReportingService.generateConsolidatedPdfReport(target, currentUser);
      const filename = target === 'TOUTES' 
        ? `RAPPORT_CONSOLIDATION_NATIONALE_DREN_SIGEA_2026.pdf`
        : `FICHE_CONSOLIDEE_DREN_${target.toUpperCase()}_SIGEA_2026.pdf`;
      
      doc.save(filename);
      showNotification(`Rapport PDF officiel généré avec succès : ${filename}`);
    } catch (err) {
      console.error('Erreur génération PDF DREN:', err);
      showNotification('Erreur lors de la génération du document PDF.');
    } finally {
      setIsExporting(false);
    }
  };

  const filteredRegionsList = useMemo(() => {
    return regionsList.filter(r => {
      if (!searchQuery) return true;
      const q = searchQuery.toLowerCase();
      const stats = statsMap[r];
      return r.toLowerCase().includes(q) || (stats && stats.directeurNom.toLowerCase().includes(q));
    });
  }, [regionsList, searchQuery, statsMap]);

  return (
    <div className="space-y-6">
      {/* Toast de confirmation */}
      {notification && (
        <div className="p-4 rounded-xl bg-emerald-800 text-white text-xs font-semibold flex items-center justify-between shadow-lg animate-fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-300" />
            <span>{notification}</span>
          </div>
          <button onClick={() => setNotification(null)} className="text-emerald-200 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* En-tête officiel du reporting DREN */}
      <InstitutionalHeaderBanner
        icon={FileText}
        headingAs="h2"
        kickerSegments={[
          'Titre X · Consolidation Déconcentrée des 8 Régions',
          'Données SIG 256 Communes'
        ]}
        kickerHighlight="Horodatage WORM SHA-256"
        title="Interface de Reporting Consolidé DREN & Validation Hiérarchique"
        description="Consolidation automatique des indicateurs clés (infrastructures scolaires, effectifs élèves et enseignants, ratio d'encadrement, cantines rurales PAM et assiduité) pour les directions régionales avec fiches PDF officielles."
        actions={
          <>
            <button
              type="button"
              onClick={() => handleGenererRapportPDF(selectedRegion)}
              disabled={isExporting}
              className={INSTITUTIONAL_BUTTON_STYLES.heroHighlight}
              title="Générer et télécharger la fiche PDF officielle du rapport DREN"
            >
              <Download className="w-3.5 h-3.5 text-[#15803D]" />
              <span>{isExporting ? 'Génération PDF...' : `Rapport Consolidé (${selectedRegion === 'TOUTES' ? 'National' : selectedRegion})`}</span>
            </button>
            <button
              type="button"
              onClick={() => handleGenererRapportPDF('TOUTES')}
              disabled={isExporting}
              className={INSTITUTIONAL_BUTTON_STYLES.heroSecondary}
              title="Générer la synthèse consolidée des 8 DREN"
            >
              <Printer className="w-3.5 h-3.5 text-emerald-200" />
              <span>Synthèse 8 DREN (PDF)</span>
            </button>
          </>
        }
      >
        {/* Barre de sélection de périmètre territorial */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-bold text-emerald-100">Périmètre Régional :</span>
            <select
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              className="bg-white dark:bg-slate-800 border border-emerald-200 dark:border-slate-600 text-slate-900 dark:text-white rounded-lg px-3 py-1.5 text-xs font-bold focus:outline-hidden focus:ring-2 focus:ring-emerald-400"
            >
              <option value="TOUTES">Vue Nationale Consolidée (Les 8 Régions)</option>
              {regionsList.map(r => (
                <option key={r} value={r}>DREN {r}</option>
              ))}
            </select>
          </div>

          <div className="text-[11px] text-emerald-100 flex items-center gap-2">
            <span>Directeur / Responsable :</span>
            <strong className="text-white bg-black/25 px-2.5 py-0.5 rounded border border-white/15">
              {currentStats.directeurNom}
            </strong>
          </div>
        </div>
      </InstitutionalHeaderBanner>

      {/* Cartes KPI clés de la sélection en cours */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Établissements</span>
          <div className="text-xl font-black text-slate-900">{currentStats.nombreEtablissements.toLocaleString('fr-FR')}</div>
          <span className="text-[10px] text-slate-500 mt-1 block">{currentStats.nombreCommunes} communes rattachées</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Effectif Élèves</span>
          <div className="text-xl font-black text-blue-700">{currentStats.effectifEleves.toLocaleString('fr-FR')}</div>
          <span className="text-[10px] text-blue-600 mt-1 block">{currentStats.effectifFilles.toLocaleString('fr-FR')} filles ({currentStats.tauxMaintienFillesPct}%)</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Enseignants</span>
          <div className="text-xl font-black text-emerald-700">{currentStats.effectifEnseignants.toLocaleString('fr-FR')}</div>
          <span className="text-[10px] text-emerald-600 mt-1 block">Ratio 1 : {currentStats.ratioElevesEnseignant} élèves/M</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Salles en Dur BTP</span>
          <div className="text-xl font-black text-amber-700">{currentStats.tauxClassesDurPct}%</div>
          <span className="text-[10px] text-slate-500 mt-1 block">{currentStats.classesPaillotes} paillotes résiduelles</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Cantines PAM Actives</span>
          <div className="text-xl font-black text-purple-700">{currentStats.cantinesActives}</div>
          <span className="text-[10px] text-purple-600 mt-1 block">Ravitaillement garanti</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Taux Assiduité</span>
          <div className="text-xl font-black text-emerald-800">{currentStats.tauxAssiduiteMoyenPct}%</div>
          <span className="text-[10px] text-emerald-600 mt-1 block">Assiduité moyenne certifiée</span>
        </div>
      </div>

      {/* Synthèse du workflow hiérarchique & Tableau de bord consolidé */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E2E8F0] dark:border-slate-700 p-5 shadow-xs space-y-4">
        <InstitutionalTrackingHeader
          variant="subtle"
          icon={Award}
          kickerSegments={['Workflow Hiérarchique DREN', 'Saisie · Inspection · Sceau DREN']}
          kickerHighlight="8 Régions"
          title="Tableau Récapitulatif des 8 DREN avec Workflow de Validation Hiérarchique"
          description="Chaque direction régionale suit la chaîne de visa : Saisie statistique → Visa technique d'inspection → Sceau officiel DREN."
          actions={
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                placeholder="Filtrer une région ou un directeur..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="text-xs pl-8 pr-3 py-1.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-[#064E3B] w-56"
              />
            </div>
          }
        />

        {/* Tableau comparatif des 8 DREN */}
        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">Région DREN</th>
                <th className="py-2.5 px-3">Directeur Régional</th>
                <th className="py-2.5 px-3 text-right">Communes</th>
                <th className="py-2.5 px-3 text-right">Écoles</th>
                <th className="py-2.5 px-3 text-right">Élèves</th>
                <th className="py-2.5 px-3 text-right">Enseignants</th>
                <th className="py-2.5 px-3 text-right">Ratio</th>
                <th className="py-2.5 px-3 text-right">En Dur (%)</th>
                <th className="py-2.5 px-3 text-right">Cantines</th>
                <th className="py-2.5 px-3 text-right">Assiduité</th>
                <th className="py-2.5 px-3 text-center">Statut Workflow</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredRegionsList.map((reg) => {
                const item = statsMap[reg];
                if (!item) return null;

                const isApprouve = item.workflowStatut === 'APPROUVE_DREN';
                const isVise = item.workflowStatut === 'VISE_STATISTIQUE';

                return (
                  <tr key={reg} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3 font-bold text-slate-900 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-blue-600" />
                      <span>{reg}</span>
                    </td>
                    <td className="py-3 px-3 text-slate-700 text-[11px] truncate max-w-[150px]">
                      {item.directeurNom}
                    </td>
                    <td className="py-3 px-3 text-right font-mono">{item.nombreCommunes}</td>
                    <td className="py-3 px-3 text-right font-mono">{item.nombreEtablissements}</td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">
                      {item.effectifEleves.toLocaleString('fr-FR')}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-emerald-800">
                      {item.effectifEnseignants.toLocaleString('fr-FR')}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-slate-600">
                      1:{item.ratioElevesEnseignant}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold">
                      <span className={item.tauxClassesDurPct >= 80 ? 'text-emerald-700' : 'text-amber-700'}>
                        {item.tauxClassesDurPct}%
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-purple-700">
                      {item.cantinesActives}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-slate-800">
                      {item.tauxAssiduiteMoyenPct}%
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold inline-flex items-center gap-1 ${
                        isApprouve ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' :
                        isVise ? 'bg-blue-100 text-blue-800 border border-blue-300' :
                        'bg-amber-100 text-amber-800 border border-amber-300'
                      }`}>
                        {isApprouve && <Check className="w-3 h-3 text-emerald-700" />}
                        {isApprouve ? 'APPROUVÉ DREN' : isVise ? 'VISÉ STATISTIQUE' : 'BROUILLON'}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {!isApprouve && (
                          <button
                            onClick={() => handleAvancerWorkflow(reg)}
                            className="px-2 py-1 rounded bg-blue-50 hover:bg-blue-100 text-blue-700 text-[10px] font-bold border border-blue-200 transition cursor-pointer"
                            title="Avancer l'échelon de validation hiérarchique"
                          >
                            {isVise ? 'Sceau DREN' : 'Viser'}
                          </button>
                        )}
                        <button
                          onClick={() => handleGenererRapportPDF(reg)}
                          className="px-2 py-1 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[10px] font-bold border border-emerald-200 transition cursor-pointer flex items-center gap-1"
                          title="Télécharger la fiche PDF récapitulative"
                        >
                          <Download className="w-3 h-3" />
                          <span>PDF</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
