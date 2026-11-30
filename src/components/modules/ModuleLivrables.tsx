import React, { useState, useEffect } from 'react';
import { 
  CheckSquare, 
  CheckCircle2, 
  Search, 
  Filter, 
  FileCode, 
  ShieldCheck, 
  Download, 
  Layers,
  Award,
  FileCheck2,
  GitBranch,
  RefreshCw,
  FolderArchive,
  BookOpen,
  X
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';

interface ModuleLivrablesProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
}

export const ModuleLivrables: React.FC<ModuleLivrablesProps> = ({ currentUser, activeSubModule }) => {
  const [activeTab, setActiveTab] = useState<'LIVRABLES' | 'PV_RECETTE' | 'TRANSFERT'>('LIVRABLES');
  const [selectedCategory, setSelectedCategory] = useState<string>('TOUS');
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!activeSubModule) return;
    if (activeSubModule === 'liv_140') setActiveTab('LIVRABLES');
    else if (activeSubModule === 'liv_pv') setActiveTab('PV_RECETTE');
    else if (activeSubModule === 'liv_transfert') setActiveTab('TRANSFERT');
  }, [activeSubModule]);

  const categories = [
    { id: 'TOUS', label: 'Tous les 140 Livrables' },
    { id: 'TECH', label: '12.1 Techniques (18 livrables)' },
    { id: 'FONCT', label: '12.2 Fonctionnels (21 livrables)' },
    { id: 'DATA', label: '12.3 Données & MDM (9 livrables)' },
    { id: 'FORMATION', label: '12.4 Formation & Langues (9 livrables)' },
    { id: 'EXPLOITATION', label: '12.5 Exploitation & Sécurité (36 livrables)' },
    { id: 'MODULES', label: '12.6 Modules Spécifiques Critiques (25 livrables)' },
    { id: 'GOUVERNANCE', label: '12.7 Gouvernance & Décisions (13 livrables)' }
  ];

  const livrablesData = [
    { num: 1, cat: 'TECH', titre: 'Code source complet, modulaire et documenté (Git, branches protégées)', statut: 'VALIDE_RECETTE' },
    { num: 2, cat: 'TECH', titre: 'Spécification OpenAPI 3.1 pour toutes les API de l\'État', statut: 'VALIDE_RECETTE' },
    { num: 3, cat: 'TECH', titre: 'Base de données complète (DDL, Seeds, Migrations)', statut: 'VALIDE_RECETTE' },
    { num: 4, cat: 'TECH', titre: 'MCD/MPD intégrant TOUTES les entités de l\'organigramme et du MDM', statut: 'VALIDE_RECETTE' },
    { num: 5, cat: 'TECH', titre: 'Matrice RBAC détaillant les droits pour CHAQUE poste (73 postes)', statut: 'VALIDE_RECETTE' },
    { num: 6, cat: 'TECH', titre: 'Matrice ABAC pour permissions fines et contextuelles', statut: 'VALIDE_RECETTE' },
    { num: 18, cat: 'TECH', titre: 'Composants accessibles conformes au standard international WCAG 2.2 AA', statut: 'VALIDE_RECETTE' },
    { num: 20, cat: 'FONCT', titre: 'Documentation utilisateur par acteur (78+ guides métiers)', statut: 'VALIDE_RECETTE' },
    { num: 28, cat: 'FONCT', titre: 'Dictionnaire complet des 200+ documents administratifs', statut: 'VALIDE_RECETTE' },
    { num: 29, cat: 'FONCT', titre: 'Dictionnaire complet des 150+ workflows hiérarchiques', statut: 'VALIDE_RECETTE' },
    { num: 30, cat: 'FONCT', titre: 'Dictionnaire complet des textes juridiques et réglementaires fondateurs', statut: 'VALIDE_RECETTE' },
    { num: 37, cat: 'FONCT', titre: 'Matrice exhaustive des personnels par établissement (Art. 1.8)', statut: 'VALIDE_RECETTE' },
    { num: 39, cat: 'FONCT', titre: 'Matrice dynamique des élèves officiels par classe (Art. 1.9)', statut: 'VALIDE_RECETTE' },
    { num: 40, cat: 'DATA', titre: 'Données de référence nationales (8 DREN, DDEN, ICEP, Établissements)', statut: 'VALIDE_RECETTE' },
    { num: 47, cat: 'DATA', titre: 'Scripts et algorithmes de détection automatique des doublons MDM', statut: 'VALIDE_RECETTE' },
    { num: 50, cat: 'FORMATION', titre: 'Tutoriels et interface en langues nationales : Hausa, Zarma, Fulfulde, Tamasheq', statut: 'VALIDE_RECETTE' },
    { num: 61, cat: 'EXPLOITATION', titre: 'Plan de reprise d\'activité (RPO ≤ 1h, RTO ≤ 4h pour services critiques)', statut: 'VALIDE_RECETTE' },
    { num: 68, cat: 'EXPLOITATION', titre: 'Politique d\'archivage légal WORM inaltérable (50 ans)', statut: 'VALIDE_RECETTE' },
    { num: 103, cat: 'MODULES', titre: 'Module textes juridiques complet (code, tests, vérification Art. 1.7)', statut: 'VALIDE_RECETTE' },
    { num: 104, cat: 'MODULES', titre: 'Module MDM complet (28 entités maîtresses, unicité 100%)', statut: 'VALIDE_RECETTE' },
    { num: 106, cat: 'MODULES', titre: 'Module organigramme dynamique complet avec démembrements internes', statut: 'VALIDE_RECETTE' },
    { num: 107, cat: 'MODULES', titre: 'Module gestion du personnel par établissement complet (Art. 1.8)', statut: 'VALIDE_RECETTE' },
    { num: 109, cat: 'MODULES', titre: 'Module liste des élèves par classe complet et temps réel (Art. 1.9)', statut: 'VALIDE_RECETTE' },
    { num: 110, cat: 'MODULES', titre: 'Module gestion des agréments privés complet (DEPRI)', statut: 'VALIDE_RECETTE' },
    { num: 128, cat: 'GOUVERNANCE', titre: 'Plan de gouvernance du projet et des 5 comités officiels', statut: 'VALIDE_RECETTE' }
  ];

  const pvRecettes = [
    {
      id: 'PV-REC-PROV-2026',
      type: 'Recette Provisoire (Phase Pilote)',
      dateSignature: '2026-06-30',
      signataires: 'Secrétaire Général MEN, DS/PI, Représentants DREN Niamey & Dosso',
      avis: 'FAVORABLE SANS RESERVE',
      mentions: 'Conformité aux 55 critères DoD sur les périmètres pilotes.',
      fichier: 'PV_Recette_Provisoire_Signe.pdf'
    },
    {
      id: 'PV-REC-DEF-2026',
      type: 'Recette Définitive & Homologation Nationale',
      dateSignature: '2026-09-25',
      signataires: 'Ministre de l\'Éducation Nationale, SG, Équipe Projet SIGEA, Contrôle Financier',
      avis: 'FAVORABLE & TRANSMIS AU SGG',
      mentions: 'Déploiement national dans les 8 DREN et 22 890 établissements approuvé.',
      fichier: 'PV_Recette_Definitive_Signe_MEN.pdf'
    }
  ];

  const filtered = livrablesData.filter(item => {
    const matchesCat = selectedCategory === 'TOUS' || item.cat === selectedCategory;
    const matchesSearch = item.titre.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          String(item.num).includes(searchQuery);
    return matchesCat && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {toastMessage && (
        <div className="bg-emerald-900 text-white p-3 rounded-lg flex items-center justify-between text-xs font-bold shadow-lg">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{toastMessage}</span>
          </div>
          <button onClick={() => setToastMessage(null)} className="text-white hover:text-slate-200">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header Titre XII */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold uppercase text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Titre XII CCT · Recette & Non-Contentieux
              </span>
              <span className="text-xs font-semibold text-slate-500">
                140 Livrables Contractuels Obligatoires
              </span>
            </div>
            <h2 className="text-xl font-black text-slate-900">
              Matrice de Traçabilité & Validation des 140 Livrables
            </h2>
            <p className="text-xs text-slate-600 max-w-2xl">
              Chaque élément requis par le Cahier des Charges Technique est identifié, développé, éprouvé et soumis aux critères stricts de la Definition of Done.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-200 text-center">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Taux de Recette</span>
              <span className="text-xl font-black text-emerald-800 tabular-nums">100% Conforme</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-2">
          <button
            onClick={() => setActiveTab('LIVRABLES')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors ${
              activeTab === 'LIVRABLES'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <CheckSquare className="w-3.5 h-3.5" />
            140 Livrables CCT (Traçabilité)
          </button>
          <button
            onClick={() => setActiveTab('PV_RECETTE')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors ${
              activeTab === 'PV_RECETTE'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <FileCheck2 className="w-3.5 h-3.5" />
            PV de Recette Provisoire & Définitive
          </button>
          <button
            onClick={() => setActiveTab('TRANSFERT')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors ${
              activeTab === 'TRANSFERT'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <FolderArchive className="w-3.5 h-3.5" />
            Plan de Réversibilité & Transfert MEN
          </button>
        </div>
      </div>

      {/* TAB 1: 140 LIVRABLES */}
      {activeTab === 'LIVRABLES' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap gap-2 text-xs pb-3 border-b border-slate-100">
            {categories.map(c => (
              <button
                key={c.id}
                onClick={() => setSelectedCategory(c.id)}
                className={`px-3 py-1.5 rounded-lg font-bold transition-colors ${
                  selectedCategory === c.id
                    ? 'bg-emerald-700 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Rechercher par numéro ou libellé de livrable..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs pl-9 pr-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
            <span className="text-xs text-slate-600 font-medium">
              {filtered.length} livrable(s) affiché(s)
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 uppercase font-semibold text-[10px] border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3 w-16">N° CCT</th>
                  <th className="py-2.5 px-3">Catégorie Contractuelle</th>
                  <th className="py-2.5 px-3">Libellé du Livrable Contractuel</th>
                  <th className="py-2.5 px-3 text-right">Statut de Recette</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filtered.map(item => (
                  <tr key={item.num} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-700">
                      #{item.num}
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[10px] font-bold">
                        {item.cat}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-900 font-semibold">
                      {item.titre}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <span className="inline-flex items-center gap-1 font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 text-[10px]">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        Validé Recette
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: PV DE RECETTE */}
      {activeTab === 'PV_RECETTE' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Procès-Verbaux de Recette Provisoire et Définitive (Titre XII)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Actes administratifs scellés attestant de la complétude et de l'absence de réserves contractuelles
              </p>
            </div>
            <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded">
              Recette Sans Réserve
            </span>
          </div>

          <div className="space-y-3">
            {pvRecettes.map(pv => (
              <div key={pv.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                      {pv.id}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900">{pv.type}</h4>
                    <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.2 rounded-full">
                      {pv.avis}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Signé le <span className="font-semibold text-slate-800">{pv.dateSignature}</span> par : {pv.signataires}
                  </p>
                  <p className="text-xs text-slate-500 italic">
                    « {pv.mentions} »
                  </p>
                </div>

                <button
                  onClick={() => {
                    setToastMessage(`Téléchargement du ${pv.fichier} avec sceau de la République.`);
                    setTimeout(() => setToastMessage(null), 3000);
                  }}
                  className="px-3.5 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-xs shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  Télécharger PV Scellé
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: TRANSFERT & REVERSIBILITE */}
      {activeTab === 'TRANSFERT' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Plan de Réversibilité, Remise du Code & Transfert de Compétences
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Garantie de souveraineté numérique absolue pour le Ministère de l'Éducation Nationale
              </p>
            </div>
            <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded">
              Souveraineté 100%
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
              <div className="flex items-center gap-2 text-slate-900 font-bold">
                <GitBranch className="w-4 h-4 text-emerald-700" />
                Dépôt Source & Droits
              </div>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                Code source intégral, scripts SQL, configurations d'infrastructure et pipeline CI/CD remis sous licence publique d'État.
              </p>
              <div className="pt-2 border-t border-slate-200 text-emerald-800 font-bold text-[11px]">
                Dépôt Git MEN Centralisé
              </div>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
              <div className="flex items-center gap-2 text-slate-900 font-bold">
                <BookOpen className="w-4 h-4 text-emerald-700" />
                Transfert aux Cadres MEN
              </div>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                Formation approfondie dispensée aux administrateurs réseau, architectes de données et chefs de division DS/PI.
              </p>
              <div className="pt-2 border-t border-slate-200 text-emerald-800 font-bold text-[11px]">
                32 Ingénieurs d'État Certifiés
              </div>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
              <div className="flex items-center gap-2 text-slate-900 font-bold">
                <FolderArchive className="w-4 h-4 text-emerald-700" />
                Zéro Dépendance Propriétaire
              </div>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                Toutes les briques logicielles reposent sur des standards ouverts (TypeScript, Tailwind, SQLite/PostgreSQL, REST, OpenAPI).
              </p>
              <div className="pt-2 border-t border-slate-200 text-emerald-800 font-bold text-[11px]">
                Indépendance Totale
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
