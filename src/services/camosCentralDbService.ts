/**
 * SIGEA-MEN Niger — Base de Données Centrale Partagée (IndexedDB + Miroir localStorage + BroadcastChannel)
 * Assure la persistance durable et la synchronisation temps réel entre tous les modules SIGEA
 * (CAMOS Primature, DAF LOLF, Examens DEXCO, Biométrie RH, Cantines, Logistique) et entre onglets.
 */

export interface CentralSyncBundle {
  version: 'SIGEA_CENTRAL_V1';
  exportedAtIso: string;
  exportedBy: string;
  collectionsCount: number;
  totalRecords: number;
  checksumSha256Like: string;
  collections: Record<string, unknown>;
}

const DB_NAME = 'SIGEA_CAMOS_CENTRAL_DB_V1';
const DB_VERSION = 1;
const STORE_NAME = 'collections';
const CHANNEL_NAME = 'SIGEA_CAMOS_CENTRAL_SYNC';
const DOM_EVENT_NAME = 'sigea:central-db-updated';

const KNOWN_COLLECTION_KEYS = [
  'SIGEA_CAMOS_APPROVALS_V5',
  'SIGEA_CAMOS_VILLAGES_V5',
  'SIGEA_CAMOS_CONNECTORS_V5',
  'SIGEA_CAMOS_EPORTAIL_V5',
  'SIGEA_CAMOS_DIALOGUE_V5',
  'SIGEA_CAMOS_ACTOR_PERF_V5',
  'SIGEA_CAMOS_PROTOCOLS_V5',
  'SIGEA_CAMOS_MEAL_LESSONS_V1',
  'sigea_daf_lignes_budget_v1',
  'sigea_daf_mandats_depenses_v1',
  'sigea_daf_credits_delegues_v1',
  'sigea_daf_immobilisations_v1',
  'sigea_examens_sessions_v1',
  'sigea_examens_candidats_v1',
  'sigea_examens_jurys_v1',
  'sigea_cantines_etablissements_v1',
  'sigea_cantines_stocks_v1',
  'sigea_cantines_convois_v1',
  'sigea_logistique_stocks_v1',
  'sigea_logistique_distributions_v1',
  'sigea_logistique_demandes_v1',
  'sigea_biometrie_personnels_v1'
] as const;

const computeDeterministicHash = (input: string): string => {
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(16, '0');
};

export class CamosCentralDbService {
  private static dbPromise: Promise<IDBDatabase | null> | null = null;
  private static channel: BroadcastChannel | null = null;
  private static listeners: Set<(changedKey?: string) => void> = new Set();
  private static initialized = false;
  private static lastSyncIso: string = new Date().toISOString();

  private static openDb(): Promise<IDBDatabase | null> {
    if (typeof window === 'undefined' || typeof indexedDB === 'undefined') {
      return Promise.resolve(null);
    }
    if (!this.dbPromise) {
      this.dbPromise = new Promise((resolve) => {
        try {
          const req = indexedDB.open(DB_NAME, DB_VERSION);
          req.onupgradeneeded = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
              db.createObjectStore(STORE_NAME, { keyPath: 'key' });
            }
          };
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => resolve(null);
        } catch {
          resolve(null);
        }
      });
    }
    return this.dbPromise;
  }

  private static ensureBus(): void {
    if (this.initialized || typeof window === 'undefined') return;
    this.initialized = true;

    if (typeof BroadcastChannel !== 'undefined') {
      try {
        this.channel = new BroadcastChannel(CHANNEL_NAME);
        this.channel.onmessage = (ev) => {
          const msg = ev.data as { key?: string; valueJson?: string; updatedAt?: string } | null;
          if (!msg?.key) return;
          if (typeof msg.valueJson === 'string') {
            try {
              window.localStorage.setItem(msg.key, msg.valueJson);
            } catch {
              // ignore storage quota errors
            }
          }
          this.lastSyncIso = msg.updatedAt || new Date().toISOString();
          this.emitChange(msg.key);
        };
      } catch {
        this.channel = null;
      }
    }

    // Hydratation asynchrone depuis IndexedDB si localStorage a été vidé
    void this.hydrateLocalMirrorFromIdb();
  }

  private static async hydrateLocalMirrorFromIdb(): Promise<void> {
    const db = await this.openDb();
    if (!db || typeof window === 'undefined') return;

    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const records = (req.result || []) as { key: string; data: unknown; updatedAt?: string }[];
        let hydratedAny = false;
        for (const rec of records) {
          if (!rec?.key || rec.data === undefined) continue;
          const existing = window.localStorage.getItem(rec.key);
          if (!existing) {
            try {
              window.localStorage.setItem(rec.key, JSON.stringify(rec.data));
              hydratedAny = true;
            } catch {
              // ignore
            }
          }
        }
        if (hydratedAny) {
          this.lastSyncIso = new Date().toISOString();
          this.emitChange();
        }
      };
    } catch {
      // safe no-op
    }
  }

  private static emitChange(changedKey?: string): void {
    this.listeners.forEach((cb) => {
      try {
        cb(changedKey);
      } catch {
        // isolate subscriber errors
      }
    });
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(DOM_EVENT_NAME, { detail: { key: changedKey } }));
    }
  }

  public static readCollection<T>(key: string, fallback: T): T {
    this.ensureBus();
    if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
      return fallback;
    }
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  }

  public static writeCollection<T>(key: string, data: T): void {
    this.ensureBus();
    const updatedAt = new Date().toISOString();
    this.lastSyncIso = updatedAt;

    let serialized = '';
    try {
      serialized = JSON.stringify(data);
      if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
        window.localStorage.setItem(key, serialized);
      }
    } catch {
      // fallback if quota exceeded
    }

    // Écriture durable asynchrone dans IndexedDB
    void this.openDb().then((db) => {
      if (!db) return;
      try {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put({ key, data, updatedAt });
      } catch {
        // safe
      }
    });

    // Diffusion temps réel aux autres onglets SIGEA/CAMOS
    if (this.channel && serialized) {
      try {
        this.channel.postMessage({ key, valueJson: serialized, updatedAt });
      } catch {
        // safe
      }
    }

    this.emitChange(key);
  }

  public static subscribe(callback: (changedKey?: string) => void): () => void {
    this.ensureBus();
    this.listeners.add(callback);
    return () => {
      this.listeners.delete(callback);
    };
  }

  public static getSyncStats(): {
    storageBackend: string;
    activeCollections: number;
    totalRecords: number;
    lastSyncIso: string;
    broadcastActive: boolean;
  } {
    this.ensureBus();
    let activeCollections = 0;
    let totalRecords = 0;

    if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
      for (const key of KNOWN_COLLECTION_KEYS) {
        const raw = window.localStorage.getItem(key);
        if (!raw) continue;
        activeCollections += 1;
        try {
          const parsed = JSON.parse(raw);
          totalRecords += Array.isArray(parsed) ? parsed.length : 1;
        } catch {
          totalRecords += 1;
        }
      }
    }

    return {
      storageBackend: 'Base Centrale Locale (IndexedDB + Bus Temps Réel)',
      activeCollections,
      totalRecords,
      lastSyncIso: this.lastSyncIso,
      broadcastActive: Boolean(this.channel)
    };
  }

  public static exportSyncBundle(actorName: string): CentralSyncBundle {
    this.ensureBus();
    const collections: Record<string, unknown> = {};
    let totalRecords = 0;

    if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
      for (const key of KNOWN_COLLECTION_KEYS) {
        const raw = window.localStorage.getItem(key);
        if (!raw) continue;
        try {
          const parsed = JSON.parse(raw);
          collections[key] = parsed;
          totalRecords += Array.isArray(parsed) ? parsed.length : 1;
        } catch {
          // ignore corrupted key
        }
      }
    }

    const payloadSeed = JSON.stringify(collections);
    return {
      version: 'SIGEA_CENTRAL_V1',
      exportedAtIso: new Date().toISOString(),
      exportedBy: actorName,
      collectionsCount: Object.keys(collections).length,
      totalRecords,
      checksumSha256Like: `SIGEA-${computeDeterministicHash(payloadSeed).toUpperCase()}`,
      collections
    };
  }

  public static importSyncBundle(bundle: CentralSyncBundle): { importedCollections: number; totalRecords: number } {
    if (!bundle || bundle.version !== 'SIGEA_CENTRAL_V1' || !bundle.collections) {
      throw new Error('Format de paquet de synchronisation SIGEA invalide.');
    }

    let importedCollections = 0;
    let totalRecords = 0;

    for (const [key, value] of Object.entries(bundle.collections)) {
      if (!KNOWN_COLLECTION_KEYS.includes(key as (typeof KNOWN_COLLECTION_KEYS)[number])) continue;
      this.writeCollection(key, value);
      importedCollections += 1;
      totalRecords += Array.isArray(value) ? value.length : 1;
    }

    return { importedCollections, totalRecords };
  }
}
