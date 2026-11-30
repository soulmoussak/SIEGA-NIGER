import React, { useState, useMemo } from 'react';
import {
  AlertTriangle,
  Send,
  CheckCircle2,
  BellRing,
  Building,
  GraduationCap,
  Droplets,
  Sun,
  Flame,
  Search,
  Filter,
  FileDown,
  ExternalLink,
  MapPin,
  Clock,
  ShieldAlert,
  ArrowRight,
  Eye,
  RefreshCw,
  Sparkles,
  Layers,
  ChevronRight,
  Check
} from 'lucide-react';
import { CommuneNiger } from '../../data/communesNigerData';
import { MinisterialPdfExportService } from '../../utils/ministerialPdfExport';
import { AuditLogger } from '../../services/auditLogger';
import { SIGEAUser } from '../../types/sigea';

interface TableauBesoinsUrgentsViewProps {
  communes: CommuneNiger[];
  currentUser: SIGEAUser;
  onSelectCommune?: (codeCommune: string) => void;
  onOpenDrenEdit?: (commune: CommuneNiger) => void;
}

export interface AlerteDrenRecord {
  codeCommune: string;
  nomCommune: string;
  region: string;
  dateEmission: string;
  heureEmission: string;
  numeroTelegramme: string;
  niveauPriorite: 'CRITIQUE_VITAL' | 'HAUTE_URGENCE' | 'PRIORITAIRE';
  actionsPrescrites: string[];
  destinataireDren: string;
  emetteur: string;
  statutTransmission: 'TRANSMIS_DREN' | 'ACCUSE_RECEPTION_SIGNE' | 'EQUIPE_DEPECHEE';
}

interface ZoneBlancheDiagnostic {
  commune: CommuneNiger;
  isZoneBlanche: boolean;
  scoreUrgence: number; // 0 à 100
  totalSalles: number;
  totalPaillotes: number;
  tauxPaillotes: number;
  sansEauCount: number;
  tauxSansEau: number;
  sansSolaireCount: number;
  tauxSansSolaire: number;
  hasCollegeOrLycee: boolean;
  ratioElevesEnseignant: number;
  actionsRecommandees: string[];
  motifPrincipal: string;
}

export const TableauBesoinsUrgentsView: React.FC<TableauBesoinsUrgentsViewProps> = ({
  communes,
  currentUser,
  onSelectCommune,
  onOpenDrenEdit
}) => {
  // Filtres
  const [filterRegion, setFilterRegion] = useState<string>('TOUTES');
  const [filterTypeUrgence, setFilterTypeUrgence] = useState<'TOUS' | 'ZONE_BLANCHE_SEULE' | 'CRITIQUE_SCORE_60'>('ZONE_BLANCHE_SEULE');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Registre des alertes transmises aux DREN (stocké dans le state local)
  const [alertesEmises, setAlertesEmises] = useState<Map<string, AlerteDrenRecord>>(() => {
    // Alertes initiales simulées déjà transmises
    const initialMap = new Map<string, AlerteDrenRecord>();
    initialMap.set('COM-TIL-12', {
      codeCommune: 'COM-TIL-12',
      nomCommune: 'Abala',
      region: 'Tillabéri',
      dateEmission: '08/10/2026',
      heureEmission: '14:22',
      numeroTelegramme: 'TEL-URG-DREN-TIL-2026-0042',
      niveauPriorite: 'CRITIQUE_VITAL',
      actionsPrescrites: [
        'Dépêchement d\'une mission conjointe DREN-ICEP sous 48h',
        'Installation de 4 tentes scolaires ignifugées d\'urgence',
        'Affectation d\'office de 6 instituteurs adjoints'
      ],
      destinataireDren: 'Direction Régionale de l\'Éducation Nationale de Tillabéri (DREN)',
      emetteur: 'Secrétariat Général du MEN / SIG National',
      statutTransmission: 'ACCUSE_RECEPTION_SIGNE'
    });
    return initialMap;
  });

  // Modale de prévisualisation de l'alerte DREN
  const [selectedAlerteModal, setSelectedAlerteModal] = useState<AlerteDrenRecord | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Diagnostic à partir des données communales pour identifier les zones blanches
  const diagnostics = useMemo<ZoneBlancheDiagnostic[]>(() => {
    return communes.map((c) => {
      let totalSalles = 0;
      let totalPaillotes = 0;
      let sansEauCount = 0;
      let sansSolaireCount = 0;
      let hasCollegeOrLycee = false;

      c.villagesPrincipaux.forEach((v) => {
        const sDur = v.nombreSalles || 6;
        const sPail = v.nombreSallesPaillotes || 0;
        totalSalles += sDur + sPail;
        totalPaillotes += sPail;
        if (!v.statutPointEau) sansEauCount++;
        if (!v.statutSolaire) sansSolaireCount++;
        if (v.typesEcoles.some((t) => t === 'COLLEGE' || t === 'LYCEE')) {
          hasCollegeOrLycee = true;
        }
      });

      const totalVillages = Math.max(1, c.villagesPrincipaux.length);
      const tauxPaillotes = totalSalles > 0 ? Math.round((totalPaillotes / totalSalles) * 100) : 15;
      const tauxSansEau = Math.round((sansEauCount / totalVillages) * 100);
      const tauxSansSolaire = Math.round((sansSolaireCount / totalVillages) * 100);
      const ratioElevesEnseignant =
        c.effectifEnseignants > 0 ? Math.round(c.effectifElevesCommune / c.effectifEnseignants) : 45;

      // Détection Zone Blanche :
      // Commune rurale avec très faible taux de scolarisation (< 50%),
      // OU absence complète de cycle secondaire (aucun collège/lycée)
      // OU moins de 8 écoles pour toute la commune rurale
      const isZoneBlanche =
        c.type === 'RURALE' &&
        (!hasCollegeOrLycee || c.tauxScolarisation < 48 || c.nombreEtablissementsTotal < 6);

      // Score d'urgence 0-100
      let scoreUrgence = 0;
      if (isZoneBlanche) scoreUrgence += 35;
      if (tauxPaillotes >= 35) scoreUrgence += 25;
      else if (tauxPaillotes >= 20) scoreUrgence += 15;

      if (tauxSansEau >= 50) scoreUrgence += 15;
      if (tauxSansSolaire >= 60) scoreUrgence += 10;
      if (ratioElevesEnseignant >= 50) scoreUrgence += 15;

      scoreUrgence = Math.min(100, Math.max(5, scoreUrgence));

      // Motif principal
      let motif = 'Déficit multisectoriel';
      if (!hasCollegeOrLycee && isZoneBlanche) {
        motif = 'Désert scolaire secondaire (Aucun collège/lycée dans la commune)';
      } else if (c.tauxScolarisation < 40) {
        motif = `Sous-scolarisation critique (${c.tauxScolarisation}% d'accès)`;
      } else if (tauxPaillotes > 40) {
        motif = `Vulnérabilité incendie/climat (${tauxPaillotes}% de classes en paillote)`;
      } else if (tauxSansEau > 60) {
        motif = `Carence hydraulique majeure (${sansEauCount} villages sans eau)`;
      } else if (ratioElevesEnseignant > 55) {
        motif = `Surcharge d'encadrement (${ratioElevesEnseignant} élèves/maître)`;
      }

      // Actions recommandées
      const actions: string[] = [];
      if (!hasCollegeOrLycee) {
        actions.push('Construction d\'urgence d\'un Collège Rural de Proximité (Module 4 Salles)');
      }
      if (totalPaillotes > 0) {
        actions.push(`Remplacement prioritaire de ${totalPaillotes} classes en paillote`);
      }
      if (sansEauCount > 0) {
        actions.push(`Forage hydraulique solaire dans ${sansEauCount} village(s) prioritaire(s)`);
      }
      if (ratioElevesEnseignant > 45) {
        actions.push(`Affectation de 4 à 8 enseignants pour stabiliser le ratio (${ratioElevesEnseignant}:1)`);
      }

      return {
        commune: c,
        isZoneBlanche,
        scoreUrgence,
        totalSalles,
        totalPaillotes,
        tauxPaillotes,
        sansEauCount,
        tauxSansEau,
        sansSolaireCount,
        tauxSansSolaire,
        hasCollegeOrLycee,
        ratioElevesEnseignant,
        actionsRecommandees: actions,
        motifPrincipal: motif
      };
    });
  }, [communes]);

  // Filtrage des diagnostics
  const filteredDiagnostics = useMemo(() => {
    return diagnostics
      .filter((d) => {
        // Filtre région
        if (filterRegion !== 'TOUTES' && d.commune.region !== filterRegion) return false;

        // Filtre type urgence
        if (filterTypeUrgence === 'ZONE_BLANCHE_SEULE' && !d.isZoneBlanche) return false;
        if (filterTypeUrgence === 'CRITIQUE_SCORE_60' && d.scoreUrgence < 60) return false;

        // Recherche textuelle
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchName = d.commune.nom.toLowerCase().includes(q);
          const matchCode = d.commune.codeCommune.toLowerCase().includes(q);
          const matchRegion = d.commune.region.toLowerCase().includes(q);
          const matchMotif = d.motifPrincipal.toLowerCase().includes(q);
          if (!matchName && !matchCode && !matchRegion && !matchMotif) return false;
        }

        return true;
      })
      .sort((a, b) => b.scoreUrgence - a.scoreUrgence);
  }, [diagnostics, filterRegion, filterTypeUrgence, searchQuery]);

  // Statistiques des zones blanches
  const statsZonesBlanches = useMemo(() => {
    const totalZonesBlanches = diagnostics.filter((d) => d.isZoneBlanche).length;
    const totalSansCollege = diagnostics.filter((d) => d.isZoneBlanche && !d.hasCollegeOrLycee).length;
    const totalAlertesActive = alertesEmises.size;
    const totalElevesImpactes = diagnostics
      .filter((d) => d.isZoneBlanche)
      .reduce((acc, d) => acc + d.commune.effectifElevesCommune, 0);

    return {
      totalZonesBlanches,
      totalSansCollege,
      totalAlertesActive,
      totalElevesImpactes
    };
  }, [diagnostics, alertesEmises]);

  // Action : Générer une alerte automatique vers la DREN concernée
  const handleGenererAlerteDren = (diag: ZoneBlancheDiagnostic) => {
    const { commune, actionsRecommandees, scoreUrgence } = diag;
    const now = new Date();
    const dateStr = now.toLocaleDateString('fr-FR');
    const heureStr = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    const regCode = commune.region.slice(0, 3).toUpperCase();
    const randomSeq = Math.floor(1000 + Math.random() * 9000);
    const numeroTel = `TEL-URG-DREN-${regCode}-2026-${randomSeq}`;

    const newAlerte: AlerteDrenRecord = {
      codeCommune: commune.codeCommune,
      nomCommune: commune.nom,
      region: commune.region,
      dateEmission: dateStr,
      heureEmission: heureStr,
      numeroTelegramme: numeroTel,
      niveauPriorite: scoreUrgence >= 75 ? 'CRITIQUE_VITAL' : scoreUrgence >= 55 ? 'HAUTE_URGENCE' : 'PRIORITAIRE',
      actionsPrescrites: actionsRecommandees,
      destinataireDren: `Direction Régionale de l'Éducation Nationale de ${commune.region} (DREN)`,
      emetteur: `${currentUser.prenom} ${currentUser.nom} (${currentUser.role}) • Cellule Nationale SIG-MEN`,
      statutTransmission: 'TRANSMIS_DREN'
    };

    setAlertesEmises((prev) => {
      const nextMap = new Map(prev);
      nextMap.set(commune.codeCommune, newAlerte);
      return nextMap;
    });

    AuditLogger.log({
      login: currentUser.login || `${currentUser.prenom.toLowerCase()}.${currentUser.nom.toLowerCase()}`,
      role: currentUser.role,
      action: 'ALERTE_DREN_ZONE_BLANCHE',
      entite: 'ZONE_BLANCHE_COMMUNE',
      entiteId: commune.codeCommune,
      donneesApres: `Télégramme officiel ${numeroTel} généré vers DREN ${commune.region} pour la commune ${commune.nom} (Score: ${scoreUrgence}/100)`
    });

    showToast(`Alerte officielle ${numeroTel} transmise automatiquement à la DREN ${commune.region} !`);
    setSelectedAlerteModal(newAlerte);
  };

  // Générer des alertes groupées pour toutes les zones blanches non encore notifiées
  const handleAlerteGroupee = () => {
    const nonNotifiees = filteredDiagnostics.filter((d) => d.isZoneBlanche && !alertesEmises.has(d.commune.codeCommune));
    if (nonNotifiees.length === 0) {
      showToast('Toutes les zones blanches affichées font déjà l\'objet d\'une alerte DREN active.');
      return;
    }

    const nextMap = new Map(alertesEmises);
    const now = new Date();
    const dateStr = now.toLocaleDateString('fr-FR');
    const heureStr = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

    nonNotifiees.forEach((diag, idx) => {
      const { commune, actionsRecommandees, scoreUrgence } = diag;
      const regCode = commune.region.slice(0, 3).toUpperCase();
      const num = `TEL-URG-DREN-${regCode}-2026-${Math.floor(2000 + idx * 37 + Math.random() * 500)}`;
      nextMap.set(commune.codeCommune, {
        codeCommune: commune.codeCommune,
        nomCommune: commune.nom,
        region: commune.region,
        dateEmission: dateStr,
        heureEmission: heureStr,
        numeroTelegramme: num,
        niveauPriorite: scoreUrgence >= 75 ? 'CRITIQUE_VITAL' : 'HAUTE_URGENCE',
        actionsPrescrites: actionsRecommandees,
        destinataireDren: `Direction Régionale de l'Éducation Nationale de ${commune.region} (DREN)`,
        emetteur: `${currentUser.prenom} ${currentUser.nom} • Transmission Groupée SIG-MEN`,
        statutTransmission: 'TRANSMIS_DREN'
      });
    });

    setAlertesEmises(nextMap);
    showToast(`${nonNotifiees.length} alertes automatiques générées et transmises simultanément aux DREN concernées.`);
  };

  // Export PDF ministériel de l'Ordre d'Alerte DREN
  const handleExportAlertePdf = (alerte: AlerteDrenRecord) => {
    const diag = diagnostics.find((d) => d.commune.codeCommune === alerte.codeCommune);

    const columns = [
      { header: 'RUBRIQUE RÉPUBLICAINE', key: 'rubrique' },
      { header: 'DISPOSITION & CONSTAT D\'URGENCE', key: 'disposition' }
    ];

    const data = [
      { rubrique: 'Référence Télégramme Officiel', disposition: alerte.numeroTelegramme },
      { rubrique: 'Destinataire Officiel', disposition: alerte.destinataireDren },
      { rubrique: 'Commune Cible / Code SIG', disposition: `${alerte.nomCommune} (${alerte.codeCommune})` },
      { rubrique: 'Niveau d\'Urgence Régalienne', disposition: alerte.niveauPriorite },
      { rubrique: 'Date et Heure d\'Émission', disposition: `${alerte.dateEmission} à ${alerte.heureEmission}` },
      { rubrique: 'Statut de Transmission Réseau', disposition: alerte.statutTransmission },
      { rubrique: 'Constat Diagnostic SIG', disposition: diag ? diag.motifPrincipal : 'Zone Blanche confirmée par télédétection' },
      { rubrique: 'Taux de Scolarisation Recensé', disposition: diag ? `${diag.commune.tauxScolarisation}%` : 'Moins de 48%' },
      { rubrique: 'Mesures d\'Urgence Immédiates', disposition: alerte.actionsPrescrites.join(' • ') },
      { rubrique: 'Délai Impératif de Compte-Rendu', disposition: 'Sous 72 heures au Secrétariat Général du MEN' }
    ];

    const metrics = [
      { label: 'Commune Cible', value: alerte.nomCommune, sublabel: `DREN ${alerte.region}` },
      { label: 'Priorité', value: alerte.niveauPriorite.replace(/_/g, ' '), sublabel: 'Directive Ministérielle' },
      { label: 'Télégramme', value: alerte.numeroTelegramme, sublabel: 'Scellé Numérique' },
      { label: 'Émetteur', value: 'MEN / SG / SIG', sublabel: alerte.dateEmission }
    ];

    MinisterialPdfExportService.exportTableToPdf({
      title: 'TÉLÉGRAMME OFFICIEL D\'ALERTE DREN - ZONE BLANCHE SCOLAIRE',
      subtitle: `République du Niger • Ministère de l'Éducation Nationale • Destination : DREN ${alerte.region}`,
      category: 'DIRECTION GÉNÉRALE DES ÉTABLISSEMENTS & CARTE SCOLAIRE NATIONALE',
      referenceCode: alerte.numeroTelegramme,
      columns,
      data,
      metrics,
      filename: `Alerte_DREN_${alerte.region}_${alerte.nomCommune}_${alerte.numeroTelegramme}.pdf`
    });

    showToast(`Télégramme officiel ${alerte.numeroTelegramme} exporté en PDF certifié.`);
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-xl shadow-2xl border border-red-500/50 flex items-center gap-3 animate-fade-in text-xs font-bold">
          <BellRing className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Modale d'Accusé de Transmission Alerte DREN */}
      {selectedAlerteModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-xl w-full border border-slate-200 shadow-2xl overflow-hidden text-slate-900">
            <div className="bg-gradient-to-r from-red-950 via-slate-900 to-amber-950 p-5 text-white flex items-start justify-between">
              <div>
                <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-red-500/20 text-red-300 border border-red-500/30 flex items-center gap-1.5 w-fit">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  NOTIFICATION OFFICIELLE DE TRANSMISSION RÉGIONALE
                </span>
                <h3 className="text-lg font-black text-white mt-1">
                  Télégramme d'Alerte : {selectedAlerteModal.numeroTelegramme}
                </h3>
                <p className="text-xs text-slate-300">
                  Transmis à : {selectedAlerteModal.destinataireDren}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAlerteModal(null)}
                className="text-slate-400 hover:text-white text-lg font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div>
                  <span className="text-[10px] uppercase text-slate-500 font-bold block">Commune & Région</span>
                  <span className="font-bold text-slate-900 text-sm">
                    {selectedAlerteModal.nomCommune} (DREN {selectedAlerteModal.region})
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase text-slate-500 font-bold block">Horodatage de Transmission</span>
                  <span className="font-mono text-slate-800 font-bold">
                    {selectedAlerteModal.dateEmission} à {selectedAlerteModal.heureEmission}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase text-slate-500 font-bold block">Niveau d'Urgence</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-red-100 text-red-800 border border-red-300 w-fit inline-block">
                    {selectedAlerteModal.niveauPriorite.replace(/_/g, ' ')}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase text-slate-500 font-bold block">Statut d'Acheminement</span>
                  <span className="text-emerald-700 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Transmis avec accusé électronique
                  </span>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 mb-2 flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-amber-600" />
                  Prescriptions & Mesures Conservatoires Notifiées :
                </h4>
                <ul className="space-y-1.5">
                  {selectedAlerteModal.actionsPrescrites.map((act, i) => (
                    <li key={i} className="flex items-start gap-2 bg-amber-50/60 p-2 rounded-lg border border-amber-200 text-amber-950 text-[11px]">
                      <span className="w-4 h-4 rounded-full bg-amber-200 text-amber-900 font-bold text-[9px] flex items-center justify-center shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <span>{act}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-2 flex items-center justify-between border-t border-slate-100 gap-2">
                <button
                  type="button"
                  onClick={() => handleExportAlertePdf(selectedAlerteModal)}
                  className="py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold flex items-center gap-2 shadow-sm transition cursor-pointer"
                >
                  <FileDown className="w-4 h-4" />
                  <span>Télécharger Télégramme Officiel PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedAlerteModal(null)}
                  className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition cursor-pointer"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* En-tête Principal de la vue */}
      <div className="bg-gradient-to-r from-red-950 via-slate-900 to-amber-950 p-6 rounded-2xl border border-red-800/40 shadow-xl text-white">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-black tracking-wider bg-red-500/20 text-red-300 border border-red-500/30 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                OBSERVATOIRE CARTOGRAPHIQUE D3.JS • ZONES BLANCHES & BESOINS URGENTS
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Génération Automatique de Télégrammes d'Alerte DREN
              </span>
            </div>

            <h2 className="text-2xl font-black tracking-tight text-white flex items-center gap-3">
              <ShieldAlert className="w-7 h-7 text-red-400" />
              Tableau des Besoins Urgents & Alertes Régionales DREN
            </h2>

            <p className="text-slate-300 text-xs max-w-3xl mt-1.5">
              Inventaire analytique des zones identifiées comme « blanches » par l'algorithme cartographique D3.js
              (déserts scolaires secondaires, taux d'accès &lt; 48 %, communes sans collège/lycée, déficits critiques en eau ou paillotes).
              Permet au Ministère de déclencher immédiatement des télégrammes d'alerte officielle vers les Directeurs Régionaux (DREN) concernés.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleAlerteGroupee}
              className="px-4 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg transition cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Générer Alertes DREN Groupées</span>
            </button>
          </div>
        </div>

        {/* 4 Indicateurs Clés */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-6">
          <div className="p-3.5 rounded-xl border border-red-800/40 bg-slate-900/80">
            <div className="flex items-center justify-between text-slate-400 text-xs">
              <span>Zones Blanches Identifiées</span>
              <AlertTriangle className="w-4 h-4 text-red-400" />
            </div>
            <div className="text-2xl font-black text-red-400 mt-1">
              {statsZonesBlanches.totalZonesBlanches} <span className="text-xs font-normal text-slate-400">communes</span>
            </div>
            <span className="text-[11px] text-red-300">Déserts scolaires ruraux critiques</span>
          </div>

          <div className="p-3.5 rounded-xl border border-amber-800/40 bg-slate-900/80">
            <div className="flex items-center justify-between text-slate-400 text-xs">
              <span>Communes Sans Collège</span>
              <GraduationCap className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl font-black text-amber-400 mt-1">
              {statsZonesBlanches.totalSansCollege} <span className="text-xs font-normal text-slate-400">sites</span>
            </div>
            <span className="text-[11px] text-amber-300">Rupture totale cycle secondaire</span>
          </div>

          <div className="p-3.5 rounded-xl border border-emerald-800/40 bg-slate-900/80">
            <div className="flex items-center justify-between text-slate-400 text-xs">
              <span>Alertes DREN Actives</span>
              <BellRing className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-black text-emerald-400 mt-1">
              {statsZonesBlanches.totalAlertesActive} <span className="text-xs font-normal text-slate-400">télégrammes</span>
            </div>
            <span className="text-[11px] text-emerald-300">Transmis aux Directions Régionales</span>
          </div>

          <div className="p-3.5 rounded-xl border border-blue-800/40 bg-slate-900/80">
            <div className="flex items-center justify-between text-slate-400 text-xs">
              <span>Population Scolaire Vulnérable</span>
              <Building className="w-4 h-4 text-blue-400" />
            </div>
            <div className="text-2xl font-black text-blue-400 mt-1">
              {statsZonesBlanches.totalElevesImpactes.toLocaleString('fr-FR')} <span className="text-xs font-normal text-slate-400">élèves</span>
            </div>
            <span className="text-[11px] text-slate-300">Besoins prioritaires PEEF 2026-2029</span>
          </div>
        </div>
      </div>

      {/* Barre de Filtres et Recherche */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Filtrer par commune, région, motif de déficit..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl focus:border-red-500 focus:outline-hidden font-medium"
            />
          </div>

          <div>
            <select
              value={filterRegion}
              onChange={(e) => setFilterRegion(e.target.value)}
              className="w-full p-2 border border-slate-200 rounded-xl font-bold text-slate-800 bg-white"
            >
              <option value="TOUTES">Toutes les 8 Régions DREN (256 Communes)</option>
              <option value="Agadez">DREN Agadez</option>
              <option value="Diffa">DREN Diffa</option>
              <option value="Dosso">DREN Dosso</option>
              <option value="Maradi">DREN Maradi</option>
              <option value="Niamey">DREN Niamey</option>
              <option value="Tahoua">DREN Tahoua</option>
              <option value="Tillabéri">DREN Tillabéri</option>
              <option value="Zinder">DREN Zinder</option>
            </select>
          </div>

          <div>
            <select
              value={filterTypeUrgence}
              onChange={(e) => setFilterTypeUrgence(e.target.value as any)}
              className="w-full p-2 border border-slate-200 rounded-xl font-bold text-slate-800 bg-white"
            >
              <option value="ZONE_BLANCHE_SEULE">Zones Blanches Uniquement (Déserts Scolaires)</option>
              <option value="CRITIQUE_SCORE_60">Besoins Urgents avec Score &gt;= 60/100</option>
              <option value="TOUS">Toutes les Communes Diagnostiquées</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tableau des zones identifiées */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              Répertoire National des Zones Blanches & Infrastructures Prioritaires ({filteredDiagnostics.length} identifiées)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Classement algorithmique par sévérité de déficit scolaire, isolement géographique et vulnérabilités vitales.
            </p>
          </div>

          <span className="text-xs font-mono font-bold bg-red-50 text-red-800 px-3 py-1 rounded-lg border border-red-200 self-start">
            {filteredDiagnostics.filter((d) => alertesEmises.has(d.commune.codeCommune)).length} / {filteredDiagnostics.length} Alertes Notifiées
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold uppercase text-[10px]">
                <th className="py-3 px-4">Commune & Région</th>
                <th className="py-3 px-3">Statut & Motif d'Urgence</th>
                <th className="py-3 px-3 text-center">Score d'Urgence</th>
                <th className="py-3 px-3 text-center">Taux Accès</th>
                <th className="py-3 px-3">Vulnérabilités Vitales</th>
                <th className="py-3 px-3">Collège / Lycée</th>
                <th className="py-3 px-3">Statut Alerte DREN</th>
                <th className="py-3 px-4 text-right">Action Alerte</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredDiagnostics.map((diag) => {
                const {
                  commune,
                  isZoneBlanche,
                  scoreUrgence,
                  tauxPaillotes,
                  tauxSansEau,
                  hasCollegeOrLycee,
                  ratioElevesEnseignant,
                  motifPrincipal
                } = diag;

                const alerteActive = alertesEmises.get(commune.codeCommune);

                return (
                  <tr
                    key={commune.codeCommune}
                    className={`hover:bg-slate-50/80 transition ${
                      isZoneBlanche ? 'bg-red-50/20' : ''
                    }`}
                  >
                    {/* Commune & Région */}
                    <td className="py-3 px-4">
                      <div className="font-black text-slate-900 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>{commune.nom}</span>
                      </div>
                      <div className="text-[10px] text-slate-500 font-medium">
                        DREN {commune.region} • {commune.codeCommune}
                      </div>
                      <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                        {commune.nombreEtablissementsTotal} écoles • {commune.effectifElevesCommune.toLocaleString('fr-FR')} élèves
                      </div>
                    </td>

                    {/* Statut & Motif d'Urgence */}
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-1.5 mb-1">
                        {isZoneBlanche ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-black bg-red-100 text-red-800 border border-red-300">
                            ZONE BLANCHE
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                            BESOIN URGENT
                          </span>
                        )}
                        <span className="text-[10px] text-slate-500">Commune {commune.type}</span>
                      </div>
                      <p className="text-[11px] text-slate-700 font-semibold max-w-xs leading-snug">
                        {motifPrincipal}
                      </p>
                    </td>

                    {/* Score d'Urgence */}
                    <td className="py-3 px-3 text-center">
                      <div
                        className={`inline-flex flex-col items-center justify-center w-11 h-11 rounded-xl font-black text-sm border ${
                          scoreUrgence >= 70
                            ? 'bg-red-100 text-red-800 border-red-300'
                            : scoreUrgence >= 50
                            ? 'bg-amber-100 text-amber-800 border-amber-300'
                            : 'bg-slate-100 text-slate-800 border-slate-300'
                        }`}
                      >
                        <span>{scoreUrgence}</span>
                        <span className="text-[8px] font-normal -mt-1 text-slate-500">/100</span>
                      </div>
                    </td>

                    {/* Taux Scolarisation */}
                    <td className="py-3 px-3 text-center">
                      <span
                        className={`font-black text-xs ${
                          commune.tauxScolarisation < 45 ? 'text-red-700' : 'text-slate-800'
                        }`}
                      >
                        {commune.tauxScolarisation}%
                      </span>
                      <div className="text-[9px] text-slate-400">
                        {commune.tauxMaintienFilles}% filles
                      </div>
                    </td>

                    {/* Vulnérabilités Vitales */}
                    <td className="py-3 px-3">
                      <div className="space-y-1 text-[10px]">
                        <div className="flex items-center gap-1 text-amber-800">
                          <Flame className="w-3 h-3 text-amber-600 shrink-0" />
                          <span>{tauxPaillotes}% Paillotes ({diag.totalPaillotes} classes)</span>
                        </div>
                        <div className="flex items-center gap-1 text-blue-800">
                          <Droplets className="w-3 h-3 text-blue-600 shrink-0" />
                          <span>{tauxSansEau}% Sans Eau ({diag.sansEauCount} villages)</span>
                        </div>
                        <div className="flex items-center gap-1 text-slate-600">
                          <GraduationCap className="w-3 h-3 text-purple-600 shrink-0" />
                          <span>{ratioElevesEnseignant} Élèves / Maître</span>
                        </div>
                      </div>
                    </td>

                    {/* Collège / Lycée */}
                    <td className="py-3 px-3">
                      {hasCollegeOrLycee ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1 w-fit">
                          <Check className="w-3 h-3" /> Présent
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[10px] font-black bg-rose-100 text-rose-800 border border-rose-300 flex items-center gap-1 w-fit">
                          <AlertTriangle className="w-3 h-3" /> AUCUN
                        </span>
                      )}
                    </td>

                    {/* Statut Alerte DREN */}
                    <td className="py-3 px-3">
                      {alerteActive ? (
                        <div className="space-y-0.5">
                          <span className="px-2 py-0.5 rounded text-[10px] font-black bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1 w-fit">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            ALERTE DREN ÉMISE
                          </span>
                          <div className="text-[9px] font-mono text-slate-500">
                            {alerteActive.numeroTelegramme}
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedAlerteModal(alerteActive)}
                            className="text-[9px] text-blue-600 hover:underline font-bold flex items-center gap-0.5 cursor-pointer"
                          >
                            <Eye className="w-2.5 h-2.5" />
                            <span>Voir Télégramme ({alerteActive.dateEmission})</span>
                          </button>
                        </div>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-500 border border-slate-200">
                          Non Transmise
                        </span>
                      )}
                    </td>

                    {/* Action Alerte */}
                    <td className="py-3 px-4 text-right">
                      {alerteActive ? (
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleExportAlertePdf(alerteActive)}
                            className="p-1.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 transition cursor-pointer"
                            title="Télécharger Ordre d'Alerte PDF"
                          >
                            <FileDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleGenererAlerteDren(diag)}
                            className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[10px] font-bold transition cursor-pointer flex items-center gap-1"
                            title="Renouveler ou relancer l'alerte"
                          >
                            <RefreshCw className="w-3 h-3" />
                            <span>Relancer</span>
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleGenererAlerteDren(diag)}
                          className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white rounded-lg text-[10px] font-black transition cursor-pointer flex items-center gap-1.5 shadow-xs"
                        >
                          <Send className="w-3 h-3" />
                          <span>Générer Alerte DREN</span>
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}

              {filteredDiagnostics.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400 text-xs">
                    Aucune zone blanche ou besoin urgent correspondant aux critères sélectionnés.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
