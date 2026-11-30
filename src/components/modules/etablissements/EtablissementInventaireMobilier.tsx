import React, { useState, useMemo } from 'react';
import { 
  AlertTriangle, 
  PlusCircle, 
  Search, 
  FileDown, 
  CheckCircle2, 
  Building2, 
  Package, 
  ArrowUpRight, 
  TrendingDown, 
  SlidersHorizontal,
  X,
  Printer,
  Sparkles,
  ClipboardList
} from 'lucide-react';
import { EquipementMobilierItem } from '../../../data/etablissementsSanteInventaireData';
import { SahelianThemeConfig } from '../../../context/ThemeContext';

interface EtablissementInventaireMobilierProps {
  etablissementId: string;
  etablissementNom: string;
  inventaire: EquipementMobilierItem[];
  onUpdateInventaire: (updated: EquipementMobilierItem[]) => void;
  theme: SahelianThemeConfig;
  onShowToast: (msg: string) => void;
}

export const EtablissementInventaireMobilier: React.FC<EtablissementInventaireMobilierProps> = ({
  etablissementNom,
  inventaire,
  onUpdateInventaire,
  theme,
  onShowToast
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('TOUS');
  const [onlyCritical, setOnlyCritical] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // État pour modal d'ajout ou d'ajustement
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [selectedItemForAdjust, setSelectedItemForAdjust] = useState<EquipementMobilierItem | null>(null);
  const [adjustQty, setAdjustQty] = useState<number>(0);
  const [adjustType, setAdjustType] = useState<'ENTREE' | 'SORTIE_DEFECTUEUX'>('ENTREE');
  const [adjustMotif, setAdjustMotif] = useState<string>('');

  // Formulaire pour nouvel équipement
  const [newEqForm, setNewEqForm] = useState<Partial<EquipementMobilierItem>>({
    designation: '',
    categorie: 'MOBILIER',
    unite: 'Unités',
    quantiteRequise: 20,
    quantiteDisponible: 15,
    seuilCritique: 10,
    etat: 'BON',
    emplacement: 'Salles de classe',
    sourceDotation: 'DIES_MINISTERE',
    remarques: ''
  });

  // Calculs statistiques et alertes critiques automatiques
  const stats = useMemo(() => {
    const totalArticles = inventaire.length;
    let totalRequis = 0;
    let totalDispo = 0;
    const alertesCritiques: EquipementMobilierItem[] = [];

    inventaire.forEach(item => {
      totalRequis += item.quantiteRequise;
      totalDispo += item.quantiteDisponible;
      const taux = item.quantiteRequise > 0 ? (item.quantiteDisponible / item.quantiteRequise) * 100 : 100;
      if (item.quantiteDisponible <= item.seuilCritique || taux < 65) {
        alertesCritiques.push(item);
      }
    });

    const tauxGlobal = totalRequis > 0 ? Math.round((totalDispo / totalRequis) * 100) : 100;
    const deficitGlobal = Math.max(0, totalRequis - totalDispo);

    return {
      totalArticles,
      totalRequis,
      totalDispo,
      deficitGlobal,
      tauxGlobal,
      alertesCritiques
    };
  }, [inventaire]);

  // Filtrage des éléments
  const filteredItems = useMemo(() => {
    return inventaire.filter(item => {
      const matchCat = selectedCategory === 'TOUS' || item.categorie === selectedCategory;
      const taux = item.quantiteRequise > 0 ? (item.quantiteDisponible / item.quantiteRequise) * 100 : 100;
      const isCrit = item.quantiteDisponible <= item.seuilCritique || taux < 65;
      const matchCrit = !onlyCritical || isCrit;
      const matchQuery = searchQuery === '' || 
        item.designation.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.codeInventaire.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.emplacement.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchCrit && matchQuery;
    });
  }, [inventaire, selectedCategory, onlyCritical, searchQuery]);

  // Handler d'ajustement rapide de stock
  const handleConfirmAdjust = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItemForAdjust || adjustQty <= 0) return;

    const delta = adjustType === 'ENTREE' ? adjustQty : -adjustQty;
    const newDispo = Math.max(0, selectedItemForAdjust.quantiteDisponible + delta);

    const updated = inventaire.map(it => {
      if (it.id === selectedItemForAdjust.id) {
        return {
          ...it,
          quantiteDisponible: newDispo,
          dateDernierInventaire: new Date().toISOString().split('T')[0],
          remarques: adjustMotif ? `${adjustMotif} (${new Date().toLocaleDateString('fr-FR')})` : it.remarques
        };
      }
      return it;
    });

    onUpdateInventaire(updated);
    setSelectedItemForAdjust(null);
    setAdjustQty(0);
    setAdjustMotif('');
    onShowToast(`Stock mis à jour pour "${selectedItemForAdjust.designation}" : ${newDispo} ${selectedItemForAdjust.unite} disponibles.`);
  };

  // Handler d'ajout d'équipement
  const handleAddNewItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEqForm.designation) return;

    const newItem: EquipementMobilierItem = {
      id: `EQ-AUTO-${Date.now()}`,
      codeInventaire: `INV-${Date.now().toString().slice(-6)}`,
      designation: newEqForm.designation || 'Équipement scolaire',
      categorie: newEqForm.categorie || 'MOBILIER',
      unite: newEqForm.unite || 'Unités',
      quantiteRequise: Number(newEqForm.quantiteRequise) || 1,
      quantiteDisponible: Number(newEqForm.quantiteDisponible) || 0,
      seuilCritique: Number(newEqForm.seuilCritique) || 1,
      etat: newEqForm.etat || 'BON',
      emplacement: newEqForm.emplacement || 'Salles de classe',
      dateDernierInventaire: new Date().toISOString().split('T')[0],
      sourceDotation: newEqForm.sourceDotation || 'DIES_MINISTERE',
      remarques: newEqForm.remarques || ''
    };

    onUpdateInventaire([newItem, ...inventaire]);
    setShowAddModal(false);
    setNewEqForm({
      designation: '',
      categorie: 'MOBILIER',
      unite: 'Unités',
      quantiteRequise: 20,
      quantiteDisponible: 15,
      seuilCritique: 10,
      etat: 'BON',
      emplacement: 'Salles de classe',
      sourceDotation: 'DIES_MINISTERE',
      remarques: ''
    });
    onShowToast(`Nouvel équipement "${newItem.designation}" enregistré à l'inventaire officiel.`);
  };

  return (
    <div className="space-y-6">
      {/* 1. Bannière d'Alerte Automatique en cas de Stock Critique */}
      {stats.alertesCritiques.length > 0 && (
        <div 
          className={`p-5 rounded-2xl border bg-amber-50/90 ${theme.colors.textPrimary} shadow-sm relative overflow-hidden`}
          style={{ borderColor: '#F59E0B' }}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-700 shrink-0 mt-0.5">
                <AlertTriangle className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[11px] font-black uppercase tracking-wider bg-rose-600 text-white">
                    Alerte Automatique DIES / DRFM
                  </span>
                  <span className="text-xs font-bold text-amber-900">
                    {stats.alertesCritiques.length} équipement(s) sous le seuil critique de sécurité
                  </span>
                </div>
                <h3 className={`text-base font-black ${theme.colors.textPrimary} mt-1`}>
                  Déficits Pédagogiques Majeurs Détectés - {etablissementNom}
                </h3>
                <p className={`text-xs ${theme.colors.textSecondary} max-w-3xl mt-0.5`}>
                  L'algorithme de contrôle des dotations réglementaires a identifié des ruptures d'équipements impactant directement les conditions d'apprentissage des élèves.
                </p>
                <div className="flex flex-wrap gap-2 mt-2.5">
                  {stats.alertesCritiques.slice(0, 3).map(crit => {
                    const deficit = crit.quantiteRequise - crit.quantiteDisponible;
                    return (
                      <span 
                        key={crit.id} 
                        className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white border border-amber-300 text-amber-900 shadow-2xs"
                      >
                        ⚠️ {crit.designation}: <strong>déficit de {deficit} {crit.unite}</strong> ({crit.quantiteDisponible}/{crit.quantiteRequise})
                      </span>
                    );
                  })}
                  {stats.alertesCritiques.length > 3 && (
                    <span className="text-[11px] font-bold px-2 py-1 rounded-lg bg-amber-100 text-amber-900">
                      +{stats.alertesCritiques.length - 3} autres matériels
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                onClick={() => setOnlyCritical(!onlyCritical)}
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white transition-all shadow-xs cursor-pointer"
              >
                {onlyCritical ? 'Afficher Tout l’Inventaire' : 'Filtrer les Alertes Critiques'}
              </button>
              <button
                onClick={() => {
                  onShowToast(`Bordereau officiel d'expression des besoins généré pour la DIES.`);
                  window.print();
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold bg-white border border-amber-300 ${theme.colors.textPrimary} hover:bg-amber-100 transition-all shadow-xs cursor-pointer flex items-center gap-1.5`}
              >
                <Printer className="w-3.5 h-3.5 text-amber-700" />
                Générer Bon DIES
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Cartes KPI Macro de l'Inventaire */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div 
          className="p-4 rounded-xl border bg-white shadow-xs"
          style={{ borderColor: theme.colors.borderColorHex }}
        >
          <span className={`text-xs font-bold ${theme.colors.textMuted} block`}>Total Matériels Suivis</span>
          <span className={`text-2xl font-black ${theme.colors.textPrimary} mt-1 block`}>
            {stats.totalArticles} articles
          </span>
          <span className={`text-[11px] ${theme.colors.textMuted} mt-1 flex items-center gap-1`}>
            <Package className={`w-3.5 h-3.5 ${theme.colors.textMuted}`} />
            Mobilier, Sciences & IT
          </span>
        </div>

        <div 
          className="p-4 rounded-xl border bg-white shadow-xs"
          style={{ borderColor: theme.colors.borderColorHex }}
        >
          <span className={`text-xs font-bold ${theme.colors.textMuted} block`}>Taux Global de Dotation</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span 
              className="text-2xl font-black"
              style={{ color: stats.tauxGlobal >= 80 ? '#0D8738' : '#C25E20' }}
            >
              {stats.tauxGlobal}%
            </span>
            <span className={`text-[11px] ${theme.colors.textMuted} font-semibold`}>
              ({stats.totalDispo}/{stats.totalRequis})
            </span>
          </div>
          <div className={`w-full h-1.5 bg-amber-900/10 rounded-full mt-2 overflow-hidden`}>
            <div 
              className="h-full rounded-full transition-all"
              style={{ 
                width: `${Math.min(100, stats.tauxGlobal)}%`,
                backgroundColor: stats.tauxGlobal >= 80 ? '#0D8738' : theme.colors.accentPrimary
              }}
            />
          </div>
        </div>

        <div 
          className="p-4 rounded-xl border bg-white shadow-xs"
          style={{ borderColor: theme.colors.borderColorHex }}
        >
          <span className={`text-xs font-bold ${theme.colors.textMuted} block`}>Déficit Cumulé</span>
          <span className="text-2xl font-black text-rose-700 mt-1 block flex items-center gap-1.5">
            <TrendingDown className="w-5 h-5 text-rose-600" />
            -{stats.deficitGlobal} unités
          </span>
          <span className="text-[11px] text-rose-800 font-medium mt-1 block">
            Nécessite réapprovisionnement
          </span>
        </div>

        <div 
          className="p-4 rounded-xl border bg-white shadow-xs"
          style={{ borderColor: theme.colors.borderColorHex }}
        >
          <span className={`text-xs font-bold ${theme.colors.textMuted} block`}>Alertes Critiques Actives</span>
          <span 
            className="text-2xl font-black mt-1 block"
            style={{ color: stats.alertesCritiques.length > 0 ? '#B91C1C' : '#0D8738' }}
          >
            {stats.alertesCritiques.length} alerte(s)
          </span>
          <span className={`text-[11px] ${theme.colors.textMuted} mt-1 block`}>
            {stats.alertesCritiques.length === 0 ? '✅ Dotations conformes' : '🚨 Intervention requise'}
          </span>
        </div>
      </div>

      {/* 3. Barre d'outils, Recherche et Filtres */}
      <div 
        className="p-4 rounded-2xl border bg-white shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3"
        style={{ borderColor: theme.colors.borderColorHex }}
      >
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'TOUS', label: 'Tout l’Inventaire' },
            { id: 'MOBILIER', label: '🪑 Mobilier & Salles' },
            { id: 'DIDACTIQUE_SCIENCES', label: '🔬 Sciences & Didactique' },
            { id: 'INFORMATIQUE_SOLAIRE', label: '☀️ Énergie Solaire & IT' },
            { id: 'SPORT_EPS', label: '⚽ Équipements Sport EPS' }
          ].map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className="px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer"
              style={{
                backgroundColor: selectedCategory === cat.id ? theme.colors.accentPrimary : '#F3F4F6',
                color: selectedCategory === cat.id ? '#FFFFFF' : '#374151'
              }}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className={`w-3.5 h-3.5 absolute left-3 top-2.5 ${theme.colors.textMuted}`} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher équipement..."
              className={`pl-8 pr-3 py-1.5 text-xs rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none focus:ring-1`}
              style={{ borderColor: theme.colors.borderColorHex }}
            />
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-3 py-1.5 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 shadow-xs cursor-pointer whitespace-nowrap"
            style={{ backgroundColor: theme.colors.accentPrimary }}
          >
            <PlusCircle className="w-3.5 h-3.5" />
            + Ajouter Matériel
          </button>
        </div>
      </div>

      {/* 4. Tableau du Registre de l'Inventaire */}
      <div 
        className="rounded-2xl border bg-white shadow-xs overflow-hidden"
        style={{ borderColor: theme.colors.borderColorHex }}
      >
        <div 
          className="p-4 border-b flex items-center justify-between"
          style={{ borderColor: theme.colors.borderColorHex }}
        >
          <div className="flex items-center gap-2">
            <ClipboardList className="w-4 h-4" style={{ color: theme.colors.accentPrimary }} />
            <h3 className={`font-bold text-sm ${theme.colors.textPrimary}`}>
              Registre Matricule des Équipements & Dotations Scolaires
            </h3>
            <span className={`text-xs ${theme.colors.textMuted} font-semibold`}>
              ({filteredItems.length} articles affichés)
            </span>
          </div>

          <button
            onClick={() => {
              onShowToast('Inventaire complet exporté au format CSV / Excel pour la DRFM.');
            }}
            className="text-xs font-bold flex items-center gap-1 cursor-pointer hover:underline"
            style={{ color: theme.colors.accentPrimary }}
          >
            <FileDown className="w-3.5 h-3.5" />
            Export Répertoire DIES
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className={`border-b ${theme.colors.bgCardAlt} ${theme.colors.textSecondary} font-bold`}>
                <th className="py-3 px-4">Code Matricule</th>
                <th className="py-3 px-4">Désignation du Matériel</th>
                <th className="py-3 px-4">Catégorie</th>
                <th className="py-3 px-4">Dispo / Requis</th>
                <th className="py-3 px-4">Taux de Dotation</th>
                <th className="py-3 px-4">État & Emplacement</th>
                <th className="py-3 px-4">Statut Stock</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-amber-900/10">
              {filteredItems.map(item => {
                const deficit = item.quantiteRequise - item.quantiteDisponible;
                const taux = item.quantiteRequise > 0 ? Math.round((item.quantiteDisponible / item.quantiteRequise) * 100) : 100;
                const isCritical = item.quantiteDisponible <= item.seuilCritique || taux < 65;

                return (
                  <tr 
                    key={item.id} 
                    className={`hover:${theme.colors.bgCardAlt} transition-colors`}
                    style={{ backgroundColor: isCritical ? '#FFFBEB' : undefined }}
                  >
                    <td className={`py-3 px-4 font-mono font-bold ${theme.colors.textSecondary}`}>
                      {item.codeInventaire}
                    </td>
                    <td className="py-3 px-4">
                      <strong className={`${theme.colors.textPrimary} block text-xs`}>{item.designation}</strong>
                      {item.remarques && (
                        <span className={`text-[11px] ${theme.colors.textMuted} italic block mt-0.5`}>
                          {item.remarques}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${theme.colors.bgCardAlt} ${theme.colors.textSecondary}`}>
                        {item.categorie}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`font-black ${theme.colors.textPrimary} text-xs`}>
                        {item.quantiteDisponible} / {item.quantiteRequise} {item.unite}
                      </span>
                      {deficit > 0 && (
                        <span className="text-[10px] text-rose-700 font-bold block">
                          Déficit: -{deficit}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className={`w-16 h-2 bg-amber-900/10 rounded-full overflow-hidden`}>
                          <div 
                            className="h-full rounded-full"
                            style={{ 
                              width: `${Math.min(100, taux)}%`,
                              backgroundColor: taux >= 80 ? '#0D8738' : taux >= 65 ? '#D97706' : '#DC2626'
                            }}
                          />
                        </div>
                        <span className={`text-[11px] font-bold ${taux >= 80 ? 'text-emerald-700' : taux >= 65 ? 'text-amber-700' : 'text-rose-700'}`}>
                          {taux}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`${theme.colors.textPrimary} font-semibold block`}>{item.emplacement}</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold inline-block mt-0.5 ${
                        item.etat === 'EXCELLENT' || item.etat === 'NEUF' ? 'bg-emerald-100 text-emerald-800' :
                        item.etat === 'BON' ? 'bg-blue-100 text-blue-800' :
                        item.etat === 'MOYEN' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        {item.etat}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {isCritical ? (
                        <span className="px-2 py-1 rounded text-[10px] font-black bg-rose-100 text-rose-800 flex items-center gap-1 w-fit">
                          <AlertTriangle className="w-3 h-3 text-rose-600" />
                          Stock Critique
                        </span>
                      ) : (
                        <span className="px-2 py-1 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1 w-fit">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          Conforme
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => {
                          setSelectedItemForAdjust(item);
                          setAdjustQty(1);
                          setAdjustType('ENTREE');
                        }}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${theme.colors.textSecondary} hover:${theme.colors.bgCardAlt}`}
                        style={{ borderColor: theme.colors.borderColorHex }}
                      >
                        Ajuster Stock
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal d'Ajustement de Stock */}
      {selectedItemForAdjust && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2319]/50 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-md rounded-2xl border bg-white p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className={`font-bold text-sm ${theme.colors.textPrimary}`}>
                Ajustement de Stock - {selectedItemForAdjust.designation}
              </h3>
              <button 
                onClick={() => setSelectedItemForAdjust(null)}
                className={`p-1 rounded-lg hover:${theme.colors.bgCardAlt} ${theme.colors.textMuted}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmAdjust} className="space-y-3">
              <div>
                <span className={`${theme.colors.textMuted} block`}>Stock actuel disponible:</span>
                <strong className={`text-sm ${theme.colors.textPrimary}`}>
                  {selectedItemForAdjust.quantiteDisponible} {selectedItemForAdjust.unite} (Requis: {selectedItemForAdjust.quantiteRequise})
                </strong>
              </div>

              <div>
                <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Type d'opération (*)</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setAdjustType('ENTREE')}
                    className={`p-2 rounded-xl font-bold text-center border cursor-pointer ${adjustType === 'ENTREE' ? 'bg-emerald-50 border-emerald-500 text-emerald-800' : '${theme.colors.bgCardAlt} ${theme.colors.border} ${theme.colors.textSecondary}'}`}
                  >
                    + Réception Dotation
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdjustType('SORTIE_DEFECTUEUX')}
                    className={`p-2 rounded-xl font-bold text-center border cursor-pointer ${adjustType === 'SORTIE_DEFECTUEUX' ? 'bg-rose-50 border-rose-500 text-rose-800' : '${theme.colors.bgCardAlt} ${theme.colors.border} ${theme.colors.textSecondary}'}`}
                  >
                    - Déclassement / Casse
                  </button>
                </div>
              </div>

              <div>
                <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Quantité à ajuster (*)</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={adjustQty}
                  onChange={(e) => setAdjustQty(parseInt(e.target.value) || 0)}
                  className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none focus:ring-1`}
                />
              </div>

              <div>
                <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Motif / Bordereau / Observation</label>
                <input
                  type="text"
                  placeholder="Ex: Dotation trimestrielle DRFM n° 0418..."
                  value={adjustMotif}
                  onChange={(e) => setAdjustMotif(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none focus:ring-1`}
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setSelectedItemForAdjust(null)}
                  className={`px-4 py-2 rounded-xl border ${theme.colors.border} ${theme.colors.textSecondary} hover:${theme.colors.bgCardAlt}`}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl font-bold text-white shadow-xs"
                  style={{ backgroundColor: theme.colors.accentPrimary }}
                >
                  Enregistrer l'Ajustement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Nouvel Équipement */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2319]/50 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-lg rounded-2xl border bg-white p-6 shadow-2xl space-y-4 text-xs max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className={`font-bold text-base ${theme.colors.textPrimary} flex items-center gap-2`}>
                <Building2 className="w-4 h-4" style={{ color: theme.colors.accentPrimary }} />
                Enregistrer un Nouveau Matériel ou Mobilier
              </h3>
              <button 
                onClick={() => setShowAddModal(false)}
                className={`p-1 rounded-lg hover:${theme.colors.bgCardAlt} ${theme.colors.textMuted}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddNewItem} className="space-y-3">
              <div>
                <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Désignation du Matériel (*)</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Tableaux blancs triptyques, Armoire blindée..."
                  value={newEqForm.designation}
                  onChange={(e) => setNewEqForm({ ...newEqForm, designation: e.target.value })}
                  className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none focus:ring-1`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Catégorie (*)</label>
                  <select
                    value={newEqForm.categorie}
                    onChange={(e: any) => setNewEqForm({ ...newEqForm, categorie: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none focus:ring-1`}
                  >
                    <option value="MOBILIER">Mobilier & Salles</option>
                    <option value="DIDACTIQUE_SCIENCES">Sciences & Didactique</option>
                    <option value="INFORMATIQUE_SOLAIRE">Énergie Solaire & IT</option>
                    <option value="SPORT_EPS">Sport & EPS</option>
                  </select>
                </div>

                <div>
                  <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Unité de mesure</label>
                  <input
                    type="text"
                    value={newEqForm.unite}
                    onChange={(e) => setNewEqForm({ ...newEqForm, unite: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none focus:ring-1`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Qté Requise (*)</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={newEqForm.quantiteRequise}
                    onChange={(e) => setNewEqForm({ ...newEqForm, quantiteRequise: parseInt(e.target.value) || 0 })}
                    className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none focus:ring-1`}
                  />
                </div>

                <div>
                  <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Qté Disponible (*)</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={newEqForm.quantiteDisponible}
                    onChange={(e) => setNewEqForm({ ...newEqForm, quantiteDisponible: parseInt(e.target.value) || 0 })}
                    className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none focus:ring-1`}
                  />
                </div>

                <div>
                  <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Seuil Alerte Min</label>
                  <input
                    type="number"
                    min={1}
                    value={newEqForm.seuilCritique}
                    onChange={(e) => setNewEqForm({ ...newEqForm, seuilCritique: parseInt(e.target.value) || 0 })}
                    className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none focus:ring-1`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>État du matériel</label>
                  <select
                    value={newEqForm.etat}
                    onChange={(e: any) => setNewEqForm({ ...newEqForm, etat: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none focus:ring-1`}
                  >
                    <option value="NEUF">Neuf</option>
                    <option value="BON">Bon état</option>
                    <option value="MOYEN">Moyen (à surveiller)</option>
                    <option value="DEFECTUEUX_URGENT">Défectueux (à réparer)</option>
                  </select>
                </div>

                <div>
                  <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Source de Dotation</label>
                  <select
                    value={newEqForm.sourceDotation}
                    onChange={(e: any) => setNewEqForm({ ...newEqForm, sourceDotation: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none focus:ring-1`}
                  >
                    <option value="DIES_MINISTERE">Dotation DIES / Ministère</option>
                    <option value="DRFM">DRFM Régionale</option>
                    <option value="COGES">Fonds Propres COGES</option>
                    <option value="DON_PARTENAIRE">Partenaire / PTF / ONG</option>
                  </select>
                </div>
              </div>

              <div>
                <label className={`block ${theme.colors.textSecondary} font-bold mb-1`}>Emplacement physique</label>
                <input
                  type="text"
                  value={newEqForm.emplacement}
                  onChange={(e) => setNewEqForm({ ...newEqForm, emplacement: e.target.value })}
                  className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none focus:ring-1`}
                />
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className={`px-4 py-2 rounded-xl border ${theme.colors.border} ${theme.colors.textSecondary} hover:${theme.colors.bgCardAlt}`}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl font-bold text-white shadow-xs"
                  style={{ backgroundColor: theme.colors.accentPrimary }}
                >
                  Enregistrer à l'Inventaire
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
