import { SupportedLanguage } from '../types/sigea';

export interface TranslationsDict {
  appName: string;
  appSubtitle: string;
  republicTitle: string;
  republicMotto: string;
  dashboard: string;
  toolbox: string;
  workflows: string;
  legalBase: string;
  staffManagement: string;
  studentLists: string;
  masterDataMDM: string;
  regalActs: string;
  crisisEmergency: string;
  reports: string;
  governance: string;
  auditTrail: string;
  offlineMode: string;
  syncNow: string;
  activeRole: string;
  switchRole: string;
  legalBasisStrict: string;
  complianceRule: string;
  zeroPaperDoctrine: string;
  searchPlaceholder: string;
  pendingTasks: string;
  pendingSignatures: string;
  pendingValidations: string;
  exportData: string;
  printDocument: string;
}

export const TRANSLATIONS: Record<SupportedLanguage, TranslationsDict> = {
  fr: {
    appName: 'SIGEA MEN',
    appSubtitle: 'Système Intégré de Gestion de l\'Éducation et de l\'Administration du Niger',
    republicTitle: 'RÉPUBLIQUE DU NIGER',
    republicMotto: 'Fraternité - Travail - Progrès',
    dashboard: 'Tableau de Bord',
    toolbox: 'Boîte à Outils Métier (24 Éléments)',
    workflows: 'Circuits & Workflows (150+)',
    legalBase: 'Registre Textes Juridiques',
    staffManagement: 'Gestion du Personnel (Art. 1.8)',
    studentLists: 'Listes Officielles d\'Élèves (Art. 1.9)',
    masterDataMDM: 'Master Data Management (28 Tables)',
    regalActs: 'Actes Régaliens & Zéro Papier (39 Actes)',
    crisisEmergency: 'Éducation en Situation d\'Urgence',
    reports: 'Rapports & Statistiques Officiels',
    governance: 'Gouvernance & DoD (55 Critères)',
    auditTrail: 'Journal d\'Audit Inaltérable WORM',
    offlineMode: 'Mode Hors-Ligne',
    syncNow: 'Synchroniser',
    activeRole: 'Profil Actif',
    switchRole: 'Changer de Rôle (23 Niveaux)',
    legalBasisStrict: 'Base légale obligatoire',
    complianceRule: 'Conformité légale stricte',
    zeroPaperDoctrine: 'Doctrine Zéro Papier',
    searchPlaceholder: 'Rechercher un dossier, un élève, un agent, un texte...',
    pendingTasks: 'Tâches en attente',
    pendingSignatures: 'Signatures en attente',
    pendingValidations: 'Validations en attente',
    exportData: 'Exporter',
    printDocument: 'Imprimer acte officiel'
  },
  ha: {
    appName: 'SIGEA MEN',
    appSubtitle: 'Tsarin Hada-hadar Ilmi da Gudanarwa na Jamhuriyar Nijar',
    republicTitle: 'JAMHURIYAR NIJAR',
    republicMotto: '’Yan’uwantaka - Aiki - Ci gaba',
    dashboard: 'Teburin Aiki',
    toolbox: 'Akwatin Kayan Aiki na Kwarewa',
    workflows: 'Hanyoyin Amincewa da Aiki',
    legalBase: 'Rijistar Dokoki da Ka\'idoji',
    staffManagement: 'Gudanar da Ma\'aikata da Malamai',
    studentLists: 'Jerin Dalibai na Dindindin',
    masterDataMDM: 'Gudanar da Muhimman Bayanai (MDM)',
    regalActs: 'Takardun Hukuma da Sa Hannu',
    crisisEmergency: 'Ilmi a Lokacin Masifa da Matsala',
    reports: 'Rahotanni da Kididdiga',
    governance: 'Hukumomin Gudanarwa da Ka\'idoji',
    auditTrail: 'Rijistar Bibiyar Ayyuka (WORM)',
    offlineMode: 'Aiki Ba Tare da Yanar Gizo ba',
    syncNow: 'Hada Bayanai Yanzu',
    activeRole: 'Matsayin Aiki',
    switchRole: 'Sauya Matsayi',
    legalBasisStrict: 'Tushen doka wajibi ne',
    complianceRule: 'Bin doka dari bisa dari',
    zeroPaperDoctrine: 'Tsarin Aiki Ba Takarda',
    searchPlaceholder: 'Nemi fayil, dalibi, ma\'aikaci ko doka...',
    pendingTasks: 'Ayyukan da ke jira',
    pendingSignatures: 'Takardun da ke jiran sa hannu',
    pendingValidations: 'Ayyukan da ke jiran tantancewa',
    exportData: 'Fitarda Bayanai',
    printDocument: 'Buga Takardar Hukuma'
  },
  za: {
    appName: 'SIGEA MEN',
    appSubtitle: 'Nižer Laabo Cawandiyan nda Hukuma Dabari Fondoo',
    republicTitle: 'NIŽER LAABU',
    republicMotto: 'Kareyanta - Goy - Žine-koy',
    dashboard: 'Goy Diiti Teebulo',
    toolbox: 'Goy Jinay Kootiyo',
    workflows: 'Goy Yaaran nda Alhakoo Fondodawey',
    legalBase: 'Asariya nda Dabarisawey Tirira',
    staffManagement: 'Goy-koy nda Cawan-koy Dabari',
    studentLists: 'Zankey Maa Hantuma Alhaali',
    masterDataMDM: 'Hantum Beeri Dabari (MDM)',
    regalActs: 'Mayray Tira nda Kamba Hantum',
    crisisEmergency: 'Cawandiyan Gaaba nda Cukku Alwaati',
    reports: 'Alhabar nda Kabuwey',
    governance: 'Goy Kondi nda Kaddasuwey',
    auditTrail: 'Goy Teerey Tira (WORM)',
    offlineMode: 'Goy Bila nda Yanar Gizo',
    syncNow: 'Kabu Margandi',
    activeRole: 'Goy Mee Alhaali',
    switchRole: 'Barmay Mee',
    legalBasisStrict: 'Asariya tilasu no',
    complianceRule: 'Asariya fondo gaaba',
    zeroPaperDoctrine: 'Takarda Si Fondoo',
    searchPlaceholder: 'Ceeci tira, cawkey, goy-koy wala asariya...',
    pendingTasks: 'Goywey kaŋ goono ga baano',
    pendingSignatures: 'Kamba hantumo kaŋ go ga batu',
    pendingValidations: 'Alhaki tabatandiyan kaŋ go ga batu',
    exportData: 'Fatta nda Bayra',
    printDocument: 'Buuga Mayray Tira'
  },
  ff: {
    appName: 'SIGEA MEN',
    appSubtitle: 'Yuɓɓo Rentingo Janngde e Njuɓɓudi leydi Nijeer',
    republicTitle: 'LEJDI NIJEER',
    republicMotto: 'Bandirgal - Gollal - Yahrude Yeeso',
    dashboard: 'Alluwal Gollal',
    toolbox: 'Kootu Gollirɗe Fannu',
    workflows: 'Laabi Kuugal e Jaɓɓal',
    legalBase: 'Deftere Sariyaaji e Yamire',
    staffManagement: 'Njuɓɓudi Gollotooɓe e Jannginooɓe',
    studentLists: 'Doggol Janngooɓe Laawɗungal',
    masterDataMDM: 'Njuɓɓudi Keɓe Mawɗe (MDM)',
    regalActs: 'Talkuru Laawɗundu e Ciynal',
    crisisEmergency: 'Janngde e Saa\'a Caɗeele',
    reports: 'Jaŋtol e Limooje',
    governance: 'Batuuji Njuɓɓudi',
    auditTrail: 'Deftere Rewtindo Golle (WORM)',
    offlineMode: 'Gollal Walaa Enternet',
    syncNow: 'Renndin Keɓe',
    activeRole: 'Darii Gollal',
    switchRole: 'Waylu Darii',
    legalBasisStrict: 'Daliilu sariya ko waɗɗii',
    complianceRule: 'Ɗowto sariya kumpa',
    zeroPaperDoctrine: 'Gollal Walaa Kaaye',
    searchPlaceholder: 'Ɗaɓɓu talkuru, janngoowo, gollotooɗo...',
    pendingTasks: 'Golle keddiiɗe',
    pendingSignatures: 'Ciynte cabbiiɗe',
    pendingValidations: 'Jaɓgol ngol sabbaaki',
    exportData: 'Yaltin Keɓe',
    printDocument: 'Winndu Talkuru'
  },
  tm: {
    appName: 'SIGEA MEN',
    appSubtitle: 'Aghlan n Ashikway d Tinbadin n Jamhuriya n Nižer',
    republicTitle: 'JAMHURIYA N NIŽER',
    republicMotto: 'Tiddukla - Asghar - Arrah',
    dashboard: 'Tafilt n Ashikway',
    toolbox: 'Sanduq n Imsidjan',
    workflows: 'Ibriden n Tussna d Iselkiman',
    legalBase: 'Akatab n Ilugan d Isurif',
    staffManagement: 'Tudert n Imusnawen d Imaswaran',
    studentLists: 'Ismawen n Inelmaden n Tidit',
    masterDataMDM: 'Tidawt n Imzayen Wiyaran (MDM)',
    regalActs: 'Tirawin n Tanaya d Azmul',
    crisisEmergency: 'Ashikway di Zzaman n Tizray',
    reports: 'Asallaf d Isidanen',
    governance: 'Idubla d Tarrayin',
    auditTrail: 'Akatab n Imukan n Tigawin',
    offlineMode: 'Assikwel War Antarnat',
    syncNow: 'Smun Imzayen',
    activeRole: 'Addal n Tigawt',
    switchRole: 'Sanfal Addal',
    legalBasisStrict: 'Azref igla waqqa',
    complianceRule: 'Assikwel n Ilugan',
    zeroPaperDoctrine: 'Goy War Karatassa',
    searchPlaceholder: 'Gmay tira, anelmad, amswal...',
    pendingTasks: 'Tigawin da yuttanin',
    pendingSignatures: 'Izmulen da yuttanin',
    pendingValidations: 'Aselkem da yuttanin',
    exportData: 'Sufagh Imzayen',
    printDocument: 'Sighal Tira n Tanaya'
  }
};
