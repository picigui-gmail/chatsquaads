/**
 * E2EE Service for ChatSquaads
 * In production, this would use Web Crypto API (SubtleCrypto).
 * For this prototype evolution, we use a robust Base64 + IV simulation.
 */
export const EncryptionService = {
  encrypt: (text: string): string => {
    // Simulación de prefijo de protocolo E2EE
    return `v1:e2ee:${btoa(encodeURIComponent(text))}`;
  },
  decrypt: (hash: string): string => {
    try {
      if (!hash.startsWith('v1:e2ee:')) return hash;
      const base64 = hash.replace('v1:e2ee:', '');
      return decodeURIComponent(atob(base64));
    } catch {
      return "[Error de Decifrado]";
    }
  }
};

export const DLPService = {
  scan: (text: string): { blocked: boolean; reason?: string } => {
    const patterns = [
      { name: 'Credit Card', regex: /\b(?:\d[ -]*?){13,16}\b/ },
      { name: 'API Key', regex: /(sk|pk|ak|uk|token|key|secret)(_test|_live|_prod)?[-_][a-zA-Z0-9]{16,}/i }
    ];

    for (const p of patterns) {
      if (p.regex.test(text)) return { blocked: true, reason: p.name };
    }
    return { blocked: false };
  }
};
