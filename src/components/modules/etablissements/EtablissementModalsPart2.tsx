import React, { useState } from 'react';
import { 
 X, 
 Users, 
 Shield, 
 PhoneCall, 
 Sparkles,
 Stethoscope,
 DollarSign
} from 'lucide-react';
import { FicheDetailleeEtablissement } from '../../../data/etablissementsDetailData';
import { SahelianThemeConfig } from '../../../context/ThemeContext';

// 7. Modal Staff Administratif
interface ModalStaffProps {
 isOpen: boolean;
 onClose: () => void;
 onSave: (staff: FicheDetailleeEtablissement['administrationStaff'][0]) => void;
 theme: SahelianThemeConfig;
}

export const ModalStaff: React.FC<ModalStaffProps> = ({ isOpen, onClose, onSave, theme }) => {
 const [matricule, setMatricule] = useState(`ADM-${Math.floor(10000 + Math.random() * 90000)}/FP`);
 const [nom, setNom] = useState('');
 const [prenom, setPrenom] = useState('');
 const [fonction, setFonction] = useState('Directeur Adjoint / Censeur');
 const [diplome, setDiplome] = useState('Master en Administration Scolaire');
 const [arrete, setArrete] = useState('Arrêté n° 0118/MEN/SG/DGE');
 const [tel, setTel] = useState('+227 92 ');
 const [email, setEmail] = useState('staff@men.ne');

 if (!isOpen) return null;

 const handleSubmit = (e: React.FormEvent) => {
 e.preventDefault();
 onSave({
 matricule,
 nom: nom.toUpperCase(),
 prenom,
 fonctionOfficielle: fonction,
 datePriseService: new Date().toISOString().split('T')[0],
 diplomeVerifie: diplome,
 arreteNomination: arrete,
 dossierCompletVerifie: true,
 telephoneProfessionnel: tel,
 emailOfficiel: email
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
 Inscrire un Membre du Personnel Administratif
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
 placeholder="Ex: HASSANE"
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
 placeholder="Ex: Fatima"
 className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white `}
 />
 </div>
 </div>

 <div className="grid grid-cols-2 gap-3">
 <div>
 <label className={`block ${theme.colors.textMuted} font-semibold mb-1`}>Fonction Officielle</label>
 <select
 value={fonction}
 onChange={e => setFonction(e.target.value)}
 className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white `}
 >
 <option value="Directeur d'Établissement">Directeur d'Établissement</option>
 <option value="Directeur Adjoint / Censeur">Directeur Adjoint / Censeur</option>
 <option value="Surveillant Général">Surveillant Général</option>
 <option value="Économe / Intendant">Économe / Intendant</option>
 <option value="Infirmier(ère) Scolaire">Infirmier(ère) Scolaire</option>
 <option value="Agent de Gardiennage & Sécurité">Agent de Gardiennage & Sécurité</option>
 </select>
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} font-semibold mb-1`}>Matricule Administratif</label>
 <input
 type="text"
 required
 value={matricule}
 onChange={e => setMatricule(e.target.value)}
 className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white font-mono`}
 />
 </div>
 </div>

 <div className="grid grid-cols-2 gap-3">
 <div>
 <label className={`block ${theme.colors.textMuted} font-semibold mb-1`}>Diplôme Vérifié</label>
 <input
 type="text"
 value={diplome}
 onChange={e => setDiplome(e.target.value)}
 className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white `}
 />
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} font-semibold mb-1`}>Arrêté de Nomination</label>
 <input
 type="text"
 value={arrete}
 onChange={e => setArrete(e.target.value)}
 className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white `}
 />
 </div>
 </div>

 <div className="grid grid-cols-2 gap-3">
 <div>
 <label className={`block ${theme.colors.textMuted} font-semibold mb-1`}>Téléphone Professionnel</label>
 <input
 type="text"
 value={tel}
 onChange={e => setTel(e.target.value)}
 className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white `}
 />
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} font-semibold mb-1`}>Email Officiel</label>
 <input
 type="email"
 value={email}
 onChange={e => setEmail(e.target.value)}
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
 Enregistrer le Membre du Staff
 </button>
 </div>
 </form>
 </div>
 </div>
 );
};

// 8. Modal COGES (Mise à jour Bureau & Finances)
interface ModalCogesProps {
 isOpen: boolean;
 onClose: () => void;
 onSave: (cogesData: Partial<FicheDetailleeEtablissement['coges']>) => void;
 currentCoges: FicheDetailleeEtablissement['coges'];
 theme: SahelianThemeConfig;
}

export const ModalCoges: React.FC<ModalCogesProps> = ({
 isOpen,
 onClose,
 onSave,
 currentCoges,
 theme
}) => {
 const [presidentNom, setPresidentNom] = useState(currentCoges.bureauExecutif.presidentNom);
 const [tresorierNom, setTresorierNom] = useState(currentCoges.bureauExecutif.tresorierNom);
 const [secretaireNom, setSecretaireNom] = useState(currentCoges.bureauExecutif.secretaireNom);
 const [ameNom, setAmeNom] = useState(currentCoges.bureauExecutif.representantMeresEducatricesAME);
 const [ensNom, setEnsNom] = useState(currentCoges.bureauExecutif.representantEnseignants);
 const [compteBancaire, setCompteBancaire] = useState(currentCoges.compteBancaireTresor);
 const [solde, setSolde] = useState(currentCoges.soldeAnnuelFCFA);
 const [budgetEntretien, setBudgetEntretien] = useState(currentCoges.budgetAnnuelEntretienFCFA);
 const [nouveauProjet, setNouveauProjet] = useState('');

 if (!isOpen) return null;

 const handleSubmit = (e: React.FormEvent) => {
 e.preventDefault();
 const updatedProjets = nouveauProjet.trim()
 ? [...currentCoges.projetsCommunautairesEnCours, nouveauProjet.trim()]
 : currentCoges.projetsCommunautairesEnCours;

 onSave({
 bureauExecutif: {
 ...currentCoges.bureauExecutif,
 presidentNom,
 tresorierNom,
 secretaireNom,
 representantMeresEducatricesAME: ameNom,
 representantEnseignants: ensNom
 },
 compteBancaireTresor: compteBancaire,
 soldeAnnuelFCFA: Number(solde),
 budgetAnnuelEntretienFCFA: Number(budgetEntretien),
 projetsCommunautairesEnCours: updatedProjets
 });
 onClose();
 };

 return (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2319]/50 backdrop-blur-sm animate-fade-in">
 <div 
 className="w-full max-w-xl rounded-2xl border bg-white p-6 space-y-4 shadow-2xl relative max-h-[92vh] overflow-y-auto"
 style={{ borderColor: theme.colors.borderColorHex }}
 >
 <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: theme.colors.borderColorHex }}>
 <div className="flex items-center gap-2">
 <Shield className="w-5 h-5" style={{ color: theme.colors.accentPrimary }} />
 <h3 className={`font-bold text-base ${theme.colors.textPrimary} `}>
 Mettre à Jour le Bureau & Finances du COGES
 </h3>
 </div>
 <button onClick={onClose} className={`p-1 rounded-lg hover:${theme.colors.bgCardAlt} `}>
 <X className={`w-5 h-5 ${theme.colors.textMuted}`} />
 </button>
 </div>

 <form onSubmit={handleSubmit} className="space-y-4 text-xs">
 <div className="p-3 rounded-xl border space-y-2.5" style={{ borderColor: theme.colors.borderColorHex }}>
 <span className={`font-bold ${theme.colors.textSecondary} block`}>Bureau Exécutif Élu</span>
 <div className="grid grid-cols-2 gap-2">
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>Président(e) (APE)</label>
 <input
 type="text"
 required
 value={presidentNom}
 onChange={e => setPresidentNom(e.target.value)}
 className={`w-full px-2.5 py-1.5 rounded-lg border ${theme.colors.border} bg-white `}
 />
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>Trésorier(ère)</label>
 <input
 type="text"
 required
 value={tresorierNom}
 onChange={e => setTresorierNom(e.target.value)}
 className={`w-full px-2.5 py-1.5 rounded-lg border ${theme.colors.border} bg-white `}
 />
 </div>
 </div>
 <div className="grid grid-cols-3 gap-2 pt-1">
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>Secrétaire Général(e)</label>
 <input
 type="text"
 value={secretaireNom}
 onChange={e => setSecretaireNom(e.target.value)}
 className={`w-full px-2.5 py-1.5 rounded-lg border ${theme.colors.border} bg-white `}
 />
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>Représentante Mères AME</label>
 <input
 type="text"
 value={ameNom}
 onChange={e => setAmeNom(e.target.value)}
 className={`w-full px-2.5 py-1.5 rounded-lg border ${theme.colors.border} bg-white `}
 />
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>Représentant Enseignants</label>
 <input
 type="text"
 value={ensNom}
 onChange={e => setEnsNom(e.target.value)}
 className={`w-full px-2.5 py-1.5 rounded-lg border ${theme.colors.border} bg-white `}
 />
 </div>
 </div>
 </div>

 <div className="p-3 rounded-xl border space-y-2.5" style={{ borderColor: theme.colors.borderColorHex }}>
 <span className={`font-bold ${theme.colors.textSecondary} block`}>Compte Bancaire Trésor & Trésorerie (FCFA)</span>
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>N° Compte Bancaire Officiel (Trésor Public)</label>
 <input
 type="text"
 value={compteBancaire}
 onChange={e => setCompteBancaire(e.target.value)}
 className={`w-full px-2.5 py-1.5 rounded-lg border ${theme.colors.border} bg-white font-mono`}
 />
 </div>
 <div className="grid grid-cols-2 gap-2 pt-1">
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>Solde Actuel Trésor (FCFA)</label>
 <input
 type="number"
 value={solde}
 onChange={e => setSolde(Number(e.target.value))}
 className={`w-full px-2.5 py-1.5 rounded-lg border ${theme.colors.border} bg-white font-bold`}
 />
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>Budget Annuel Entretien (FCFA)</label>
 <input
 type="number"
 value={budgetEntretien}
 onChange={e => setBudgetEntretien(Number(e.target.value))}
 className={`w-full px-2.5 py-1.5 rounded-lg border ${theme.colors.border} bg-white font-bold`}
 />
 </div>
 </div>
 </div>

 <div>
 <label className={`block ${theme.colors.textMuted} font-semibold mb-1`}>Ajouter un Projet Communautaire en Cours</label>
 <input
 type="text"
 value={nouveauProjet}
 onChange={e => setNouveauProjet(e.target.value)}
 placeholder="Ex: Construction d'un mur d'enceinte pour sécuriser l'école"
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
 className="px-5 py-2 rounded-xl font-bold text-white shadow-xs"
 style={{ backgroundColor: theme.colors.accentPrimary }}
 >
 Mettre à Jour le COGES
 </button>
 </div>
 </form>
 </div>
 </div>
 );
};

// 9. Modal Sécurité & Santé Scolaire
interface ModalSecuriteSanteProps {
 isOpen: boolean;
 onClose: () => void;
 onSave: (data: {
 securite: FicheDetailleeEtablissement['servicesSecurite'];
 sante: FicheDetailleeEtablissement['santeScolaire'];
 }) => void;
 currentSecurite: FicheDetailleeEtablissement['servicesSecurite'];
 currentSante: FicheDetailleeEtablissement['santeScolaire'];
 theme: SahelianThemeConfig;
}

export const ModalSecuriteSante: React.FC<ModalSecuriteSanteProps> = ({
 isOpen,
 onClose,
 onSave,
 currentSecurite,
 currentSante,
 theme
}) => {
 const [unite, setUnite] = useState(currentSecurite.unitePrincipale);
 const [commandant, setCommandant] = useState(currentSecurite.commandantUnite);
 const [telSecurite, setTelSecurite] = useState(currentSecurite.telephoneUrgence247);
 const [postePolice, setPostePolice] = useState(currentSecurite.postePoliceOuGardeNationale);
 const [distSecu, setDistSecu] = useState(currentSecurite.distancePosteSecuriteKm);
 const [chefVillage, setChefVillage] = useState(currentSecurite.chefVillageOuQuartier.nom);
 const [chefTel, setChefTel] = useState(currentSecurite.chefVillageOuQuartier.telephone);

 const [csiNom, setCsiNom] = useState(currentSante.centreSanteNom);
 const [medecin, setMedecin] = useState(currentSante.medecinOuMajorReferent);
 const [telAmbulance, setTelAmbulance] = useState(currentSante.telephoneUrgenceAmbulance);
 const [distSante, setDistSante] = useState(currentSante.distanceKm);
 const [trousses, setTrousses] = useState(currentSante.troussesPremiersSecoursDisponibles);

 if (!isOpen) return null;

 const handleSubmit = (e: React.FormEvent) => {
 e.preventDefault();
 onSave({
 securite: {
 ...currentSecurite,
 unitePrincipale: unite,
 commandantUnite: commandant,
 telephoneUrgence247: telSecurite,
 postePoliceOuGardeNationale: postePolice,
 distancePosteSecuriteKm: Number(distSecu),
 chefVillageOuQuartier: {
 ...currentSecurite.chefVillageOuQuartier,
 nom: chefVillage,
 telephone: chefTel
 }
 },
 sante: {
 ...currentSante,
 centreSanteNom: csiNom,
 medecinOuMajorReferent: medecin,
 telephoneUrgenceAmbulance: telAmbulance,
 distanceKm: Number(distSante),
 troussesPremiersSecoursDisponibles: Number(trousses)
 }
 });
 onClose();
 };

 return (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2319]/50 backdrop-blur-sm animate-fade-in">
 <div 
 className="w-full max-w-xl rounded-2xl border bg-white p-6 space-y-4 shadow-2xl relative max-h-[92vh] overflow-y-auto"
 style={{ borderColor: theme.colors.borderColorHex }}
 >
 <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: theme.colors.borderColorHex }}>
 <div className="flex items-center gap-2">
 <PhoneCall className="w-5 h-5" style={{ color: theme.colors.accentPrimary }} />
 <h3 className={`font-bold text-base ${theme.colors.textPrimary} `}>
 Modifier les Contacts d'Urgence Sécurité & Santé
 </h3>
 </div>
 <button onClick={onClose} className={`p-1 rounded-lg hover:${theme.colors.bgCardAlt} `}>
 <X className={`w-5 h-5 ${theme.colors.textMuted}`} />
 </button>
 </div>

 <form onSubmit={handleSubmit} className="space-y-4 text-xs">
 {/* Bloc Sécurité */}
 <div className="p-3.5 rounded-xl border space-y-2.5" style={{ borderColor: theme.colors.borderColorHex }}>
 <span className={`font-bold ${theme.colors.textSecondary} flex items-center gap-2`}>
 <Shield className="w-4 h-4 text-rose-600" />
 Forces de Défense et de Sécurité (FDS)
 </span>
 <div className="grid grid-cols-2 gap-2">
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>Unité Principale (Gendarmerie / Police)</label>
 <input
 type="text"
 required
 value={unite}
 onChange={e => setUnite(e.target.value)}
 className={`w-full px-2.5 py-1.5 rounded-lg border ${theme.colors.border} bg-white `}
 />
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>Commandant de Brigade / Commissaire</label>
 <input
 type="text"
 value={commandant}
 onChange={e => setCommandant(e.target.value)}
 className={`w-full px-2.5 py-1.5 rounded-lg border ${theme.colors.border} bg-white `}
 />
 </div>
 </div>
 <div className="grid grid-cols-3 gap-2 pt-1">
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>Ligne d'Urgence 24/7</label>
 <input
 type="text"
 value={telSecurite}
 onChange={e => setTelSecurite(e.target.value)}
 className={`w-full px-2.5 py-1.5 rounded-lg border ${theme.colors.border} bg-white font-mono font-bold text-rose-600`}
 />
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>Distance Poste (km)</label>
 <input
 type="number"
 value={distSecu}
 onChange={e => setDistSecu(Number(e.target.value))}
 className={`w-full px-2.5 py-1.5 rounded-lg border ${theme.colors.border} bg-white `}
 />
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>Poste de Police / Garde</label>
 <input
 type="text"
 value={postePolice}
 onChange={e => setPostePolice(e.target.value)}
 className={`w-full px-2.5 py-1.5 rounded-lg border ${theme.colors.border} bg-white `}
 />
 </div>
 </div>
 <div className="grid grid-cols-2 gap-2 pt-1">
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>Chef Traditionnel Village / Quartier</label>
 <input
 type="text"
 value={chefVillage}
 onChange={e => setChefVillage(e.target.value)}
 className={`w-full px-2.5 py-1.5 rounded-lg border ${theme.colors.border} bg-white `}
 />
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>Téléphone Chef de Village</label>
 <input
 type="text"
 value={chefTel}
 onChange={e => setChefTel(e.target.value)}
 className={`w-full px-2.5 py-1.5 rounded-lg border ${theme.colors.border} bg-white `}
 />
 </div>
 </div>
 </div>

 {/* Bloc Santé */}
 <div className="p-3.5 rounded-xl border space-y-2.5" style={{ borderColor: theme.colors.borderColorHex }}>
 <span className={`font-bold ${theme.colors.textSecondary} flex items-center gap-2`}>
 <Stethoscope className="w-4 h-4 text-emerald-600" />
 Santé Scolaire & Centre de Soins le Plus Proche
 </span>
 <div className="grid grid-cols-2 gap-2">
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>Centre de Santé (CSI / Hôpital)</label>
 <input
 type="text"
 required
 value={csiNom}
 onChange={e => setCsiNom(e.target.value)}
 className={`w-full px-2.5 py-1.5 rounded-lg border ${theme.colors.border} bg-white `}
 />
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>Médecin Référent / Major du CSI</label>
 <input
 type="text"
 value={medecin}
 onChange={e => setMedecin(e.target.value)}
 className={`w-full px-2.5 py-1.5 rounded-lg border ${theme.colors.border} bg-white `}
 />
 </div>
 </div>
 <div className="grid grid-cols-3 gap-2 pt-1">
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>Ligne Ambulance / CSI</label>
 <input
 type="text"
 value={telAmbulance}
 onChange={e => setTelAmbulance(e.target.value)}
 className={`w-full px-2.5 py-1.5 rounded-lg border ${theme.colors.border} bg-white font-mono font-bold text-emerald-600`}
 />
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>Distance CSI (km)</label>
 <input
 type="number"
 value={distSante}
 onChange={e => setDistSante(Number(e.target.value))}
 className={`w-full px-2.5 py-1.5 rounded-lg border ${theme.colors.border} bg-white `}
 />
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} text-[10px]`}>Trousses Disponibles</label>
 <input
 type="number"
 value={trousses}
 onChange={e => setTrousses(Number(e.target.value))}
 className={`w-full px-2.5 py-1.5 rounded-lg border ${theme.colors.border} bg-white `}
 />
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
 Enregistrer les Contacts
 </button>
 </div>
 </form>
 </div>
 </div>
 );
};

// 10. Modal Innovation Éducative
interface ModalInnovationProps {
 isOpen: boolean;
 onClose: () => void;
 onSave: (innovation: {
 titre: string;
 categorie: string;
 description: string;
 porteur: string;
 }) => void;
 theme: SahelianThemeConfig;
}

export const ModalInnovation: React.FC<ModalInnovationProps> = ({
 isOpen,
 onClose,
 onSave,
 theme
}) => {
 const [titre, setTitre] = useState('');
 const [categorie, setCategorie] = useState('Pédagogie Active & Numérique');
 const [description, setDescription] = useState('');
 const [porteur, setPorteur] = useState('Collectif Enseignants & COGES');

 if (!isOpen) return null;

 const handleSubmit = (e: React.FormEvent) => {
 e.preventDefault();
 onSave({
 titre: titre || 'Innovation Pédagogique',
 categorie,
 description: description || 'Projet innovant au service de la réussite scolaire.',
 porteur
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
 <Sparkles className="w-5 h-5 text-amber-500" />
 <h3 className={`font-bold text-base ${theme.colors.textPrimary} `}>
 Proposer une Innovation Éducative ou Technologique
 </h3>
 </div>
 <button onClick={onClose} className={`p-1 rounded-lg hover:${theme.colors.bgCardAlt} `}>
 <X className={`w-5 h-5 ${theme.colors.textMuted}`} />
 </button>
 </div>

 <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
 <div>
 <label className={`block ${theme.colors.textMuted} font-semibold mb-1`}>Titre de l'Innovation (*)</label>
 <input
 type="text"
 required
 value={titre}
 onChange={e => setTitre(e.target.value)}
 placeholder="Ex: Jardin Potager Agro-écologique & Cantine Solaire Autonome"
 className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white `}
 />
 </div>

 <div className="grid grid-cols-2 gap-3">
 <div>
 <label className={`block ${theme.colors.textMuted} font-semibold mb-1`}>Domaine / Catégorie</label>
 <select
 value={categorie}
 onChange={e => setCategorie(e.target.value)}
 className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white `}
 >
 <option value="Pédagogie Active & Numérique">Pédagogie Active & Numérique</option>
 <option value="Énergie Solaire & Environnement">Énergie Solaire & Environnement</option>
 <option value="Nutrition & Cantine Autonome">Nutrition & Cantine Autonome</option>
 <option value="Langues Nationales & Culture">Langues Nationales & Culture</option>
 <option value="Inclusion des Réfugiés / EDI">Inclusion des Réfugiés / EDI</option>
 </select>
 </div>
 <div>
 <label className={`block ${theme.colors.textMuted} font-semibold mb-1`}>Porteur du Projet</label>
 <input
 type="text"
 value={porteur}
 onChange={e => setPorteur(e.target.value)}
 className={`w-full px-3 py-2 rounded-xl border ${theme.colors.border} bg-white `}
 />
 </div>
 </div>

 <div>
 <label className={`block ${theme.colors.textMuted} font-semibold mb-1`}>Description Détaillée & Impact Attendu (*)</label>
 <textarea
 rows={4}
 required
 value={description}
 onChange={e => setDescription(e.target.value)}
 placeholder="Décrivez les objectifs opérationnels, le public ciblé et les retombées concrètes pour les élèves et la communauté."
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
 className="px-5 py-2 rounded-xl font-bold text-white shadow-xs"
 style={{ backgroundColor: theme.colors.accentPrimary }}
 >
 Enregistrer l'Innovation
 </button>
 </div>
 </form>
 </div>
 </div>
 );
};
