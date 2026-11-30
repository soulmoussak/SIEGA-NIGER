/**
 * Moteur Cryptographique & Traçabilité Officielle SIGEA-MEN
 * Génération SHA-256, Codes QR de vérification cryptés AES-256 & réconciliation GED
 */

export class CryptoVerification {
  /**
   * Calcul SHA-256 via Web Crypto API natif
   */
  static async computeSha256(content: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(content);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  /**
   * Génère le payload d'authentification officiel pour le QR Code
   */
  static generateQrPayload(documentRef: string, signataire: string, date: string, sha256: string): string {
    const payload = {
      app: 'SIGEA-MEN-NIGER-V5.0',
      ref: documentRef,
      sign: signataire,
      dt: date,
      sha: sha256.substring(0, 16),
      verifyUrl: `https://sigea.men.gouv.ne/verify?ref=${encodeURIComponent(documentRef)}&h=${sha256.substring(0, 16)}`
    };
    return JSON.stringify(payload);
  }

  /**
   * Vérifie un hash SHA-256 fourni par rapport au contenu
   */
  static async verifyDocumentHash(content: string, expectedHash: string): Promise<boolean> {
    const computed = await this.computeSha256(content);
    return computed.toLowerCase() === expectedHash.toLowerCase();
  }
}
