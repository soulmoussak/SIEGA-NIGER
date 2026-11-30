import React, { useState } from 'react';
import { X, Check, Shield, Building, User, Award, BookOpen, Users, Database } from 'lucide-react';
import { SIGEAUser, SIRole, HierarchyLevel } from '../../types/sigea';
import { PRESET_USERS } from '../../data/masterData';
import { useSahelianTheme } from '../../context/ThemeContext';

interface RoleSwitcherModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: SIGEAUser;
  onSelectUser: (user: SIGEAUser) => void;
  onOpenUserSettings?: () => void;
}

export const RoleSwitcherModal: React.FC<RoleSwitcherModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onSelectUser,
  onOpenUserSettings
}) => {
  const [selectedFilter, setSelectedFilter] = useState<'ALL' | 'CENTRAL' | 'DECONCENTRE' | 'ETABLISSEMENT' | 'COMMUNAUTE' | 'GOUVERNANCE'>('ALL');
  const { theme } = useSahelianTheme();

  if (!isOpen) return null;

  const getFilteredUsers = () => {
    if (selectedFilter === 'CENTRAL') {
      return PRESET_USERS.filter(u => u.niveau <= 8);
    }
    if (selectedFilter === 'DECONCENTRE') {
      return PRESET_USERS.filter(u => u.niveau >= 9 && u.niveau <= 15);
    }
    if (selectedFilter === 'ETABLISSEMENT') {
      return PRESET_USERS.filter(u => u.niveau >= 16 && u.niveau <= 18);
    }
    if (selectedFilter === 'COMMUNAUTE') {
      return PRESET_USERS.filter(u => u.niveau >= 19 && u.niveau <= 21);
    }
    if (selectedFilter === 'GOUVERNANCE') {
      return PRESET_USERS.filter(u => u.niveau === 22);
    }
    return PRESET_USERS;
  };

  const getRoleIcon = (niveau: HierarchyLevel) => {
    if (niveau === 0 || niveau === 2) return <Award className="w-5 h-5 text-amber-600" />;
    if (niveau === 8) return <Database className="w-5 h-5 text-blue-600" />;
    if (niveau === 9 || niveau === 12 || niveau === 13) return <Building className="w-5 h-5 text-emerald-700" />;
    if (niveau === 18) return <BookOpen className="w-5 h-5 text-amber-700" />;
    if (niveau >= 19) return <Users className="w-5 h-5 text-orange-600" />;
    return <User className="w-5 h-5 text-slate-500" />;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-amber-950/30 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header avec thème sahélien sans aucun fond noir */}
        <div 
          className="px-6 py-4 text-white flex items-center justify-between"
          style={{ backgroundColor: theme.colors.accentPrimary }}
        >
          <div>
            <h2 className="text-base font-bold flex items-center gap-2">
              <Shield className="w-4 h-4 text-amber-200" />
              Sélecteur de Profil Acteur (23 Niveaux Hiérarchiques)
            </h2>
            <p className="text-xs text-white/90 mt-0.5">
              Conformité stricte aux Arrêtés 0116 & 0117 - Navigation et formulaires adaptés au profil
            </p>
          </div>
          <button 
            onClick={onClose}
            className="text-white/80 hover:text-white p-1 rounded-md transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter bar */}
        <div className="px-6 py-3 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-slate-600 mr-1">Filtrer par niveau:</span>
          {(['ALL', 'CENTRAL', 'DECONCENTRE', 'ETABLISSEMENT', 'COMMUNAUTE', 'GOUVERNANCE'] as const).map(filter => {
            const isFilterSelected = selectedFilter === filter;
            return (
              <button
                key={filter}
                onClick={() => setSelectedFilter(filter)}
                className={`px-2.5 py-1 rounded-md transition-all font-medium ${
                  isFilterSelected 
                    ? 'text-white font-bold shadow-2xs' 
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
                style={{
                  backgroundColor: isFilterSelected ? theme.colors.accentPrimary : undefined
                }}
              >
                {filter === 'ALL' && 'Tous les profils (23 Niveaux)'}
                {filter === 'CENTRAL' && 'Central (Niv 0-8)'}
                {filter === 'DECONCENTRE' && 'Déconcentré (Niv 9-15)'}
                {filter === 'ETABLISSEMENT' && 'Établissement (Niv 16-18)'}
                {filter === 'COMMUNAUTE' && 'Communauté (Niv 19-21)'}
                {filter === 'GOUVERNANCE' && 'Gouvernance (Niv 22)'}
              </button>
            );
          })}
        </div>

        {/* User list */}
        <div className="p-6 overflow-y-auto divide-y divide-slate-100 space-y-2 flex-1">
          {getFilteredUsers().map(user => {
            const isSelected = currentUser.id === user.id;
            return (
              <div
                key={user.id}
                onClick={() => onSelectUser(user)}
                className={`p-3.5 rounded-xl cursor-pointer transition-all flex items-center justify-between border ${
                  isSelected 
                    ? 'border-2 shadow-2xs' 
                    : 'bg-white border-transparent hover:bg-slate-50'
                }`}
                style={{
                  backgroundColor: isSelected ? theme.colors.accentLight : undefined,
                  borderColor: isSelected ? theme.colors.accentPrimary : 'transparent'
                }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center shrink-0 border border-slate-200">
                    {getRoleIcon(user.niveau)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm truncate">
                        {user.prenom} {user.nom}
                      </span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-bold">
                        Niveau {user.niveau}
                      </span>
                      {user.est2FAActive && (
                        <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-50 px-1 py-0.5 rounded border border-emerald-200" title="2FA Authentification obligatoire">
                          2FA Actif
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-600 font-medium mt-0.5">
                      {user.roleLibelle}
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                      Structure: {user.structureNom} · Matr: {user.matricule}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {isSelected ? (
                    <span className="flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-100/70 px-2 py-1 rounded-md">
                      <Check className="w-3.5 h-3.5" /> Actif
                    </span>
                  ) : (
                    <button className="text-xs font-medium text-slate-600 hover:text-slate-900 px-2.5 py-1 rounded-md border border-slate-200 hover:bg-white transition-colors">
                      Sélectionner
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-50 dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-3">
            <span>Règle anti-contentieux : Boîte à outils dédiée par niveau.</span>
            {onOpenUserSettings && (
              <button 
                type="button"
                onClick={() => {
                  onClose();
                  onOpenUserSettings();
                }}
                className="text-amber-800 dark:text-amber-400 font-bold hover:underline cursor-pointer"
              >
                ⚙️ Paramètres d'Accessibilité (Haute Lisibilité, Dyslexie)
              </button>
            )}
          </div>
          <button 
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-lg font-medium transition-colors cursor-pointer"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};
