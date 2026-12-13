import React, { useState, useMemo } from 'react';
import {
  X,
  Check,
  Shield,
  Building,
  User,
  Award,
  BookOpen,
  Users,
  Database,
  Search,
  Crown,
  Eye,
  Palette
} from 'lucide-react';
import { SIGEAUser, HierarchyLevel } from '../../types/sigea';
import { PRESET_USERS } from '../../data/masterData';
import { useSahelianTheme } from '../../context/ThemeContext';
import {
  CAMOS_INSTITUTIONAL_PROFILES,
  CamosRoleProfile,
  TOTAL_SIGEA_MODULES_COUNT,
  getAccessibleModulesCount
} from '../../data/camosProfiles';

interface RoleSwitcherModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: SIGEAUser;
  onSelectUser: (user: SIGEAUser) => void;
  onOpenUserSettings?: () => void;
  activeProfile?: CamosRoleProfile | null;
  onSelectProfile?: (profile: CamosRoleProfile) => void;
  supervisorAllModules?: boolean;
  onToggleSupervisorAllModules?: () => void;
}

export const RoleSwitcherModal: React.FC<RoleSwitcherModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onSelectUser,
  onOpenUserSettings,
  activeProfile,
  onSelectProfile,
  supervisorAllModules = false,
  onToggleSupervisorAllModules
}) => {
  const [viewMode, setViewMode] = useState<'PROFILES_7' | 'LEVELS_23'>('PROFILES_7');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<
    'ALL' | 'CENTRAL' | 'DECONCENTRE' | 'ETABLISSEMENT' | 'COMMUNAUTE' | 'GOUVERNANCE'
  >('ALL');
  const { currentThemeId, setTheme } = useSahelianTheme();

  const queryLower = searchQuery.trim().toLowerCase();

  const filteredProfiles = useMemo(() => {
    if (!queryLower) return CAMOS_INSTITUTIONAL_PROFILES;
    return CAMOS_INSTITUTIONAL_PROFILES.filter(
      (p) =>
        p.shortTitle.toLowerCase().includes(queryLower) ||
        p.institution.toLowerCase().includes(queryLower) ||
        p.accreditation.toLowerCase().includes(queryLower) ||
        p.scopeSummary.toLowerCase().includes(queryLower)
    );
  }, [queryLower]);

  const filteredLegacyUsers = useMemo(() => {
    let base = PRESET_USERS;
    if (selectedFilter === 'CENTRAL') base = base.filter((u) => u.niveau <= 8);
    else if (selectedFilter === 'DECONCENTRE') base = base.filter((u) => u.niveau >= 9 && u.niveau <= 15);
    else if (selectedFilter === 'ETABLISSEMENT') base = base.filter((u) => u.niveau >= 16 && u.niveau <= 18);
    else if (selectedFilter === 'COMMUNAUTE') base = base.filter((u) => u.niveau >= 19 && u.niveau <= 21);
    else if (selectedFilter === 'GOUVERNANCE') base = base.filter((u) => u.niveau === 22);

    if (!queryLower) return base;
    return base.filter(
      (u) =>
        `${u.prenom} ${u.nom}`.toLowerCase().includes(queryLower) ||
        u.roleLibelle.toLowerCase().includes(queryLower) ||
        u.structureNom.toLowerCase().includes(queryLower) ||
        u.role.toLowerCase().includes(queryLower)
    );
  }, [selectedFilter, queryLower]);

  if (!isOpen) return null;

  const getRoleIcon = (niveau: HierarchyLevel) => {
    if (niveau === 0 || niveau === 2) return <Award className="w-5 h-5 text-[#15803D]" />;
    if (niveau === 8) return <Database className="w-5 h-5 text-[#064E3B]" />;
    if (niveau === 9 || niveau === 12 || niveau === 13) return <Building className="w-5 h-5 text-[#15803D]" />;
    if (niveau === 18) return <BookOpen className="w-5 h-5 text-[#B45309]" />;
    if (niveau >= 19) return <Users className="w-5 h-5 text-[#16A34A]" />;
    return <User className="w-5 h-5 text-slate-500" />;
  };

  const handleSelectProfileCard = (profile: CamosRoleProfile) => {
    if (onSelectProfile) {
      onSelectProfile(profile);
    } else {
      onSelectUser(profile.user);
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Sélecteur de profil et d'accréditation RBAC"
    >
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-[#E2E8F0] dark:border-slate-700 w-full max-w-4xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* En-tête Institutionnel Primature (#064E3B) */}
        <div className="px-5 py-3.5 bg-[#064E3B] text-white flex items-start justify-between gap-3 shrink-0">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-emerald-200">
              <Crown className="w-3.5 h-3.5 text-emerald-300" />
              <span>République du Niger · Gouvernance RBAC &amp; Accréditations</span>
            </div>
            <h2 className="text-base sm:text-lg font-extrabold flex items-center gap-2 text-white">
              <Shield className="w-4 h-4 text-emerald-300" />
              <span>Sélecteur de Profil Institutionnel (CAMOS · MEN · PTF · DREN)</span>
            </h2>
            <p className="text-xs text-emerald-100/90">
              Le changement de profil adapte dynamiquement les 8 pôles, les 88 modules accessibles et la vue d&apos;accueil par défaut.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-emerald-100 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            aria-label="Fermer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Barre supérieure : Onglets + Recherche + Mode Superviseur */}
        <div className="px-5 py-2.5 border-b border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/80 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setViewMode('PROFILES_7')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                viewMode === 'PROFILES_7'
                  ? 'bg-[#064E3B] text-white shadow-xs'
                  : 'bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-[#ECFDF5]'
              }`}
            >
              7 Profils Institutionnels (CAMOS)
            </button>
            <button
              type="button"
              onClick={() => setViewMode('LEVELS_23')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                viewMode === 'LEVELS_23'
                  ? 'bg-[#064E3B] text-white shadow-xs'
                  : 'bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-[#ECFDF5]'
              }`}
            >
              23 Niveaux Hiérarchiques MEN ({PRESET_USERS.length})
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Recherche rapide */}
            <div className="relative flex items-center min-w-[210px] flex-1 sm:flex-initial">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher un rôle ou institution..."
                className="w-full pl-8 pr-7 py-1.5 bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-700 rounded-lg text-xs text-[#064E3B] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#15803D]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Mode Superviseur (Afficher tous les 88 modules) */}
            {onToggleSupervisorAllModules && (
              <button
                type="button"
                role="switch"
                aria-checked={supervisorAllModules}
                onClick={onToggleSupervisorAllModules}
                className={`px-3 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                  supervisorAllModules
                    ? 'bg-[#ECFDF5] border-[#15803D] text-[#064E3B] dark:bg-emerald-950/60 dark:text-white'
                    : 'bg-white dark:bg-slate-900 border-[#E2E8F0] dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                <Eye className={`w-3.5 h-3.5 ${supervisorAllModules ? 'text-[#15803D]' : 'text-slate-500'}`} />
                <span>Afficher tous les modules (Mode Superviseur)</span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${
                    supervisorAllModules ? 'bg-[#15803D] text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {supervisorAllModules ? 'ON' : 'OFF'}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Vue 1 : Grille 2 colonnes des 7 Profils Institutionnels */}
        {viewMode === 'PROFILES_7' && (
          <div className="p-4 overflow-y-auto flex-1">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredProfiles.map((profile) => {
                const isSelected = activeProfile
                  ? activeProfile.id === profile.id
                  : currentUser.id === profile.user.id;
                const modCount = getAccessibleModulesCount(profile, supervisorAllModules);

                return (
                  <button
                    key={profile.id}
                    type="button"
                    onClick={() => handleSelectProfileCard(profile)}
                    className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                      isSelected
                        ? 'bg-[#ECFDF5] dark:bg-slate-800 border-[#16A34A] ring-1 ring-[#16A34A] shadow-sm'
                        : 'bg-white dark:bg-slate-900 border-[#E2E8F0] dark:border-slate-700 hover:border-[#064E3B] dark:hover:border-emerald-600 hover:bg-[#F8FAFC] dark:hover:bg-slate-800/70'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`w-7 h-7 rounded-lg font-mono text-xs font-black flex items-center justify-center shrink-0 tabular-nums ${
                              isSelected
                                ? 'bg-[#15803D] text-white'
                                : 'bg-[#064E3B] text-white'
                            }`}
                          >
                            {profile.order}
                          </span>
                          <div className="min-w-0">
                            <div className="text-[11px] font-bold uppercase tracking-wide text-[#15803D] dark:text-emerald-300 truncate">
                              {profile.accreditation}
                            </div>
                            <h3 className="text-sm font-extrabold text-[#064E3B] dark:text-white leading-snug">
                              {profile.shortTitle}
                            </h3>
                          </div>
                        </div>

                        {isSelected ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#15803D] text-white text-[10.5px] font-bold shrink-0">
                            <Check className="w-3 h-3" /> Actif
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10.5px] font-semibold shrink-0">
                            Basculer
                          </span>
                        )}
                      </div>

                      <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        {profile.institution}
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {profile.scopeSummary}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-[#E2E8F0] dark:border-slate-700 flex items-center justify-between gap-2 text-[11px] tabular-nums">
                      <span className="font-mono font-bold text-[#064E3B] dark:text-emerald-300">
                        {modCount} / {TOTAL_SIGEA_MODULES_COUNT} modules accessibles
                      </span>
                      <span className="font-medium text-slate-500 dark:text-slate-400 truncate">
                        Accueil : {profile.defaultModule.replace(/_/g, ' ')}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Vue 2 : 23 Niveaux Hiérarchiques Complets MEN (Héritage Organigramme) */}
        {viewMode === 'LEVELS_23' && (
          <>
            <div className="px-5 py-2 border-b border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 flex flex-wrap items-center gap-1.5 text-xs shrink-0">
              <span className="font-semibold text-slate-600 dark:text-slate-300 mr-1">Filtrer :</span>
              {(['ALL', 'CENTRAL', 'DECONCENTRE', 'ETABLISSEMENT', 'COMMUNAUTE', 'GOUVERNANCE'] as const).map(
                (filter) => {
                  const isFilterSelected = selectedFilter === filter;
                  return (
                    <button
                      key={filter}
                      type="button"
                      onClick={() => setSelectedFilter(filter)}
                      className={`px-2.5 py-1 rounded-md transition-colors font-semibold cursor-pointer ${
                        isFilterSelected
                          ? 'bg-[#064E3B] text-white'
                          : 'bg-[#F8FAFC] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-[#ECFDF5]'
                      }`}
                    >
                      {filter === 'ALL' && 'Tous (23 Niveaux)'}
                      {filter === 'CENTRAL' && 'Central (0-8)'}
                      {filter === 'DECONCENTRE' && 'Déconcentré (9-15)'}
                      {filter === 'ETABLISSEMENT' && 'Établissement (16-18)'}
                      {filter === 'COMMUNAUTE' && 'Communauté (19-21)'}
                      {filter === 'GOUVERNANCE' && 'Gouvernance (22)'}
                    </button>
                  );
                }
              )}
            </div>

            <div className="p-4 overflow-y-auto space-y-2 flex-1">
              {filteredLegacyUsers.map((user) => {
                const isSelected = currentUser.id === user.id;
                return (
                  <div
                    key={user.id}
                    onClick={() => {
                      onSelectUser(user);
                      onClose();
                    }}
                    className={`p-3 rounded-xl cursor-pointer transition-all flex items-center justify-between border ${
                      isSelected
                        ? 'bg-[#ECFDF5] dark:bg-slate-800 border-[#16A34A] shadow-xs'
                        : 'bg-white dark:bg-slate-900 border-[#E2E8F0] dark:border-slate-700 hover:bg-[#F0FDF4] dark:hover:bg-slate-800/70'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-[#F8FAFC] dark:bg-slate-800 flex items-center justify-center shrink-0 border border-[#E2E8F0] dark:border-slate-700">
                        {getRoleIcon(user.niveau)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-[#064E3B] dark:text-white text-sm truncate">
                            {user.prenom} {user.nom}
                          </span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold tabular-nums">
                            Niveau {user.niveau}
                          </span>
                          {user.est2FAActive && (
                            <span className="text-[10px] font-semibold text-[#15803D] bg-emerald-50 dark:bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                              2FA Actif
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-300 font-medium mt-0.5">
                          {user.roleLibelle}
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                          Structure: {user.structureNom} · Matr: {user.matricule}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {isSelected ? (
                        <span className="flex items-center gap-1 text-xs font-bold text-white bg-[#15803D] px-2.5 py-1 rounded-md">
                          <Check className="w-3.5 h-3.5" /> Actif
                        </span>
                      ) : (
                        <button
                          type="button"
                          className="text-xs font-semibold text-[#064E3B] dark:text-slate-200 px-2.5 py-1 rounded-md border border-[#E2E8F0] dark:border-slate-700 hover:bg-[#ECFDF5] cursor-pointer"
                        >
                          Sélectionner
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Pied de modale */}
        <div className="px-5 py-2.5 bg-[#F8FAFC] dark:bg-slate-800 border-t border-[#E2E8F0] dark:border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300 shrink-0">
          <div className="flex flex-wrap items-center gap-3">
            {currentThemeId !== 'camos-primature' && (
              <button
                type="button"
                onClick={() => setTheme('camos-primature')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#064E3B] text-white font-bold text-[11px] hover:bg-[#065F46] cursor-pointer"
              >
                <Palette className="w-3.5 h-3.5 text-emerald-300" />
                <span>Activer le Thème CAMOS Primature</span>
              </button>
            )}
            {onOpenUserSettings && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenUserSettings();
                }}
                className="text-[#064E3B] dark:text-emerald-400 font-bold hover:underline cursor-pointer"
              >
                Paramètres d&apos;Accessibilité &amp; Thèmes
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-white dark:bg-slate-700 hover:bg-[#ECFDF5] dark:hover:bg-slate-600 border border-[#E2E8F0] dark:border-slate-600 text-[#064E3B] dark:text-white rounded-lg font-bold transition-colors cursor-pointer"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};
