import React, { useState } from 'react';
import { 
 X, 
 Building2, 
 GraduationCap, 
 Users, 
 Briefcase, 
 BadgeCheck, 
 Shield, 
 PhoneCall, 
 Sparkles,
 FileText,
 Heart,
 Calendar,
 DollarSign
} from 'lucide-react';
import { 
 FicheDetailleeEtablissement, 
 DossierCompletClasse, 
 DossierEleveClasse, 
 EnseignantClasseDossier, 
 EquipementClasse, 
 InspectionVisite 
} from '../../../data/etablissementsDetailData';
import { SahelianThemeConfig } from '../../../context/ThemeContext';

// 1. Modal Création / Édition Établissement
interface ModalEtablissementProps {
 isOpen: boolean;
 onClose: () => void;
 onSave: (etab: Partial<FicheDetailleeEtablissement>) => void;
 initialData?: FicheDetailleeEtablissement | null;
 theme: SahelianThemeConfig;
}

export const ModalEtablissement: React.FC<ModalEtablissementProps> = ({
 isOpen,
 onClose,
 onSave,
 initialData,
 theme
}) => {
 const [nom, setNom] = useState(initialData?.nom || '');
 const [codeUEI, setCodeUEI] = useState(initialData?.codeUEI || `UEI-NIG-${Date.now().toString().slice(-4)}`);
 const [typeEtab, setTypeEtab] = useState<FicheDetailleeEtablissement['typeEtablissement']>(initialData?.typeEtablissement || 'PRIMAIRE');
 const [dateCreation, setDateCreation] = useState(initialData?.dateCreation || '02 Octobre 2024');
 const [region, setRegion] = useState(initialData?.localisation.region || 'Niamey');
 const [departement, setDepartement] = useState(initialData?.localisation.departement || 'Niamey 1');
 const [commune, setCommune] = useState(initialData?.localisation.commune || 'Arrondissement Communal 1');
 const [village, setVillage] = useState(initialData?.localisation.village || 'Niamey');
 const [hameau, setHameau] = useState(initialData?.localisation.hameau || 'Quartier Administratif');
 const [distanceKm, setDistanceKm] = useState(initialData?.localisation.distanceChefLieuKm || 3);
 const [numeroActe, setNumeroActe] = useState(initialData?.referencesLegalesCreation.numeroActe || 'Arrêté n° 0245/MEN/SG/DGE');
 const [dateSignature, setDateSignature] = useState(initialData?.referencesLegalesCreation.dateSignature || '15 Septembre 2024');
 const [signataire, setSignataire] = useState(initialData?.referencesLegalesCreation.autoriteSignataire || 'Ministre de l\'Éducation Nationale');
 const [fondateurNom, setFondateurNom] = useState(initialData?.fondateur.nom || 'État du Niger (Ministère de l\'Éducation)');
 const [fondateurQualite, setFondateurQualite] = useState<any>(initialData?.fondateur.qualite || 'ETAT_DU_NIGER');
 const [partEtatique, setPartEtatique] = useState(initialData ? (initialData.sourcesFinancement.find(s => s.source === 'ETATIQUE')?.pourcentage || 70) : 80);

 if (!isOpen) return null;

 const handleSubmit = (e: React.FormEvent) => {
 e.preventDefault();
 onSave({
 nom,
 codeUEI,
 typeEtablissement: typeEtab,
 dateCreation,
 localisation: {
 region,
 departement,
 commune,
 village,
 hameau,
 quartier: hameau,
 gps: initialData?.localisation.gps || { lat: 13.5126, lng: 2.1126 },
 distanceChefLieuKm: Number(distanceKm)
 },
 referencesLegalesCreation: {
 typeActe: 'ARRETE_MINISTERIEL',
 numeroActe,
 dateSignature,
 datePublicationJournalOfficiel: '1er Octobre 2024',
 numeroJournalOfficiel: 'JO-NIG-N° 19/2024',
 visaDirectionLegislation: 'VISA-LÉG-MEN-2024/099',
 autoriteSignataire: signataire,
 hashSha256Acte: initialData?.referencesLegalesCreation.hashSha256Acte || 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
 scanDocumentUrl: 'SCAN-ARRETE-HOMOLOGUE-SIGEA.pdf'
 },
 fondateur: {
 nom: fondateurNom,
 qualite: fondateurQualite,
 anneeFondation: parseInt(dateCreation.slice(-4)) || 2024,
 historiqueCreation: initialData?.fondateur.historiqueCreation || 'Créé pour répondre à la demande de scolarisation républicaine.'
 },
 sourcesFinancement: [
 {
 source: 'ETATIQUE',
 pourcentage: Number(partEtatique),
 organismeResponsable: 'Ministère de l\'Éducation Nationale (Budget d\'État)'
 },
 {
 source: 'COMMUNAUTAIRE_CGDES',
 pourcentage: 100 - Number(partEtatique),
 organismeResponsable: 'Cotisations COGES et Parents d\'Élèves'
 }
 ]
 });
 onClose();
 };

 return (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2319]/50 backdrop-blur-sm animate-fade-in">
 <div 
 className="w-full max-w-2xl rounded-2xl border bg-white p-6 space-y-4 shadow-2xl relative max-h-[92vh] overflow-y-auto"
 style={{ borderColor: theme.colors.borderColorHex }}
 >
 <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: theme.colors.borderColorHex }}>
 <div className="flex items-center gap-2">
 <Building2 className="w-5 h-5" style={{ color: theme.colors.accentPrimary }} />
 <h3 className={`font-bold text-base ${theme.colors.textPrimary} `}>
 {initialData ? 'Modifier la Fiche d\'Établissement' : 'Créer un Nouvel Établissement Scolaire'}
 </h3>
 </div>
 <button onClick={onClose} className={`p-1 rounded-lg hover:${theme.colors.bgCardAlt} `}>
 <X className={`w-5 h-5 ${theme.colors.textMuted}`} />
 </button>
 </div>

 <form onSubmit={handleSubmit} className="space-y-4 text-xs">
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
 <div>
 <label className={`block ${theme.colors.textMuted} font-semibold mb-1`}>Nom Officiel de l'Établissement (*)</label>
 <input
 type="text"
 required
 value={nom}
 onChange={e => setNom(e.target.value)}
 placeholder="Ex: Complexe Scolaire Rive Droite"
 className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} focus:outline-none`}
 />
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} font-semibold mb-1`}>Code UEI National (*)</label>
 <input
 type="text"
 required
 value={codeUEI}
 onChange={e => setCodeUEI(e.target.value)}
 className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white font-mono ${theme.colors.textPrimary} `}
 />
 </div>
 </div>

 <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
 <div>
 <label className={`block ${theme.colors.textMuted} font-semibold mb-1`}>Type d'Établissement</label>
 <select
 value={typeEtab}
 onChange={e => setTypeEtab(e.target.value as any)}
 className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} `}
 >
 <option value="PRIMAIRE">École Primaire</option>
 <option value="COLLEGE">Collège (CEG)</option>
 <option value="LYCEE">Lycée Général</option>
 <option value="TECHNIQUE_FPT">Technique & Professionnel</option>
 <option value="COMPLEXE_FRANCO_ARABE">Franco-Arabe</option>
 </select>
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} font-semibold mb-1`}>Date de Création</label>
 <input
 type="text"
 value={dateCreation}
 onChange={e => setDateCreation(e.target.value)}
 className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} `}
 />
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} font-semibold mb-1`}>Région Administrative</label>
 <select
 value={region}
 onChange={e => setRegion(e.target.value)}
 className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} `}
 >
 <option value="Niamey">Niamey</option>
 <option value="Maradi">Maradi</option>
 <option value="Zinder">Zinder</option>
 <option value="Tahoua">Tahoua</option>
 <option value="Tillabéri">Tillabéri</option>
 <option value="Dosso">Dosso</option>
 <option value="Diffa">Diffa</option>
 <option value="Agadez">Agadez</option>
 </select>
 </div>
 </div>

 <div className="p-3.5 rounded-xl border space-y-2.5" style={{ borderColor: theme.colors.borderColorHex }}>
 <span className={`font-bold ${theme.colors.textSecondary} block`}>Localisation Territoriale Précise</span>
 <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>Département</label>
 <input
 type="text"
 value={departement}
 onChange={e => setDepartement(e.target.value)}
 className={`w-full px-2.5 py-1.5 rounded-lg border ${theme.colors.border} bg-white ${theme.colors.textPrimary} `}
 />
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>Commune</label>
 <input
 type="text"
 value={commune}
 onChange={e => setCommune(e.target.value)}
 className={`w-full px-2.5 py-1.5 rounded-lg border ${theme.colors.border} bg-white ${theme.colors.textPrimary} `}
 />
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>Village</label>
 <input
 type="text"
 value={village}
 onChange={e => setVillage(e.target.value)}
 className={`w-full px-2.5 py-1.5 rounded-lg border ${theme.colors.border} bg-white ${theme.colors.textPrimary} `}
 />
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>Hameau / Quartier</label>
 <input
 type="text"
 value={hameau}
 onChange={e => setHameau(e.target.value)}
 className={`w-full px-2.5 py-1.5 rounded-lg border ${theme.colors.border} bg-white ${theme.colors.textPrimary} `}
 />
 </div>
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>Distance au Chef-Lieu (km)</label>
 <input
 type="number"
 value={distanceKm}
 onChange={e => setDistanceKm(Number(e.target.value))}
 className={`w-32 px-2.5 py-1.5 rounded-lg border ${theme.colors.border} bg-white ${theme.colors.textPrimary} `}
 />
 </div>
 </div>

 <div className="p-3.5 rounded-xl border space-y-2.5" style={{ borderColor: theme.colors.borderColorHex }}>
 <span className={`font-bold ${theme.colors.textSecondary} block`}>Références Légales & Acte de Création (Loi 98-12)</span>
 <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>N° & Intitulé de l'Acte (*)</label>
 <input
 type="text"
 required
 value={numeroActe}
 onChange={e => setNumeroActe(e.target.value)}
 className={`w-full px-2.5 py-1.5 rounded-lg border ${theme.colors.border} bg-white ${theme.colors.textPrimary} `}
 />
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>Date de Signature</label>
 <input
 type="text"
 value={dateSignature}
 onChange={e => setDateSignature(e.target.value)}
 className={`w-full px-2.5 py-1.5 rounded-lg border ${theme.colors.border} bg-white ${theme.colors.textPrimary} `}
 />
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>Autorité Signataire</label>
 <input
 type="text"
 value={signataire}
 onChange={e => setSignataire(e.target.value)}
 className={`w-full px-2.5 py-1.5 rounded-lg border ${theme.colors.border} bg-white ${theme.colors.textPrimary} `}
 />
 </div>
 </div>
 </div>

 <div className="p-3.5 rounded-xl border space-y-2.5" style={{ borderColor: theme.colors.borderColorHex }}>
 <span className={`font-bold ${theme.colors.textSecondary} block`}>Fondateur & Financement</span>
 <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>Nom du Fondateur / Promoteur</label>
 <input
 type="text"
 value={fondateurNom}
 onChange={e => setFondateurNom(e.target.value)}
 className={`w-full px-2.5 py-1.5 rounded-lg border ${theme.colors.border} bg-white ${theme.colors.textPrimary} `}
 />
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>Statut du Fondateur</label>
 <select
 value={fondateurQualite}
 onChange={e => setFondateurQualite(e.target.value)}
 className={`w-full px-2.5 py-1.5 rounded-lg border ${theme.colors.border} bg-white ${theme.colors.textPrimary} `}
 >
 <option value="ETAT_DU_NIGER">État du Niger</option>
 <option value="COMMUNAUTE_VILLAGEOISE_COGES">Communauté COGES</option>
 <option value="PARTICULIER_AGREE">Particulier Agréé</option>
 <option value="FONDATION_CARITATIVE">Orphelinat / Caritatif</option>
 <option value="MISSION_CATHOLIQUE">Mission Catholique</option>
 <option value="ASSOCIATION_ISLAMIQUE">Association Islamique</option>
 </select>
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>Part Étatique (Subvention %)</label>
 <input
 type="number"
 min="0"
 max="100"
 value={partEtatique}
 onChange={e => setPartEtatique(Number(e.target.value))}
 className={`w-full px-2.5 py-1.5 rounded-lg border ${theme.colors.border} bg-white ${theme.colors.textPrimary} `}
 />
 </div>
 </div>
 </div>

 <div className="flex justify-end gap-2 pt-3 border-t" style={{ borderColor: theme.colors.borderColorHex }}>
 <button
 type="button"
 onClick={onClose}
 className={`px-4 py-2 rounded-xl border ${theme.colors.border} ${theme.colors.textSecondary} hover:${theme.colors.bgCardAlt} `}
 >
 Annuler
 </button>
 <button
 type="submit"
 className="px-5 py-2 rounded-xl font-bold text-white shadow-xs cursor-pointer"
 style={{ backgroundColor: theme.colors.accentPrimary }}
 >
 {initialData ? 'Mettre à Jour la Fiche' : 'Enregistrer l\'Établissement'}
 </button>
 </div>
 </form>
 </div>
 </div>
 );
};

// 2. Modal Nouvelle Classe
interface ModalClasseProps {
 isOpen: boolean;
 onClose: () => void;
 onSave: (classe: Partial<DossierCompletClasse>) => void;
 theme: SahelianThemeConfig;
}

export const ModalClasse: React.FC<ModalClasseProps> = ({ isOpen, onClose, onSave, theme }) => {
 const [nom, setNom] = useState('');
 const [codeClasse, setCodeClasse] = useState(`CL-${Date.now().toString().slice(-4)}`);
 const [niveau, setNiveau] = useState<any>('CM2');
 const [cycle, setCycle] = useState<any>('PRIMAIRE');
 const [numeroSalle, setNumeroSalle] = useState('Salle 101');
 const [nomBatiment, setNomBatiment] = useState('Bâtiment Principal A');
 const [typeStructure, setTypeStructure] = useState<any>('DUR_BETON_NORMALISE');
 const [capacite, setCapacite] = useState(45);
 const [eclairageSolaire, setEclairageSolaire] = useState(true);

 if (!isOpen) return null;

 const handleSubmit = (e: React.FormEvent) => {
 e.preventDefault();
 onSave({
 nom: nom || `${niveau} A`,
 codeClasse,
 niveau,
 cycle,
 sallePhysique: {
 numeroSalle,
 nomBatiment,
 typeStructure,
 capaciteTablesBancs: Number(capacite),
 eclairageSolaire
 }
 });
 onClose();
 };

 return (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2319]/50 backdrop-blur-sm animate-fade-in">
 <div 
 className="w-full max-w-lg rounded-2xl border bg-white p-6 space-y-4 shadow-2xl relative"
 style={{ borderColor: theme.colors.borderColorHex }}
 >
 <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: theme.colors.borderColorHex }}>
 <div className="flex items-center gap-2">
 <GraduationCap className="w-5 h-5" style={{ color: theme.colors.accentPrimary }} />
 <h3 className={`font-bold text-base ${theme.colors.textPrimary} `}>
 Créer une Nouvelle Classe (Dossier Complet)
 </h3>
 </div>
 <button onClick={onClose} className={`p-1 rounded-lg hover:${theme.colors.bgCardAlt} `}>
 <X className={`w-5 h-5 ${theme.colors.textMuted}`} />
 </button>
 </div>

 <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
 <div className="grid grid-cols-2 gap-3">
 <div>
 <label className={`block ${theme.colors.textMuted} font-semibold mb-1`}>Nom de la Classe (*)</label>
 <input
 type="text"
 required
 value={nom}
 onChange={e => setNom(e.target.value)}
 placeholder="Ex: CM2 Section B, 3ème 2"
 className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} `}
 />
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} font-semibold mb-1`}>Code Classe (*)</label>
 <input
 type="text"
 required
 value={codeClasse}
 onChange={e => setCodeClasse(e.target.value)}
 className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white font-mono ${theme.colors.textPrimary} `}
 />
 </div>
 </div>

 <div className="grid grid-cols-2 gap-3">
 <div>
 <label className={`block ${theme.colors.textMuted} font-semibold mb-1`}>Niveau d'Études</label>
 <select
 value={niveau}
 onChange={e => setNiveau(e.target.value)}
 className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} `}
 >
 <option value="CI">CI (Cours d'Initiation)</option>
 <option value="CP">CP (Cours Préparatoire)</option>
 <option value="CE1">CE1</option>
 <option value="CE2">CE2</option>
 <option value="CM1">CM1</option>
 <option value="CM2">CM2</option>
 <option value="6EME">6ème</option>
 <option value="5EME">5ème</option>
 <option value="4EME">4ème</option>
 <option value="3EME">3ème</option>
 <option value="2NDE">2nde</option>
 <option value="1ERE">1ère</option>
 <option value="TLE">Terminale</option>
 <option value="CAP_1">CAP 1ère Année</option>
 <option value="BEP_2">BEP 2ème Année</option>
 </select>
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} font-semibold mb-1`}>Cycle d'Enseignement</label>
 <select
 value={cycle}
 onChange={e => setCycle(e.target.value)}
 className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white ${theme.colors.textPrimary} `}
 >
 <option value="PRIMAIRE">Enseignement Primaire</option>
 <option value="SECONDAIRE_COLLEGE">Secondaire (Collège)</option>
 <option value="LYCEE_GENERAL">Lycée Général</option>
 <option value="TECHNIQUE_PROFESSIONNEL_FPT">Technique & Professionnel</option>
 </select>
 </div>
 </div>

 <div className="p-3 rounded-xl border space-y-2" style={{ borderColor: theme.colors.borderColorHex }}>
 <span className={`font-bold ${theme.colors.textSecondary} block`}>Infrastructure & Salle</span>
 <div className="grid grid-cols-2 gap-2">
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>Numéro Salle</label>
 <input
 type="text"
 value={numeroSalle}
 onChange={e => setNumeroSalle(e.target.value)}
 className={`w-full px-2.5 py-1.5 rounded-lg border ${theme.colors.border} bg-white `}
 />
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>Nom Bâtiment</label>
 <input
 type="text"
 value={nomBatiment}
 onChange={e => setNomBatiment(e.target.value)}
 className={`w-full px-2.5 py-1.5 rounded-lg border ${theme.colors.border} bg-white `}
 />
 </div>
 </div>
 <div className="grid grid-cols-2 gap-2 pt-1">
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>Type de Structure</label>
 <select
 value={typeStructure}
 onChange={e => setTypeStructure(e.target.value)}
 className={`w-full px-2.5 py-1.5 rounded-lg border ${theme.colors.border} bg-white `}
 >
 <option value="DUR_BETON_NORMALISE">Dur Béton Normalisé</option>
 <option value="SEMI_DUR">Semi-Dur</option>
 <option value="PAILLOTE_EN_RESORPTION">Paillote en résorption</option>
 <option value="LABORATOIRE">Laboratoire Didactique</option>
 <option value="ATELIER">Atelier Technique</option>
 </select>
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>Capacité Tables-Bancs</label>
 <input
 type="number"
 value={capacite}
 onChange={e => setCapacite(Number(e.target.value))}
 className={`w-full px-2.5 py-1.5 rounded-lg border ${theme.colors.border} bg-white `}
 />
 </div>
 </div>
 <label className="flex items-center gap-2 pt-1 cursor-pointer">
 <input
 type="checkbox"
 checked={eclairageSolaire}
 onChange={e => setEclairageSolaire(e.target.checked)}
 className="rounded"
 />
 <span className={`${theme.colors.textSecondary} `}>Éclairage solaire autonome opérationnel</span>
 </label>
 </div>

 <div className="flex justify-end gap-2 pt-3 border-t" style={{ borderColor: theme.colors.borderColorHex }}>
 <button
 type="button"
 onClick={onClose}
 className={`px-4 py-2 rounded-xl border ${theme.colors.border} ${theme.colors.textSecondary}`}
 >
 Annuler
 </button>
 <button
 type="submit"
 className="px-4 py-2 rounded-xl font-bold text-white shadow-xs"
 style={{ backgroundColor: theme.colors.accentPrimary }}
 >
 Créer la Classe
 </button>
 </div>
 </form>
 </div>
 </div>
 );
};

// 3. Modal Inscription Élève (Dossier Complet Réglementaire)
interface ModalEleveProps {
 isOpen: boolean;
 onClose: () => void;
 onSave: (eleve: DossierEleveClasse) => void;
 classeNom: string;
 theme: SahelianThemeConfig;
}

export const ModalEleve: React.FC<ModalEleveProps> = ({ isOpen, onClose, onSave, classeNom, theme }) => {
 const [nom, setNom] = useState('');
 const [prenom, setPrenom] = useState('');
 const [genre, setGenre] = useState<'M' | 'F'>('M');
 const [dateNaissance, setDateNaissance] = useState('12/04/2014');
 const [lieuNaissance, setLieuNaissance] = useState('Niamey');
 const [numeroRegistre, setNumeroRegistre] = useState(`EC-${Math.floor(1000 + Math.random() * 9000)}/2014`);
 const [communeDeclaration, setCommuneDeclaration] = useState('Niamey 1');
 const [tuteurNom, setTuteurNom] = useState('');
 const [tuteurParente, setTuteurParente] = useState<'PERE' | 'MERE' | 'ONCLE' | 'TUTEUR_LEGAL'>('PERE');
 const [tuteurTel, setTuteurTel] = useState('+227 90 ');
 const [tuteurProfession, setTuteurProfession] = useState('Commerçant / Agriculteur');
 const [tuteurAdresse, setTuteurAdresse] = useState('Village / Quartier');
 const [groupeSanguin, setGroupeSanguin] = useState('O+');
 const [allergies, setAllergies] = useState('Néant (RAS)');
 const [statutInscription, setStatutInscription] = useState<any>('REGULIER');
 const [orphelin, setOrphelin] = useState(false);
 const [exemptionFrais, setExemptionFrais] = useState(false);

 if (!isOpen) return null;

 const handleSubmit = (e: React.FormEvent) => {
 e.preventDefault();
 const newEleve: DossierEleveClasse = {
 id: `ELV-${Date.now()}`,
 ine: `NIG-INE-2025-${Math.floor(10000 + Math.random() * 90000)}`,
 nom: nom.toUpperCase(),
 prenom,
 genre,
 dateNaissance,
 lieuNaissance,
 acteNaissance: {
 numeroRegistre,
 dateDelivrance: dateNaissance,
 communeDeclaration,
 officierCivil: 'Officier État Civil Municipal',
 certifieANId: true
 },
 tuteur: {
 nomComplet: tuteurNom || `Tuteur de ${prenom}`,
 lienParente: tuteurParente,
 telephone: tuteurTel,
 profession: tuteurProfession,
 adresseVillageHameau: tuteurAdresse
 },
 sante: {
 groupeSanguin,
 allergiesOuMaladies: allergies,
 certificatMedicalValide: true,
 dateVisiteMedicale: new Date().toISOString().split('T')[0]
 },
 dossierReglementaire: {
 statutInscription: orphelin ? 'REFUGIE' : statutInscription,
 exemptionFrais: exemptionFrais || orphelin,
 livretScolaireArchivé: true,
 dossierVerifiableAdministration: true,
 dateInscriptionOfficielle: new Date().toISOString().split('T')[0],
 moyenneAnnuelleDerniere: 13.5,
 decisionPassage: 'ADMIS_SUPERIEUR'
 }
 };
 onSave(newEleve);
 onClose();
 };

 return (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2319]/50 backdrop-blur-sm animate-fade-in">
 <div 
 className="w-full max-w-2xl rounded-2xl border bg-white p-6 space-y-4 shadow-2xl relative max-h-[92vh] overflow-y-auto"
 style={{ borderColor: theme.colors.borderColorHex }}
 >
 <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: theme.colors.borderColorHex }}>
 <div className="flex items-center gap-2">
 <GraduationCap className="w-5 h-5" style={{ color: theme.colors.accentPrimary }} />
 <div>
 <h3 className={`font-bold text-base ${theme.colors.textPrimary} `}>
 Inscrire un Élève (Dossier Réglementaire Conforme)
 </h3>
 <p className={`text-[11px] ${theme.colors.textMuted}`}>Classe d'affectation : <strong>{classeNom}</strong></p>
 </div>
 </div>
 <button onClick={onClose} className={`p-1 rounded-lg hover:${theme.colors.bgCardAlt} `}>
 <X className={`w-5 h-5 ${theme.colors.textMuted}`} />
 </button>
 </div>

 <form onSubmit={handleSubmit} className="space-y-4 text-xs">
 <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
 <div>
 <label className={`block ${theme.colors.textMuted} font-semibold mb-1`}>Nom de Famille (*)</label>
 <input
 type="text"
 required
 value={nom}
 onChange={e => setNom(e.target.value)}
 placeholder="Ex: IBRAHIM"
 className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white `}
 />
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} font-semibold mb-1`}>Prénom(s) (*)</label>
 <input
 type="text"
 required
 value={prenom}
 onChange={e => setPrenom(e.target.value)}
 placeholder="Ex: Abdoul Razak"
 className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white `}
 />
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} font-semibold mb-1`}>Genre (*)</label>
 <select
 value={genre}
 onChange={e => setGenre(e.target.value as 'M' | 'F')}
 className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white `}
 >
 <option value="M">Masculin (Garçon)</option>
 <option value="F">Féminin (Fille)</option>
 </select>
 </div>
 </div>

 <div className="p-3 rounded-xl border space-y-2" style={{ borderColor: theme.colors.borderColorHex }}>
 <span className={`font-bold ${theme.colors.textSecondary} block`}>État Civil & Acte de Naissance ANId</span>
 <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>Date Naissance</label>
 <input
 type="text"
 value={dateNaissance}
 onChange={e => setDateNaissance(e.target.value)}
 className={`w-full px-2 py-1.5 rounded-lg border ${theme.colors.border} bg-white `}
 />
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>Lieu Naissance</label>
 <input
 type="text"
 value={lieuNaissance}
 onChange={e => setLieuNaissance(e.target.value)}
 className={`w-full px-2 py-1.5 rounded-lg border ${theme.colors.border} bg-white `}
 />
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>N° Registre Acte</label>
 <input
 type="text"
 value={numeroRegistre}
 onChange={e => setNumeroRegistre(e.target.value)}
 className={`w-full px-2 py-1.5 rounded-lg border ${theme.colors.border} bg-white font-mono`}
 />
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>Commune Déclaration</label>
 <input
 type="text"
 value={communeDeclaration}
 onChange={e => setCommuneDeclaration(e.target.value)}
 className={`w-full px-2 py-1.5 rounded-lg border ${theme.colors.border} bg-white `}
 />
 </div>
 </div>
 </div>

 <div className="p-3 rounded-xl border space-y-2" style={{ borderColor: theme.colors.borderColorHex }}>
 <span className={`font-bold ${theme.colors.textSecondary} block`}>Tuteur Légal & Contact d'Urgence</span>
 <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>Nom Complet du Tuteur (*)</label>
 <input
 type="text"
 required
 value={tuteurNom}
 onChange={e => setTuteurNom(e.target.value)}
 placeholder="Ex: Mahamadou Ibrahim"
 className={`w-full px-2.5 py-1.5 rounded-lg border ${theme.colors.border} bg-white `}
 />
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>Lien de Parenté</label>
 <select
 value={tuteurParente}
 onChange={e => setTuteurParente(e.target.value as any)}
 className={`w-full px-2.5 py-1.5 rounded-lg border ${theme.colors.border} bg-white `}
 >
 <option value="PERE">Père</option>
 <option value="MERE">Mère</option>
 <option value="ONCLE">Oncle / Tante</option>
 <option value="TUTEUR_LEGAL">Tuteur Légal / Famille d'accueil</option>
 </select>
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>Téléphone Tuteur</label>
 <input
 type="text"
 value={tuteurTel}
 onChange={e => setTuteurTel(e.target.value)}
 className={`w-full px-2.5 py-1.5 rounded-lg border ${theme.colors.border} bg-white `}
 />
 </div>
 </div>
 <div className="grid grid-cols-2 gap-2 pt-1">
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>Profession Tuteur</label>
 <input
 type="text"
 value={tuteurProfession}
 onChange={e => setTuteurProfession(e.target.value)}
 className={`w-full px-2.5 py-1.5 rounded-lg border ${theme.colors.border} bg-white `}
 />
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>Adresse Hameau / Village</label>
 <input
 type="text"
 value={tuteurAdresse}
 onChange={e => setTuteurAdresse(e.target.value)}
 className={`w-full px-2.5 py-1.5 rounded-lg border ${theme.colors.border} bg-white `}
 />
 </div>
 </div>
 </div>

 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
 <div className="p-3 rounded-xl border space-y-2" style={{ borderColor: theme.colors.borderColorHex }}>
 <span className={`font-bold ${theme.colors.textSecondary} block`}>Dossier Médical de l'Élève</span>
 <div className="grid grid-cols-2 gap-2">
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>Groupe Sanguin</label>
 <select
 value={groupeSanguin}
 onChange={e => setGroupeSanguin(e.target.value)}
 className={`w-full px-2 py-1.5 rounded-lg border ${theme.colors.border} bg-white `}
 >
 <option value="O+">O+</option>
 <option value="A+">A+</option>
 <option value="B+">B+</option>
 <option value="AB+">AB+</option>
 <option value="O-">O-</option>
 </select>
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>Pathologies / Allergies</label>
 <input
 type="text"
 value={allergies}
 onChange={e => setAllergies(e.target.value)}
 className={`w-full px-2 py-1.5 rounded-lg border ${theme.colors.border} bg-white `}
 />
 </div>
 </div>
 </div>

 <div className="p-3 rounded-xl border space-y-2" style={{ borderColor: theme.colors.borderColorHex }}>
 <span className={`font-bold ${theme.colors.textSecondary} block`}>Statut Réglementaire & Vulnérabilité</span>
 <select
 value={statutInscription}
 onChange={e => setStatutInscription(e.target.value)}
 className={`w-full px-2 py-1.5 rounded-lg border ${theme.colors.border} bg-white text-[11px]`}
 >
 <option value="REGULIER">Élève Régulier</option>
 <option value="DEPLACE_INTERNE_EDI">Déplacé Interne (EDI)</option>
 <option value="BOURSIER_ETAT">Boursier d'État</option>
 <option value="REFUGIE">Réfugié / Assimilé</option>
 </select>
 <div className="flex gap-4 pt-1">
 <label className="flex items-center gap-1.5 cursor-pointer text-[11px]">
 <input
 type="checkbox"
 checked={orphelin}
 onChange={e => setOrphelin(e.target.checked)}
 className="rounded"
 />
 <span>Orphelin pris en charge</span>
 </label>
 <label className="flex items-center gap-1.5 cursor-pointer text-[11px]">
 <input
 type="checkbox"
 checked={exemptionFrais}
 onChange={e => setExemptionFrais(e.target.checked)}
 className="rounded"
 />
 <span>Exemption frais</span>
 </label>
 </div>
 </div>
 </div>

 <div className="flex justify-end gap-2 pt-3 border-t" style={{ borderColor: theme.colors.borderColorHex }}>
 <button
 type="button"
 onClick={onClose}
 className={`px-4 py-2 rounded-xl border ${theme.colors.border} ${theme.colors.textSecondary}`}
 >
 Annuler
 </button>
 <button
 type="submit"
 className="px-5 py-2 rounded-xl font-bold text-white shadow-xs"
 style={{ backgroundColor: theme.colors.accentPrimary }}
 >
 Valider l'Inscription
 </button>
 </div>
 </form>
 </div>
 </div>
 );
};

// 4. Modal Enseignant
interface ModalEnseignantProps {
 isOpen: boolean;
 onClose: () => void;
 onSave: (ens: EnseignantClasseDossier) => void;
 theme: SahelianThemeConfig;
}

export const ModalEnseignant: React.FC<ModalEnseignantProps> = ({ isOpen, onClose, onSave, theme }) => {
 const [matricule, setMatricule] = useState(`ENS-${Math.floor(10000 + Math.random() * 90000)}/FP`);
 const [nom, setNom] = useState('');
 const [prenom, setPrenom] = useState('');
 const [corps, setCorps] = useState<any>('INSTITUTEUR_TITULAIRE');
 const [grade, setGrade] = useState('Échelon 3');
 const [diplomeAcademique, setDiplomeAcademique] = useState('Baccalauréat Série A');
 const [diplomePedagogique, setDiplomePedagogique] = useState('CAPED / CEAP');
 const [matiere, setMatiere] = useState('Enseignement Général Polyvalent');
 const [volumeHoraire, setVolumeHoraire] = useState(30);
 const [acteAffectation, setActeAffectation] = useState('Arrêté n° 0312/MEN/DRH');
 const [contact, setContact] = useState('+227 96 ');

 if (!isOpen) return null;

 const handleSubmit = (e: React.FormEvent) => {
 e.preventDefault();
 onSave({
 matricule,
 nom: nom.toUpperCase(),
 prenom,
 corps,
 gradeEchelon: grade,
 diplomeAcademique,
 diplomePedagogique,
 matierePrincipale: matiere,
 volumeHoraireHebdo: Number(volumeHoraire),
 acteAffectationOfficiel: acteAffectation,
 datePriseService: new Date().toISOString().split('T')[0],
 dossierVerifieAdministration: true,
 contactTelephone: contact
 });
 onClose();
 };

 return (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2319]/50 backdrop-blur-sm animate-fade-in">
 <div 
 className="w-full max-w-lg rounded-2xl border bg-white p-6 space-y-4 shadow-2xl relative"
 style={{ borderColor: theme.colors.borderColorHex }}
 >
 <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: theme.colors.borderColorHex }}>
 <div className="flex items-center gap-2">
 <Users className="w-5 h-5" style={{ color: theme.colors.accentPrimary }} />
 <h3 className={`font-bold text-base ${theme.colors.textPrimary} `}>
 Affecter / Inscrire un Enseignant
 </h3>
 </div>
 <button onClick={onClose} className={`p-1 rounded-lg hover:${theme.colors.bgCardAlt} `}>
 <X className={`w-5 h-5 ${theme.colors.textMuted}`} />
 </button>
 </div>

 <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
 <div className="grid grid-cols-2 gap-3">
 <div>
 <label className={`block ${theme.colors.textMuted} font-semibold mb-1`}>Nom de Famille (*)</label>
 <input
 type="text"
 required
 value={nom}
 onChange={e => setNom(e.target.value)}
 placeholder="Ex: MOUSSA"
 className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white `}
 />
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} font-semibold mb-1`}>Prénom (*)</label>
 <input
 type="text"
 required
 value={prenom}
 onChange={e => setPrenom(e.target.value)}
 placeholder="Ex: Idrissa"
 className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white `}
 />
 </div>
 </div>

 <div className="grid grid-cols-2 gap-3">
 <div>
 <label className={`block ${theme.colors.textMuted} font-semibold mb-1`}>Matricule Fonction Publique (*)</label>
 <input
 type="text"
 required
 value={matricule}
 onChange={e => setMatricule(e.target.value)}
 className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white font-mono`}
 />
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} font-semibold mb-1`}>Corps d'Enseignant</label>
 <select
 value={corps}
 onChange={e => setCorps(e.target.value)}
 className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white `}
 >
 <option value="INSTITUTEUR_TITULAIRE">Instituteur Titulaire</option>
 <option value="INSTITUTEUR_ADJOINT">Instituteur Adjoint</option>
 <option value="PROFESSEUR_COLLEGE_CEG">Professeur Collège (CEG)</option>
 <option value="PROFESSEUR_LYCEE_IESG">Professeur Lycée (IESG)</option>
 <option value="CONTRACTUEL_ETAT">Contractuel de l'État</option>
 <option value="COMMUNAUTAIRE">Enseignant Communautaire</option>
 </select>
 </div>
 </div>

 <div className="grid grid-cols-2 gap-3">
 <div>
 <label className={`block ${theme.colors.textMuted} font-semibold mb-1`}>Diplôme Pédagogique</label>
 <input
 type="text"
 value={diplomePedagogique}
 onChange={e => setDiplomePedagogique(e.target.value)}
 className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white `}
 />
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} font-semibold mb-1`}>Discipline Principale</label>
 <input
 type="text"
 value={matiere}
 onChange={e => setMatiere(e.target.value)}
 className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white `}
 />
 </div>
 </div>

 <div className="grid grid-cols-2 gap-3">
 <div>
 <label className={`block ${theme.colors.textMuted} font-semibold mb-1`}>Arrêté d'Affectation</label>
 <input
 type="text"
 value={acteAffectation}
 onChange={e => setActeAffectation(e.target.value)}
 className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white `}
 />
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} font-semibold mb-1`}>Téléphone de Contact</label>
 <input
 type="text"
 value={contact}
 onChange={e => setContact(e.target.value)}
 className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white `}
 />
 </div>
 </div>

 <div className="flex justify-end gap-2 pt-3 border-t" style={{ borderColor: theme.colors.borderColorHex }}>
 <button
 type="button"
 onClick={onClose}
 className={`px-4 py-2 rounded-xl border ${theme.colors.border} ${theme.colors.textSecondary}`}
 >
 Annuler
 </button>
 <button
 type="submit"
 className="px-4 py-2 rounded-xl font-bold text-white shadow-xs"
 style={{ backgroundColor: theme.colors.accentPrimary }}
 >
 Affecter l'Enseignant
 </button>
 </div>
 </form>
 </div>
 </div>
 );
};

// 5. Modal Équipement Scolaire
interface ModalEquipementProps {
 isOpen: boolean;
 onClose: () => void;
 onSave: (eq: EquipementClasse) => void;
 theme: SahelianThemeConfig;
}

export const ModalEquipement: React.FC<ModalEquipementProps> = ({ isOpen, onClose, onSave, theme }) => {
 const [designation, setDesignation] = useState('');
 const [quantiteRequise, setQuantiteRequise] = useState(25);
 const [quantiteDisponible, setQuantiteDisponible] = useState(20);
 const [unite, setUnite] = useState('Tables-bancs biplaces');
 const [etat, setEtat] = useState<any>('BON');
 const [critique, setCritique] = useState(true);

 if (!isOpen) return null;

 const handleSubmit = (e: React.FormEvent) => {
 e.preventDefault();
 onSave({
 id: `EQ-${Date.now()}`,
 designation: designation || 'Équipement Pédagogique',
 quantiteRequise: Number(quantiteRequise),
 quantiteDisponible: Number(quantiteDisponible),
 unite,
 etat,
 critiquePourCours: critique,
 dateDernierInventaire: new Date().toISOString().split('T')[0]
 });
 onClose();
 };

 return (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2319]/50 backdrop-blur-sm animate-fade-in">
 <div 
 className="w-full max-w-md rounded-2xl border bg-white p-6 space-y-4 shadow-2xl relative"
 style={{ borderColor: theme.colors.borderColorHex }}
 >
 <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: theme.colors.borderColorHex }}>
 <div className="flex items-center gap-2">
 <Briefcase className="w-5 h-5" style={{ color: theme.colors.accentPrimary }} />
 <h3 className={`font-bold text-base ${theme.colors.textPrimary} `}>
 Ajouter un Équipement Scolaire
 </h3>
 </div>
 <button onClick={onClose} className={`p-1 rounded-lg hover:${theme.colors.bgCardAlt} `}>
 <X className={`w-5 h-5 ${theme.colors.textMuted}`} />
 </button>
 </div>

 <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
 <div>
 <label className={`block ${theme.colors.textMuted} font-semibold mb-1`}>Désignation de l'Équipement (*)</label>
 <input
 type="text"
 required
 value={designation}
 onChange={e => setDesignation(e.target.value)}
 placeholder="Ex: Table-bancs biplaces métalliques"
 className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white `}
 />
 </div>

 <div className="grid grid-cols-2 gap-3">
 <div>
 <label className={`block ${theme.colors.textMuted} font-semibold mb-1`}>Quantité Disponible</label>
 <input
 type="number"
 required
 value={quantiteDisponible}
 onChange={e => setQuantiteDisponible(Number(e.target.value))}
 className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white `}
 />
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} font-semibold mb-1`}>Quantité Requise</label>
 <input
 type="number"
 required
 value={quantiteRequise}
 onChange={e => setQuantiteRequise(Number(e.target.value))}
 className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white `}
 />
 </div>
 </div>

 <div className="grid grid-cols-2 gap-3">
 <div>
 <label className={`block ${theme.colors.textMuted} font-semibold mb-1`}>Unité</label>
 <input
 type="text"
 value={unite}
 onChange={e => setUnite(e.target.value)}
 className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white `}
 />
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} font-semibold mb-1`}>État Matériel</label>
 <select
 value={etat}
 onChange={e => setEtat(e.target.value)}
 className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white `}
 >
 <option value="EXCELLENT">Excellent état</option>
 <option value="BON">Bon état</option>
 <option value="MOYEN">Moyen (Entretien requis)</option>
 <option value="DEFECTUEUX_URGENT">Défectueux / À Remplacer</option>
 </select>
 </div>
 </div>

 <label className="flex items-center gap-2 pt-1 cursor-pointer">
 <input
 type="checkbox"
 checked={critique}
 onChange={e => setCritique(e.target.checked)}
 className="rounded"
 />
 <span className={`${theme.colors.textSecondary} `}>Équipement critique indispensable pour la tenue des cours</span>
 </label>

 <div className="flex justify-end gap-2 pt-3 border-t" style={{ borderColor: theme.colors.borderColorHex }}>
 <button
 type="button"
 onClick={onClose}
 className={`px-4 py-2 rounded-xl border ${theme.colors.border} ${theme.colors.textSecondary}`}
 >
 Annuler
 </button>
 <button
 type="submit"
 className="px-4 py-2 rounded-xl font-bold text-white shadow-xs"
 style={{ backgroundColor: theme.colors.accentPrimary }}
 >
 Enregistrer l'Équipement
 </button>
 </div>
 </form>
 </div>
 </div>
 );
};

// 6. Modal Visite d'Inspection
interface ModalInspectionProps {
 isOpen: boolean;
 onClose: () => void;
 onSave: (inspection: InspectionVisite) => void;
 theme: SahelianThemeConfig;
}

export const ModalInspection: React.FC<ModalInspectionProps> = ({ isOpen, onClose, onSave, theme }) => {
 const [inspecteurNom, setInspecteurNom] = useState('');
 const [inspecteurTitre, setInspecteurTitre] = useState('Inspecteur Chef ICEP Niamey');
 const [typeInspection, setTypeInspection] = useState<any>('CONSEIL_PEDAGOGIQUE');
 const [note, setNote] = useState(16);
 const [mention, setMention] = useState<any>('TRES_BIEN');
 const [pointsForts, setPointsForts] = useState('Tenue rigoureuse des cahiers journal et bonne participation des élèves.');
 const [recommandations, setRecommandations] = useState('Poursuivre la différenciation pédagogique et la remédiation en calcul.');

 if (!isOpen) return null;

 const handleSubmit = (e: React.FormEvent) => {
 e.preventDefault();
 onSave({
 id: `INSP-${Date.now()}`,
 dateVisite: new Date().toISOString().split('T')[0],
 inspecteurNom: inspecteurNom || 'Inspecteur Pédagogique MEN',
 inspecteurTitre,
 typeInspection,
 notePedagogiqueSur20: Number(note),
 mention,
 pointsForts,
 recommandations,
 visaDirecteurSigne: true
 });
 onClose();
 };

 return (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2319]/50 backdrop-blur-sm animate-fade-in">
 <div 
 className="w-full max-w-lg rounded-2xl border bg-white p-6 space-y-4 shadow-2xl relative"
 style={{ borderColor: theme.colors.borderColorHex }}
 >
 <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: theme.colors.borderColorHex }}>
 <div className="flex items-center gap-2">
 <BadgeCheck className="w-5 h-5" style={{ color: theme.colors.accentPrimary }} />
 <h3 className={`font-bold text-base ${theme.colors.textPrimary} `}>
 Enregistrer une Visite d'Inspecteur
 </h3>
 </div>
 <button onClick={onClose} className={`p-1 rounded-lg hover:${theme.colors.bgCardAlt} `}>
 <X className={`w-5 h-5 ${theme.colors.textMuted}`} />
 </button>
 </div>

 <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
 <div className="grid grid-cols-2 gap-3">
 <div>
 <label className={`block ${theme.colors.textMuted} font-semibold mb-1`}>Nom de l'Inspecteur (*)</label>
 <input
 type="text"
 required
 value={inspecteurNom}
 onChange={e => setInspecteurNom(e.target.value)}
 placeholder="Ex: M. Oumarou Sanda"
 className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white `}
 />
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} font-semibold mb-1`}>Titre & Inspection</label>
 <input
 type="text"
 value={inspecteurTitre}
 onChange={e => setInspecteurTitre(e.target.value)}
 className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white `}
 />
 </div>
 </div>

 <div className="grid grid-cols-3 gap-3">
 <div>
 <label className={`block ${theme.colors.textMuted} font-semibold mb-1`}>Type de Visite</label>
 <select
 value={typeInspection}
 onChange={e => setTypeInspection(e.target.value)}
 className={`w-full px-2 py-2 rounded-xl border ${theme.colors.border} bg-white `}
 >
 <option value="CONSEIL_PEDAGOGIQUE">Conseil Pédagogique</option>
 <option value="TITULARISATION">Titularisation</option>
 <option value="CONTROLE_INOPINE">Contrôle Inopiné</option>
 <option value="EVALUATION_ANNUELLE">Évaluation Annuelle</option>
 </select>
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} font-semibold mb-1`}>Note (/20)</label>
 <input
 type="number"
 min="0"
 max="20"
 value={note}
 onChange={e => setNote(Number(e.target.value))}
 className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white `}
 />
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} font-semibold mb-1`}>Mention</label>
 <select
 value={mention}
 onChange={e => setMention(e.target.value)}
 className={`w-full px-2 py-2 rounded-xl border ${theme.colors.border} bg-white `}
 >
 <option value="TRES_BIEN">Très Bien</option>
 <option value="BIEN">Bien</option>
 <option value="ASSEZ_BIEN">Assez Bien</option>
 <option value="PASSABLE">Passable</option>
 <option value="A_REVOIR">À Revoir</option>
 </select>
 </div>
 </div>

 <div>
 <label className={`block ${theme.colors.textMuted} font-semibold mb-1`}>Points Forts Constatés</label>
 <textarea
 rows={2}
 value={pointsForts}
 onChange={e => setPointsForts(e.target.value)}
 className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white `}
 />
 </div>

 <div>
 <label className={`block ${theme.colors.textMuted} font-semibold mb-1`}>Recommandations Pédagogiques</label>
 <textarea
 rows={2}
 value={recommandations}
 onChange={e => setRecommandations(e.target.value)}
 className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white `}
 />
 </div>

 <div className="flex justify-end gap-2 pt-3 border-t" style={{ borderColor: theme.colors.borderColorHex }}>
 <button
 type="button"
 onClick={onClose}
 className={`px-4 py-2 rounded-xl border ${theme.colors.border} ${theme.colors.textSecondary}`}
 >
 Annuler
 </button>
 <button
 type="submit"
 className="px-4 py-2 rounded-xl font-bold text-white shadow-xs"
 style={{ backgroundColor: theme.colors.accentPrimary }}
 >
 Enregistrer le Rapport d'Inspection
 </button>
 </div>
 </form>
 </div>
 </div>
 );
};
