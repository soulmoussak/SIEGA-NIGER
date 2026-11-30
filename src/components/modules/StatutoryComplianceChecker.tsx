/**
 * SIGEA-MEN Niger - Composant Vérificateur de Conformité Statutaire
 * Analyse et compare les affectations RH actuelles avec les textes de loi nigériens
 * (Loi 2007-26, Décret 2024-042/PRN/MEN, Décret 2021-349, Arrêté 0117/MEN/SG)
 * pour détecter les erreurs de nomination, d'attribution de grade et d'incompatibilité légale.
 */

import React, { useState, useMemo } from 'react';
import { 
  Scale, 
  ShieldAlert, 
  AlertTriangle, 
  CheckCircle2, 
  AlertCircle, 
  Search, 
  Filter, 
  FileText, 
  Award, 
  Users, 
  Building2, 
  Download, 
  Printer, 
  RefreshCw, 
  Eye, 
  Check, 
  X, 
  ChevronRight, 
  BookOpen, 
  Clock, 
  HelpCircle,
  FileCheck2,
  FileEdit,
  Landmark,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { 
  AnomalieConformiteStatutaire, 
  RapportConformiteStatutaire, 
  TypeAnomalieStatutaire, 
  SeveriteAnomalieStatutaire, 
  StatutResolutionAnomalie,
  SIGEAUser 
} from '../../types/sigea';
import { StatutoryComplianceService } from '../../services/statutoryComplianceService';

interface StatutoryComplianceCheckerProps {
  currentUser: SIGEAUser;
  onNavigateToOrganigramme?: () => void;
}

export const StatutoryComplianceChecker: React.FC<StatutoryComplianceCheckerProps> = ({
  currentUser,
  onNavigateToOrganigramme
}) => {
  const [anomalies, setAnomalies] = useState<AnomalieConformiteStatutaire[]>(
    StatutoryComplianceService.getAnomaliesStatutaires()
  );
  const [rapport, setRapport] = useState<RapportConformiteStatutaire>(
    StatutoryComplianceService.getRapportConformiteStatutaire()
  );

  // Filtres
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSeverite, setFilterSeverite] = useState<string>('TOUTES');
  const [filterTypeAnomalie, setFilterTypeAnomalie] = useState<string>('TOUS');
  const [filterStatut, setFilterStatut] = useState<string>('TOUS');
  const [filterRegion, setFilterRegion] = useState<string>('TOUTES');

  // Modal détails & régularisation
  const [selectedAnomalie, setSelectedAnomalie] = useState<AnomalieConformiteStatutaire | null>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [isRegulariserModalOpen, setIsRegulariserModalOpen] = useState(false);
  const [motifRegularisation, setMotifRegularisation] = useState('');
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Rafraîchir l'analyse
  const handleRefresh = () => {
    setIsProcessing(true);
    setTimeout(() => {
      const data = StatutoryComplianceService.getAnomaliesStatutaires();
      setAnomalies(data);
      setRapport(StatutoryComplianceService.getRapportConformiteStatutaire());
      setIsProcessing(false);
      setNotification({
        type: 'success',
        message: 'Contrôle républicain réexécuté avec succès sur les textes nigériens en vigueur.'
      });
      setTimeout(() => setNotification(null), 5000);
    }, 400);
  };

  // Filtrage des anomalies
  const filteredAnomalies = useMemo(() => {
    return anomalies.filter(a => {
      const matchSearch = 
        a.nomComplet.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.matricule.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.posteActuel.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.structureNom.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.texteDeLoiViole.toLowerCase().includes(searchQuery.toLowerCase());

      const matchSeverite = filterSeverite === 'TOUTES' || a.severite === filterSeverite;
      const matchType = filterTypeAnomalie === 'TOUS' || a.typeAnomalie === filterTypeAnomalie;
      const matchStatut = filterStatut === 'TOUS' || a.statutResolution === filterStatut;
      const matchRegion = filterRegion === 'TOUTES' || a.region === filterRegion;

      return matchSearch && matchSeverite && matchType && matchStatut && matchRegion;
    });
  }, [anomalies, searchQuery, filterSeverite, filterTypeAnomalie, filterStatut, filterRegion]);

  // Régularisation
  const handleConfirmRegularisation = async () => {
    if (!selectedAnomalie || !motifRegularisation.trim()) return;
    setIsProcessing(true);

    const res = await StatutoryComplianceService.regulariserAnomalie(
      selectedAnomalie.id,
      currentUser,
      motifRegularisation.trim()
    );

    if (res.succes) {
      const updatedList = StatutoryComplianceService.getAnomaliesStatutaires();
      setAnomalies(updatedList);
      setRapport(StatutoryComplianceService.getRapportConformiteStatutaire());
      setIsRegulariserModalOpen(false);
      setIsDetailsModalOpen(false);
      setNotification({
        type: 'success',
        message: `Anomalie « ${selectedAnomalie.id} » régularisée avec succès. Empreinte WORM scellée.`
      });
      setTimeout(() => setNotification(null), 6000);
    } else {
      setNotification({
        type: 'error',
        message: res.erreur || 'Erreur lors de la régularisation'
      });
      setTimeout(() => setNotification(null), 6000);
    }
    setIsProcessing(false);
  };

  // Export JSON / CSV
  const handleExportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(rapport, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `AUDIT_CONFORMITE_STATUTAIRE_MEN_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="space-y-6">
      {/* Notification Toast */}
      {notification && (
        <div className={`p-4 rounded-xl border flex items-center justify-between gap-3 shadow-md animate-fadeIn ${
          notification.type === 'success' 
            ? 'bg-emerald-50 border-emerald-300 text-emerald-900' 
            : 'bg-rose-50 border-rose-300 text-rose-900'
        }`}>
          <div className="flex items-center gap-2 text-xs font-bold">
            {notification.type === 'success' ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : <AlertTriangle className="w-5 h-5 text-rose-600" />}
            {notification.message}
          </div>
          <button onClick={() => setNotification(null)} className="text-slate-400 hover:text-slate-700">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* En-tête Régalien du Vérificateur */}
      <div className="bg-white rounded-2xl border-2 border-emerald-800/30 p-6 shadow-xs relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-emerald-50 rounded-full blur-2xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono font-bold bg-emerald-800 text-white shadow-2xs">
                <Landmark className="w-3.5 h-3.5" />
                FONCTION PUBLIQUE DU NIGER
              </span>
              <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">
                Loi 2007-26 & Décret N° 2024-042/PRN/MEN
              </span>
              <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-blue-100 text-blue-900 border border-blue-300">
                Arrêté 0117/MEN/SG
              </span>
            </div>

            <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
              <Scale className="w-6 h-6 text-emerald-700" />
              Vérificateur de Conformité Statutaire des Nominations & Grades RH
            </h2>

            <p className="text-xs text-slate-600 max-w-4xl leading-relaxed">
              Moteur de confrontation automatisé comparant chaque affectation et nomination avec le <strong>Statut Général de la Fonction Publique Nigérienne</strong> (Loi 2007-26), la grille indiciaire des catégories <strong>A1, A2, B1, B2, C</strong>, les décrets d'organisation ministérielle et les conditions strictes de nomination (Décret en Conseil des Ministres sous proposition de <strong>Mr Le Ministre de l&apos;Éducation Nationale</strong> vs Arrêté ou Décision). Détecte les incompatibilités de grade, vices d'actes de nomination et cumuls prohibés.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isProcessing}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center gap-2 cursor-pointer transition-colors border border-slate-300"
            >
              <RefreshCw className={`w-4 h-4 text-slate-600 ${isProcessing ? 'animate-spin' : ''}`} />
              Réanalyser le Référentiel
            </button>

            <button
              type="button"
              onClick={handleExportData}
              className="px-4 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs flex items-center gap-2 shadow-sm cursor-pointer transition-all hover:scale-102"
            >
              <Download className="w-4 h-4" />
              Exporter Rapport d'Audit Statutaire
            </button>
          </div>
        </div>

        {/* Baromètre Synthétique des Ratios de Conformité */}
        <div className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-[10px] text-slate-500 font-semibold uppercase">Score Conformité Statutaire</div>
            <div className="text-xl font-black text-emerald-800">{rapport.scoreConformiteStatutaire}%</div>
            <div className="text-[10px] text-emerald-700 font-medium">Standards Républicains 2026</div>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-[10px] text-slate-500 font-semibold uppercase">Acteurs RH Contrôlés</div>
            <div className="text-xl font-black text-slate-900">{rapport.totalActeursVerifies}</div>
            <div className="text-[10px] text-slate-500">{rapport.totalConformes} dossiers conformes</div>
          </div>

          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200">
            <div className="text-[10px] text-rose-800 font-semibold uppercase">Anomalies Bloquantes</div>
            <div className="text-xl font-black text-rose-800">{rapport.anomaliesBloquantes}</div>
            <div className="text-[10px] text-rose-700 font-bold">Action Ministérielle Requise</div>
          </div>

          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
            <div className="text-[10px] text-amber-800 font-semibold uppercase">Anomalies Majeures</div>
            <div className="text-xl font-black text-amber-800">{rapport.anomaliesMajeures}</div>
            <div className="text-[10px] text-amber-700 font-medium">À régulariser sous 30 jours</div>
          </div>

          <div className="p-3 rounded-xl bg-blue-50 border border-blue-200">
            <div className="text-[10px] text-blue-800 font-semibold uppercase">Anomalies Mineures</div>
            <div className="text-xl font-black text-blue-800">{rapport.anomaliesMineures}</div>
            <div className="text-[10px] text-blue-700 font-medium">Ajustements dérogatoires</div>
          </div>

          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
            <div className="text-[10px] text-emerald-800 font-semibold uppercase">Régularisés WORM</div>
            <div className="text-xl font-black text-emerald-800">
              {anomalies.filter(a => a.statutResolution === 'REGULARISE').length}
            </div>
            <div className="text-[10px] text-emerald-700 font-medium">Actes rectificatifs pris</div>
          </div>
        </div>
      </div>

      {/* Règles Fondatrices Contrôlées en Accordéon Rapide */}
      <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-emerald-800" />
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
              Corpus Légal & Exigences Statutaires Vérifiées Automatiquement (7 Règles)
            </h3>
          </div>
          <span className="text-[11px] text-slate-500 font-mono">Loi 2007-26 & Textes subséquents</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
          {StatutoryComplianceService.REGLES_STATUTAIRES.map((reg) => (
            <div key={reg.code} className="p-2.5 rounded-lg bg-white border border-slate-200 shadow-2xs space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-bold text-emerald-900 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                  {reg.code}
                </span>
                <span className={`text-[9px] font-black px-1.5 py-0.2 rounded ${
                  reg.severite === 'BLOQUANT' ? 'bg-rose-100 text-rose-900' : 'bg-amber-100 text-amber-900'
                }`}>
                  {reg.severite}
                </span>
              </div>
              <h4 className="font-bold text-slate-800 text-[11px] leading-tight">{reg.nom}</h4>
              <p className="text-[10px] text-slate-500 line-clamp-2">{reg.description}</p>
              <div className="text-[9px] font-mono text-slate-400">Réf : {reg.baseLegale}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Barre de Recherche et Filtres Avancés */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher par nom, matricule, poste, texte de loi violé..."
              className="w-full text-xs pl-9 pr-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <select
              value={filterSeverite}
              onChange={(e) => setFilterSeverite(e.target.value)}
              className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            >
              <option value="TOUTES">Toutes Sévérités</option>
              <option value="BLOQUANT">Bloquant Uniquement</option>
              <option value="MAJEUR">Majeur Uniquement</option>
              <option value="MINEUR">Mineur Uniquement</option>
            </select>

            <select
              value={filterTypeAnomalie}
              onChange={(e) => setFilterTypeAnomalie(e.target.value)}
              className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600 max-w-[200px]"
            >
              <option value="TOUS">Tous Types d'Anomalies</option>
              <option value="GRADE_INCOMPATIBLE">Grade Incompatible (Ex: B en Direction)</option>
              <option value="TYPE_ACTE_ILLEGAL">Acte Illégal (Arrêté vs Décret CM)</option>
              <option value="ANCIENNETE_INSUFFISANTE">Ancienneté Insuffisante</option>
              <option value="CUMUL_ORDONNATEUR_COMPTABLE">Cumul Ordonnateur / Comptable</option>
              <option value="DETACHEMENT_EXPIRE_OU_IRREGULIER">Détachement Expiré</option>
            </select>

            <select
              value={filterStatut}
              onChange={(e) => setFilterStatut(e.target.value)}
              className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            >
              <option value="TOUS">Tous Statuts</option>
              <option value="A_TRAITER">À Traiter</option>
              <option value="EN_COURS_REGULARISATION">En cours de régularisation</option>
              <option value="REGULARISE">Régularisé (Scellé WORM)</option>
            </select>

            <select
              value={filterRegion}
              onChange={(e) => setFilterRegion(e.target.value)}
              className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            >
              <option value="TOUTES">Toutes Régions</option>
              <option value="Niamey">Niamey</option>
              <option value="Dosso">Dosso</option>
              <option value="Tahoua">Tahoua</option>
              <option value="Maradi">Maradi</option>
              <option value="Zinder">Zinder</option>
              <option value="Tillabéri">Tillabéri</option>
              <option value="Diffa">Diffa</option>
              <option value="Agadez">Agadez</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100">
          <span>{filteredAnomalies.length} anomalie(s) détectée(s) selon les critères de recherche</span>
          <span className="font-mono text-emerald-800 font-semibold">Référentiel National Vérifié : Arrêté 0117/MEN & Loi 2007-26</span>
        </div>
      </div>

      {/* Liste des Anomalies Détectées */}
      <div className="space-y-3">
        {filteredAnomalies.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <h3 className="text-sm font-bold text-slate-800">Aucune Incohérence Statutaire Détectée</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Toutes les affectations RH et nominations sélectionnées sont parfaitement conformes aux statuts de la Fonction Publique Nigérienne et aux décrets d'organisation ministériels.
            </p>
          </div>
        ) : (
          filteredAnomalies.map((anom) => (
            <div 
              key={anom.id}
              className={`bg-white rounded-xl border p-4.5 transition-all shadow-2xs hover:shadow-xs space-y-3 ${
                anom.severite === 'BLOQUANT' 
                  ? 'border-l-4 border-l-rose-600 border-slate-200' 
                  : anom.severite === 'MAJEUR'
                    ? 'border-l-4 border-l-amber-500 border-slate-200'
                    : 'border-l-4 border-l-blue-500 border-slate-200'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[10px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                      {anom.id}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      anom.severite === 'BLOQUANT' 
                        ? 'bg-rose-100 text-rose-900 border border-rose-300' 
                        : anom.severite === 'MAJEUR'
                          ? 'bg-amber-100 text-amber-900 border border-amber-300'
                          : 'bg-blue-100 text-blue-900 border border-blue-300'
                    }`}>
                      {anom.severite === 'BLOQUANT' ? 'Régularisation Bloquante' : anom.severite === 'MAJEUR' ? 'Irrégularité Majeure' : 'Anomalie Mineure'}
                    </span>
                    <span className="text-[10px] font-semibold text-slate-600 bg-slate-50 px-2 py-0.5 rounded border border-slate-200">
                      {anom.typeAnomalie.replace(/_/g, ' ')}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      anom.statutResolution === 'REGULARISE'
                        ? 'bg-emerald-100 text-emerald-900'
                        : anom.statutResolution === 'EN_COURS_REGULARISATION'
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-slate-100 text-slate-700'
                    }`}>
                      {anom.statutResolution === 'REGULARISE' ? 'Régularisé au WORM' : anom.statutResolution === 'EN_COURS_REGULARISATION' ? 'En cours de visa' : 'À Traiter'}
                    </span>
                  </div>

                  <h3 className="font-black text-slate-900 text-sm">{anom.titreAnomalie}</h3>
                  <div className="text-xs text-slate-600 font-medium flex flex-wrap items-center gap-2">
                    <span>Agent : <strong className="text-slate-800">{anom.nomComplet}</strong> ({anom.matricule})</span>
                    <span>·</span>
                    <span>Poste : <strong>{anom.posteActuel}</strong> (Niveau {anom.niveauHierarchique})</span>
                    <span>·</span>
                    <span>Grade FP : <strong className="text-emerald-900 font-mono">Catégorie {anom.categorieFP}</strong> (Échelon {anom.echelon}, Indice {anom.indice})</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedAnomalie(anom);
                      setIsDetailsModalOpen(true);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors border border-slate-300"
                  >
                    <Eye className="w-3.5 h-3.5 text-slate-600" />
                    Examiner
                  </button>

                  {anom.statutResolution !== 'REGULARISE' && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedAnomalie(anom);
                        setMotifRegularisation(
                          `Mise en conformité républicaine selon ${anom.projetActeCorrection.titreProjet}. Projet validé sous visa de Mr Le Ministre de l'Éducation Nationale.`
                        );
                        setIsRegulariserModalOpen(true);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
                    >
                      <FileEdit className="w-3.5 h-3.5" />
                      Régulariser
                    </button>
                  )}
                </div>
              </div>

              {/* Encadré de confrontation juridique : Texte de loi vs Situation Actuelle */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 text-xs">
                <div className="p-3 rounded-lg bg-rose-50/60 border border-rose-200/80 space-y-1">
                  <div className="flex items-center gap-1 text-[11px] font-bold text-rose-900 uppercase">
                    <Scale className="w-3.5 h-3.5 text-rose-700" />
                    Texte de Loi Nigérien Enfreint
                  </div>
                  <div className="font-mono text-[11px] text-rose-950 font-bold">{anom.texteDeLoiViole}</div>
                  <div className="text-[11px] text-rose-900/90 leading-relaxed">{anom.exigenceLegale}</div>
                </div>

                <div className="p-3 rounded-lg bg-amber-50/60 border border-amber-200/80 space-y-1">
                  <div className="flex items-center gap-1 text-[11px] font-bold text-amber-900 uppercase">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-700" />
                    Situation Constatée dans l'Affectation
                  </div>
                  <div className="text-[11px] text-amber-950 font-medium">{anom.situationActuelle}</div>
                  <div className="text-[10px] text-amber-800/90">
                    Acte d'origine : <strong>{anom.acteNominationReference}</strong> ({anom.acteNominationType}) signé par {anom.acteNominationSignataire}
                  </div>
                </div>
              </div>

              {/* Recommandation Corrective Officielle */}
              <div className="p-2.5 rounded-lg bg-emerald-50/50 border border-emerald-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-bold text-emerald-900 uppercase flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-emerald-700" />
                    Recommandation Corrective & Projet d'Acte :
                  </span>
                  <div className="text-slate-800 text-[11px] font-medium">{anom.recommandationCorrective}</div>
                </div>
                <div className="shrink-0 text-right">
                  <span className="inline-block px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-white text-emerald-900 border border-emerald-300">
                    {anom.projetActeCorrection.typeActeSuggere}
                  </span>
                  <div className="text-[10px] text-slate-500">Délai maxi : {anom.projetActeCorrection.delaiRegularisationJours}j</div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* --- MODAL 1 : DÉTAILS COMPLETS DE L'ANOMALIE & PROJET D'ARRETE --- */}
      {isDetailsModalOpen && selectedAnomalie && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-3xl w-full border border-slate-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2.5">
                <Scale className="w-5 h-5 text-emerald-800" />
                <div>
                  <h3 className="font-black text-slate-900 text-sm">
                    Fiche d'Instruction de Non-Conformité Statutaire
                  </h3>
                  <div className="text-xs text-slate-500 font-mono">
                    Réf : {selectedAnomalie.id} · Détecté le {selectedAnomalie.dateDetection}
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setIsDetailsModalOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-200 text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="text-slate-500 uppercase font-semibold text-[10px]">Identité & Position Administrative de l'Agent</div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <span className="text-slate-500">Nom complet :</span>
                    <div className="font-bold text-slate-900">{selectedAnomalie.nomComplet}</div>
                  </div>
                  <div>
                    <span className="text-slate-500">Matricule FP :</span>
                    <div className="font-bold font-mono text-slate-900">{selectedAnomalie.matricule}</div>
                  </div>
                  <div>
                    <span className="text-slate-500">Grade & Catégorie :</span>
                    <div className="font-bold text-emerald-800">Catégorie {selectedAnomalie.categorieFP} (Éch. {selectedAnomalie.echelon})</div>
                  </div>
                  <div>
                    <span className="text-slate-500">Corps :</span>
                    <div className="font-bold text-slate-900">{selectedAnomalie.corps}</div>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-200">
                  <div>
                    <span className="text-slate-500">Structure de rattachement :</span>
                    <div className="font-bold text-slate-900">{selectedAnomalie.structureNom}</div>
                  </div>
                  <div>
                    <span className="text-slate-500">Poste / Rôle SI :</span>
                    <div className="font-bold text-slate-900">{selectedAnomalie.posteActuel}</div>
                  </div>
                  <div>
                    <span className="text-slate-500">Région :</span>
                    <div className="font-bold text-slate-900">{selectedAnomalie.region}</div>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-rose-900 uppercase flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 text-rose-700" />
                    Qualification Juridique de l'Irrégularité
                  </span>
                  <span className="px-2 py-0.5 rounded font-bold text-[10px] bg-rose-200 text-rose-950">
                    {selectedAnomalie.severite}
                  </span>
                </div>
                <h4 className="font-bold text-rose-950 text-sm">{selectedAnomalie.titreAnomalie}</h4>
                <p className="text-rose-900 leading-relaxed">{selectedAnomalie.description}</p>
                <div className="pt-2 border-t border-rose-200 text-[11px] text-rose-950">
                  <strong>Texte Républicain Enfreint :</strong> {selectedAnomalie.texteDeLoiViole}
                </div>
                <div className="text-[11px] text-rose-900">
                  <strong>Impact & Risque contentieux :</strong> {selectedAnomalie.impactRisque}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-3">
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-900 uppercase">
                  <FileText className="w-4 h-4 text-emerald-700" />
                  Projet d'Acte Rectificatif Homologué par la Cellule Juridique
                </div>
                <div className="space-y-1.5">
                  <div className="font-bold text-slate-900 text-xs">
                    {selectedAnomalie.projetActeCorrection.titreProjet}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-slate-700">
                    <div>
                      <strong>Signataire compétent :</strong> {selectedAnomalie.projetActeCorrection.signataireRequis}
                    </div>
                    <div>
                      <strong>Visas nécessaires :</strong> {selectedAnomalie.projetActeCorrection.visaRequis}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setIsDetailsModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold cursor-pointer"
              >
                Fermer
              </button>

              {selectedAnomalie.statutResolution !== 'REGULARISE' && (
                <button
                  type="button"
                  onClick={() => {
                    setMotifRegularisation(
                      `Mise en conformité républicaine selon ${selectedAnomalie.projetActeCorrection.titreProjet}. Projet validé sous visa de Mr Le Ministre de l'Éducation Nationale.`
                    );
                    setIsRegulariserModalOpen(true);
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold flex items-center gap-2 cursor-pointer shadow-xs"
                >
                  <FileCheck2 className="w-4 h-4" />
                  Engager la Régularisation WORM
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* --- MODAL 2 : CONFIRMATION RÉGULARISATION AVEC JUSTIFICATION --- */}
      {isRegulariserModalOpen && selectedAnomalie && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-2xl p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-800 shrink-0">
                <FileCheck2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">
                  Régularisation Statutaire & Scellement d'Audit
                </h3>
                <div className="text-xs text-slate-500 font-mono">
                  Dossier : {selectedAnomalie.matricule} ({selectedAnomalie.nomComplet})
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Vous allez certifier la régularisation statutaire de cet agent. Cette action modifiera son statut dans le référentiel et sera <strong>scellée de manière inaltérable dans le registre d'audit WORM</strong> avec horodatage RFC 3161 et signature de l'administrateur.
            </p>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">
                Motif régalien & Référence de l'Acte de Régularisation :
              </label>
              <textarea
                value={motifRegularisation}
                onChange={(e) => setMotifRegularisation(e.target.value)}
                rows={3}
                placeholder="Indiquez le numéro de l'arrêté ministériel modificatif ou le décret de régularisation..."
                className="w-full text-xs p-3 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600 font-sans"
              />
            </div>

            <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-900">
              <strong>Visa d'Autorité :</strong> Conforme aux directives de <strong>Mr Le Ministre de l&apos;Éducation Nationale</strong>.
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsRegulariserModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleConfirmRegularisation}
                disabled={isProcessing || !motifRegularisation.trim()}
                className="px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold flex items-center gap-2 cursor-pointer shadow-xs disabled:opacity-50"
              >
                {isProcessing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                Valider et Sceller au Registre
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
