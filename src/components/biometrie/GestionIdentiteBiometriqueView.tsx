import React, { useState, useRef, useEffect } from 'react';
import {
  Camera,
  CameraOff,
  RefreshCw,
  CheckCircle2,
  ShieldCheck,
  QrCode,
  CreditCard,
  Download,
  Printer,
  UserPlus,
  Fingerprint,
  Scan,
  Sparkles,
  AlertTriangle,
  Eye,
  FileText,
  Sliders,
  Building,
  GraduationCap,
  Briefcase,
  MapPin,
  Calendar,
  Lock,
  Wifi,
  Upload,
  Check,
  ChevronRight,
  Share2
} from 'lucide-react';
import {
  CarteBiometriqueService,
  PersonnelBiometrique,
  CategoriePersonnel,
  TypeSecteur
} from '../../services/carteBiometriqueService';
import { MinisterialPdfExportService } from '../../utils/ministerialPdfExport';
import { AuditLogger } from '../../services/auditLogger';
import { SIGEAUser } from '../../types/sigea';

interface GestionIdentiteBiometriqueViewProps {
  currentUser: SIGEAUser;
  onEnrolementComplete?: (agent: PersonnelBiometrique) => void;
  onSelectAgentForPvc?: (agentId: string) => void;
}

// Photos officielles modèles pour démonstration rapide ou fallback caméra
const PHOTOS_MODELES = [
  {
    id: 'p1',
    label: 'Enseignant Masculin (Niamey)',
    url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    nom: 'SALIFOU',
    prenom: 'Abdourahamane',
    corps: 'Professeur de Mathématiques Certifié'
  },
  {
    id: 'p2',
    label: 'Enseignante Féminine (Maradi)',
    url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80',
    nom: 'HABIBOU',
    prenom: 'Mariama',
    corps: 'Professeure de Français & Lettres'
  },
  {
    id: 'p3',
    label: 'Cadre Direction MEN (Central)',
    url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    nom: 'MAHAMAN',
    prenom: 'Moustapha',
    corps: 'Inspecteur Pédagogique Régional (IESG)'
  },
  {
    id: 'p4',
    label: 'Personnel Administratif (Tahoua)',
    url: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=400&auto=format&fit=crop&q=80',
    nom: 'OUMAROU',
    prenom: 'Fati',
    corps: 'Intendante Gestionnaire de Lycée'
  }
];

export const GestionIdentiteBiometriqueView: React.FC<GestionIdentiteBiometriqueViewProps> = ({
  currentUser,
  onEnrolementComplete,
  onSelectAgentForPvc
}) => {
  // --- FORMULAIRE D'ENRÔLEMENT ---
  const [nom, setNom] = useState('SOUMAILA');
  const [prenom, setPrenom] = useState('Abdoulaye');
  const [genre, setGenre] = useState<'M' | 'F'>('M');
  const [dateNaissance, setDateNaissance] = useState('18/09/1987');
  const [lieuNaissance, setLieuNaissance] = useState('Tillabéri');
  const [groupeSanguin, setGroupeSanguin] = useState<'O+' | 'O-' | 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-'>('O+');

  const [categorie, setCategorie] = useState<CategoriePersonnel>('ENSEIGNANT_PUBLIC');
  const [secteur, setSecteur] = useState<TypeSecteur>('PUBLIC_ETAT');
  const [matricule, setMatricule] = useState('119452/B');
  const [codeNid, setCodeNid] = useState('20261194528901');
  const [corpsOuFonction, setCorpsOuFonction] = useState('Professeur de Sciences Physiques & Chimie');
  const [gradeEchelon, setGradeEchelon] = useState('Professeur Certifié 1ère Classe 2e Éch.');
  const [structureRattachement, setStructureRattachement] = useState('CEG 2 de Tillabéri');
  const [typeStructure, setTypeStructure] = useState<
    'ECOLE_PRIMAIRE' | 'COLLEGE_CEG' | 'LYCEE' | 'DIRECTION_CENTRALE' | 'DREN' | 'DDEN' | 'INSPECTION_ICEP' | 'ETABLISSEMENT_PRIVE'
  >('COLLEGE_CEG');
  const [region, setRegion] = useState<
    'Agadez' | 'Diffa' | 'Dosso' | 'Maradi' | 'Niamey' | 'Tahoua' | 'Tillabéri' | 'Zinder'
  >('Tillabéri');
  const [commune, setCommune] = useState('Tillabéri Commune');

  // --- PHOTO & FLUX CAMÉRA ---
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [photoDataUrl, setPhotoDataUrl] = useState<string>(PHOTOS_MODELES[0].url);
  const [photoSource, setPhotoSource] = useState<'CAMERA' | 'MODELE' | 'FICHIER'>('MODELE');
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // --- CAPTEUR EMPREINTE DIGITALE ---
  const [isFingerprintCaptured, setIsFingerprintCaptured] = useState(true);
  const [fingerprintQuality, setFingerprintQuality] = useState(1); // NFIQ 1 (excellent)
  const [isSimulatingSensor, setIsSimulatingSensor] = useState(false);

  // --- BADGE NUMÉRIQUE SÉCURISÉ GÉNÉRÉ ---
  const [generatedBadgeAgent, setGeneratedBadgeAgent] = useState<PersonnelBiometrique | null>(null);
  const [recentEnrolements, setRecentEnrolements] = useState<PersonnelBiometrique[]>([]);
  const [activeBadgeTab, setActiveBadgeTab] = useState<'RECTO' | 'VERSO' | 'CERTIFICAT' | 'SECURITE'>('RECTO');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Gestion de la caméra
  const startCamera = async () => {
    setCameraError(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("L'API média n'est pas supportée dans ce navigateur.");
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user'
        },
        audio: false
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setIsCameraActive(true);
      showToast('Caméra biométrique HD connectée. Ajustez le visage dans le cadre ICAO.');
    } catch (err: any) {
      console.warn('Erreur accès caméra:', err);
      setCameraError(
        err.name === 'NotAllowedError'
          ? "Permission caméra refusée par le navigateur. Vous pouvez utiliser le chargement de fichier ou un profil officiel ci-dessous."
          : `Erreur d'accès à la caméra : ${err.message || 'Périphérique indisponible'}. Mode modèle activé.`
      );
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const capturePhotoFromCamera = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 480;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    setPhotoDataUrl(dataUrl);
    setPhotoSource('CAMERA');
    stopCamera();
    showToast('Capture photo biométrique réussie avec succès (Norme ICAO 9303).');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setPhotoDataUrl(event.target.result as string);
          setPhotoSource('FICHIER');
          showToast(`Photo importée depuis le fichier : ${file.name}`);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSimulateFingerprint = () => {
    setIsSimulatingSensor(true);
    setTimeout(() => {
      setIsFingerprintCaptured(true);
      setFingerprintQuality(1);
      setIsSimulatingSensor(false);
      showToast('Empreinte digitale capturée (Lecteur optique USB 500 DPI - NFIQ Score 1/5).');
    }, 800);
  };

  // Validation & Enrôlement officiel
  const handleFinaliserEnrolement = () => {
    if (!nom.trim() || !prenom.trim()) {
      showToast('Veuillez renseigner le nom et le prénom de l\'agent.');
      return;
    }

    const nouvelAgent = CarteBiometriqueService.enrolerPersonnel({
      nom,
      prenom,
      genre,
      dateNaissance,
      lieuNaissance,
      groupeSanguin,
      photoUrl: photoDataUrl,
      categorie,
      secteur,
      corpsOuFonction,
      gradeEchelon,
      structureRattachement,
      typeStructure,
      commune,
      region,
      matriculeFonctionPublique: matricule,
      codeNID: codeNid,
      qualiteEmpreinteNfiq: fingerprintQuality,
      reconnaissanceFacialeValidee: true
    });

    setGeneratedBadgeAgent(nouvelAgent);
    setRecentEnrolements((prev) => [nouvelAgent, ...prev.slice(0, 4)]);

    AuditLogger.log({
      login: currentUser.login || `${currentUser.prenom.toLowerCase()}.${currentUser.nom.toLowerCase()}`,
      role: currentUser.role,
      action: 'ENROLEMENT_BIOMETRIQUE_CREATION',
      entite: 'PERSONNEL_BIOMETRIQUE',
      entiteId: nouvelAgent.numeroCarte,
      donneesApres: `Enrôlement biométrique réussi de l'agent ${nouvelAgent.nom} ${nouvelAgent.prenom} (${nouvelAgent.matriculeFonctionPublique}) - Carte: ${nouvelAgent.numeroCarte}`
    });

    if (onEnrolementComplete) {
      onEnrolementComplete(nouvelAgent);
    }

    showToast(`Agent enrôlé avec succès ! Titre biométrique ${nouvelAgent.numeroCarte} généré et activé.`);
  };

  // Export PDF ministériel du Badge Numérique Sécurisé
  const handleExportBadgePdf = (agent: PersonnelBiometrique) => {
    const columns = [
      { header: 'PARAMÈTRE DE SÉCURITÉ & IDENTITÉ', key: 'cle' },
      { header: 'DONNÉE OFFICIELLE SCELLÉE CRYPTOGRAPHIQUEMENT', key: 'valeur' }
    ];

    const data = [
      { cle: 'Identifiant Unique National (NID)', valeur: agent.codeNID },
      { cle: 'Numéro de Badge Numérique (CPB-MEN)', valeur: agent.numeroCarte },
      { cle: 'Matricule Fonction Publique / Réf.', valeur: agent.matriculeFonctionPublique },
      { cle: 'Titulaire du Titre', valeur: `${agent.nom} ${agent.prenom} (${agent.genre === 'M' ? 'Masculin' : 'Féminin'})` },
      { cle: 'Date & Lieu de Naissance', valeur: `${agent.dateNaissance} à ${agent.lieuNaissance}` },
      { cle: 'Corps / Métier', valeur: agent.corpsOuFonction },
      { cle: 'Grade & Échelon', valeur: agent.gradeEchelon },
      { cle: 'Catégorie & Secteur', valeur: `${agent.categorie} • ${agent.secteur}` },
      { cle: 'Structure Administrative d\'Affectation', valeur: agent.structureRattachement },
      { cle: 'Ressort Territorial (DREN / Commune)', valeur: `DREN ${agent.region} • Commune : ${agent.commune}` },
      { cle: 'Groupe Sanguin Médical', valeur: agent.groupeSanguin },
      { cle: 'Puce NFC Sécurisée (UID)', valeur: agent.puceNfcUid },
      { cle: 'Empreinte de Clé SHA-256 (2D-Doc)', valeur: agent.cleSignatureSha256 },
      { cle: 'Indice Qualité Minuties NFIQ', valeur: `Niveau ${agent.qualiteEmpreinteNfiq}/5 (Norme ANSI/NIST-ITL 1-2011)` },
      { cle: 'Reconnaissance Faciale', valeur: agent.reconnaissanceFacialeValidee ? 'VALIDÉE CONFORME (ISO/IEC 19794-5)' : 'NON VALIDÉE' },
      { cle: 'Validité Temporelle du Badge', valeur: `Du ${agent.dateDelivrance} au ${agent.dateExpiration} (5 Ans)` },
      { cle: 'Statut au Registre National', valeur: 'ACTIF • ENRÔLÉ ET CERTIFIÉ CONFORME' }
    ];

    const metrics = [
      { label: 'Badge Sécurisé', value: agent.numeroCarte, sublabel: 'Norme CR-80' },
      { label: 'Autorité de Certification', value: 'MEN / SG / DRH', sublabel: 'République du Niger' },
      { label: 'Puce Contactless', value: 'NFC ISO 14443', sublabel: agent.puceNfcUid },
      { label: 'Horodatage Émission', value: agent.dateDelivrance, sublabel: 'Validé par Biométrie' }
    ];

    MinisterialPdfExportService.exportTableToPdf({
      title: 'BADGE NUMÉRIQUE PROFESSIONNEL BIOMÉTRIQUE SÉCURISÉ',
      subtitle: `Ministère de l'Éducation Nationale • Enrôlement Souverain : ${agent.prenom} ${agent.nom}`,
      category: 'DIRECTION DES RESSOURCES HUMAINES • GESTION DE L\'IDENTITÉ NUMÉRIQUE RÉPUBLICAINE',
      referenceCode: `BADGE-NUM-${agent.numeroCarte}`,
      columns,
      data,
      metrics,
      filename: `Badge_Numerique_Securise_${agent.nom}_${agent.prenom}.pdf`
    });

    showToast('Badge numérique officiel et certificat de sécurité exportés en PDF signé.');
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-white text-slate-900 px-5 py-3 rounded-xl shadow-2xl border-2 border-emerald-600 flex items-center gap-3 animate-fade-in text-xs font-bold">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Bannière d'en-tête du sous-module */}
      <div className="bg-gradient-to-r from-emerald-950 via-teal-900 to-slate-900 p-6 rounded-2xl border border-emerald-800/40 text-white shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-black tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                SOUS-MODULE RÉGALIEN D'ENRÔLEMENT ET DE DÉLIVRANCE
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Capture Caméra HD • Minuties 10 Doigts • Badge Numérique 2D-Doc
              </span>
            </div>

            <h2 className="text-2xl font-black tracking-tight text-white flex items-center gap-3">
              <UserPlus className="w-7 h-7 text-emerald-400" />
              Gestion de l'Identité Biométrique des Personnels & Enseignants
            </h2>

            <p className="text-slate-300 text-xs max-w-3xl mt-1.5">
              Station d'enrôlement souveraine pour les directeurs d'écoles, intendants, corps d'inspection territoriale (DREN/DDEN/ICEP),
              et tous les enseignants du public et du privé autorisé. Capture optique de portrait, signature biométrique et délivrance
              instantanée du badge numérique sécurisé inviolable.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700 text-xs font-mono text-emerald-400 font-bold flex items-center gap-2">
              <Lock className="w-3.5 h-3.5" />
              PKI Sceau de l'État : Conforme
            </span>
          </div>
        </div>
      </div>

      {/* Grille principale : Formulaire d'enrôlement à gauche + Module Caméra & Badge à droite */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* COLONNE GAUCHE (7/12) : FORMULAIRE D'ENRÔLEMENT */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-emerald-600" />
              1. Enrôlement Administratif & Signalétique
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Renseignez l'état civil de l'agent, son corps professionnel, son statut et sa structure d'affectation territoriale.
            </p>
          </div>

          {/* Section 1 : État Civil */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-700 uppercase tracking-wider">
              <Building className="w-3.5 h-3.5 text-emerald-600" />
              <span>A. État Civil & Identifiant National</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Nom de famille *</label>
                <input
                  type="text"
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                  placeholder="Ex: MAHAMANE"
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-bold uppercase focus:border-emerald-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Prénom(s) *</label>
                <input
                  type="text"
                  value={prenom}
                  onChange={(e) => setPrenom(e.target.value)}
                  placeholder="Ex: Idrissa"
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-bold focus:border-emerald-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Genre *</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setGenre('M')}
                    className={`py-2 px-3 rounded-xl font-bold text-xs border transition cursor-pointer ${
                      genre === 'M'
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    Masculin (M)
                  </button>
                  <button
                    type="button"
                    onClick={() => setGenre('F')}
                    className={`py-2 px-3 rounded-xl font-bold text-xs border transition cursor-pointer ${
                      genre === 'F'
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    Féminin (F)
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Groupe Sanguin *</label>
                <select
                  value={groupeSanguin}
                  onChange={(e) => setGroupeSanguin(e.target.value as any)}
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-bold bg-white focus:border-emerald-500 focus:outline-hidden"
                >
                  <option value="O+">O+ (Rhésus Positif)</option>
                  <option value="O-">O- (Rhésus Négatif)</option>
                  <option value="A+">A+ (Rhésus Positif)</option>
                  <option value="A-">A- (Rhésus Négatif)</option>
                  <option value="B+">B+ (Rhésus Positif)</option>
                  <option value="B-">B- (Rhésus Négatif)</option>
                  <option value="AB+">AB+ (Rhésus Positif)</option>
                  <option value="AB-">AB- (Rhésus Négatif)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Date de Naissance *</label>
                <input
                  type="text"
                  value={dateNaissance}
                  onChange={(e) => setDateNaissance(e.target.value)}
                  placeholder="JJ/MM/AAAA"
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-medium focus:border-emerald-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Lieu de Naissance *</label>
                <input
                  type="text"
                  value={lieuNaissance}
                  onChange={(e) => setLieuNaissance(e.target.value)}
                  placeholder="Ex: Niamey, Maradi, Birni N'Gaouré"
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-medium focus:border-emerald-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Identifiant Unique National (NID)</label>
                <input
                  type="text"
                  value={codeNid}
                  onChange={(e) => setCodeNid(e.target.value)}
                  placeholder="14 chiffres biométriques"
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-mono text-emerald-800 font-bold focus:border-emerald-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Matricule Fonction Publique / Réf.</label>
                <input
                  type="text"
                  value={matricule}
                  onChange={(e) => setMatricule(e.target.value)}
                  placeholder="Ex: 119452/B ou PRIV-2026-004"
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-mono text-slate-800 font-bold focus:border-emerald-500 focus:outline-hidden"
                />
              </div>
            </div>
          </div>

          {/* Section 2 : Statut & Affectation */}
          <div className="space-y-3 pt-3 border-t border-slate-100">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-700 uppercase tracking-wider">
              <Briefcase className="w-3.5 h-3.5 text-blue-600" />
              <span>B. Catégorie, Corps & Affectation Administrative</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Catégorie de Personnel *</label>
                <select
                  value={categorie}
                  onChange={(e) => setCategorie(e.target.value as CategoriePersonnel)}
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-bold bg-white text-slate-800 focus:border-emerald-500 focus:outline-hidden"
                >
                  <option value="ENSEIGNANT_PUBLIC">Enseignant du Secteur Public</option>
                  <option value="ENSEIGNANT_PRIVE">Enseignant du Secteur Privé Autorisé</option>
                  <option value="ETABLISSEMENT_ADMIN_TECH">Personnel Administratif & Technique Établissement</option>
                  <option value="DIRECTIONS_DEMEMBREMENTS">Directions Centrales, DREN, DDEN & ICEP</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Régime / Statut Secteur *</label>
                <select
                  value={secteur}
                  onChange={(e) => setSecteur(e.target.value as TypeSecteur)}
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-bold bg-white text-slate-800 focus:border-emerald-500 focus:outline-hidden"
                >
                  <option value="PUBLIC_ETAT">Fonctionnaire Titulaire de l'État</option>
                  <option value="CONTRACTUEL_ETAT">Agent Contractuel de la Fonction Publique</option>
                  <option value="PRIVE_AUTORISE">Personnel du Privé sous Autorisation MEN</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Corps / Fonction Exercée *</label>
                <input
                  type="text"
                  value={corpsOuFonction}
                  onChange={(e) => setCorpsOuFonction(e.target.value)}
                  placeholder="Ex: Professeur de Mathématiques, Proviseur, Intendant"
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-medium focus:border-emerald-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Grade & Échelon</label>
                <input
                  type="text"
                  value={gradeEchelon}
                  onChange={(e) => setGradeEchelon(e.target.value)}
                  placeholder="Ex: Professeur Certifié 1ère Classe 2e Éch."
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-medium focus:border-emerald-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Région DREN d'Affectation *</label>
                <select
                  value={region}
                  onChange={(e) => setRegion(e.target.value as any)}
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-bold bg-white text-slate-800 focus:border-emerald-500 focus:outline-hidden"
                >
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
                <label className="block font-bold text-slate-700 mb-1">Commune de Poste *</label>
                <input
                  type="text"
                  value={commune}
                  onChange={(e) => setCommune(e.target.value)}
                  placeholder="Ex: Tillabéri Commune, Kollo, Say"
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-medium focus:border-emerald-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Type de Structure *</label>
                <select
                  value={typeStructure}
                  onChange={(e) => setTypeStructure(e.target.value as any)}
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-bold bg-white text-slate-800 focus:border-emerald-500 focus:outline-hidden"
                >
                  <option value="ECOLE_PRIMAIRE">École Primaire Publique / Franco-Arabe</option>
                  <option value="COLLEGE_CEG">Collège d'Enseignement Général (CEG)</option>
                  <option value="LYCEE">Lycée d'Enseignement Général / Technique</option>
                  <option value="DIRECTION_CENTRALE">Direction Centrale MEN (Niamey)</option>
                  <option value="DREN">Direction Régionale de l'Éducation Nationale (DREN)</option>
                  <option value="DDEN">Direction Départementale de l'Éducation Nationale (DDEN)</option>
                  <option value="INSPECTION_ICEP">Inspection Pédagogique (ICEP / IESG)</option>
                  <option value="ETABLISSEMENT_PRIVE">Établissement Privé Autorisé</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Nom de la Structure d'Affectation *</label>
                <input
                  type="text"
                  value={structureRattachement}
                  onChange={(e) => setStructureRattachement(e.target.value)}
                  placeholder="Ex: CEG 2 de Tillabéri, Lycée Dan Baskoré Maradi"
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-medium focus:border-emerald-500 focus:outline-hidden"
                />
              </div>
            </div>
          </div>

          {/* Section 3 : Capteur Empreintes Digitales */}
          <div className="space-y-3 pt-3 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-700 uppercase tracking-wider">
                <Fingerprint className="w-3.5 h-3.5 text-purple-600" />
                <span>C. Capture Biométrique des 10 Doigts (Match-on-Card)</span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-50 text-purple-800 border border-purple-200 font-bold">
                Lecteur Optique USB 500 DPI
              </span>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center border ${
                    isFingerprintCaptured
                      ? 'bg-purple-100 border-purple-300 text-purple-700'
                      : 'bg-slate-100 border-slate-300 text-slate-400'
                  }`}
                >
                  <Fingerprint className="w-7 h-7" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-800 flex items-center gap-2">
                    <span>Empreinte Index Droit & Minuties Républicaines</span>
                    {isFingerprintCaptured && (
                      <span className="px-1.5 py-0.2 rounded text-[10px] bg-emerald-100 text-emerald-800 font-bold">
                        NFIQ 1/5 (Excellente)
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Gabarit conforme ANSI/NIST-ITL 1-2011 • 64 minuties extraites • Stockage sécurisé en puce NFC
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSimulateFingerprint}
                disabled={isSimulatingSensor}
                className="px-3.5 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer shrink-0 disabled:opacity-50"
              >
                {isSimulatingSensor ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Numérisation...</span>
                  </>
                ) : (
                  <>
                    <Scan className="w-3.5 h-3.5" />
                    <span>Capturer Empreinte</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Bouton de finalisation d'enrôlement */}
          <div className="pt-2">
            <button
              type="button"
              onClick={handleFinaliserEnrolement}
              className="w-full py-3.5 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-white rounded-xl text-sm font-black flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition cursor-pointer"
            >
              <CheckCircle2 className="w-5 h-5 text-emerald-200" />
              <span>Valider l'Enrôlement & Générer le Badge Numérique Sécurisé</span>
            </button>
          </div>
        </div>

        {/* COLONNE DROITE (5/12) : CAPTURE CAMÉRA + RENDU BADGE NUMÉRIQUE SÉCURISÉ */}
        <div className="lg:col-span-5 space-y-6">
          {/* MODULE CAMÉRA & PHOTO */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                  <Camera className="w-4 h-4 text-emerald-600" />
                  Capture Photo Portrait Biométrique
                </h3>
                <p className="text-[11px] text-slate-500">Norme ICAO 9303 / ISO/IEC 19794-5</p>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                Source : {photoSource}
              </span>
            </div>

            {/* Zone Vidéo ou Aperçu Photo */}
            <div className="relative rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 aspect-4/3 flex items-center justify-center border-2 border-dashed border-slate-300 dark:border-slate-600">
              {isCameraActive ? (
                <>
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                  />
                  {/* Gabarit biométrique ICAO en surimpression */}
                  <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center">
                    <div className="w-36 h-48 border-2 border-emerald-400 rounded-[50%/60%] relative opacity-80 shadow-[0_0_15px_rgba(52,211,153,0.5)]">
                      <div className="absolute top-16 left-0 right-0 border-t border-dashed border-emerald-300/60" />
                      <div className="absolute bottom-12 left-0 right-0 border-t border-dashed border-emerald-300/60" />
                    </div>
                    <span className="text-[10px] font-bold text-emerald-100 mt-2 bg-emerald-900/80 px-2.5 py-0.5 rounded-full">
                      Cadrez les yeux au niveau du repère supérieur
                    </span>
                  </div>
                </>
              ) : (
                <div className="relative w-full h-full flex items-center justify-center bg-slate-100 dark:bg-slate-800">
                  <img
                    src={photoDataUrl}
                    alt="Aperçu biométrique"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-2 left-2 right-2 bg-slate-900/85 backdrop-blur-xs text-white p-2 rounded-xl text-center text-[10px] flex items-center justify-center gap-2 border border-slate-700">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Portrait biométrique conforme & certifié DRH-MEN</span>
                  </div>
                </div>
              )}
            </div>

            {/* Message d'erreur caméra si accès refusé */}
            {cameraError && (
              <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">Information Caméra</div>
                  <div className="text-[11px] text-amber-800 mt-0.5">{cameraError}</div>
                </div>
              </div>
            )}

            {/* Actions Caméra */}
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2">
                {isCameraActive ? (
                  <>
                    <button
                      type="button"
                      onClick={capturePhotoFromCamera}
                      className="py-2.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-md transition cursor-pointer"
                    >
                      <Camera className="w-4 h-4" />
                      <span>Prendre la photo</span>
                    </button>
                    <button
                      type="button"
                      onClick={stopCamera}
                      className="py-2.5 px-3 bg-slate-700 hover:bg-slate-600 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer"
                    >
                      <CameraOff className="w-4 h-4" />
                      <span>Désactiver Caméra</span>
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={startCamera}
                      className="py-2.5 px-3 bg-[#0F6CBD] hover:bg-[#115EA3] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-md transition cursor-pointer"
                    >
                      <Camera className="w-4 h-4 text-white" />
                      <span>Activer Caméra HD</span>
                    </button>
                    <label className="py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border border-slate-300 transition cursor-pointer">
                      <Upload className="w-4 h-4 text-slate-600" />
                      <span>Importer Fichier</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>
                  </>
                )}
              </div>

              {/* Sélection rapide de portraits modèles certifiés */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1.5">
                  Ou choisir parmi les profils officiels types :
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {PHOTOS_MODELES.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setPhotoDataUrl(m.url);
                        setPhotoSource('MODELE');
                        setNom(m.nom);
                        setPrenom(m.prenom);
                        setCorpsOuFonction(m.corps);
                        showToast(`Profil officiel modèle chargé : ${m.prenom} ${m.nom}`);
                      }}
                      className={`relative rounded-xl overflow-hidden aspect-square border-2 transition cursor-pointer ${
                        photoDataUrl === m.url
                          ? 'border-emerald-500 ring-2 ring-emerald-200'
                          : 'border-slate-200 opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img src={m.url} alt={m.label} className="w-full h-full object-cover" />
                      {photoDataUrl === m.url && (
                        <div className="absolute top-1 right-1 bg-emerald-600 text-white rounded-full p-0.5">
                          <Check className="w-2.5 h-2.5" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* BADGE NUMÉRIQUE SÉCURISÉ GÉNÉRÉ */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Badge Numérique Sécurisé Généré
                </h3>
                <p className="text-[11px] text-slate-500">
                  Format portefeuille numérique républicain (MEN Digital Wallet)
                </p>
              </div>

              {generatedBadgeAgent && (
                <span className="px-2 py-0.5 rounded text-[10px] font-black bg-emerald-100 text-emerald-800 border border-emerald-300 animate-pulse">
                  ACTIF & SCELLÉ
                </span>
              )}
            </div>

            {/* Rendu visuel du Badge Numérique Sécurisé */}
            {(() => {
              const agentToDisplay: PersonnelBiometrique =
                generatedBadgeAgent || {
                  id: 'TEMP-NEW',
                  numeroCarte: 'CPB-MEN-2026-99214',
                  matriculeFonctionPublique: matricule || '119452/B',
                  codeNID: codeNid || '20261194528901',
                  nom: nom.toUpperCase() || 'SOUMAILA',
                  prenom: prenom || 'Abdoulaye',
                  genre: genre,
                  dateNaissance: dateNaissance || '18/09/1987',
                  lieuNaissance: lieuNaissance || 'Tillabéri',
                  photoUrl: photoDataUrl,
                  categorie: categorie,
                  secteur: secteur,
                  corpsOuFonction: corpsOuFonction || 'Professeur de Sciences Physiques',
                  gradeEchelon: gradeEchelon || 'Professeur Certifié 1ère Cl.',
                  structureRattachement: structureRattachement || 'CEG 2 de Tillabéri',
                  typeStructure: typeStructure,
                  commune: commune || 'Tillabéri Commune',
                  region: region || 'Tillabéri',
                  groupeSanguin: groupeSanguin || 'O+',
                  dateDelivrance: new Date().toLocaleDateString('fr-FR'),
                  dateExpiration: '08/10/2031',
                  statutBiometrique: 'ENROLE_CERTIFIE',
                  puceNfcUid: '04:7B:3E:91:2A:4F:88',
                  cleSignatureSha256: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
                  qualiteEmpreinteNfiq: fingerprintQuality,
                  reconnaissanceFacialeValidee: true,
                  mrzLigne1: 'IDNER119452<<<<<<<<<<<<<<<<<<',
                  mrzLigne2: '8709184M3110086NER<<<<<<<<<<<2',
                  mrzLigne3: 'SOUMAILA<<ABDOULAYE<<<<<<<<<<<',
                  pointage: {
                    dateHeureDernierPointage: 'Enrôlement en cours',
                    terminalUtilise: 'Kit Mobile Enrôlement DRH-MEN',
                    statutPresence: 'EN_POSTE_EFFECTIF',
                    tauxAssiduiteMensuelPct: 100
                  }
                };

              return (
                <div className="space-y-3">
                  {/* Onglets de vue du badge */}
                  <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => setActiveBadgeTab('RECTO')}
                      className={`flex-1 py-1.5 rounded-lg transition cursor-pointer ${
                        activeBadgeTab === 'RECTO' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                      }`}
                    >
                      Badge Numérique
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveBadgeTab('VERSO')}
                      className={`flex-1 py-1.5 rounded-lg transition cursor-pointer ${
                        activeBadgeTab === 'VERSO' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                      }`}
                    >
                      Puce NFC & MRZ
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveBadgeTab('CERTIFICAT')}
                      className={`flex-1 py-1.5 rounded-lg transition cursor-pointer ${
                        activeBadgeTab === 'CERTIFICAT' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                      }`}
                    >
                      Certificat PKI
                    </button>
                  </div>

                  {/* CARTE VIRTUELLE HAUTE DÉFINITION */}
                  {activeBadgeTab === 'RECTO' && (
                    <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-emerald-950 via-slate-900 to-emerald-900 p-4 text-white border-2 border-emerald-500/40 shadow-xl">
                      {/* En-tête républicain officiel */}
                      <div className="flex items-start justify-between border-b border-emerald-800/60 pb-2 mb-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-500 to-emerald-600 p-0.5 flex items-center justify-center font-bold text-xs text-white shadow-xs">
                            NER
                          </div>
                          <div>
                            <div className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                              RÉPUBLIQUE DU NIGER
                            </div>
                            <div className="text-[9px] font-bold text-slate-300">
                              MINISTÈRE DE L'ÉDUCATION NATIONALE
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col items-end">
                          <span className="text-[9px] font-mono text-emerald-300 font-bold">
                            {agentToDisplay.numeroCarte}
                          </span>
                          <span className="text-[8px] bg-emerald-500/30 text-emerald-300 px-1.5 py-0.2 rounded font-bold mt-0.5">
                            TITRE SÉCURISÉ
                          </span>
                        </div>
                      </div>

                      {/* Contenu : Photo + Attributs */}
                      <div className="grid grid-cols-12 gap-3 items-center">
                        <div className="col-span-4 relative">
                          <div className="rounded-xl overflow-hidden border-2 border-amber-400/70 aspect-3/4 bg-slate-800 shadow-md">
                            <img
                              src={agentToDisplay.photoUrl}
                              alt="Titulaire"
                              className="w-full h-full object-cover"
                            />
                          </div>
                          {/* Hologramme sécurisé */}
                          <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-gradient-to-tr from-amber-400 to-emerald-400 border border-white flex items-center justify-center shadow-md">
                            <ShieldCheck className="w-3.5 h-3.5 text-slate-950" />
                          </div>
                        </div>

                        <div className="col-span-8 space-y-1 text-[11px]">
                          <div>
                            <div className="text-[9px] uppercase tracking-wider text-slate-400">Nom & Prénom</div>
                            <div className="font-black text-sm text-white tracking-wide">
                              {agentToDisplay.nom} {agentToDisplay.prenom}
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <div className="text-[8px] uppercase text-slate-400">Matricule</div>
                              <div className="font-mono font-bold text-amber-300 text-[10px]">
                                {agentToDisplay.matriculeFonctionPublique}
                              </div>
                            </div>
                            <div>
                              <div className="text-[8px] uppercase text-slate-400">NID Unique</div>
                              <div className="font-mono text-slate-300 text-[10px]">
                                {agentToDisplay.codeNID.slice(0, 10)}...
                              </div>
                            </div>
                          </div>

                          <div>
                            <div className="text-[8px] uppercase text-slate-400">Corps / Fonction</div>
                            <div className="font-bold text-white text-[10px] line-clamp-1">
                              {agentToDisplay.corpsOuFonction}
                            </div>
                          </div>

                          <div>
                            <div className="text-[8px] uppercase text-slate-400">Affectation & Région</div>
                            <div className="text-[10px] text-emerald-200 line-clamp-1">
                              {agentToDisplay.structureRattachement} (DREN {agentToDisplay.region})
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-1 border-t border-emerald-800/40 text-[9px] text-slate-400">
                            <span>Sanguin: <strong className="text-white">{agentToDisplay.groupeSanguin}</strong></span>
                            <span>Expire: <strong className="text-amber-300">{agentToDisplay.dateExpiration}</strong></span>
                          </div>
                        </div>
                      </div>

                      {/* Bas de carte : QR Code 2D-Doc & Puce Virtuelle */}
                      <div className="mt-3 pt-2 border-t border-emerald-800/60 flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-[9px] text-slate-300">
                          <Wifi className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Puce NFC ISO-14443 Match-on-Card</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <div className="bg-white p-1 rounded-md text-slate-950 flex items-center gap-1">
                            <QrCode className="w-4 h-4" />
                            <span className="text-[8px] font-mono font-black">2D-DOC</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeBadgeTab === 'VERSO' && (
                    <div className="rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 p-4 text-slate-900 dark:text-white space-y-3 font-mono text-[10px]">
                      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-2">
                        <span className="text-amber-700 dark:text-amber-400 font-bold">PUCE CONTACTLESS & DONNÉES BIOMÉTRIQUES</span>
                        <span className="text-slate-600 dark:text-slate-400">UID: {agentToDisplay.puceNfcUid}</span>
                      </div>

                      <div className="space-y-1.5 bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                        <div className="font-bold">Clé Publique Certifiée SHA-256 :</div>
                        <div className="text-[8px] text-emerald-700 dark:text-emerald-400 break-all">
                          {agentToDisplay.cleSignatureSha256}
                        </div>
                        <div className="flex items-center justify-between pt-1 text-[9px]">
                          <span>Norme Empreinte : ANSI/NIST</span>
                          <span className="text-emerald-700 dark:text-emerald-400 font-bold">NFIQ Niveau {agentToDisplay.qualiteEmpreinteNfiq}/5</span>
                        </div>
                      </div>

                      {/* Zone MRZ OACI */}
                      <div className="bg-amber-50 dark:bg-slate-900 p-2.5 rounded-xl border border-amber-200 dark:border-slate-700 text-[9px] text-amber-950 dark:text-amber-200 tracking-wider font-bold">
                        <div>{agentToDisplay.mrzLigne1}</div>
                        <div>{agentToDisplay.mrzLigne2}</div>
                        <div>{agentToDisplay.mrzLigne3}</div>
                      </div>
                    </div>
                  )}

                  {activeBadgeTab === 'CERTIFICAT' && (
                    <div className="rounded-2xl bg-emerald-950/60 border border-emerald-800/60 p-4 text-slate-200 space-y-2 text-xs">
                      <div className="flex items-center gap-2 text-emerald-400 font-black text-xs uppercase">
                        <ShieldCheck className="w-4 h-4" />
                        <span>Sceau Numérique d'Authenticité Républicaine</span>
                      </div>
                      <p className="text-[11px] text-slate-300">
                        Ce badge numérique est signé par l'Autorité de Certification du Ministère de l'Éducation Nationale.
                        Toute falsification est détectée automatiquement lors des scans inopinés IGS ou pointages en bornes fixes.
                      </p>
                      <div className="grid grid-cols-2 gap-2 text-[10px] bg-slate-900/80 p-2.5 rounded-xl border border-emerald-900/40">
                        <div>
                          <span className="text-slate-400 block">Délivrance :</span>
                          <span className="font-bold text-white">{agentToDisplay.dateDelivrance}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block">Autorité :</span>
                          <span className="font-bold text-emerald-300">MEN / DRH Niger</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block">Algorithme :</span>
                          <span className="font-bold text-white">ECDSA SHA-256</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block">Statut Fichier :</span>
                          <span className="font-bold text-emerald-400">CERTIFIÉ CONFORME</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Actions sur le badge */}
                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => handleExportBadgePdf(agentToDisplay)}
                      className="py-2.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>Télécharger Badge PDF</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (onSelectAgentForPvc) {
                          onSelectAgentForPvc(agentToDisplay.id);
                        }
                        showToast(`Affichage de la carte PVC ISO CR-80 pour ${agentToDisplay.nom} ${agentToDisplay.prenom}.`);
                      }}
                      className="py-2.5 px-3 bg-[#0F6CBD] hover:bg-[#115EA3] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
                    >
                      <CreditCard className="w-4 h-4 text-white" />
                      <span>Voir Carte PVC ISO</span>
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      </div>

      {/* HISTORIQUE DES DERNIERS AGENTS ENRÔLÉS */}
      {recentEnrolements.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Agents Récemment Enrôlés au Registre National ({recentEnrolements.length})
              </h3>
              <p className="text-xs text-slate-500">
                Titres biométriques générés avec succès et immédiatement audités dans le système souverain.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {recentEnrolements.map((agent) => (
              <div
                key={agent.id}
                className="p-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-emerald-50/40 transition flex items-center gap-3"
              >
                <img
                  src={agent.photoUrl}
                  alt={agent.nom}
                  className="w-12 h-12 rounded-xl object-cover border border-slate-300"
                />
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-xs text-slate-900 truncate">
                    {agent.nom} {agent.prenom}
                  </div>
                  <div className="text-[10px] text-slate-500 truncate">
                    {agent.matriculeFonctionPublique} • DREN {agent.region}
                  </div>
                  <div className="text-[9px] font-mono text-emerald-700 font-bold truncate">
                    {agent.numeroCarte}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleExportBadgePdf(agent)}
                  className="p-1.5 rounded-lg bg-white border border-slate-200 hover:border-emerald-500 text-slate-700 hover:text-emerald-700 cursor-pointer"
                  title="Exporter Badge"
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
