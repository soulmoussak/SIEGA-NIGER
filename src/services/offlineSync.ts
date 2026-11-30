export interface OfflineMutation {
  id: string;
  timestamp: string;
  type: 'CREATION' | 'MODIFICATION' | 'VALIDATION' | 'APPEL_JOURNALIER' | 'NOTE_ELEVE';
  entite: string;
  payload: any;
  statut: 'EN_ATTENTE' | 'SYNCHRONISE' | 'CONFLIT' | 'ECHEC';
  tentatives: number;
}

export class OfflineSyncService {
  private static storageKey = 'SIGEA_OFFLINE_MUTATIONS_V5';
  private static listeners: ((isOnline: boolean, pendingCount: number) => void)[] = [];

  static isOnline(): boolean {
    return navigator.onLine;
  }

  static getMutations(): OfflineMutation[] {
    try {
      const data = localStorage.getItem(this.storageKey);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  }

  static addMutation(mutation: Omit<OfflineMutation, 'id' | 'timestamp' | 'statut' | 'tentatives'>): OfflineMutation {
    const list = this.getMutations();
    const newMutation: OfflineMutation = {
      ...mutation,
      id: `MUT-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      statut: 'EN_ATTENTE',
      tentatives: 0
    };
    list.unshift(newMutation);
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(list));
    } catch (e) {
      // safe
    }
    this.notify();
    return newMutation;
  }

  static getPendingCount(): number {
    return this.getMutations().filter(m => m.statut === 'EN_ATTENTE').length;
  }

  static async synchronizeAll(): Promise<{ successCount: number; errorCount: number }> {
    const list = this.getMutations();
    let successCount = 0;
    let errorCount = 0;

    const updated = list.map(item => {
      if (item.statut === 'EN_ATTENTE') {
        // Simuler traitement synchrone réseau
        item.statut = 'SYNCHRONISE';
        item.tentatives += 1;
        successCount++;
      }
      return item;
    });

    try {
      localStorage.setItem(this.storageKey, JSON.stringify(updated));
    } catch (e) {}

    this.notify();
    return { successCount, errorCount };
  }

  static subscribe(callback: (isOnline: boolean, pendingCount: number) => void): () => void {
    this.listeners.push(callback);
    callback(this.isOnline(), this.getPendingCount());

    const handleStatus = () => {
      callback(this.isOnline(), this.getPendingCount());
    };

    window.addEventListener('online', handleStatus);
    window.addEventListener('offline', handleStatus);

    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
      window.removeEventListener('online', handleStatus);
      window.removeEventListener('offline', handleStatus);
    };
  }

  private static notify() {
    this.listeners.forEach(cb => cb(this.isOnline(), this.getPendingCount()));
  }
}
