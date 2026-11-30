import React, { useState } from 'react';
import {
  X,
  Share2,
  Copy,
  Check,
  Shield,
  Eye,
  Edit3,
  Link,
  Users,
  CheckCircle2,
  Sparkles
} from 'lucide-react';

interface ModalShareDashboardViewProps {
  isOpen: boolean;
  onClose: () => void;
  currentRole?: string;
  visibleCardIds: string[];
  gridDensity: string;
  selectedCategory: string;
}

export const ModalShareDashboardView: React.FC<ModalShareDashboardViewProps> = ({
  isOpen,
  onClose,
  currentRole = 'DIRECTEUR_CENTRAL',
  visibleCardIds,
  gridDensity,
  selectedCategory
}) => {
  const [permission, setPermission] = useState<'VIEW' | 'EDIT'>('VIEW');
  const [targetAudience, setTargetAudience] = useState<'EQUIPE' | 'COLLABORATEURS_DREN' | 'PUBLIC_MEN'>('EQUIPE');
  const [copied, setCopied] = useState(false);
  const [viewTitle, setViewTitle] = useState(`Vue Directionnelle ${currentRole} - ${new Date().toLocaleDateString('fr-FR')}`);

  if (!isOpen) return null;

  // Création du payload encodé pour l'URL
  const configPayload = {
    t: viewTitle,
    r: currentRole,
    perm: permission,
    aud: targetAudience,
    c: visibleCardIds,
    d: gridDensity,
    cat: selectedCategory,
    v: 1,
    ts: Date.now()
  };

  const encodedConfig = btoa(JSON.stringify(configPayload));
  const baseUrl = typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : '';
  const shareableUrl = `${baseUrl}?dashboardView=${encodeURIComponent(encodedConfig)}`;

  const handleCopy = () => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(shareableUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden space-y-4">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-white/10 rounded-xl">
              <Share2 className="w-5 h-5 text-indigo-300" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                Partage de Vue du Dashboard
                <span className="text-[10px] bg-indigo-500/30 text-indigo-200 px-2 py-0.5 rounded-full font-mono">
                  URL Unique
                </span>
              </h2>
              <p className="text-xs text-indigo-200">
                Transmettez votre agencement personnalisé de KPIs et graphiques à vos collaborateurs
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-300 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Corps */}
        <div className="p-5 space-y-4 text-xs">
          {/* Titre de la vue */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Nom de la Configuration Partagée :
            </label>
            <input
              type="text"
              value={viewTitle}
              onChange={(e) => setViewTitle(e.target.value)}
              className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-600 font-medium"
            />
          </div>

          {/* Permissions d'accès */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">
              Permissions accordées aux destinataires :
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPermission('VIEW')}
                className={`p-3 rounded-xl border text-left flex items-start gap-2.5 transition-all cursor-pointer ${
                  permission === 'VIEW'
                    ? 'border-indigo-600 bg-indigo-50/70 text-indigo-950 ring-2 ring-indigo-200'
                    : 'border-slate-200 hover:border-slate-300 text-slate-700 bg-white'
                }`}
              >
                <Eye className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-xs">Lecture Seule (Recommandé)</div>
                  <div className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">
                    Les collaborateurs visualisent les KPIs sans modifier votre configuration initiale.
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPermission('EDIT')}
                className={`p-3 rounded-xl border text-left flex items-start gap-2.5 transition-all cursor-pointer ${
                  permission === 'EDIT'
                    ? 'border-indigo-600 bg-indigo-50/70 text-indigo-950 ring-2 ring-indigo-200'
                    : 'border-slate-200 hover:border-slate-300 text-slate-700 bg-white'
                }`}
              >
                <Edit3 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-xs">Collaboration & Édition</div>
                  <div className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">
                    Autorise la réorganisation et l'ajout de nouveaux widgets par l'équipe.
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Résumé de la vue */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-600 space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-medium">Widgets inclus :</span>
              <strong className="text-slate-900">{visibleCardIds.length} indicateurs</strong>
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-medium">Densité de grille :</span>
              <strong className="text-slate-900 font-mono">{gridDensity}</strong>
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-medium">Profil source :</span>
              <strong className="text-indigo-700">{currentRole}</strong>
            </div>
          </div>

          {/* Lien généré */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
              <Link className="w-3.5 h-3.5 text-indigo-600" /> Lien direct sécurisé :
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={shareableUrl}
                className="flex-1 bg-slate-100 border border-slate-300 rounded-lg p-2 text-[11px] font-mono text-slate-700 select-all focus:outline-none"
              />
              <button
                type="button"
                onClick={handleCopy}
                className={`px-4 py-2 rounded-lg font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shrink-0 ${
                  copied
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Copié !</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copier</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {copied && (
            <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-lg text-[11px] font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              Lien copié dans votre presse-papiers. Prêt à être envoyé par email ou messagerie SIGEA !
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 font-bold text-xs cursor-pointer"
          >
            Fermer
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Copier & Partager</span>
          </button>
        </div>
      </div>
    </div>
  );
};
