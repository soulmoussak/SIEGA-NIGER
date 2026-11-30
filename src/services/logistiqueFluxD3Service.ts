import type {
  StockArticle,
  DistributionShipment,
  DemandeMateriel
} from '../components/modules/ModuleLogistique';

export type LogistiqueNodeTier = 'ENTREPOT' | 'DREN' | 'ECOLE';
export type BottleneckSeverity = 'CRITIQUE' | 'TENSION' | 'FLUIDE';
export type SupplyCategoryKey =
  | 'FOURNITURES_ELEVES'
  | 'MANUELS_LIVRETS'
  | 'MATERIEL_DIDACTIQUE'
  | 'MOBILIER_SCOLAIRE'
  | 'KITS_URGENCE';

export interface LogistiqueFlowNode {
  id: string;
  label: string;
  shortLabel: string;
  tier: LogistiqueNodeTier;
  region: string;
  sublabel: string;
  lat: number;
  lng: number;
  volumeTotal: number;
  capacityRatePct: number;
  severity: BottleneckSeverity;
  bottleneckCount: number;
  bottleneckReason?: string;
  linkedArticleId?: string;
  linkedShipmentId?: string;
  linkedDemandeId?: string;
}

export interface LogistiqueFlowLink {
  id: string;
  sourceId: string;
  targetId: string;
  sourceLabel: string;
  targetLabel: string;
  region: string;
  categorie: SupplyCategoryKey;
  categorieLabel: string;
  volume: number;
  unite: string;
  delaiMoyenJours: number;
  slaCibleJours: number;
  retardEstimeJours: number;
  severity: BottleneckSeverity;
  inTransit: boolean;
  bottleneckType?:
    | 'RUPTURE_STOCK_AMONT'
    | 'RETARD_TRANSIT'
    | 'REQUISITION_BLOQUEE'
    | 'SATURATION_DEPOT'
    | 'AXE_SECURISE_LENT';
  bottleneckDetail?: string;
  referenceDoc?: string;
  linkedArticleId?: string;
  linkedShipmentId?: string;
  linkedDemandeId?: string;
}

export interface DetectedBottleneck {
  id: string;
  severity: 'CRITIQUE' | 'TENSION';
  type:
    | 'RUPTURE_STOCK_AMONT'
    | 'RETARD_TRANSIT'
    | 'REQUISITION_BLOQUEE'
    | 'SATURATION_DEPOT'
    | 'AXE_SECURISE_LENT';
  typeLabel: string;
  titre: string;
  corridor: string;
  region: string;
  categorie: SupplyCategoryKey;
  causeRacine: string;
  impactQuantite: string;
  retardJours: number;
  actionRecommandee: string;
  targetTab: 'STOCKS' | 'DISTRIBUTIONS' | 'DEMANDES';
  linkedArticleId?: string;
  linkedShipmentId?: string;
  linkedDemandeId?: string;
  nodeId: string;
  linkId?: string;
}

export interface LogistiqueNetworkSnapshot {
  nodes: LogistiqueFlowNode[];
  links: LogistiqueFlowLink[];
  bottlenecks: DetectedBottleneck[];
  kpis: {
    volumeTotalEnFlux: number;
    corridorsActifs: number;
    goulotsCritiques: number;
    tensionsLogistiques: number;
    delaiMoyenJours: number;
    tauxFluiditePct: number;
  };
}

export const CATEGORY_LABELS: Record<SupplyCategoryKey, string> = {
  MANUELS_LIVRETS: 'Manuels & Livrets',
  FOURNITURES_ELEVES: 'Fournitures Élèves',
  MOBILIER_SCOLAIRE: 'Tables-Bancs & Mobilier',
  MATERIEL_DIDACTIQUE: 'Matériel Didactique',
  KITS_URGENCE: 'Kits Urgence ESU'
};

const REGION_COORDS: Record<string, { lat: number; lng: number }> = {
  Niamey: { lat: 13.5116, lng: 2.1254 },
  Tillabéri: { lat: 14.2071, lng: 1.4542 },
  Dosso: { lat: 13.049, lng: 3.1937 },
  Tahoua: { lat: 14.8888, lng: 5.2692 },
  Maradi: { lat: 13.5, lng: 7.1017 },
  Zinder: { lat: 13.8072, lng: 8.9881 },
  Diffa: { lat: 13.3154, lng: 12.6113 },
  Agadez: { lat: 16.9706, lng: 7.9899 }
};

const WAREHOUSE_META: Record<
  string,
  { id: string; shortLabel: string; region: string; lat: number; lng: number }
> = {
  'Magasin Central MEN - Zone Industrielle Niamey': {
    id: 'ENT-NIAMEY',
    shortLabel: 'Magasin Central Niamey',
    region: 'Niamey',
    lat: 13.495,
    lng: 2.17
  },
  'Magasin Central MEN Niamey': {
    id: 'ENT-NIAMEY',
    shortLabel: 'Magasin Central Niamey',
    region: 'Niamey',
    lat: 13.495,
    lng: 2.17
  },
  'Dépôt Régional DREN Maradi': {
    id: 'ENT-MARADI',
    shortLabel: 'Dépôt DREN Maradi',
    region: 'Maradi',
    lat: 13.48,
    lng: 7.12
  },
  'Dépôt Régional DREN Tillabéri': {
    id: 'ENT-TILLABERI',
    shortLabel: 'Dépôt DREN Tillabéri',
    region: 'Tillabéri',
    lat: 14.22,
    lng: 1.43
  },
  'Dépôt Prépositionné DREN Diffa': {
    id: 'ENT-DIFFA',
    shortLabel: 'Dépôt ESU Diffa',
    region: 'Diffa',
    lat: 13.33,
    lng: 12.59
  },
  'Dépôt Régional DREN Zinder': {
    id: 'ENT-ZINDER',
    shortLabel: 'Dépôt DREN Zinder',
    region: 'Zinder',
    lat: 13.81,
    lng: 8.97
  }
};

function resolveWarehouseKey(name: string): {
  id: string;
  label: string;
  shortLabel: string;
  region: string;
  lat: number;
  lng: number;
} {
  if (WAREHOUSE_META[name]) {
    return { ...WAREHOUSE_META[name], label: name };
  }
  const lower = name.toLowerCase();
  if (lower.includes('maradi')) return { ...WAREHOUSE_META['Dépôt Régional DREN Maradi'], label: name };
  if (lower.includes('tillab')) return { ...WAREHOUSE_META['Dépôt Régional DREN Tillabéri'], label: name };
  if (lower.includes('diffa')) return { ...WAREHOUSE_META['Dépôt Prépositionné DREN Diffa'], label: name };
  if (lower.includes('zinder')) return { ...WAREHOUSE_META['Dépôt Régional DREN Zinder'], label: name };
  return { ...WAREHOUSE_META['Magasin Central MEN - Zone Industrielle Niamey'], label: name };
}

function inferCategoryFromText(text: string): SupplyCategoryKey {
  const lower = text.toLowerCase();
  if (lower.includes('table') || lower.includes('banc')) return 'MOBILIER_SCOLAIRE';
  if (lower.includes('tente') || lower.includes('esu') || lower.includes('urgence')) return 'KITS_URGENCE';
  if (lower.includes('manuel') || lower.includes('livret') || lower.includes('lecture') || lower.includes('calcul')) {
    return 'MANUELS_LIVRETS';
  }
  if (lower.includes('boîte') || lower.includes('boite') || lower.includes('pédagog') || lower.includes('compas')) {
    return 'MATERIEL_DIDACTIQUE';
  }
  return 'FOURNITURES_ELEVES';
}

function getSchoolOffsetCoords(region: string, idx: number): { lat: number; lng: number } {
  const base = REGION_COORDS[region] || REGION_COORDS.Niamey;
  const presets: Record<string, Array<{ dLat: number; dLng: number }>> = {
    Niamey: [
      { dLat: 0.12, dLng: -0.22 },
      { dLat: -0.14, dLng: 0.25 }
    ],
    Tillabéri: [
      { dLat: -0.68, dLng: 0.72 },
      { dLat: 0.55, dLng: 1.05 }
    ],
    Diffa: [
      { dLat: 0.36, dLng: 0.65 },
      { dLat: -0.18, dLng: 0.48 }
    ],
    Zinder: [
      { dLat: -0.24, dLng: 0.34 },
      { dLat: 0.42, dLng: -0.28 }
    ],
    Maradi: [
      { dLat: 0.22, dLng: -0.45 },
      { dLat: -0.15, dLng: 0.42 }
    ],
    Tahoua: [
      { dLat: 0.35, dLng: -0.35 },
      { dLat: -0.25, dLng: 0.45 }
    ],
    Dosso: [
      { dLat: -0.75, dLng: 0.25 },
      { dLat: 0.28, dLng: -0.3 }
    ],
    Agadez: [
      { dLat: 1.55, dLng: -0.58 },
      { dLat: -0.45, dLng: 0.85 }
    ]
  };
  const list = presets[region] || [{ dLat: 0.2, dLng: 0.2 }];
  const delta = list[idx % list.length];
  return { lat: base.lat + delta.dLat, lng: base.lng + delta.dLng };
}

function maxSeverity(a: BottleneckSeverity, b: BottleneckSeverity): BottleneckSeverity {
  if (a === 'CRITIQUE' || b === 'CRITIQUE') return 'CRITIQUE';
  if (a === 'TENSION' || b === 'TENSION') return 'TENSION';
  return 'FLUIDE';
}

export interface LogistiqueNetworkFilter {
  categorie: string;
  region: string;
  onlyBottlenecks: boolean;
  searchQuery: string;
}

export function buildLogistiqueFlowNetwork(
  stocks: StockArticle[],
  distributions: DistributionShipment[],
  demandes: DemandeMateriel[],
  filters: LogistiqueNetworkFilter
): LogistiqueNetworkSnapshot {
  const nodeMap = new Map<string, LogistiqueFlowNode>();
  const links: LogistiqueFlowLink[] = [];
  const bottlenecks: DetectedBottleneck[] = [];

  const ensureNode = (node: LogistiqueFlowNode): LogistiqueFlowNode => {
    const existing = nodeMap.get(node.id);
    if (!existing) {
      nodeMap.set(node.id, { ...node });
      return nodeMap.get(node.id)!;
    }
    existing.volumeTotal += node.volumeTotal;
    existing.severity = maxSeverity(existing.severity, node.severity);
    existing.bottleneckCount += node.bottleneckCount;
    if (node.bottleneckReason && !existing.bottleneckReason) {
      existing.bottleneckReason = node.bottleneckReason;
    }
    if (node.linkedArticleId && !existing.linkedArticleId) {
      existing.linkedArticleId = node.linkedArticleId;
    }
    if (node.linkedShipmentId && !existing.linkedShipmentId) {
      existing.linkedShipmentId = node.linkedShipmentId;
    }
    if (node.linkedDemandeId && !existing.linkedDemandeId) {
      existing.linkedDemandeId = node.linkedDemandeId;
    }
    return existing;
  };

  // 1. Créer tous les entrepôts à partir des stocks live
  const stockByWarehouseAndCat = new Map<string, StockArticle[]>();

  stocks.forEach((art) => {
    const wh = resolveWarehouseKey(art.entrepotPrincipal);
    const isCrit = art.quantiteDisponible < art.seuilCritique;
    const isAlert = art.quantiteDisponible < art.seuilAlerte;
    const reapproInProgress = Boolean(art.reapprovisionnementAutoId);
    const reservationPct = Math.round((art.quantiteReservee / Math.max(1, art.quantiteTotale)) * 100);

    let sev: BottleneckSeverity = 'FLUIDE';
    let reason: string | undefined;

    if (isCrit && !reapproInProgress) {
      sev = 'CRITIQUE';
      const deficit = art.seuilCritique - art.quantiteDisponible;
      reason = `Stock critique ${art.codeArticle} : ${art.quantiteDisponible.toLocaleString('fr-FR')} dispo < seuil ${art.seuilCritique.toLocaleString('fr-FR')} (-${deficit.toLocaleString('fr-FR')})`;
    } else if (isCrit && reapproInProgress) {
      sev = 'TENSION';
      reason = `Réapprovisionnement automatique engagé (${art.reapprovisionnementAutoId}) pour ${art.codeArticle}`;
    } else if (isAlert || reservationPct >= 88) {
      sev = 'TENSION';
      reason = `Taux de réservation élevé (${reservationPct}%) sur ${art.codeArticle}`;
    }

    ensureNode({
      id: wh.id,
      label: wh.label,
      shortLabel: wh.shortLabel,
      tier: 'ENTREPOT',
      region: wh.region,
      sublabel: `${art.categorie === 'KITS_URGENCE' ? 'Stock prépositionné ESU' : 'Entrepôt principal MEN'} · ${reservationPct}% réservé`,
      lat: wh.lat,
      lng: wh.lng,
      volumeTotal: art.quantiteDisponible,
      capacityRatePct: reservationPct,
      severity: sev,
      bottleneckCount: sev === 'FLUIDE' ? 0 : 1,
      bottleneckReason: reason,
      linkedArticleId: sev !== 'FLUIDE' ? art.id : undefined
    });

    const key = `${wh.id}::${art.categorie}`;
    const list = stockByWarehouseAndCat.get(key) || [];
    list.push(art);
    stockByWarehouseAndCat.set(key, list);

    if (sev !== 'FLUIDE') {
      bottlenecks.push({
        id: `BN-STK-${art.id}`,
        severity: sev,
        type: isCrit ? 'RUPTURE_STOCK_AMONT' : 'SATURATION_DEPOT',
        typeLabel: isCrit ? 'Rupture / Seuil Critique Stock' : 'Tension Réservation Entrepôt',
        titre: `${wh.shortLabel} · ${art.codeArticle}`,
        corridor: `${wh.shortLabel} → DREN ${wh.region}`,
        region: wh.region,
        categorie: art.categorie,
        causeRacine: reason || 'Seuil critique atteint',
        impactQuantite: `${art.quantiteDisponible.toLocaleString('fr-FR')} / ${art.seuilCritique.toLocaleString('fr-FR')} ${art.uniteMesure}`,
        retardJours: isCrit && !reapproInProgress ? 6 : 2,
        actionRecommandee:
          isCrit && !reapproInProgress
            ? 'Déclencher un réapprovisionnement automatique d’urgence'
            : 'Ajuster les dotations ou accélérer le réassort',
        targetTab: 'STOCKS',
        linkedArticleId: art.id,
        nodeId: wh.id
      });
    }
  });

  // 2. Créer les hubs DREN (8 régions)
  Object.entries(REGION_COORDS).forEach(([region, coords]) => {
    ensureNode({
      id: `DREN-${region.toUpperCase()}`,
      label: `DREN ${region}`,
      shortLabel: `DREN ${region}`,
      tier: 'DREN',
      region,
      sublabel: `Hub Régional de Distribution · ${region}`,
      lat: coords.lat,
      lng: coords.lng,
      volumeTotal: 0,
      capacityRatePct: 68,
      severity: 'FLUIDE',
      bottleneckCount: 0
    });
  });

  // 3. Flux socles inter-régionaux Entrepôt -> DREN + DREN -> Écoles de référence
  const baselineCorridors: Array<{
    entrepotId: string;
    region: string;
    ecoleId: string;
    ecoleLabel: string;
    ecoleSub: string;
    categorie: SupplyCategoryKey;
    volume: number;
    unite: string;
    delai: number;
    sla: number;
    corridorAlert?: { sev: 'CRITIQUE' | 'TENSION'; reason: string; type: DetectedBottleneck['type'] };
  }> = [
    {
      entrepotId: 'ENT-NIAMEY',
      region: 'Dosso',
      ecoleId: 'ECO-DOSSO-GAYA',
      ecoleLabel: 'ICEP Gaya (18 écoles)',
      ecoleSub: 'Circonscription Gaya · Dosso',
      categorie: 'MANUELS_LIVRETS',
      volume: 6400,
      unite: 'Exemplaires',
      delai: 2.8,
      sla: 3
    },
    {
      entrepotId: 'ENT-NIAMEY',
      region: 'Tahoua',
      ecoleId: 'ECO-TAHOUA-KONNI',
      ecoleLabel: 'DDEN Birni N’Konni',
      ecoleSub: '22 écoles primaires · Tahoua',
      categorie: 'FOURNITURES_ELEVES',
      volume: 9200,
      unite: 'Kits',
      delai: 4.9,
      sla: 4,
      corridorAlert: {
        sev: 'TENSION',
        type: 'RETARD_TRANSIT',
        reason: 'Ralentissement fret axe RN1 Niamey–Tahoua (+0.9j au-delà du SLA)'
      }
    },
    {
      entrepotId: 'ENT-MARADI',
      region: 'Maradi',
      ecoleId: 'ECO-MARADI-GUIDAN',
      ecoleLabel: 'ICEP Guidan Roumdji',
      ecoleSub: '16 écoles rurales · Maradi',
      categorie: 'FOURNITURES_ELEVES',
      volume: 11500,
      unite: 'Kits',
      delai: 5.5,
      sla: 3
    },
    {
      entrepotId: 'ENT-ZINDER',
      region: 'Agadez',
      ecoleId: 'ECO-AGADEZ-ARLIT',
      ecoleLabel: 'ICEP Arlit & Tchirozérine',
      ecoleSub: 'Corridor Nord saharien · Agadez',
      categorie: 'MANUELS_LIVRETS',
      volume: 4100,
      unite: 'Exemplaires',
      delai: 6.2,
      sla: 5,
      corridorAlert: {
        sev: 'TENSION',
        type: 'AXE_SECURISE_LENT',
        reason: 'Longue distance saharienne (Zinder → Agadez → Arlit) nécessitant groupage convoi'
      }
    }
  ];

  // Helper pour retrouver l'article le plus critique d'un couple (entrepôt, catégorie)
  const findRelatedStock = (entrepotId: string, cat: SupplyCategoryKey): StockArticle | undefined => {
    const exact = stockByWarehouseAndCat.get(`${entrepotId}::${cat}`);
    if (exact && exact.length > 0) return exact[0];
    // fallback sur n'importe quel stock de l'entrepôt ou catégorie
    return stocks.find((s) => resolveWarehouseKey(s.entrepotPrincipal).id === entrepotId || s.categorie === cat);
  };

  baselineCorridors.forEach((c, idx) => {
    const whNode = nodeMap.get(c.entrepotId);
    const drenId = `DREN-${c.region.toUpperCase()}`;
    const drenNode = nodeMap.get(drenId)!;
    const relatedStock = findRelatedStock(c.entrepotId, c.categorie);

    const stockCrit = Boolean(
      relatedStock &&
        relatedStock.quantiteDisponible < relatedStock.seuilCritique &&
        !relatedStock.reapprovisionnementAutoId
    );

    const leg1Sev: BottleneckSeverity = stockCrit
      ? 'CRITIQUE'
      : c.corridorAlert?.sev || (whNode?.severity === 'TENSION' ? 'TENSION' : 'FLUIDE');

    const schoolCoords = getSchoolOffsetCoords(c.region, idx + 1);
    ensureNode({
      id: c.ecoleId,
      label: c.ecoleLabel,
      shortLabel: c.ecoleLabel,
      tier: 'ECOLE',
      region: c.region,
      sublabel: c.ecoleSub,
      lat: schoolCoords.lat,
      lng: schoolCoords.lng,
      volumeTotal: c.volume,
      capacityRatePct: leg1Sev === 'CRITIQUE' ? 92 : 70,
      severity: leg1Sev,
      bottleneckCount: leg1Sev === 'FLUIDE' ? 0 : 1,
      bottleneckReason: stockCrit
        ? `Alimentation bloquée par déficit ${relatedStock?.codeArticle}`
        : c.corridorAlert?.reason,
      linkedArticleId: stockCrit ? relatedStock?.id : undefined
    });

    const leg1Id = `LNK-BASE-1-${c.entrepotId}-${drenId}-${c.categorie}`;
    links.push({
      id: leg1Id,
      sourceId: c.entrepotId,
      targetId: drenId,
      sourceLabel: whNode?.shortLabel || c.entrepotId,
      targetLabel: drenNode.shortLabel,
      region: c.region,
      categorie: c.categorie,
      categorieLabel: CATEGORY_LABELS[c.categorie],
      volume: c.volume,
      unite: c.unite,
      delaiMoyenJours: c.delai,
      slaCibleJours: c.sla,
      retardEstimeJours: Math.max(0, Number((c.delai - c.sla).toFixed(1))),
      severity: leg1Sev,
      inTransit: c.delai > c.sla,
      bottleneckType: stockCrit ? 'RUPTURE_STOCK_AMONT' : c.corridorAlert?.type,
      bottleneckDetail: stockCrit
        ? `Rupture imminente sur ${relatedStock?.codeArticle} à ${whNode?.shortLabel}`
        : c.corridorAlert?.reason,
      linkedArticleId: relatedStock?.id
    });

    const leg2Id = `LNK-BASE-2-${drenId}-${c.ecoleId}-${c.categorie}`;
    links.push({
      id: leg2Id,
      sourceId: drenId,
      targetId: c.ecoleId,
      sourceLabel: drenNode.shortLabel,
      targetLabel: c.ecoleLabel,
      region: c.region,
      categorie: c.categorie,
      categorieLabel: CATEGORY_LABELS[c.categorie],
      volume: c.volume,
      unite: c.unite,
      delaiMoyenJours: Number((c.delai * 0.45).toFixed(1)),
      slaCibleJours: Math.max(1, Number((c.sla * 0.5).toFixed(1))),
      retardEstimeJours: Math.max(0, Number((c.delai - c.sla).toFixed(1))),
      severity: leg1Sev,
      inTransit: c.delai > c.sla,
      bottleneckType: stockCrit ? 'RUPTURE_STOCK_AMONT' : c.corridorAlert?.type,
      bottleneckDetail: stockCrit
        ? `Attente réassort amont (${relatedStock?.codeArticle})`
        : c.corridorAlert?.reason,
      linkedArticleId: relatedStock?.id
    });

    drenNode.volumeTotal += c.volume;
    drenNode.severity = maxSeverity(drenNode.severity, leg1Sev);
    if (leg1Sev !== 'FLUIDE') drenNode.bottleneckCount += 1;

    if (c.corridorAlert) {
      bottlenecks.push({
        id: `BN-CORR-${c.ecoleId}`,
        severity: c.corridorAlert.sev,
        type: c.corridorAlert.type,
        typeLabel:
          c.corridorAlert.type === 'AXE_SECURISE_LENT'
            ? 'Corridor Longue Distance / Escorte'
            : 'Retard sur Corridor Régional',
        titre: `${whNode?.shortLabel} → ${c.ecoleLabel}`,
        corridor: `${whNode?.shortLabel} → DREN ${c.region} → ${c.ecoleLabel}`,
        region: c.region,
        categorie: c.categorie,
        causeRacine: c.corridorAlert.reason,
        impactQuantite: `${c.volume.toLocaleString('fr-FR')} ${c.unite}`,
        retardJours: Math.max(1, Math.round(c.delai - c.sla)),
        actionRecommandee: 'Prioriser le déblocage du convoi ou fractionner par hub relais',
        targetTab: 'DISTRIBUTIONS',
        nodeId: drenId,
        linkId: leg1Id
      });
    }
  });

  // 4. Intégrer toutes les Expéditions (distributions) live
  distributions.forEach((shp, idx) => {
    const wh = resolveWarehouseKey(shp.origineEntrepot);
    const drenId = `DREN-${shp.region.toUpperCase()}`;
    const drenNode = ensureNode({
      id: drenId,
      label: `DREN ${shp.region}`,
      shortLabel: `DREN ${shp.region}`,
      tier: 'DREN',
      region: shp.region,
      sublabel: `Hub Régional de Distribution · ${shp.region}`,
      lat: (REGION_COORDS[shp.region] || REGION_COORDS.Niamey).lat,
      lng: (REGION_COORDS[shp.region] || REGION_COORDS.Niamey).lng,
      volumeTotal: 0,
      capacityRatePct: 72,
      severity: 'FLUIDE',
      bottleneckCount: 0
    });

    const totalQty = shp.articles.reduce((s, a) => s + a.quantite, 0);
    const mainArt = shp.articles[0];
    const cat = inferCategoryFromText(mainArt?.designation || '');
    const relatedStock = findRelatedStock(wh.id, cat);

    const isPrep = shp.statut === 'EN_PREPARATION';
    const isTransit = shp.statut === 'EN_TRANSIT';
    const isDelivered = shp.statut === 'LIVRE_CONFORME';
    const isReserve = shp.statut === 'RECEPTIONNE_AVEC_RESERVES';

    const stockCrit = Boolean(
      relatedStock &&
        relatedStock.quantiteDisponible < relatedStock.seuilCritique &&
        !relatedStock.reapprovisionnementAutoId
    );

    const isSecureAxis =
      shp.region === 'Tillabéri' ||
      shp.region === 'Diffa' ||
      shp.transporteur.toLowerCase().includes('sécurisé') ||
      shp.region === 'Zinder';

    let sev: BottleneckSeverity = 'FLUIDE';
    let bnType: DetectedBottleneck['type'] | undefined;
    let bnReason: string | undefined;
    let delai = isDelivered ? 3.2 : isTransit ? 5.1 : 6.4;
    const sla = shp.region === 'Niamey' ? 2 : shp.region === 'Tillabéri' ? 3 : 4;

    if (isPrep && (stockCrit || shp.region === 'Zinder')) {
      sev = 'CRITIQUE';
      bnType = stockCrit ? 'RUPTURE_STOCK_AMONT' : 'RETARD_TRANSIT';
      bnReason = stockCrit
        ? `Bordereau ${shp.numeroBordereau} bloqué en préparation : stock ${relatedStock?.codeArticle} sous seuil critique`
        : `Congestion quai d'expédition ${wh.shortLabel} sur ${shp.numeroBordereau} (${totalQty.toLocaleString('fr-FR')} unités en attente de départ)`;
    } else if (isTransit && isSecureAxis) {
      sev = stockCrit ? 'CRITIQUE' : 'TENSION';
      bnType = stockCrit ? 'RUPTURE_STOCK_AMONT' : 'AXE_SECURISE_LENT';
      bnReason = `Convoi ${shp.numeroBordereau} en transit sous escorte vers ${shp.departement} (réception prévue ${shp.dateReceptionPrevue})`;
    } else if (isReserve) {
      sev = 'TENSION';
      bnType = 'RETARD_TRANSIT';
      bnReason = `Livraison ${shp.numeroBordereau} réceptionnée avec réserves à régulariser`;
    }

    const schoolId = `ECO-${shp.codeUEI || shp.id}`;
    const coords = getSchoolOffsetCoords(shp.region, idx);
    ensureNode({
      id: schoolId,
      label: shp.destinationEtablissement,
      shortLabel: shp.destinationEtablissement.split('(')[0].trim(),
      tier: 'ECOLE',
      region: shp.region,
      sublabel: `${shp.departement} · ${shp.numeroBordereau}`,
      lat: coords.lat,
      lng: coords.lng,
      volumeTotal: totalQty,
      capacityRatePct: sev === 'CRITIQUE' ? 94 : sev === 'TENSION' ? 80 : 58,
      severity: sev,
      bottleneckCount: sev === 'FLUIDE' ? 0 : 1,
      bottleneckReason: bnReason,
      linkedShipmentId: shp.id,
      linkedArticleId: relatedStock?.id
    });

    ensureNode({
      id: wh.id,
      label: wh.label,
      shortLabel: wh.shortLabel,
      tier: 'ENTREPOT',
      region: wh.region,
      sublabel: 'Entrepôt expéditeur actif',
      lat: wh.lat,
      lng: wh.lng,
      volumeTotal: totalQty,
      capacityRatePct: isPrep ? 86 : 64,
      severity: sev,
      bottleneckCount: sev === 'FLUIDE' ? 0 : 1,
      bottleneckReason: bnReason,
      linkedArticleId: relatedStock?.id
    });

    drenNode.volumeTotal += totalQty;
    drenNode.severity = maxSeverity(drenNode.severity, sev);
    if (sev !== 'FLUIDE') drenNode.bottleneckCount += 1;

    const leg1Id = `LNK-SHP-1-${shp.id}`;
    links.push({
      id: leg1Id,
      sourceId: wh.id,
      targetId: drenId,
      sourceLabel: wh.shortLabel,
      targetLabel: drenNode.shortLabel,
      region: shp.region,
      categorie: cat,
      categorieLabel: CATEGORY_LABELS[cat],
      volume: totalQty,
      unite: mainArt?.unite || 'Unités',
      delaiMoyenJours: delai,
      slaCibleJours: sla,
      retardEstimeJours: Math.max(0, Number((delai - sla).toFixed(1))),
      severity: sev,
      inTransit: isTransit || isPrep,
      bottleneckType: bnType,
      bottleneckDetail: bnReason,
      referenceDoc: shp.numeroBordereau,
      linkedShipmentId: shp.id,
      linkedArticleId: relatedStock?.id
    });

    const leg2Id = `LNK-SHP-2-${shp.id}`;
    links.push({
      id: leg2Id,
      sourceId: drenId,
      targetId: schoolId,
      sourceLabel: drenNode.shortLabel,
      targetLabel: shp.destinationEtablissement.split('(')[0].trim(),
      region: shp.region,
      categorie: cat,
      categorieLabel: CATEGORY_LABELS[cat],
      volume: totalQty,
      unite: mainArt?.unite || 'Unités',
      delaiMoyenJours: Number((delai * 0.42).toFixed(1)),
      slaCibleJours: Math.max(1, Number((sla * 0.5).toFixed(1))),
      retardEstimeJours: Math.max(0, Number((delai - sla).toFixed(1))),
      severity: sev,
      inTransit: isTransit || isPrep,
      bottleneckType: bnType,
      bottleneckDetail: bnReason,
      referenceDoc: shp.numeroBordereau,
      linkedShipmentId: shp.id,
      linkedArticleId: relatedStock?.id
    });

    if (sev !== 'FLUIDE' && bnType) {
      bottlenecks.push({
        id: `BN-SHP-${shp.id}`,
        severity: sev,
        type: bnType,
        typeLabel:
          bnType === 'RUPTURE_STOCK_AMONT'
            ? 'Rupture Stock Bloquant Expédition'
            : bnType === 'AXE_SECURISE_LENT'
            ? 'Transit Sécurisé Ralenti'
            : 'Congestion Préparation / Livraison',
        titre: `${shp.numeroBordereau} · ${shp.destinationEtablissement.split('(')[0].trim()}`,
        corridor: `${wh.shortLabel} → DREN ${shp.region} → ${shp.departement}`,
        region: shp.region,
        categorie: cat,
        causeRacine: bnReason || 'Goulot détecté sur l’expédition',
        impactQuantite: `${totalQty.toLocaleString('fr-FR')} ${mainArt?.unite || 'unités'}`,
        retardJours: Math.max(1, Math.round(delai - sla)),
        actionRecommandee: isPrep
          ? 'Valider la mise à quai et libérer le convoi vers la DREN'
          : 'Suivre le convoi sécurisé et confirmer la réception dès arrivée',
        targetTab: 'DISTRIBUTIONS',
        linkedShipmentId: shp.id,
        linkedArticleId: relatedStock?.id,
        nodeId: schoolId,
        linkId: leg2Id
      });
    }
  });

  // 5. Intégrer les Réquisitions (demandes) en instance / urgence
  demandes.forEach((dem, idx) => {
    if (dem.statut === 'REJETEE' || dem.statut === 'CLOTUREE') return;
    const totalReq = dem.articlesDemandes.reduce((s, a) => s + a.quantiteDemandee, 0);
    const mainArt = dem.articlesDemandes[0];
    const cat = inferCategoryFromText(mainArt?.designation || '');

    // Associer l'entrepôt fournisseur principal pour cette région / catégorie
    const supplierWarehouse =
      dem.region === 'Diffa' && cat === 'KITS_URGENCE'
        ? resolveWarehouseKey('Dépôt Prépositionné DREN Diffa')
        : dem.region === 'Tillabéri' && cat === 'MOBILIER_SCOLAIRE'
        ? resolveWarehouseKey('Dépôt Régional DREN Tillabéri')
        : dem.region === 'Maradi'
        ? resolveWarehouseKey('Dépôt Régional DREN Maradi')
        : resolveWarehouseKey('Magasin Central MEN - Zone Industrielle Niamey');

    const relatedStock = findRelatedStock(supplierWarehouse.id, cat);
    const isPending = dem.statut === 'SOUMISE' || dem.statut === 'VALIDEE_INSPECTION';

    let sev: BottleneckSeverity = 'FLUIDE';
    if (isPending && dem.urgence === 'URGENCE_ABSOLUE_CRIS') {
      sev = 'CRITIQUE';
    } else if (isPending) {
      sev = 'TENSION';
    }

    const drenId = `DREN-${dem.region.toUpperCase()}`;
    const drenNode = ensureNode({
      id: drenId,
      label: `DREN ${dem.region}`,
      shortLabel: `DREN ${dem.region}`,
      tier: 'DREN',
      region: dem.region,
      sublabel: `Hub Régional de Distribution · ${dem.region}`,
      lat: (REGION_COORDS[dem.region] || REGION_COORDS.Niamey).lat,
      lng: (REGION_COORDS[dem.region] || REGION_COORDS.Niamey).lng,
      volumeTotal: 0,
      capacityRatePct: 75,
      severity: 'FLUIDE',
      bottleneckCount: 0
    });

    const reason = isPending
      ? dem.urgence === 'URGENCE_ABSOLUE_CRIS'
        ? `Réquisition d’urgence ESU ${dem.numeroRequisition} bloquée au stade ${dem.statut} (${dem.effectifEleves} élèves affectés)`
        : `Réquisition prioritaire ${dem.numeroRequisition} en attente d’arbitrage (${dem.statut})`
      : undefined;

    const schoolId = `ECO-${dem.codeUEI || dem.id}`;
    const coords = getSchoolOffsetCoords(dem.region, idx + 2);
    ensureNode({
      id: schoolId,
      label: dem.etablissementNom,
      shortLabel: dem.etablissementNom,
      tier: 'ECOLE',
      region: dem.region,
      sublabel: `${dem.departement} · ${dem.effectifEleves} élèves`,
      lat: coords.lat,
      lng: coords.lng,
      volumeTotal: totalReq,
      capacityRatePct: sev === 'CRITIQUE' ? 98 : sev === 'TENSION' ? 82 : 60,
      severity: sev,
      bottleneckCount: sev === 'FLUIDE' ? 0 : 1,
      bottleneckReason: reason,
      linkedDemandeId: dem.id,
      linkedArticleId: relatedStock?.id
    });

    drenNode.volumeTotal += totalReq;
    drenNode.severity = maxSeverity(drenNode.severity, sev);
    if (sev !== 'FLUIDE') drenNode.bottleneckCount += 1;

    if (isPending) {
      const linkId = `LNK-REQ-${dem.id}`;
      links.push({
        id: linkId,
        sourceId: drenId,
        targetId: schoolId,
        sourceLabel: drenNode.shortLabel,
        targetLabel: dem.etablissementNom,
        region: dem.region,
        categorie: cat,
        categorieLabel: CATEGORY_LABELS[cat],
        volume: totalReq,
        unite: mainArt?.unite || 'Unités',
        delaiMoyenJours: dem.urgence === 'URGENCE_ABSOLUE_CRIS' ? 7.5 : 4.6,
        slaCibleJours: dem.urgence === 'URGENCE_ABSOLUE_CRIS' ? 2 : 4,
        retardEstimeJours: dem.urgence === 'URGENCE_ABSOLUE_CRIS' ? 5.5 : 0.6,
        severity: sev,
        inTransit: false,
        bottleneckType: 'REQUISITION_BLOQUEE',
        bottleneckDetail: reason,
        referenceDoc: dem.numeroRequisition,
        linkedDemandeId: dem.id,
        linkedArticleId: relatedStock?.id
      });

      // S'assurer qu'un lien amont entrepôt -> DREN existe si aucun n'existe pour cette paire/catégorie
      const hasUpstream = links.some(
        (l) => l.sourceId === supplierWarehouse.id && l.targetId === drenId && l.categorie === cat
      );
      if (!hasUpstream) {
        links.push({
          id: `LNK-REQ-UP-${dem.id}`,
          sourceId: supplierWarehouse.id,
          targetId: drenId,
          sourceLabel: supplierWarehouse.shortLabel,
          targetLabel: drenNode.shortLabel,
          region: dem.region,
          categorie: cat,
          categorieLabel: CATEGORY_LABELS[cat],
          volume: totalReq,
          unite: mainArt?.unite || 'Unités',
          delaiMoyenJours: dem.urgence === 'URGENCE_ABSOLUE_CRIS' ? 6.0 : 3.8,
          slaCibleJours: 3,
          retardEstimeJours: dem.urgence === 'URGENCE_ABSOLUE_CRIS' ? 3.0 : 0.8,
          severity: sev,
          inTransit: false,
          bottleneckType: 'REQUISITION_BLOQUEE',
          bottleneckDetail: reason,
          referenceDoc: dem.numeroRequisition,
          linkedDemandeId: dem.id,
          linkedArticleId: relatedStock?.id
        });
      }

      bottlenecks.push({
        id: `BN-REQ-${dem.id}`,
        severity: sev === 'CRITIQUE' ? 'CRITIQUE' : 'TENSION',
        type: 'REQUISITION_BLOQUEE',
        typeLabel:
          dem.urgence === 'URGENCE_ABSOLUE_CRIS'
            ? 'Réquisition Urgence Crise ESU en Attente'
            : 'Réquisition En Attente Validation',
        titre: `${dem.numeroRequisition} · ${dem.etablissementNom}`,
        corridor: `${supplierWarehouse.shortLabel} → DREN ${dem.region} → ${dem.etablissementNom}`,
        region: dem.region,
        categorie: cat,
        causeRacine: reason || 'Validation hiérarchique attendue',
        impactQuantite: `${totalReq.toLocaleString('fr-FR')} ${mainArt?.unite || 'unités'} (${dem.effectifEleves} élèves)`,
        retardJours: dem.urgence === 'URGENCE_ABSOLUE_CRIS' ? 5 : 2,
        actionRecommandee:
          dem.statut === 'SOUMISE'
            ? 'Viser en urgence à l’Inspection ICEP et engager la dotation'
            : 'Approuver la dotation DREN/DRFM et émettre le BL',
        targetTab: 'DEMANDES',
        linkedDemandeId: dem.id,
        linkedArticleId: relatedStock?.id,
        nodeId: schoolId,
        linkId
      });
    }
  });

  // 6. Appliquer les filtres
  const q = filters.searchQuery.trim().toLowerCase();
  const filteredLinks = links.filter((l) => {
    if (filters.categorie !== 'TOUTES' && l.categorie !== filters.categorie) return false;
    if (filters.region !== 'TOUTES' && l.region !== filters.region) return false;
    if (filters.onlyBottlenecks && l.severity === 'FLUIDE') return false;
    if (q) {
      const hay = `${l.sourceLabel} ${l.targetLabel} ${l.region} ${l.categorieLabel} ${l.referenceDoc || ''} ${l.bottleneckDetail || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const activeNodeIds = new Set<string>();
  filteredLinks.forEach((l) => {
    activeNodeIds.add(l.sourceId);
    activeNodeIds.add(l.targetId);
  });

  const filteredNodes = Array.from(nodeMap.values()).filter((n) => {
    if (activeNodeIds.size === 0 && !filters.onlyBottlenecks && filters.categorie === 'TOUTES' && filters.region === 'TOUTES' && !q) {
      return true;
    }
    if (activeNodeIds.has(n.id)) return true;
    if (!filters.onlyBottlenecks && filters.region !== 'TOUTES' && n.region === filters.region && filters.categorie === 'TOUTES' && !q) {
      return true;
    }
    return false;
  });

  const filteredBottlenecks = bottlenecks
    .filter((b) => {
      if (filters.categorie !== 'TOUTES' && b.categorie !== filters.categorie) return false;
      if (filters.region !== 'TOUTES' && b.region !== filters.region) return false;
      if (q) {
        const hay = `${b.titre} ${b.corridor} ${b.region} ${b.causeRacine} ${b.typeLabel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (a.severity !== b.severity) return a.severity === 'CRITIQUE' ? -1 : 1;
      return b.retardJours - a.retardJours;
    });

  const volumeTotalEnFlux = filteredLinks.reduce((s, l) => s + l.volume, 0);
  const goulotsCritiques = filteredBottlenecks.filter((b) => b.severity === 'CRITIQUE').length;
  const tensionsLogistiques = filteredBottlenecks.filter((b) => b.severity === 'TENSION').length;
  const delaiMoyenJours =
    filteredLinks.length > 0
      ? Number(
          (filteredLinks.reduce((s, l) => s + l.delaiMoyenJours, 0) / filteredLinks.length).toFixed(1)
        )
      : 0;
  const fluidLinksCount = filteredLinks.filter((l) => l.severity === 'FLUIDE').length;
  const tauxFluiditePct =
    filteredLinks.length > 0 ? Math.round((fluidLinksCount / filteredLinks.length) * 100) : 100;

  return {
    nodes: filteredNodes,
    links: filteredLinks,
    bottlenecks: filteredBottlenecks,
    kpis: {
      volumeTotalEnFlux,
      corridorsActifs: filteredLinks.length,
      goulotsCritiques,
      tensionsLogistiques,
      delaiMoyenJours,
      tauxFluiditePct
    }
  };
}
