import React, { useState } from 'react';
import { 
  Network, 
  Building, 
  Users, 
  ShieldCheck, 
  ArrowUp, 
  ArrowDown, 
  ChevronRight, 
  Scale, 
  Award, 
  CheckCircle2, 
  FileText, 
  ExternalLink,
  Info
} from 'lucide-react';
import { SIGEAUser } from '../../types/sigea';
import { 
  getHierarchicalLink, 
  getHierarchicalSuperiors, 
  getHierarchicalSubordinates,
  MEN_HIERARCHICAL_LINKS,
  HierarchicalLinkDef 
} from '../../data/hierarchyLinks';
import { useSahelianTheme } from '../../context/ThemeContext';

interface ActorHierarchyChainViewProps {
  currentUser: SIGEAUser;
  onNavigateToModule?: (moduleId: any) => void;
}

export const ActorHierarchyChainView: React.FC<ActorHierarchyChainViewProps> = ({
  currentUser,
  onNavigateToModule
}) => {
  const { currentTheme } = useSahelianTheme();
  const currentLink = getHierarchicalLink(currentUser.niveau);
  const { admin: superiorAdmin, technique: superiorTechnique, escalade } = getHierarchicalSuperiors(currentUser.niveau);
  const subordinates = getHierarchicalSubordinates(currentUser.niveau);

  const [inspectedLevel, setInspectedLevel] = useState<number>(currentUser.niveau);
  const activeInspection = MEN_HIERARCHICAL_LINKS[inspectedLevel] || currentLink;

  return (
    <div className="space-y-6">
      {/* 1. Header Explicatif du Titre II & Décret 2021-349/PRN */}
      <div 
        className="p-6 rounded-2xl border bg-white shadow-2xs space-y-2"
        style={{ borderColor: currentTheme.colors.borderColorHex }}
      >
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold uppercase px-2.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300">
            Titre II CCT & Décret 2021-349/PRN
          </span>
          <span className="text-xs font-semibold text-slate-500">
            Organigramme Officiel en 23 Niveaux & Ligne de Commandement
          </span>
        </div>
        <h3 className="text-lg font-black text-slate-900">
          Position Hiérarchique & Chaîne de Commandement : {currentLink.titreCourt} (Niveau {currentUser.niveau})
        </h3>
        <p className="text-xs text-slate-600 max-w-3xl leading-relaxed">
          Visualisation de votre ligne hiérarchique républicaine : lien direct avec votre tutelle supérieure (administrative et technique), voie d'escalade jusqu'au Ministre et primature, et périmètre de commandement sur vos subordonnés déconcentrés.
        </p>
      </div>

      {/* 2. Visualiseur Vertical de la Ligne de Commandement */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Colonne de gauche : Frise de la Ligne Ascendante et Descendante (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="text-xs font-extrabold uppercase text-slate-500 tracking-wider flex items-center gap-2">
            <Network className="w-4 h-4 text-amber-600" />
            Ligne de Commandement Directe
          </div>

          <div className="space-y-3 relative before:absolute before:left-5 before:top-4 before:bottom-4 before:w-0.5 before:bg-slate-200">
            {/* Sommet : Ministre ou Tutelle Suprême */}
            {currentUser.niveau !== 0 && (
              <div 
                onClick={() => setInspectedLevel(0)}
                className={`relative pl-12 p-3 rounded-xl border transition-all cursor-pointer ${
                  inspectedLevel === 0 ? 'bg-amber-50 border-amber-400 shadow-xs' : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="absolute left-3 top-4 w-4 h-4 rounded-full bg-amber-600 border-2 border-white shadow-xs"></div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold text-amber-800 bg-amber-100 px-1.5 py-0.2 rounded">
                    Niveau 0 · Arbitrage Suprême
                  </span>
                  <Award className="w-3.5 h-3.5 text-amber-600" />
                </div>
                <div className="font-bold text-xs text-slate-900 mt-1">
                  Ministre de l'Éducation Nationale
                </div>
                <div className="text-[11px] text-slate-500">
                  Mr Le Ministre de l&apos;Éducation Nationale
                </div>
              </div>
            )}

            {/* Supérieurs intermédiaires dans la voie d'escalade */}
            {escalade.filter(p => p.niveau !== 0).map(sup => (
              <div
                key={sup.niveau}
                onClick={() => setInspectedLevel(sup.niveau)}
                className={`relative pl-12 p-3 rounded-xl border transition-all cursor-pointer ${
                  inspectedLevel === sup.niveau ? 'bg-blue-50 border-blue-400 shadow-xs' : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="absolute left-3 top-4 w-4 h-4 rounded-full bg-blue-600 border-2 border-white shadow-xs"></div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold text-blue-800 bg-blue-100 px-1.5 py-0.2 rounded">
                    Niveau {sup.niveau} · Supérieur N+{Math.abs(currentUser.niveau - sup.niveau)}
                  </span>
                  <ArrowUp className="w-3.5 h-3.5 text-blue-600" />
                </div>
                <div className="font-bold text-xs text-slate-900 mt-1">
                  {sup.titreCourt}
                </div>
                <div className="text-[11px] text-slate-500">
                  {sup.titreOfficiel}
                </div>
              </div>
            ))}

            {/* Position Actuelle (Votre Profil Acteur) */}
            <div 
              onClick={() => setInspectedLevel(currentUser.niveau)}
              className="relative pl-12 p-4 rounded-xl border-2 border-emerald-500 bg-emerald-50/80 shadow-xs cursor-pointer"
            >
              <div className="absolute left-2.5 top-4 w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-[10px] shadow-xs">
                ✓
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold text-emerald-900 bg-emerald-200/90 px-2 py-0.5 rounded">
                  VOTRE POSTE ACTUEL · NIVEAU {currentUser.niveau}
                </span>
                <span className="text-xs font-bold text-emerald-800">Actif</span>
              </div>
              <div className="font-black text-sm text-slate-900 mt-1.5">
                {currentUser.prenom} {currentUser.nom}
              </div>
              <div className="text-xs text-slate-700 font-medium">
                {currentLink.titreOfficiel}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                Structure : {currentUser.structureNom}
              </div>
            </div>

            {/* Subordonnés Directs sous Juridiction */}
            {subordinates.length > 0 ? (
              subordinates.map(sub => (
                <div
                  key={sub.niveau}
                  onClick={() => setInspectedLevel(sub.niveau)}
                  className={`relative pl-12 p-3 rounded-xl border transition-all cursor-pointer ${
                    inspectedLevel === sub.niveau ? 'bg-purple-50 border-purple-400 shadow-xs' : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="absolute left-3 top-4 w-4 h-4 rounded-full bg-purple-600 border-2 border-white shadow-xs"></div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold text-purple-800 bg-purple-100 px-1.5 py-0.2 rounded">
                      Niveau {sub.niveau} · Subordonné Direct
                    </span>
                    <ArrowDown className="w-3.5 h-3.5 text-purple-600" />
                  </div>
                  <div className="font-bold text-xs text-slate-900 mt-1">
                    {sub.titreCourt}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {sub.titreOfficiel}
                  </div>
                </div>
              ))
            ) : (
              <div className="relative pl-12 p-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-slate-500 text-xs italic">
                Échelon de base terrain (contact direct avec les élèves / communauté)
              </div>
            )}
          </div>
        </div>

        {/* Colonne de droite : Fiche Détaillée du Niveau Inspecté (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="text-xs font-extrabold uppercase text-slate-500 tracking-wider flex items-center gap-2">
            <Info className="w-4 h-4 text-blue-600" />
            Fiche Réglementaire du Niveau Inspecté (Niveau {activeInspection.niveau})
          </div>

          <div 
            className="p-5 rounded-2xl border bg-white shadow-2xs space-y-4"
            style={{ borderColor: currentTheme.colors.borderColorHex }}
          >
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <span className="text-xs font-mono font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded border border-amber-300">
                  {activeInspection.code} · Niveau {activeInspection.niveau}
                </span>
                <h4 className="text-base font-black text-slate-900 mt-1">
                  {activeInspection.titreOfficiel}
                </h4>
              </div>
              {activeInspection.niveau === currentUser.niveau && (
                <span className="text-xs font-bold bg-emerald-100 text-emerald-900 px-2.5 py-1 rounded-full border border-emerald-300">
                  Votre Niveau
                </span>
              )}
            </div>

            {/* Matrice des attributions réglementaires */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="font-bold text-slate-500 uppercase text-[10px]">Tutelle Supérieure Directe</div>
                <div className="font-extrabold text-slate-900">{activeInspection.tutelleSuperieure}</div>
                <div className="text-[11px] text-slate-600">{activeInspection.superieurAdminTitre}</div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="font-bold text-slate-500 uppercase text-[10px]">Base Légale Fondatrice</div>
                <div className="font-extrabold text-slate-900">{activeInspection.baseLegale}</div>
                <div className="text-[11px] text-slate-600">Décrets & Arrêtés Républicains</div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1 md:col-span-2">
                <div className="font-bold text-slate-500 uppercase text-[10px]">Périmètre de Compétence Territoriale</div>
                <div className="text-slate-800 font-medium">{activeInspection.perimetreTerritorial}</div>
              </div>
            </div>

            {/* Voie d'escalade officielle */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Building className="w-3.5 h-3.5 text-amber-700" />
                Circuit d'Escalade et de Recours Hiérarchique :
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                {activeInspection.circuitEscalade.map((step, idx) => (
                  <React.Fragment key={idx}>
                    <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 font-bold border border-slate-200 font-mono text-[11px]">
                      {step}
                    </span>
                    {idx < activeInspection.circuitEscalade.length - 1 && (
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>

            {/* Modules Métier Couverts */}
            <div className="space-y-2 pt-2 border-t">
              <div className="text-xs font-bold text-slate-700">
                Modules SIGEA Habilités ({activeInspection.modulesHabilites.length}) :
              </div>
              <div className="flex flex-wrap gap-1.5">
                {activeInspection.modulesHabilites.map(m => (
                  <span
                    key={m}
                    className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-200"
                  >
                    {m}
                  </span>
                ))}
              </div>
            </div>

            {/* Formulaire Maître Associé */}
            <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 space-y-1 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-amber-950 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-amber-700" />
                  Formulaire Maître Réglementaire :
                </span>
                <span className="font-mono text-[10px] font-bold text-amber-800 bg-amber-200/80 px-1.5 py-0.2 rounded">
                  {activeInspection.masterSubFormDef.codeFormulaire}
                </span>
              </div>
              <div className="font-extrabold text-slate-900">
                {activeInspection.masterSubFormDef.titreMaster}
              </div>
              <div className="text-[11px] text-slate-600">
                Sous-formulaire : {activeInspection.masterSubFormDef.sousFormulaireTitre}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
