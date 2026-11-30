import React, { useState, useEffect } from 'react';
import { 
  Scale, 
  Search, 
  FileText, 
  AlertCircle, 
  CheckCircle2, 
  ShieldCheck, 
  PlusCircle, 
  Download,
  Building,
  Users,
  GitBranch,
  BookOpen,
  Cpu,
  Check,
  AlertTriangle,
  X
} from 'lucide-react';
import { TexteJuridique, SIGEAUser } from '../../types/sigea';
import { TEXTES_JURIDIQUES_REF } from '../../data/textesJuridiques';
import { DynamicFormEngine, FormFieldDef } from '../forms/DynamicFormEngine';
import { AudioDocReader } from '../common/AudioDocReader';

interface ModuleTextesJuridiquesProps {
  currentUser: SIGEAUser;
  activeSubModule?: string;
}

export const ModuleTextesJuridiques: React.FC<ModuleTextesJuridiquesProps> = ({ currentUser, activeSubModule }) => {
  const [activeTab, setActiveTab] = useState<'CORPUS' | 'ARRETE_0117' | 'MOTEUR_REGLES'>('CORPUS');
  const [textes, setTextes] = useState<TexteJuridique[]>(TEXTES_JURIDIQUES_REF);
  const [selectedTexte, setSelectedTexte] = useState<TexteJuridique>(TEXTES_JURIDIQUES_REF[1]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewTextForm, setShowNewTextForm] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Moteur de règles test state
  const [testAction, setTestAction] = useState('CREATION_ECOLE');
  const [testBaseLegale, setTestBaseLegale] = useState('TJ-DECRET-2021-349');
  const [testResult, setTestResult] = useState<{ valide: boolean; message: string; fondement: string } | null>(null);

  useEffect(() => {
    if (!activeSubModule) return;
    if (activeSubModule === 'tj_corpus') setActiveTab('CORPUS');
    else if (activeSubModule === 'tj_arrete0117') {
      setActiveTab('ARRETE_0117');
      const arrete117 = textes.find(t => t.refTexte.includes('0117')) || textes[1];
      setSelectedTexte(arrete117);
    } else if (activeSubModule === 'tj_moteur') {
      setActiveTab('MOTEUR_REGLES');
    }
  }, [activeSubModule, textes]);

  const filteredTextes = textes.filter(t => 
    t.refTexte.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.titre.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.statut.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleRunRuleCheck = () => {
    const legalText = textes.find(t => t.id === testBaseLegale);
    if (!legalText) {
      setTestResult({
        valide: false,
        message: 'BLOCAGE STRICT : Aucune base légale valide trouvée dans le référentiel national.',
        fondement: 'Violation Art. 1.7 CCT'
      });
      return;
    }
    if (legalText.statut === 'ABROGE') {
      setTestResult({
        valide: false,
        message: `BLOCAGE STRICT : Le texte invoqué (${legalText.refTexte}) a été abrogé. Toute action fondée sur ce texte est nulle et non avenue de plein droit.`,
        fondement: 'Article 1.7.2 CCT'
      });
      return;
    }
    setTestResult({
      valide: true,
      message: `CONFORMITÉ JURIDIQUE CERTIFIÉE : L'action "${testAction}" est légalement habilitée par "${legalText.titre}". L'acte peut être signé et scellé dans le WORM.`,
      fondement: `${legalText.refTexte} — Entré en vigueur le ${legalText.dateVigueur}`
    });
  };

  const newTextFormFields: FormFieldDef[] = [
    { name: 'refTexte', label: 'Référence Officielle du Texte', type: 'text', required: true, placeholder: 'Ex: Arrêté n°0214/MEN/SG/DL du 14 mars 2026' },
    { name: 'titre', label: 'Titre Intégral du Texte', type: 'text', required: true, placeholder: 'Ex: Portant réorganisation des cantines scolaires' },
    { 
      name: 'type', 
      label: 'Type d\'Acte Juridique', 
      type: 'select', 
      required: true,
      options: [
        { value: 'ARRETE', label: 'Arrêté Ministériel' },
        { value: 'DECRET', label: 'Décret Présidentiel / Conseil des Ministres' },
        { value: 'DECISION', label: 'Décision Administrative' },
        { value: 'CIRCULAIRE', label: 'Circulaire d\'Application' },
        { value: 'LOI', label: 'Loi Nationale' },
        { value: 'CONVENTION', label: 'Convention / Accord de Partenariat' }
      ]
    },
    { name: 'auteur', label: 'Structure Rédactrice / Auteur', type: 'text', required: true, defaultValue: 'Direction de la Législation (DL)' },
    { name: 'signataire', label: 'Autorité Signataire Habilitée', type: 'text', required: true, defaultValue: 'Ministre de l\'Éducation Nationale' },
    { name: 'dateSignature', label: 'Date de Signature Officielle', type: 'date', required: true },
    { name: 'dateVigueur', label: 'Date d\'Entrée en Vigueur', type: 'date', required: true },
    { name: 'resume', label: 'Objet et Dispositif Principal', type: 'textarea', required: true, placeholder: 'Résumé succinct des articles...' }
  ];

  const handleSuccessNewText = (data: Record<string, any>) => {
    const newTexte: TexteJuridique = {
      id: `TJ-NEW-${Date.now()}`,
      refTexte: data.refTexte,
      titre: data.titre,
      type: data.type,
      auteur: data.auteur,
      signataire: data.signataire,
      dateSignature: data.dateSignature,
      dateVigueur: data.dateVigueur,
      statut: 'EN_VIGUEUR',
      resume: data.resume,
      articlesCles: ['Art. 1er: Dispositions générales'],
      structuresConcernees: ['Directions Centrales et Déconcentrées'],
      rolesConcernes: ['ROLE_MINISTRE', 'ROLE_SG', 'ROLE_ETAB'],
      fichiers: 'texte_officiel_scan.pdf',
      hashSha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'
    };

    setTextes(prev => [newTexte, ...prev]);
    setSelectedTexte(newTexte);
    setShowNewTextForm(false);
    setToastMessage(`Texte réglementaire ${newTexte.refTexte} scellé au registre officiel avec succès.`);
    setTimeout(() => setToastMessage(null), 4000);
  };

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

      {/* Header Titre I.7 */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold uppercase text-amber-900 bg-amber-100 px-2 py-0.5 rounded">
                Règle Fondamentale Art. 1.7
              </span>
              <span className="text-xs font-semibold text-slate-500">
                Base Légale Obligatoire pour Toute Action
              </span>
            </div>
            <h2 className="text-xl font-black text-slate-900">
              Registre Officiel des Textes Juridiques & Réglementaires
            </h2>
            <p className="text-xs text-slate-600 max-w-2xl">
              Toute structure, tout poste, tout rôle, tout workflow, tout acte généré par le SIGEA doit être relié à sa base légale. Blocage automatique de toute action fondée sur un texte abrogé.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowNewTextForm(!showNewTextForm)}
              className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold flex items-center gap-2 shadow-xs transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              {showNewTextForm ? 'Fermer Formulaire' : 'Enregistrer Projet de Texte (FORM_DL_02)'}
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-2">
          <button
            onClick={() => setActiveTab('CORPUS')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors ${
              activeTab === 'CORPUS'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            Corpus Juridique Intégral
          </button>
          <button
            onClick={() => {
              setActiveTab('ARRETE_0117');
              const a = textes.find(t => t.refTexte.includes('0117')) || textes[1];
              setSelectedTexte(a);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors ${
              activeTab === 'ARRETE_0117'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Arrêté 0117 (Règlement Intérieur MEN)
          </button>
          <button
            onClick={() => setActiveTab('MOTEUR_REGLES')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors ${
              activeTab === 'MOTEUR_REGLES'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            Moteur de Règles & Validations Art. 1.7
          </button>
        </div>
      </div>

      {showNewTextForm && (
        <DynamicFormEngine
          config={{
            formId: 'FORM_DL_02',
            codeDocument: 'FORM_DL_02 - Projet de Texte Juridique',
            formTitle: 'Enregistrement Officiel d\'un Projet de Texte Réglementaire',
            description: 'Circuit de légistique, relecture DL, visa SG et validation Ministre.',
            fields: newTextFormFields,
            entiteMaitreCible: 'REF_TEXTE_JURIDIQUE',
            defaultBaseLegaleId: 'TJ-DECRET-2021-349',
            onSuccessSubmit: handleSuccessNewText
          }}
          currentUser={currentUser}
          onCancel={() => setShowNewTextForm(false)}
        />
      )}

      {/* TAB 1: CORPUS JURIDIQUE OU ARRETE 0117 */}
      {(activeTab === 'CORPUS' || activeTab === 'ARRETE_0117') && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Liste des textes juridiques */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                placeholder="Rechercher décret, arrêté, loi..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs pl-8 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-700"
              />
            </div>

            <div className="space-y-2 max-h-[600px] overflow-y-auto">
              {filteredTextes.map(t => (
                <button
                  key={t.id}
                  onClick={() => setSelectedTexte(t)}
                  className={`w-full text-left p-3 rounded-lg border transition-all ${
                    selectedTexte.id === t.id
                      ? 'border-emerald-600 bg-emerald-50/50 shadow-xs'
                      : 'border-slate-100 hover:border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="font-mono text-[10px] font-bold text-slate-500">
                      {t.id}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <AudioDocReader
                        variant="compact"
                        title={t.refTexte}
                        text={`${t.refTexte}. ${t.titre}. Résumé officiel: ${t.resume}`}
                      />
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                        t.statut === 'EN_VIGUEUR' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {t.statut}
                      </span>
                    </div>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 line-clamp-1">{t.refTexte}</h4>
                  <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">{t.titre}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Fiche Détaillée du Texte Sélectionné */}
          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <span className="font-mono text-xs font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                  {selectedTexte.type} · {selectedTexte.id}
                </span>
                <h3 className="text-base font-black text-slate-900 mt-2">{selectedTexte.refTexte}</h3>
                <p className="text-xs font-semibold text-slate-700 mt-0.5">{selectedTexte.titre}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0 self-start sm:self-auto">
                <AudioDocReader
                  title={selectedTexte.refTexte}
                  subtitle={selectedTexte.titre}
                  text={`Signataire officiel : ${selectedTexte.signataire}, date de signature : ${selectedTexte.dateSignature}. Dispositif et résumé juridique : ${selectedTexte.resume}. ${selectedTexte.articlesCles ? selectedTexte.articlesCles.join('. ') : ''}`}
                  label="Lecture Audio"
                />

                <button
                  onClick={() => {
                    setToastMessage(`Téléchargement officiel de ${selectedTexte.refTexte} (Certifié SHA-256).`);
                    setTimeout(() => setToastMessage(null), 3000);
                  }}
                  className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  Télécharger Texte Signé
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-slate-50 p-3 rounded-xl border border-slate-200">
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Auteur</span>
                <span className="font-bold text-slate-800">{selectedTexte.auteur}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Signataire</span>
                <span className="font-bold text-slate-800">{selectedTexte.signataire}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Date Signature</span>
                <span className="font-bold text-slate-800">{selectedTexte.dateSignature}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Date Vigueur</span>
                <span className="font-bold text-slate-800">{selectedTexte.dateVigueur}</span>
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-2 text-xs">
              <span className="font-bold text-slate-800 uppercase tracking-wide block">
                Dispositif & Résumé Juridique :
              </span>
              <p className="text-slate-700 leading-relaxed">
                {selectedTexte.resume}
              </p>
            </div>

            {/* Articles Clés */}
            {selectedTexte.articlesCles && selectedTexte.articlesCles.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                  Articles Fondateurs du CCT :
                </h4>
                <div className="space-y-1 text-xs">
                  {selectedTexte.articlesCles.map((art, i) => (
                    <div key={i} className="p-2 bg-white rounded border border-slate-200 text-slate-800 flex items-center gap-2">
                      <Scale className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span>{art}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Structures et Postes Fondés par ce Texte (Art. 1.7.3) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-xs">
              <div className="p-3 bg-white rounded-lg border border-slate-200 space-y-1.5">
                <div className="flex items-center gap-1.5 font-bold text-slate-800">
                  <Building className="w-4 h-4 text-emerald-700" />
                  <span>Structures Fondées</span>
                </div>
                <ul className="text-slate-600 space-y-0.5 pl-5 list-disc text-[11px]">
                  {selectedTexte.structuresConcernees.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ul>
              </div>

              <div className="p-3 bg-white rounded-lg border border-slate-200 space-y-1.5">
                <div className="flex items-center gap-1.5 font-bold text-slate-800">
                  <Users className="w-4 h-4 text-blue-700" />
                  <span>Rôles & Postes Associés</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {selectedTexte.rolesConcernes.map((r, idx) => (
                    <span key={idx} className="font-mono text-[10px] bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded">
                      {r}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Empreinte Cryptographique & Archivage */}
            <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-500 gap-2">
              <div className="font-mono text-[10px]">
                Empreinte SHA-256 : <span className="text-slate-700">{selectedTexte.hashSha256}</span>
              </div>
              <span className="text-emerald-700 font-bold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                Validité Juridique Certifiée
              </span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: MOTEUR DE REGLES (SIMULATEUR) */}
      {activeTab === 'MOTEUR_REGLES' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-5">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">
              Moteur Automatique de Vérification des Bases Légales (Art. 1.7 CCT)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Éprouvez le moteur d'intégrité : toute action administrative dépourvue de base légale valide est interceptée et bloquée.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-3 p-4 bg-slate-50 rounded-xl border border-slate-200">
              <h4 className="font-bold text-slate-900">Simulation d'Action Administrative</h4>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Nature de l'Opération / Mutation</label>
                <select
                  value={testAction}
                  onChange={(e) => setTestAction(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2 font-medium"
                >
                  <option value="CREATION_ECOLE">Création & Ouverture d'Établissement Scolaire</option>
                  <option value="ENGAGEMENT_LOLF">Engagement Dépense Budgétaire & Bon de Commande</option>
                  <option value="MUTATION_ENSEIGNANT">Affectation / Mouvement National d'Enseignant</option>
                  <option value="AGREMENT_PRIVE">Délivrance d'Agrément Établissement Privé DEPRI</option>
                  <option value="RADIATION_AGENT">Arrêté de Radiation ou Sanction Disciplinaire</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Base Légale Associée Invoquée</label>
                <select
                  value={testBaseLegale}
                  onChange={(e) => setTestBaseLegale(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2 font-medium"
                >
                  {textes.map(t => (
                    <option key={t.id} value={t.id}>
                      [{t.statut}] {t.refTexte}
                    </option>
                  ))}
                  <option value="TJ-TEXTE-ABROGE-EXEMPLE">[ABROGE] Décret n°98-212 (Ancien cadre colonial)</option>
                  <option value="TJ-INEXISTANT">[VIDE] Aucune référence juridique spécifiée</option>
                </select>
              </div>

              <button
                onClick={handleRunRuleCheck}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-bold flex items-center justify-center gap-2 transition-colors mt-2"
              >
                <Cpu className="w-4 h-4 text-emerald-400" />
                Vérifier Conformité & Habilitation Légale
              </button>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col justify-between">
              <div>
                <h4 className="font-bold text-slate-900 mb-2">Verdict du Moteur de Règles CCT</h4>
                {testResult ? (
                  <div className={`p-4 rounded-xl border text-xs space-y-2 ${
                    testResult.valide
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                      : 'bg-red-50 border-red-300 text-red-950'
                  }`}>
                    <div className="flex items-center gap-2 font-black">
                      {testResult.valide ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                      ) : (
                        <AlertTriangle className="w-5 h-5 text-red-600" />
                      )}
                      <span>{testResult.valide ? 'AUTORISATION ACCORDÉE' : 'BLOCAGE CONFORMITÉ ART. 1.7'}</span>
                    </div>
                    <p className="leading-relaxed">{testResult.message}</p>
                    <div className="text-[11px] font-mono pt-2 border-t border-slate-200/60 text-slate-600">
                      Fondement CCT : {testResult.fondement}
                    </div>
                  </div>
                ) : (
                  <div className="p-8 text-center text-slate-400 text-xs italic">
                    Sélectionnez une action et une base légale, puis cliquez sur "Vérifier Conformité".
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-200 text-[11px] text-slate-500">
                Garantie de non-contentieux administratif conforme aux Titres I et XI.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
