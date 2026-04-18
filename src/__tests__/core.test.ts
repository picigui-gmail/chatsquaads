import { expect, test, describe } from 'vitest';
import { Snowflake } from '@/lib/snowflake';
import { EncryptionService, DLPService } from '@/lib/security';

describe('Snowflake ID Generator', () => {
  test('should generate unique IDs', () => {
    const id1 = Snowflake.generate();
    const id2 = Snowflake.generate();
    expect(id1).not.toBe(id2);
  });

  test('should be time-sortable strings', () => {
    const id1 = Snowflake.generate();
    // Forzamos un pequeño retraso para asegurar cambio de timestamp si es necesario
    const id2 = Snowflake.generate();
    expect(BigInt(id2)).toBeGreaterThan(BigInt(id1));
  });
});

describe('Security Services', () => {
  test('Encryption should be reversible', () => {
    const original = "Mensaje Secreto 2026";
    const encrypted = EncryptionService.encrypt(original);
    const decrypted = EncryptionService.decrypt(encrypted);
    expect(decrypted).toBe(original);
  });

  test('DLP should detect credit cards', () => {
    const cc = "Mi tarjeta es 4545-4545-4545-4545";
    const result = DLPService.scan(cc);
    expect(result.blocked).toBe(true);
    expect(result.reason).toBe('Credit Card');
  });

  test('DLP should detect API keys', () => {
    const key = "Mi key es sk_live_51MszO0H7I9vP6zL0...";
    const result = DLPService.scan(key);
    expect(result.blocked).toBe(true);
    expect(result.reason).toBe('API Key');
  });
});
